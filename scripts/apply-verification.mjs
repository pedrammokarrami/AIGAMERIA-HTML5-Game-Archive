import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeJson, writeText, todayUTC, nowISO, unique, ROOT } from './lib.mjs';
import { computeMetrics, playabilityClassForStatus, executionStatusFromPorts, playabilityClassForGame } from './catalog-metrics.mjs';

const date = todayUTC();
const runMeta = {
  run_at: nowISO(),
  github_sha: process.env.GITHUB_SHA || null,
  github_run_id: process.env.GITHUB_RUN_ID || null,
  github_run_number: process.env.GITHUB_RUN_NUMBER || null,
  github_workflow: process.env.GITHUB_WORKFLOW || null,
  github_ref: process.env.GITHUB_REF || null,
  github_ref_name: process.env.GITHUB_REF_NAME || null,
  github_event_name: process.env.GITHUB_EVENT_NAME || null,
  github_actor: process.env.GITHUB_ACTOR || null
};

const [{ games }, { probes }, platformsData, sourcesData, emulatorsData, coresData] = await Promise.all([
  readJson('catalog/games.json'),
  readJson('validation/probes.json'),
  readJson('catalog/platforms.json'),
  readJson('catalog/sources.json'),
  readJson('catalog/emulators.json'),
  readJson('catalog/cores.json')
]);

let resultsFile = null;
let resultsError = null;
try {
  resultsFile = await readJson('validation/reports/playwright-results.json');
} catch (error) {
  resultsError = error.message;
}

function collectSpecs(suite, output = []) {
  if (!suite) return output;
  for (const spec of suite.specs || []) output.push(spec);
  for (const child of suite.suites || []) collectSpecs(child, output);
  return output;
}

const specByTitle = new Map();
for (const spec of collectSpecs({ suites: resultsFile?.suites || [] })) {
  specByTitle.set(spec.title, spec);
}

function getOutcome(spec) {
  if (!spec) return null;
  const test = spec.tests?.[0];
  if (!test) return null;
  const results = test.results || [];
  const last = results[results.length - 1];
  const passed = Boolean(last && last.status === 'passed' && ['expected', 'flaky'].includes(test.status));
  const errorMessage = results.map((entry) => entry.error?.message).filter(Boolean).join('\n') || null;
  const annotations = [
    ...(test.annotations || []),
    ...results.flatMap((entry) => entry.annotations || [])
  ];
  let evidence = null;
  const probeAnnotation = annotations.find((annotation) => annotation.type === 'probe-result');
  if (probeAnnotation?.description) {
    try { evidence = JSON.parse(probeAnnotation.description); } catch { evidence = null; }
  }
  return {
    test_status: passed ? 'passed' : (test.status || last?.status || 'unknown'),
    result_status: last?.status || null,
    duration_ms: results.reduce((sum, entry) => sum + (entry.duration || 0), 0),
    error: errorMessage ? errorMessage.split('\n').slice(0, 4).join(' ').slice(0, 600) : null,
    retries: results.length > 1 ? results.length - 1 : 0,
    evidence
  };
}

const testEntries = [];
const updates = [];
for (const probe of probes) {
  const title = `${probe.game_id}::${probe.port_index}`;
  const outcome = getOutcome(specByTitle.get(title));
  const game = games.find((entry) => entry.id === probe.game_id);
  const port = game?.web_ports?.[probe.port_index] || null;
  const statusBefore = port?.verification_status ?? null;
  const classBefore = port ? (port.playability_class ?? playabilityClassForStatus(statusBefore)) : null;

  if (!outcome) {
    testEntries.push({
      game_id: probe.game_id,
      port_index: probe.port_index,
      title,
      url: probe.url,
      test_status: 'missing',
      verification_status_before: statusBefore,
      verification_status_after: statusBefore,
      classification_on_pass: probe.classification_on_pass,
      duration_ms: null,
      error: resultsError || 'The Playwright JSON report has no matching test.'
    });
    continue;
  }

  let statusAfter = statusBefore;
  let classAfter = classBefore;
  if (port && game) {
    port.last_verified = date;
    port.test_report = 'validation/reports/playwright-results.json';
    port.known_issues = (port.known_issues || []).filter((issue) => !issue.startsWith('Playwright probe failed on '));

    if (outcome.test_status === 'passed') {
      statusAfter = probe.classification_on_pass;
      port.verification_status = statusAfter;
      classAfter = playabilityClassForStatus(statusAfter);
      port.playability_class = classAfter;
      if (probe.classification_on_pass === 'PARTIALLY_PLAYABLE' && probe.partial_note && !port.known_issues.includes(probe.partial_note)) {
        port.known_issues.push(probe.partial_note);
      }
      if (probe.classification_on_pass === 'PARTIALLY_PLAYABLE' && probe.partial_note && !(game.known_issues || []).includes(probe.partial_note)) {
        game.known_issues = [...(game.known_issues || []), probe.partial_note];
      }
    } else {
      statusAfter = 'BROKEN';
      classAfter = playabilityClassForStatus(statusAfter);
      port.verification_status = statusAfter;
      port.playability_class = classAfter;
      const failureNote = `Playwright probe failed on ${date}: ${outcome.error || outcome.test_status}`;
      port.known_issues.push(failureNote);
      if (!(game.known_issues || []).includes(failureNote)) {
        game.known_issues = [...(game.known_issues || []), failureNote];
      }
    }
    game.execution_status = executionStatusFromPorts(game.web_ports);
    game.playability_class = playabilityClassForGame(game);
    const portStatusByName = new Map(game.web_ports.map((entry) => [entry.name, entry.verification_status]));
    game.emulator_requirements = (game.emulator_requirements || []).map((requirement) => (
      portStatusByName.has(requirement.name) ? { ...requirement, status: portStatusByName.get(requirement.name) } : requirement
    ));
    game.verification_date = game.verification_date && game.verification_date > date ? game.verification_date : date;
    game.verification_evidence = unique([...(game.verification_evidence || []), 'validation/reports/playwright-results.json']);
    updates.push({
      game_id: game.id,
      game_title: game.title,
      port_index: probe.port_index,
      before: statusBefore,
      after: statusAfter,
      playability_class_before: classBefore,
      playability_class_after: classAfter,
      game_execution_status_after: game.execution_status,
      game_playability_class_after: game.playability_class,
      test_status: outcome.test_status
    });
  }

  testEntries.push({
    game_id: probe.game_id,
    port_index: probe.port_index,
    title,
    url: probe.url,
    test_status: outcome.test_status,
    verification_status_before: statusBefore,
    verification_status_after: statusAfter,
    playability_class_before: classBefore,
    playability_class_after: classAfter,
    classification_on_pass: probe.classification_on_pass,
    duration_ms: outcome.duration_ms,
    error: outcome.error,
    evidence: outcome.evidence
  });
}

await writeJson('catalog/games.json', { schema_version: '1.0.0', description: 'Canonical game records. One record is one game; alternate console releases live in platform_releases and alternate browser implementations live in web_ports. Unknown facts are null. verification_status is overwritten only from real Playwright test results; see validation/probes.json and validation/reports/.', games });

const metrics = computeMetrics({ games, platforms: platformsData.platforms, sources: sourcesData.sources, emulators: emulatorsData.emulators, cores: coresData.cores });
const passed = testEntries.filter((entry) => entry.test_status === 'passed').length;
const failed = testEntries.filter((entry) => entry.test_status !== 'passed' && entry.test_status !== 'missing').length;
const missing = testEntries.filter((entry) => entry.test_status === 'missing').length;

const probeTitles = new Set(probes.map((probe) => `${probe.game_id}::${probe.port_index}`));
const additionalTests = [...specByTitle.entries()]
  .filter(([title]) => !probeTitles.has(title))
  .map(([title, spec]) => {
    const outcome = getOutcome(spec);
    return { title, test_status: outcome?.test_status ?? 'unknown', duration_ms: outcome?.duration_ms ?? null, error: outcome?.error ?? null };
  });
const additionalPassed = additionalTests.filter((test) => test.test_status === 'passed').length;
const additionalFailed = additionalTests.filter((test) => test.test_status !== 'passed' && test.test_status !== 'missing').length;

const summary = {
  schema_version: '1.0.0',
  run: runMeta,
  results_file: 'validation/reports/playwright-results.json',
  results_available: Boolean(resultsFile),
  results_error: resultsError,
  test_totals: {
    probes: probes.length,
    passed,
    failed,
    missing,
    additional_playwright_tests: additionalTests.length,
    additional_passed: additionalPassed,
    additional_failed: additionalFailed,
    all_playwright_tests: probes.length + additionalTests.length,
    all_playwright_passed: passed + additionalPassed,
    all_playwright_failed: failed + additionalFailed + missing
  },
  additional_tests: additionalTests,
  status_updates: updates,
  catalog_after_run: {
    games_total: metrics.games.total,
    games_with_playable_web_port: metrics.games.with_playable_web_port,
    games_with_playable_with_user_files_web_port: metrics.games.with_playable_with_user_files_web_port,
    games_with_partial_web_port_only: metrics.games.with_partial_web_port_only,
    games_by_execution_status: metrics.games.by_execution_status,
    games_by_playability_class: metrics.games.by_playability_class,
    playability: metrics.playability,
    games_by_graphics_type: metrics.games.by_graphics_type,
    games_requiring_user_files: metrics.games.requiring_user_files,
    external_only_games: metrics.games.external_only,
    research_only_games: metrics.games.research_only,
    games_with_emulator_route: metrics.games.with_emulator_route,
    tested_games: metrics.games.tested,
    web_ports_total: metrics.web_ports.total,
    web_ports_by_status: metrics.web_ports.by_status,
    web_ports_by_playability_class: metrics.web_ports.by_playability_class,
    platforms_with_playable_browser_game: metrics.platforms.with_playable_browser_game,
    platforms_with_playable_browser_game_ids: Object.values(metrics.platforms.stats).filter((stats) => stats.browser_playable_games > 0).map((stats) => stats.id).sort(),
    sources_reviewed: metrics.sources.reviewed,
    sources_with_clear_license: metrics.sources.clear_license,
    games_with_open_license: metrics.games.open_license,
    games_with_partial_open_license: metrics.games.partial_open_license,
    emulators: metrics.emulators,
    cores: metrics.cores
  },
  tests: testEntries
};

await writeJson('validation/reports/latest-summary.json', summary);

const lines = [
  '# Latest Playwright verification summary',
  '',
  `- Run at: ${runMeta.run_at}`,
  `- Workflow run: ${runMeta.github_workflow ?? 'unknown'} #${runMeta.github_run_number ?? 'unknown'}`,
  `- Commit SHA: ${runMeta.github_sha ?? 'local'}`,
  `- Branch/ref: ${runMeta.github_ref_name ?? 'local'}`,
  `- Playwright report: \`validation/reports/playwright-results.json\``,
  `- Probes: ${probes.length} total, ${passed} passed, ${failed} failed, ${missing} missing`,
  `- Additional Playwright tests (for example BYO local import): ${additionalTests.length} total, ${additionalPassed} passed, ${additionalFailed} failed`,
  `- All Playwright tests: ${probes.length + additionalTests.length} total, ${passed + additionalPassed} passed, ${failed + additionalFailed + missing} failed/missing`,
  '',
  '| Game | Port | Test | Verification | Duration (ms) | URL |',
  '|---|---:|---|---|---:|---|',
  ...testEntries.map((entry) => `| ${entry.game_id} | ${entry.port_index} | ${entry.test_status} | ${entry.verification_status_after ?? 'n/a'} | ${entry.duration_ms ?? ''} | ${entry.url} |`),
  '',
  '## Additional Playwright tests',
  '',
  ...(additionalTests.length === 0 ? ['None.'] : additionalTests.map((test) => `- ${test.title} — ${test.test_status} (${test.duration_ms ?? 'n/a'} ms)${test.error ? `: ${test.error}` : ''}`)),
  '',
  '## Catalog counts after this run',
  '',
  `- Games: ${summary.catalog_after_run.games_total}`,
  `- Games with a PLAYABLE web port: ${summary.catalog_after_run.games_with_playable_web_port}`,
  `- Games with a PLAYABLE_WITH_USER_FILES web port: ${summary.catalog_after_run.games_with_playable_with_user_files_web_port}`,
  `- Games with PARTIALLY_PLAYABLE web port only: ${summary.catalog_after_run.games_with_partial_web_port_only}`,
  `- Games by playability class: \`${JSON.stringify(summary.catalog_after_run.games_by_playability_class)}\``,
  `- Web ports: ${summary.catalog_after_run.web_ports_total}`,
  `- Web port statuses: \`${JSON.stringify(summary.catalog_after_run.web_ports_by_status)}\``,
  `- Platforms with a PLAYABLE browser game: ${summary.catalog_after_run.platforms_with_playable_browser_game}`,
  `- Platform IDs with a PLAYABLE browser game: ${summary.catalog_after_run.platforms_with_playable_browser_game_ids.join(', ') || '(none)'}`,
  `- Sources reviewed: ${summary.catalog_after_run.sources_reviewed}`,
  `- Sources with clear license: ${summary.catalog_after_run.sources_with_clear_license}`,
  `- Games with OPEN_LICENSE legal_status: ${summary.catalog_after_run.games_with_open_license}`,
  `- Games with PARTIAL_OPEN_LICENSE legal_status: ${summary.catalog_after_run.games_with_partial_open_license}`,
  '',
  '## Failed or missing probes',
  '',
  ...(testEntries.filter((entry) => entry.test_status !== 'passed').length === 0
    ? ['None.']
    : testEntries.filter((entry) => entry.test_status !== 'passed').map((entry) => `- ${entry.game_id}::${entry.port_index} — ${entry.test_status}: ${entry.error ?? 'no error text'}`)),
  ''
];

await writeText('validation/reports/latest-summary.md', lines.join('\n'));

console.log(JSON.stringify({
  probes: probes.length,
  passed,
  failed,
  missing,
  status_updates: updates,
  catalog_after_run: summary.catalog_after_run
}, null, 2));

if (failed > 0) {
  console.error('One or more Playwright probes failed. The catalog in this workspace has marked failed web ports BROKEN; the workflow will not commit these status changes.');
}
