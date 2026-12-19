import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeJson, writeText, todayUTC, nowISO } from './lib.mjs';

async function optionalJson(relativePath) {
  try {
    return await readJson(relativePath);
  } catch {
    return null;
  }
}

function mdCell(value) {
  return String(value ?? '—')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim();
}

function increment(object, key) {
  const name = key === null || key === undefined ? 'null' : String(key);
  object[name] = (object[name] || 0) + 1;
}

function evidencePasses(evidence) {
  return Boolean(
    evidence &&
      evidence.passed === true &&
      evidence.non_blank === true &&
      evidence.screenshot_changed === true &&
      evidence.canvas_visible === true &&
      evidence.input_performed === true &&
      Array.isArray(evidence.page_errors) &&
      evidence.page_errors.length === 0
  );
}

function collectSpecs(suites, acc) {
  for (const suite of suites || []) {
    for (const spec of suite.specs || []) acc.push(spec);
    collectSpecs(suite.suites, acc);
  }
  return acc;
}

function summarizePlaywrightResults(playwrightResults) {
  if (!playwrightResults || !Array.isArray(playwrightResults.suites)) return null;
  const specs = collectSpecs(playwrightResults.suites, []);
  const runtimeSpecs = specs.filter((spec) => typeof spec.title === 'string' && spec.title.includes('::real-playability'));
  const shellSpecs = specs.filter((spec) => typeof spec.title === 'string' && spec.title.includes('::runtime-shell'));
  function summarize(list) {
    let passed = 0;
    let failed = 0;
    let skipped = 0;
    const titles = [];
    for (const spec of list) {
      const results = [];
      for (const testEntry of spec.tests || []) {
        for (const testResult of testEntry.results || []) results.push(testResult.status);
      }
      const statuses = results.length > 0 ? results : [spec.ok ? 'passed' : 'failed'];
      const failedHere = statuses.some((status) => status === 'failed' || status === 'timedOut' || status === 'interrupted');
      const skippedHere = statuses.every((status) => status === 'skipped');
      if (failedHere) {
        failed += 1;
        titles.push({ title: spec.title, status: statuses[0] || 'failed' });
      } else if (skippedHere) {
        skipped += 1;
      } else {
        passed += 1;
      }
    }
    return { total: list.length, passed: passed, failed: failed, skipped: skipped, failures: titles };
  }
  return {
    stats: playwrightResults.stats || null,
    real_playability: summarize(runtimeSpecs),
    runtime_shell: summarize(shellSpecs)
  };
}

const runtimeCatalog = await readJson('catalog/aaa-runtime.json');
const manifest = await optionalJson('catalog/aaa-discovery.json');
const verification = await optionalJson('validation/aaa-verification.json');
const playwrightResults = await optionalJson('validation/reports/playwright-results.json');

const manifestById = new Map((manifest?.games || []).map((entry) => [entry.id, entry]));
const verificationById = new Map((verification?.results || []).map((entry) => [entry.manifest_id, entry]));

const evidenceDirectoryRel = 'validation/reports/aaa-evidence';
const evidenceById = new Map();
try {
  const names = await fs.readdir(path.join(process.cwd(), evidenceDirectoryRel));
  for (const name of names) {
    if (!name.endsWith('.json')) continue;
    try {
      const parsed = JSON.parse(await fs.readFile(path.join(process.cwd(), evidenceDirectoryRel, name), 'utf8'));
      if (parsed && typeof parsed.game_id === 'string') evidenceById.set(parsed.game_id, parsed);
    } catch {
      // An unreadable evidence file is handled as missing evidence for its game.
    }
  }
} catch {
  // No evidence directory yet: every runtime stays at its declared status.
}

const errors = [];
if (!runtimeCatalog || runtimeCatalog.schema_version !== '1.0.0') errors.push('catalog/aaa-runtime.json must declare schema_version 1.0.0');
if (!Array.isArray(runtimeCatalog?.runtimes) || runtimeCatalog.runtimes.length === 0) errors.push('catalog/aaa-runtime.json must contain a non-empty runtimes array');

const seenIds = new Set();
for (const runtime of runtimeCatalog.runtimes || []) {
  const prefix = `aaa-runtime ${runtime?.id ?? '(missing id)'}`;
  if (!runtime || typeof runtime !== 'object') {
    errors.push('aaa-runtime entry must be an object');
    continue;
  }
  if (typeof runtime.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(runtime.id)) errors.push(`${prefix}: id is not kebab-case`);
  if (seenIds.has(runtime.id)) errors.push(`${prefix}: duplicate runtime id`);
  seenIds.add(runtime.id);
  if (typeof runtime.title !== 'string' || !runtime.title.trim()) errors.push(`${prefix}: title is required`);
  if (typeof runtime.runtime_url !== 'string' || !/^https?:\/\//.test(runtime.runtime_url)) errors.push(`${prefix}: runtime_url must be an http(s) URL`);
  if (!runtime.verify || typeof runtime.verify !== 'object') errors.push(`${prefix}: verify adapter configuration is required`);
  if (!manifestById.has(runtime.id)) errors.push(`${prefix}: no matching entry in catalog/aaa-discovery.json`);
}

if (errors.length > 0) {
  console.error(`AAA runtime build FAILED with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

const counts = {
  total: 0,
  by_status: {},
  by_declared_status: {},
  verified_playable: 0,
  verified_desktop: 0,
  verified_mobile: 0,
  evidence_found: 0,
  evidence_passed: 0,
  evidence_failed: 0,
  evidence_missing: 0,
  fps_reported: 0,
  storage_save_capability_recorded: 0
};

const runtimes = [];
for (const spec of runtimeCatalog.runtimes) {
  const manifestEntry = manifestById.get(spec.id) || null;
  const verificationEntry = verificationById.get(spec.id) || null;
  const evidence = evidenceById.get(spec.id) || null;
  const passed = evidencePasses(evidence);
  const declared = manifestEntry?.status || spec.declared_status || 'BROWSER_PORT';
  let effective = declared;
  if (passed) effective = 'PLAYABLE_VERIFIED';
  else if (declared === 'PLAYABLE_VERIFIED') effective = 'BROWSER_PORT';
  else if (verificationEntry?.effective_status && !passed) effective = verificationEntry.effective_status;
  const evidenceStatus = evidence ? (passed ? 'passed' : 'failed') : 'missing';
  const evidenceRel = evidence ? `${evidenceDirectoryRel}/${spec.id}.json` : null;
  const desktop = evidence?.desktop && typeof evidence.desktop === 'object' ? evidence.desktop : null;
  const mobile = evidence?.mobile && typeof evidence.mobile === 'object' ? evidence.mobile : null;
  const desktopPassed = Boolean(desktop && desktop.passed === true);
  const mobilePassed = Boolean(mobile && mobile.passed === true);
  const fpsDesktop = desktop?.fps || null;
  const fpsMobile = mobile?.fps || null;
  const storage = desktop?.storage || evidence?.storage || null;
  const manifestStatus = declared;
  const platforms = Array.isArray(manifestEntry?.platforms) ? manifestEntry.platforms : [];

  const entry = {
    id: spec.id,
    game_id: spec.game_id || spec.id,
    title: spec.title,
    franchise: manifestEntry?.franchise || null,
    year: manifestEntry?.year ?? null,
    platforms: platforms,
    original_platform: manifestEntry?.original_platform || null,
    runtime_kind: spec.runtime_kind,
    runtime_url: spec.runtime_url,
    start_url: spec.verify.start_url || spec.verify.url || spec.runtime_url,
    project: spec.project,
    project_url: spec.project_url || null,
    source_url: spec.source_url || null,
    source_repository: spec.source_repository || null,
    source_guide_url: spec.source_guide_url || null,
    source_notice_url: spec.source_notice_url || null,
    original_game_reference_url: spec.original_game_reference_url || null,
    engine: spec.engine,
    renderer: spec.renderer,
    license: spec.license,
    legal: spec.legal,
    maintenance: spec.maintenance,
    last_activity: spec.last_activity,
    needs_user_files: Boolean(spec.needs_user_files),
    embed_allowed: Boolean(spec.embed_allowed),
    embed_note: spec.embed_note || null,
    device_support: spec.device_support || {},
    controls: spec.controls || {},
    save: spec.save || {},
    loading: spec.loading || {},
    requirements: spec.requirements || [],
    limitations: spec.limitations || [],
    manifest_status: manifestStatus,
    declared_status: manifestStatus,
    effective_status: effective,
    runtime_strategy: verificationEntry?.runtime_strategy || (effective === 'PLAYABLE_VERIFIED' ? 'verified_browser_play' : 'browser_port'),
    evidence_file: evidenceRel,
    evidence_status: evidenceStatus,
    evidence_passed: evidence ? passed : null,
    evidence_failure_reason: evidence && !passed ? evidence.failure_reason || 'evidence did not meet the pass criteria' : null,
    verified_at: passed ? evidence.tested_at?.slice(0, 10) || todayUTC() : null,
    verified_at_iso: passed ? evidence.tested_at || null : null,
    verified_with: evidence?.verified_with || (evidence ? 'tests/aaa-real-playability.spec.mjs' : null),
    devices_verified: { desktop: passed && desktopPassed, mobile: passed && mobilePassed },
    desktop: desktop
      ? {
          passed: desktopPassed,
          duration_ms: desktop.duration_ms ?? null,
          viewport: desktop.viewport ?? null,
          input_method: desktop.input_method ?? null,
          input_clicks: desktop.input_clicks ?? 0,
          keys_pressed: desktop.keys_pressed ?? [],
          canvas_visible: desktop.canvas_visible ?? false,
          non_blank: desktop.non_blank ?? false,
          screenshot_changed: desktop.screenshot_changed ?? false,
          input_performed: desktop.input_performed ?? false,
          fps: fpsDesktop,
          stage: desktop.stage ?? null,
          storage: desktop.storage ?? null,
          page_errors: desktop.page_errors ?? [],
          failure_reason: desktop.failure_reason ?? null
        }
      : null,
    mobile: mobile
      ? {
          passed: mobilePassed,
          duration_ms: mobile.duration_ms ?? null,
          viewport: mobile.viewport ?? null,
          landscape_viewport: mobile.landscape_viewport ?? null,
          input_method: mobile.input_method ?? null,
          input_clicks: mobile.input_clicks ?? 0,
          keys_pressed: mobile.keys_pressed ?? [],
          canvas_visible: mobile.canvas_visible ?? false,
          non_blank: mobile.non_blank ?? false,
          screenshot_changed: mobile.screenshot_changed ?? false,
          input_performed: mobile.input_performed ?? false,
          fps: fpsMobile,
          stage: mobile.stage ?? null,
          storage: mobile.storage ?? null,
          page_errors: mobile.page_errors ?? [],
          failure_reason: mobile.failure_reason ?? null
        }
      : null,
    fps: { desktop: fpsDesktop, mobile: fpsMobile },
    storage: storage,
    save_runtime_shell_storage: storage ? Boolean(storage.localStorage) : null,
    expected_stage: spec.verify.stage || null,
    observed_stage: desktop?.stage || mobile?.stage || evidence?.stage || null,
    runtime_shell: {
      page: `runtime/player.html?game=${encodeURIComponent(spec.id)}`,
      mode: 'top_level_new_tab',
      launch_method: 'window.open(runtime_url, _blank)',
      saved_preference: 'localStorage aigameria.runtime.v1'
    }
  };

  runtimes.push(entry);
  counts.total += 1;
  increment(counts.by_status, effective);
  increment(counts.by_declared_status, manifestStatus);
  if (effective === 'PLAYABLE_VERIFIED') counts.verified_playable += 1;
  if (passed && desktopPassed) counts.verified_desktop += 1;
  if (passed && mobilePassed) counts.verified_mobile += 1;
  if (evidence) {
    counts.evidence_found += 1;
    if (passed) counts.evidence_passed += 1;
    else counts.evidence_failed += 1;
  } else {
    counts.evidence_missing += 1;
  }
  if ((fpsDesktop && fpsDesktop.fps) || (fpsMobile && fpsMobile.fps)) counts.fps_reported += 1;
  if (storage && storage.localStorage) counts.storage_save_capability_recorded += 1;
}

const playwrightSummary = summarizePlaywrightResults(playwrightResults);
const generatedAt = nowISO();
const apiData = {
  schema_version: '1.0.0',
  generated_at: generatedAt,
  generated_from: [
    'catalog/aaa-runtime.json',
    'catalog/aaa-discovery.json',
    'validation/aaa-verification.json',
    `${evidenceDirectoryRel}/<game_id>.json`,
    'validation/reports/playwright-results.json'
  ],
  description: runtimeCatalog.description,
  research_date: runtimeCatalog.research_date,
  verification_policy: runtimeCatalog.verification_policy,
  device_policy: runtimeCatalog.device_policy,
  legal_policy: runtimeCatalog.legal_policy,
  test_suite: 'tests/aaa-real-playability.spec.mjs',
  test_report: 'validation/reports/playwright-results.json',
  evidence_directory: evidenceDirectoryRel,
  counts: counts,
  playwright_results: playwrightSummary,
  runtimes: runtimes
};

await writeJson('api/v1/aaa-runtime.json', apiData);

const catalogJs = `/* Generated by scripts/build-aaa-runtime.mjs. Do not edit by hand. */\nwindow.AIGAMERIA_RUNTIME = ${JSON.stringify({
  schema_version: apiData.schema_version,
  generated_at: generatedAt,
  source: 'api/v1/aaa-runtime.json',
  description: apiData.description,
  device_policy: apiData.device_policy,
  verification_policy: apiData.verification_policy,
  legal_policy: apiData.legal_policy,
  counts: counts,
  runtimes: runtimes
}, null, 2)};\n`;
await writeText('runtime/catalog.js', catalogJs);

const indexData = await optionalJson('api/v1/index.json');
if (indexData) {
  indexData.endpoints = indexData.endpoints || {};
  indexData.endpoints.aaa_runtime = 'api/v1/aaa-runtime.json';
  indexData.generated_from = Array.isArray(indexData.generated_from) ? indexData.generated_from : [];
  for (const source of ['catalog/aaa-runtime.json', 'validation/aaa-verification.json', `${evidenceDirectoryRel}/<game_id>.json`]) {
    if (!indexData.generated_from.includes(source)) indexData.generated_from.push(source);
  }
  indexData.filters = indexData.filters || {};
  indexData.filters.aaa_runtime_status = 'api/v1/aaa-runtime.json runtimes[].effective_status';
  indexData.filters.aaa_runtime_kind = 'api/v1/aaa-runtime.json runtimes[].runtime_kind';
  indexData.notes = Array.isArray(indexData.notes) ? indexData.notes : [];
  const runtimeNote = 'api/v1/aaa-runtime.json is the real-playability runtime layer: each entry launches a legal top-level browser runtime and is PLAYABLE_VERIFIED only when desktop and mobile Playwright evidence passed.';
  if (!indexData.notes.includes(runtimeNote)) indexData.notes.push(runtimeNote);
  await writeJson('api/v1/index.json', indexData);
}

const statsData = await optionalJson('api/v1/stats.json');
if (statsData) {
  statsData.computed_from = Array.isArray(statsData.computed_from) ? statsData.computed_from : [];
  for (const source of ['catalog/aaa-runtime.json', 'validation/aaa-verification.json']) {
    if (!statsData.computed_from.includes(source)) statsData.computed_from.push(source);
  }
  statsData.aaa_runtime = {
    source_manifest: 'catalog/aaa-runtime.json',
    verification_file: 'validation/aaa-verification.json',
    api_file: 'api/v1/aaa-runtime.json',
    test_suite: 'tests/aaa-real-playability.spec.mjs',
    evidence_directory: evidenceDirectoryRel,
    counts: counts,
    playwright_results: playwrightSummary
  };
  await writeJson('api/v1/stats.json', statsData);
}

const runUrl = process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
  ? `${process.env.GITHUB_SERVER_URL || 'https://github.com'}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
  : null;
const runRef = process.env.GITHUB_SHA || null;

const lines = [];
lines.push('# AAA Real-Playability Expansion Report');
lines.push('');
lines.push(`- Generated at: ${todayUTC()} (${generatedAt})`);
lines.push('- Runtime catalog: `catalog/aaa-runtime.json`');
lines.push('- Machine-readable runtime API: `api/v1/aaa-runtime.json`');
lines.push('- Runtime shell: `runtime/index.html` and `runtime/player.html` (top-level new tab launcher)');
lines.push('- Verification overlay: `validation/aaa-verification.json`');
lines.push('- Real Playwright evidence: `validation/reports/aaa-evidence/<game_id>.json`');
lines.push('- Playwright test suite: `tests/aaa-real-playability.spec.mjs` and `tests/aaa-playwright.spec.mjs`');
lines.push(`- CI run: ${runUrl ? runUrl : 'not available in this local run'}`);
if (runRef) lines.push(`- Commit SHA: \`${runRef}\``);
lines.push('');
lines.push('## Summary');
lines.push('');
lines.push('| Metric | Count |');
lines.push('|---|---:|');
lines.push(`| Registered real-playability runtimes | ${counts.total} |`);
lines.push(`| Actual PLAYABLE_VERIFIED (desktop and mobile Playwright evidence passed) | ${counts.verified_playable} |`);
lines.push(`| Desktop runs passed | ${counts.verified_desktop} |`);
lines.push(`| Mobile runs passed | ${counts.verified_mobile} |`);
lines.push(`| Evidence files found | ${counts.evidence_found} |`);
lines.push(`| Evidence files passed | ${counts.evidence_passed} |`);
lines.push(`| Evidence files failed | ${counts.evidence_failed} |`);
lines.push(`| Evidence files missing | ${counts.evidence_missing} |`);
lines.push(`| Runtimes with measured FPS recorded | ${counts.fps_reported} |`);
lines.push(`| Runtimes with browser storage capability recorded | ${counts.storage_save_capability_recorded} |`);
lines.push('');
lines.push('The actual playable count is the number of runtimes whose `effective_status` is `PLAYABLE_VERIFIED`: the real runtime shell opened the game in a new top-level tab, the game canvas was visible and non-blank, real keyboard/mouse input on desktop and real touch input on a phone profile both caused a visible canvas change, a real game stage/map was entered, and no fatal page errors occurred.');
lines.push('');
lines.push('## Runtime verification table');
lines.push('');
lines.push('| Game | Declared | Effective | Runtime | Stage | Desktop | Mobile | FPS desktop | FPS mobile | Evidence |');
lines.push('|---|---|---|---|---|---|---|---|---|---|');
for (const entry of runtimes) {
  const stage = entry.observed_stage && entry.observed_stage.identifier
    ? `${entry.observed_stage.kind}: ${entry.observed_stage.identifier}`
    : entry.expected_stage
      ? `${entry.expected_stage.kind} (expected): ${entry.expected_stage.identifier}`
      : '—';
  const fpsD = entry.fps.desktop ? `${entry.fps.desktop.fps ?? '—'} fps (${entry.fps.desktop.frames ?? 0} frames)` : '—';
  const fpsM = entry.fps.mobile ? `${entry.fps.mobile.fps ?? '—'} fps (${entry.fps.mobile.frames ?? 0} frames)` : '—';
  const desktopState = entry.desktop ? (entry.desktop.passed ? 'passed' : 'failed') : 'missing';
  const mobileState = entry.mobile ? (entry.mobile.passed ? 'passed' : 'failed') : 'missing';
  lines.push(`| ${mdCell(entry.title)} | \`${entry.declared_status}\` | \`${entry.effective_status}\` | ${mdCell(entry.runtime_kind)} | ${mdCell(stage)} | ${desktopState} | ${mobileState} | ${mdCell(fpsD)} | ${mdCell(fpsM)} | ${mdCell(entry.evidence_file || 'missing')} |`);
}
lines.push('');
lines.push('## What was verified');
lines.push('');
const verifiedEntries = runtimes.filter((entry) => entry.effective_status === 'PLAYABLE_VERIFIED');
if (verifiedEntries.length === 0) {
  lines.push('No runtime has passing real Playwright evidence in this run. Every runtime keeps its declared discovery status; nothing is claimed as PLAYABLE_VERIFIED.');
} else {
  for (const entry of verifiedEntries) {
    lines.push(`### ${entry.title}`);
    lines.push('');
    lines.push(`- Runtime: ${entry.project} — ${entry.runtime_url}`);
    lines.push(`- Start URL used by the test: ${entry.start_url}`);
    lines.push(`- Source control permission: ${entry.source_repository || 'not applicable / unknown'}`);
    lines.push(`- Licence: ${entry.license}`);
    lines.push(`- Legal classification: ${entry.legal}`);
    lines.push(`- Entered stage: ${entry.observed_stage ? entry.observed_stage.kind + ' — ' + mdCell(entry.observed_stage.identifier) : 'recorded in evidence'}`);
    lines.push(`- Desktop run: ${entry.devices_verified.desktop ? 'passed' : 'failed'} (${entry.desktop?.viewport?.width ?? '?'}x${entry.desktop?.viewport?.height ?? '?'}, ${entry.desktop?.input_method || 'input'}, ${entry.desktop?.input_clicks ?? 0} clicks, keys: ${(entry.desktop?.keys_pressed || []).join(', ') || 'none'}, FPS ${entry.fps.desktop?.fps ?? 'not measured'}).`);
    lines.push(`- Mobile run: ${entry.devices_verified.mobile ? 'passed' : 'failed'} (${entry.mobile?.viewport?.width ?? '?'}x${entry.mobile?.viewport?.height ?? '?'} isMobile+hasTouch${entry.mobile?.landscape_viewport ? `, landscape ${entry.mobile.landscape_viewport.width}x${entry.mobile.landscape_viewport.height}` : ''}, ${entry.mobile?.input_method || 'input'}, ${entry.mobile?.input_clicks ?? 0} touches, input: ${(entry.mobile?.keys_pressed || []).join(', ') || 'none'}, FPS ${entry.fps.mobile?.fps ?? 'not measured'}).`);
    lines.push(`- Browser storage capability: localStorage=${entry.storage?.localStorage}, IndexedDB=${entry.storage?.indexedDB}, OPFS=${entry.storage?.opfs}, CacheStorage=${entry.storage?.cacheStorage}${entry.storage?.storage_estimate?.usage ? `, used ${mdCell(entry.storage.storage_estimate.usage)} bytes of ${mdCell(entry.storage.storage_estimate.quota)}` : ''}.`);
    lines.push(`- Save notes: ${entry.save?.description || '—'}`);
    lines.push('- Real in-level save/restore was not exercised by this Playwright run; save support is recorded from the project documentation and the launcher preference is stored in this browser only.');
    lines.push(`- Evidence file: \`${entry.evidence_file}\``);
    lines.push('');
  }
}
lines.push('## FPS and device notes');
lines.push('');
lines.push('- FPS is measured with real `requestAnimationFrame` callbacks in the game page after gameplay input; it is the browser page frame cadence, not the engine\'s internal tick rate.');
lines.push('- CI Chromium uses SwiftShader/software WebGL unless a GPU is available, so CI FPS is a lower bound for software rendering and is reported honestly rather than as hardware performance.');
lines.push('- Desktop uses mouse/keyboard input; mobile uses a phone profile (390x844, isMobile, hasTouch, touch input). Landscape-only projects are switched to an 844x390 phone viewport after load.');
lines.push('');
lines.push('## Failures, limitations and legal boundaries');
lines.push('');
const failedEntries = runtimes.filter((entry) => entry.evidence_status === 'failed');
if (failedEntries.length > 0) {
  lines.push('Failed evidence in this run:');
  for (const entry of failedEntries) {
    lines.push(`- ${entry.title}: ${mdCell(entry.evidence_failure_reason || 'evidence did not meet the pass criteria')} (desktop: ${entry.desktop?.failure_reason || (entry.desktop ? 'passed' : 'missing')}; mobile: ${entry.mobile?.failure_reason || (entry.mobile ? 'passed' : 'missing')}).`);
  }
} else {
  lines.push('No runtime evidence file failed in this run.');
}
const missingEntries = runtimes.filter((entry) => entry.evidence_status === 'missing');
if (missingEntries.length > 0) {
  lines.push(`Missing evidence (keeping the declared status): ${missingEntries.map((entry) => entry.title).join(', ')}.`);
}
lines.push('- All five new runtime targets are fan projects or fan reimplementations. They are not official ports and are not affiliated with the original rights holders.');
lines.push('- The Max Payne targets are statically recompiled PC game code; the port source is MIT-licensed but original retail game data is served from the project domains and its rights status is covered by the project notice, not by this archive.');
lines.push('- The Unreal Tournament targets are Unreal Engine WebAssembly fan projects; Unreal Engine and the game maps/mods remain property of Epic Games and their respective authors. The launcher downloads game data into this browser\'s storage; AIGAMERIA stores no game data.');
lines.push('- PrinceJS is an open-source HTML5/JavaScript reimplementation (Unlicense for its code); original MS-DOS assets and trademarks remain with their rights holders.');
lines.push('- No ROM, ISO, BIOS, cover or copyrighted screenshot is stored in this repository. Test screenshots are attached to Playwright test artifacts only, not committed; evidence JSON files store pixel statistics, device results, FPS and log excerpts.');
lines.push('- Existing Quake and Quake II verification targets from the previous mission are unchanged; their evidence files remain in `validation/reports/aaa-evidence/`.');
lines.push('');
lines.push('## Official sources and runtimes');
lines.push('');
lines.push('| Game | Runtime URL | Official project / guide | Source repository | Original game reference |');
lines.push('|---|---|---|---|---|');
for (const entry of runtimes) {
  const project = [entry.project_url || entry.source_url, entry.source_guide_url, entry.source_notice_url].filter(Boolean).filter((value, index, array) => array.indexOf(value) === index).join(' ; ');
  lines.push(`| ${mdCell(entry.title)} | ${mdCell(entry.runtime_url)} | ${mdCell(project || '—')} | ${mdCell(entry.source_repository || '—')} | ${mdCell(entry.original_game_reference_url || '—')} |`);
}
lines.push('');
lines.push('## Playwright results file');
lines.push('');
if (playwrightSummary) {
  const real = playwrightSummary.real_playability;
  const shell = playwrightSummary.runtime_shell;
  lines.push(`- Real playability specs: ${real.total} total, ${real.passed} passed, ${real.failed} failed, ${real.skipped} skipped.`);
  lines.push(`- Runtime shell specs: ${shell.total} total, ${shell.passed} passed, ${shell.failed} failed, ${shell.skipped} skipped.`);
  if (real.failures.length > 0) {
    for (const failure of real.failures) lines.push(`  - ${mdCell(failure.title)}: ${mdCell(failure.status)}`);
  }
  lines.push('- Machine-readable summary: `validation/reports/playwright-results.json` and `api/v1/aaa-runtime.json` (`playwright_results`).');
} else {
  lines.push('- `validation/reports/playwright-results.json` was not available when this report was generated; the evidence files in `validation/reports/aaa-evidence/` are authoritative.');
}
lines.push('');

await writeText('validation/reports/AAA-REAL-PLAYABILITY-REPORT.md', lines.join('\n'));

console.log(JSON.stringify({
  report: 'validation/reports/AAA-REAL-PLAYABILITY-REPORT.md',
  api: 'api/v1/aaa-runtime.json',
  catalog_js: 'runtime/catalog.js',
  counts: counts,
  playwright_results: playwrightSummary ? { real_playability: playwrightSummary.real_playability, runtime_shell: playwrightSummary.runtime_shell } : null
}, null, 2));
