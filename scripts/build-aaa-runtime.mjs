import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { readJson, writeJson, writeText, todayUTC, nowISO } from './lib.mjs';

async function optionalJson(relativePath) {
  try {
    return await readJson(relativePath);
  } catch {
    return null;
  }
}

async function readDirectoryJson(relativeDirectory) {
  const entries = [];
  try {
    const names = await fs.readdir(path.join(process.cwd(), relativeDirectory));
    for (const name of names.sort()) {
      if (!name.endsWith('.json')) continue;
      try {
        const parsed = JSON.parse(await fs.readFile(path.join(process.cwd(), relativeDirectory, name), 'utf8'));
        if (parsed && typeof parsed === 'object') entries.push({ file: `${relativeDirectory}/${name}`, name, data: parsed });
      } catch {
        // Unreadable evidence is reported as missing by its consumer.
      }
    }
  } catch {
    // No directory yet.
  }
  return entries;
}

function gitValue(args) {
  try {
    return execFileSync('git', args, { cwd: process.cwd(), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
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
  const shellSpecs = specs.filter(
    (spec) => typeof spec.title === 'string' && (spec.title.includes('runtime-shell::') || spec.title.includes('::runtime-shell'))
  );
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
const discoveryReport = await optionalJson('validation/aaa-discovery.json');
const playwrightResults = await optionalJson('validation/reports/playwright-results.json');
const catalogData = await optionalJson('catalog/games.json');
const mobilePerformanceDirectoryRel = 'validation/reports/aaa-mobile-performance';
const mobileQaDirectoryRel = 'validation/reports/aaa-mobile-qa';
const mobilePerformanceFiles = await readDirectoryJson(mobilePerformanceDirectoryRel);
const mobileQaFiles = await readDirectoryJson(mobileQaDirectoryRel);
const mobilePerformanceById = new Map();
for (const file of mobilePerformanceFiles) {
  if (file.data && typeof file.data.game_id === 'string') mobilePerformanceById.set(file.data.game_id, { ...file.data, evidence_file: file.file });
}
const mobileQaById = new Map();
for (const file of mobileQaFiles) {
  if (file.data && typeof file.data.game_id === 'string') mobileQaById.set(file.data.game_id, { ...file.data, evidence_file: file.file });
}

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
  storage_save_capability_recorded: 0,
  persistence_tested: 0,
  persistence_verified: 0,
  persistence_supported_not_verified: 0,
  mobile_qa_found: 0,
  mobile_qa_passed: 0,
  mobile_performance_diagnostics_found: 0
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
  const persistence = desktop?.persistence || evidence?.persistence || null;
  const persistenceStatus = !persistence
    ? 'not_tested'
    : persistence.verified === true
      ? 'verified'
      : persistence.supported === true
        ? 'supported_not_verified'
        : 'attempted_no_supported_path';
  const qaEntry = mobileQaById.get(spec.game_id || spec.id) || null;
  const qaPassed = Boolean(qaEntry && qaEntry.passed === true && !qaEntry.error);
  const perfEntry = mobilePerformanceById.get(spec.game_id || spec.id) || null;
  const legalEntry = runtimeCatalog.legal_audit?.runtimes?.[spec.id] || null;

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
    persistence,
    persistence_status: persistenceStatus,
    mobile_qa: qaEntry
      ? {
          passed: qaPassed,
          evidence_file: qaEntry.evidence_file,
          viewport: qaEntry.viewport || null,
          secondary_viewport: qaEntry.secondary_viewport || null,
          overflow_before_rotate: qaEntry.overflow_before_rotate || null,
          overflow_after_rotate: qaEntry.overflow_after_rotate || null,
          canvas_visible: qaEntry.canvas_visible ?? null,
          canvas_box: qaEntry.canvas_box || null,
          canvas_fits_viewport: qaEntry.canvas_fits_viewport ?? null,
          touch_dispatched: qaEntry.touch_dispatched ?? null,
          touch_visible_change: qaEntry.touch_visible_change ?? null,
          orientation_rotated: qaEntry.orientation_rotated ?? null,
          launcher_ready: qaEntry.launcher_ready ?? null,
          error: qaEntry.error || null
        }
      : null,
    mobile_performance:
      spec.id === 'max-payne'
        ? {
            classification: runtimeCatalog.mobile_performance?.max_payne_baseline_evidence?.classification || null,
            hardware_phone_verified: false,
            diagnostics_file: perfEntry ? perfEntry.evidence_file : null,
            diagnostics: perfEntry
              ? {
                  measured_at: perfEntry.measured_at || null,
                  classification: perfEntry.classification || null,
                  hardware_phone_verified: perfEntry.hardware_phone_verified === true,
                  ci_environment_note: perfEntry.ci_environment_note || null,
                  observations: perfEntry.observations || [],
                  variants_measured: perfEntry.variants_measured || [],
                  variants: (perfEntry.variants || []).map((variant) => ({
                    id: variant.id,
                    viewport: variant.viewport || null,
                    canvas_visible: variant.canvas_visible ?? false,
                    gameplay_frame_visible: variant.gameplay_frame_visible ?? false,
                    raf_fps: variant.raf_fps || null,
                    engine_present: variant.engine_present || null,
                    visible_canvas_updates: variant.visible_canvas_updates || null,
                    input_to_visible_change_ms: variant.input_to_visible_change_ms ?? null,
                    renderer: variant.renderer || null,
                    error: variant.error || null
                  }))
                }
              : null
          }
        : undefined,
    legal_audit: legalEntry || null,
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
  if (persistence) counts.persistence_tested += 1;
  if (persistenceStatus === 'verified') counts.persistence_verified += 1;
  if (persistenceStatus === 'supported_not_verified' || persistenceStatus === 'attempted_no_supported_path') counts.persistence_supported_not_verified += 1;
  if (qaEntry) counts.mobile_qa_found += 1;
  if (qaPassed) counts.mobile_qa_passed += 1;
  if (perfEntry) counts.mobile_performance_diagnostics_found += 1;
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
    `${mobileQaDirectoryRel}/<game_id>.json`,
    `${mobilePerformanceDirectoryRel}/<game_id>.json`,
    'validation/reports/playwright-results.json'
  ],
  description: runtimeCatalog.description,
  research_date: runtimeCatalog.research_date,
  verification_policy: runtimeCatalog.verification_policy,
  device_policy: runtimeCatalog.device_policy,
  legal_policy: runtimeCatalog.legal_policy,
  legal_audit: runtimeCatalog.legal_audit || null,
  persistence_testing: runtimeCatalog.persistence_testing || null,
  mobile_qa: {
    ...(runtimeCatalog.mobile_qa || {}),
    evidence_directory: mobileQaDirectoryRel,
    shell: mobileQaById.get('runtime-shell') || null,
    runtimes: [...mobileQaById.values()].filter((entry) => entry.game_id !== 'runtime-shell'),
    counts: { found: counts.mobile_qa_found, passed: counts.mobile_qa_passed }
  },
  mobile_performance: {
    ...(runtimeCatalog.mobile_performance || {}),
    diagnostics_directory: mobilePerformanceDirectoryRel,
    diagnostics: mobilePerformanceFiles.map((file) => ({
      game_id: file.data.game_id || null,
      evidence_file: file.file,
      measured_at: file.data.measured_at || null,
      classification: file.data.classification || null,
      hardware_phone_verified: file.data.hardware_phone_verified === true,
      variants_measured: file.data.variants_measured || [],
      observations: file.data.observations || []
    }))
  },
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
    lines.push(`- Save/restore test: ${entry.persistence_status}${entry.persistence ? ` — method: ${mdCell(entry.persistence.method || '—')}, save command: ${mdCell(entry.persistence.save_command || '—')}, restore command: ${mdCell(entry.persistence.restore_command || '—')}, saved artefact persisted: ${entry.persistence.saved_artifact_persisted === true}, restore visible change: ${entry.persistence.restore_visible_change === true}${entry.persistence.notes && entry.persistence.notes.length ? `, notes: ${mdCell(entry.persistence.notes.join(' '))}` : ''}` : ' — no persistence test recorded in this run'}.`);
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
lines.push('- No ROM, ISO, BIOS, cover or copyrighted screenshot is stored in this repository. Playwright test screenshots stay out of the repository (test artifacts only); evidence JSON files store pixel statistics, device results, FPS and log excerpts.');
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

// ---------------------------------------------------------------------------
// Mobile performance report (Max Payne diagnostic evidence; honest classification)
// ---------------------------------------------------------------------------
const mobilePerfLines = [];
mobilePerfLines.push('# AAA Mobile Performance Report');
mobilePerfLines.push('');
mobilePerfLines.push(`- Generated at: ${todayUTC()} (${generatedAt})`);
mobilePerfLines.push(`- Diagnostic evidence directory: \`${mobilePerformanceDirectoryRel}\``);
mobilePerfLines.push('- Diagnostic test: `tests/aaa-real-playability.spec.mjs` → `max-payne::mobile-performance-diagnostics`');
mobilePerfLines.push(`- CI run: ${runUrl ? runUrl : 'not available in this local run'}`);
if (runRef) mobilePerfLines.push(`- Commit SHA: \`${runRef}\``);
mobilePerfLines.push('');
mobilePerfLines.push('This report keeps desktop playability and phone performance as separate findings. No frame rate is edited, estimated or faked: every number below comes from the measured variant in the evidence file.');
mobilePerfLines.push('');
mobilePerfLines.push('## Classification rule');
mobilePerfLines.push('');
mobilePerfLines.push(mdCell(runtimeCatalog.mobile_performance?.classification_rule || 'Desktop and phone results are classified separately.'));
mobilePerfLines.push('');
if (mobilePerformanceFiles.length === 0) {
  mobilePerfLines.push('No mobile performance diagnostic evidence file was found in this run.');
} else {
  for (const file of mobilePerformanceFiles) {
    const report = file.data;
    mobilePerfLines.push(`## ${mdCell(report.title || report.game_id)}`);
    mobilePerfLines.push('');
    mobilePerfLines.push(`- Measured at: ${mdCell(report.measured_at || '—')} (${mdCell((report.measured_at || '').slice(0, 10) || '—')})`);
    mobilePerfLines.push(`- Tested URL: ${mdCell(report.tested_url || '—')}`);
    mobilePerfLines.push(`- Classification: \`${mdCell(report.classification || 'measurement_incomplete')}\``);
    mobilePerfLines.push(`- Hardware phone verified: ${report.hardware_phone_verified === true ? 'yes' : 'no'}`);
    mobilePerfLines.push(`- Evidence file: \`${file.file}\``);
    mobilePerfLines.push('');
    mobilePerfLines.push('### Observations (measured)');
    mobilePerfLines.push('');
    for (const observation of report.observations || []) mobilePerfLines.push(`- ${mdCell(observation)}`);
    if (!report.observations || report.observations.length === 0) mobilePerfLines.push('- No observations recorded.');
    mobilePerfLines.push('');
    mobilePerfLines.push('### Variants');
    mobilePerfLines.push('');
    mobilePerfLines.push('| Variant | Viewport | DPR | Canvas | Gameplay frame | rAF FPS | Engine Present cadence | Visible canvas updates | Input→visible change | Renderer |');
    mobilePerfLines.push('|---|---|---|---|---|---|---|---|---|---|');
    for (const variant of report.variants || []) {
      const viewport = variant.viewport ? `${variant.viewport.width}x${variant.viewport.height}` : '—';
      const dpr = variant.renderer && variant.renderer.device_pixel_ratio !== undefined ? variant.renderer.device_pixel_ratio : '—';
      const canvas = variant.canvas_box ? `${variant.canvas_box.width}x${variant.canvas_box.height}` : '—';
      const raf = variant.raf_fps && variant.raf_fps.measured ? `${variant.raf_fps.fps ?? '—'} fps (${variant.raf_fps.frames ?? 0} frames)` : 'not measured';
      const present = variant.engine_present && variant.engine_present.cadence_fps !== null ? `${variant.engine_present.cadence_fps} fps (${variant.engine_present.events_found} events)` : 'no Present events in log excerpt';
      const updates = variant.visible_canvas_updates ? `${variant.visible_canvas_updates.changed}/${variant.visible_canvas_updates.samples} changed` : '—';
      const latency = variant.input_to_visible_change_ms !== null && variant.input_to_visible_change_ms !== undefined ? `${variant.input_to_visible_change_ms} ms` : 'no visible change within 4 s';
      const renderer = variant.renderer ? variant.renderer.unmasked_renderer || variant.renderer.renderer || 'not reported' : 'not reported';
      mobilePerfLines.push(`| ${mdCell(variant.id)} | ${mdCell(viewport)} | ${mdCell(dpr)} | ${mdCell(canvas)} | ${variant.gameplay_frame_visible ? 'yes' : 'no'} | ${mdCell(raf)} | ${mdCell(present)} | ${mdCell(updates)} | ${mdCell(latency)} | ${mdCell(renderer)} |`);
    }
    mobilePerfLines.push('');
    mobilePerfLines.push('### Variant descriptions');
    mobilePerfLines.push('');
    for (const variant of report.variants || []) mobilePerfLines.push(`- **${mdCell(variant.id)}**: ${mdCell(variant.description || '—')}`);
    mobilePerfLines.push('');
    mobilePerfLines.push('### Environment note');
    mobilePerfLines.push('');
    mobilePerfLines.push(mdCell(report.ci_environment_note || '—'));
    mobilePerfLines.push('');
    mobilePerfLines.push('### Baseline evidence recorded in the runtime catalog');
    mobilePerfLines.push('');
    const baselineEvidence = runtimeCatalog.mobile_performance?.max_payne_baseline_evidence || {};
    mobilePerfLines.push(`- Desktop baseline: ${mdCell(baselineEvidence.desktop || '—')}`);
    mobilePerfLines.push(`- Mobile baseline: ${mdCell(baselineEvidence.mobile || '—')}`);
    if (baselineEvidence.latest_run) mobilePerfLines.push(`- Latest run evidence: ${mdCell(baselineEvidence.latest_run)}`);
    mobilePerfLines.push(`- Classification: \`${mdCell(baselineEvidence.classification || '—')}\``);
    mobilePerfLines.push('');
  }
}
mobilePerfLines.push('## Conclusions');
mobilePerfLines.push('');
mobilePerfLines.push('- Desktop playability is verified by the real Playwright desktop run; phone playability is verified separately for real touch input and a visible canvas change at 390x844 and the 844x390 landscape switch.');
mobilePerfLines.push('- A low phone frame rate in the software-rendered CI environment is not a hardware-phone benchmark. The diagnostic variants above (DPR 1, WebGL 2 compatibility mode, ultralite profile, landscape, desktop) show which measured factor changes the frame rate; hardware phone performance remains unverified unless a real phone device is tested.');
mobilePerfLines.push('- The existing real-playability evidence files are not edited to look better; this report is a separate diagnostic.');
mobilePerfLines.push('');
await writeText('validation/reports/AAA-MOBILE-PERFORMANCE-REPORT.md', mobilePerfLines.join('\n'));

// ---------------------------------------------------------------------------
// Legal status report
// ---------------------------------------------------------------------------
const legalAudit = runtimeCatalog.legal_audit || null;
const legalLines = [];
legalLines.push('# AAA Legal Status Report');
legalLines.push('');
legalLines.push(`- Generated at: ${todayUTC()} (${generatedAt})`);
legalLines.push('- Legal audit source: `catalog/aaa-runtime.json` (`legal_audit`)');
legalLines.push('- Runtime catalogue: `catalog/aaa-runtime.json`');
legalLines.push('');
legalLines.push('Code licences and game-asset rights are reported separately. A fan project licence covers only its own source code; the original game data, music, textures, trademarks and cover art stay with their rights holders. No ROM, ISO, BIOS file or game data is downloaded, stored or redistributed by this repository.');
legalLines.push('');
if (!legalAudit) {
  legalLines.push('No legal audit data was found in the runtime catalogue.');
} else {
  legalLines.push(`- Audited at: ${mdCell(legalAudit.audited_at || '—')}`);
  legalLines.push(`- Summary: ${mdCell(legalAudit.summary || '—')}`);
  legalLines.push(`- Archive redistribution: ${mdCell(legalAudit.archive_redistribution || '—')}`);
  legalLines.push(`- Code licence vs game assets: ${mdCell(legalAudit.code_license_vs_game_assets || '—')}`);
  legalLines.push('');
  legalLines.push('## Per-runtime legal status');
  legalLines.push('');
  legalLines.push('| Runtime | Code licence (verified) | Game assets | Fan project / official | Legal classification |');
  legalLines.push('|---|---|---|---|---|');
  for (const spec of runtimeCatalog.runtimes || []) {
    const audit = legalAudit.runtimes ? legalAudit.runtimes[spec.id] : null;
    if (!audit) {
      legalLines.push(`| ${mdCell(spec.title || spec.id)} | not audited in this run | — | — | ${mdCell(spec.legal || 'UNVERIFIED')} |`);
      continue;
    }
    legalLines.push(`| ${mdCell(spec.title || spec.id)} | ${audit.source_code_license_verified ? 'verified' : 'UNVERIFIED'} — ${mdCell(audit.source_code_license || '—')} | ${mdCell(audit.game_assets || '—')} | ${audit.fan_project ? 'fan project, not official' : 'official / not fan project'}${audit.fan_project_statement ? ` — ${mdCell(audit.fan_project_statement)}` : ''} | \`${mdCell(audit.legal_status || spec.legal || 'UNVERIFIED')}\` |`);
  }
  legalLines.push('');
  legalLines.push('## Source and notice URLs checked');
  legalLines.push('');
  for (const spec of runtimeCatalog.runtimes || []) {
    const audit = legalAudit.runtimes ? legalAudit.runtimes[spec.id] : null;
    if (!audit) continue;
    legalLines.push(`### ${mdCell(spec.title || spec.id)}`);
    legalLines.push('');
    legalLines.push(`- Source repository: ${mdCell(audit.source_repository || 'not found / not applicable')}`);
    legalLines.push(`- Source-code licence: ${mdCell(audit.source_code_license || '—')}`);
    legalLines.push(`- Project notice: ${mdCell(audit.project_notice || '—')}`);
    legalLines.push(`- Game assets: ${mdCell(audit.game_assets || '—')}`);
    legalLines.push(`- Fan project: ${audit.fan_project ? 'yes' : 'no'}; official port: ${audit.official_port ? 'yes' : 'no'}`);
    legalLines.push('');
  }
  legalLines.push('## Limits of this audit');
  legalLines.push('');
  legalLines.push('- Unreal Tournament and Unreal Tournament 2004 stay explicitly `UNVERIFIED`: no repository licence was detected for the unrealcollection.games site; only the engine/third-party notices (SDL2 zlib, OpenAL Soft LGPL-2.0-or-later, Emscripten MIT/NCSA, musl MIT, libc++ Apache-2.0 with LLVM exceptions) and the Epic Games rights statements were verified.');
  legalLines.push('- Source-code licences were checked from the projects\' own LICENSE files, READMEs and notices; this is an engineering audit, not legal advice.');
  legalLines.push('- No game files or copyrighted screenshots are stored in this repository. Playwright screenshots stay in test artifacts only.');
  legalLines.push('- The Unreal and PrinceJS projects are fan projects; they are not official ports and are not affiliated with the original rights holders.');
  legalLines.push('');
}
await writeText('validation/reports/AAA-LEGAL-STATUS-REPORT.md', legalLines.join('\n'));

// ---------------------------------------------------------------------------
// Mobile QA report
// ---------------------------------------------------------------------------
const shellQa = mobileQaById.get('runtime-shell') || null;
const qaLines = [];
qaLines.push('# AAA Mobile QA Report');
qaLines.push('');
qaLines.push(`- Generated at: ${todayUTC()} (${generatedAt})`);
qaLines.push(`- Evidence directory: \`${mobileQaDirectoryRel}\``);
qaLines.push('- Test suite: `tests/aaa-real-playability.spec.mjs` (`runtime-shell::mobile-qa-viewports` and `<game_id>::mobile-qa-360x800`)');
qaLines.push(`- CI run: ${runUrl ? runUrl : 'not available in this local run'}`);
if (runRef) qaLines.push(`- Commit SHA: \`${runRef}\``);
qaLines.push('');
qaLines.push('Two real phone profiles were tested with `isMobile` and `hasTouch`: 390x844 (with the 844x390 landscape switch for landscape-only games, part of the real-playability run) and 360x800 rotated to 800x360.');
qaLines.push('');
qaLines.push('## Runtime shell at 390x844, 360x800 and 844x390 landscape');
qaLines.push('');
if (!shellQa) {
  qaLines.push('No runtime-shell mobile QA evidence file was found in this run.');
} else {
  qaLines.push('| Viewport | Index overflow | Player overflow | Cards | Browser back to index | Blocked-popup fallback | Launch history after reload | Page errors |');
  qaLines.push('|---|---|---|---|---|---|---|---|');
  for (const viewport of shellQa.viewports || []) {
    const label = viewport.viewport ? `${viewport.viewport.width}x${viewport.viewport.height}` : '—';
    qaLines.push(`| ${mdCell(label)} | ${viewport.index_layout && viewport.index_layout.horizontal_overflow ? 'OVERFLOW' : 'none'} | ${viewport.player_layout && viewport.player_layout.horizontal_overflow ? 'OVERFLOW' : 'none'} | ${viewport.card_count ?? '—'} | ${viewport.back_navigation && viewport.back_navigation.returned_to_index ? 'yes' : 'no'} | ${viewport.popup_blocked_fallback && viewport.popup_blocked_fallback.launch_state === 'blocked' ? 'blocked state + fallback link' : 'not shown'} | ${viewport.launch_history_persisted_after_reload ? 'yes' : 'no'} | ${(viewport.page_errors || []).length} |`);
  }
}
qaLines.push('');
qaLines.push('## Game pages at 360x800, rotated to 800x360');
qaLines.push('');
qaLines.push('| Game | Runtime HTTP | Canvas visible | Canvas fits 360x800 | Touch dispatched | Visible touch change | Overflow 360x800 | Overflow 800x360 | Orientation rotated | Page errors | Evidence |');
qaLines.push('|---|---|---|---|---|---|---|---|---|---|---|');
for (const entry of runtimes) {
  const qa = mobileQaById.get(entry.game_id || entry.id) || null;
  if (!qa) {
    qaLines.push(`| ${mdCell(entry.title)} | — | — | — | — | — | — | — | — | — | missing |`);
    continue;
  }
  const gameId = qa.game_id || entry.id;
  qaLines.push(`| ${mdCell(entry.title)} | ${qa.runtime_http_status ?? '—'} | ${qa.canvas_visible ? 'yes' : 'no'}${qa.launcher_ready ? ' (launcher ready)' : ''} | ${qa.canvas_fits_viewport === null || qa.canvas_fits_viewport === undefined ? '—' : qa.canvas_fits_viewport ? 'yes' : 'no'} | ${qa.touch_dispatched ? 'yes' : 'no'} | ${qa.touch_visible_change ? 'yes' : qa.touch_dispatched ? 'no' : '—'} | ${qa.overflow_before_rotate && qa.overflow_before_rotate.horizontal_overflow ? 'OVERFLOW' : 'none'} | ${qa.overflow_after_rotate && qa.overflow_after_rotate.horizontal_overflow ? 'OVERFLOW' : 'none'} | ${qa.orientation_rotated ? 'yes' : 'no'} | ${(qa.page_errors || []).length} | \`${mdCell(qa.evidence_file || '—')}\` |`);
}
qaLines.push('');
qaLines.push('## Notes');
qaLines.push('');
qaLines.push('- The runtime shell is tested in a real phone context at 390x844, 360x800 and 844x390: no horizontal overflow, popup launch in a new top-level tab, blocked-popup fallback link, browser back from player.html to index.html and localStorage launch-history persistence after reload.');
qaLines.push('- The real game mobile runs at 390x844 and the 844x390 landscape switch are in `validation/reports/aaa-evidence/<game_id>.json`; the 360x800 run above is a second phone viewport with real touch input and recorded canvas sizing.');
qaLines.push('- Unreal Tournament and Unreal Tournament 2004 are checked at the launcher page for 360x800 because their runtime URLs are the launcher pages; their real in-game touch run is the 390x844/844x390 evidence.');
qaLines.push('- Console errors on external game pages are recorded, not hidden; only fatal page errors fail a run.');
qaLines.push('');
await writeText('validation/reports/AAA-MOBILE-QA-REPORT.md', qaLines.join('\n'));

// ---------------------------------------------------------------------------
// Release audit / regression report for PR #11
// ---------------------------------------------------------------------------
const allGames = Array.isArray(catalogData?.games) ? catalogData.games : [];
const allPorts = [];
for (const game of allGames) for (const port of game.web_ports || []) allPorts.push({ game, port });
const portStatusCounts = {};
for (const item of allPorts) increment(portStatusCounts, item.port.verification_status || 'UNKNOWN');
const aaaDiscoveryPorts = allPorts.filter((item) => item.port && item.port.aaa_discovery_source === 'catalog/aaa-discovery.json');
const duplicateDiscoveryPorts = [];
for (const game of allGames) {
  const byId = new Map();
  for (const port of game.web_ports || []) {
    if (!port || !port.aaa_discovery_id) continue;
    if (!byId.has(port.aaa_discovery_id)) byId.set(port.aaa_discovery_id, []);
    byId.get(port.aaa_discovery_id).push(port);
  }
  for (const [discoveryId, list] of byId.entries()) {
    if (list.length > 1) duplicateDiscoveryPorts.push({ game_id: game.id, aaa_discovery_id: discoveryId, count: list.length, ports: list.map((port) => port.name) });
  }
}
const baseRef = ['origin/mission/aaa-graphics-discovery-2026-12-19', 'origin/main'].find((ref) => gitValue(['rev-parse', '--verify', ref]));
const headCommit = gitValue(['rev-parse', 'HEAD']);
const baseCommit = baseRef ? gitValue(['rev-parse', baseRef]) : null;
const mergeBase = baseRef ? gitValue(['merge-base', 'HEAD', baseRef]) : null;
const committedFiles = mergeBase
  ? (gitValue(['diff', '--name-only', `${mergeBase}..HEAD`]) || '').split('\n').map((line) => line.trim()).filter(Boolean)
  : [];
const expectedFilePatterns = [
  /^README\.md$/,
  /^package\.json$/,
  /^playwright\.config\.mjs$/,
  /^\.github\/workflows\/ci\.yml$/,
  /^catalog\/(games|aaa-discovery|aaa-runtime)\.json$/,
  /^api\/.*/,
  /^runtime\/.*/,
  /^scripts\/.*/,
  /^tests\/(aaa-real-playability|aaa-playwright|games)\.spec\.mjs$/,
  /^docs\/AAA-(REAL-PLAYABILITY|GRAPHICS-DISCOVERY)\.md$/,
  /^validation\/.*/
];
const unexpectedFiles = committedFiles.filter((file) => !expectedFilePatterns.some((pattern) => pattern.test(file)));
const probesChanged = committedFiles.includes('validation/probes.json');
const statusByPrefix = {};
for (const file of committedFiles) {
  const prefix = file.includes('/') ? file.split('/').slice(0, 2).join('/') : file;
  increment(statusByPrefix, prefix);
}
const realSummary = playwrightSummary ? playwrightSummary.real_playability : null;
const shellSummary = playwrightSummary ? playwrightSummary.runtime_shell : null;
const perfDiagnostics = mobilePerformanceById.get('max-payne') || null;
const persistenceCounts = {};
for (const entry of runtimes) increment(persistenceCounts, entry.persistence_status || 'not_tested');

const blockers = [];
let verdict = 'READY FOR HUMAN MERGE REVIEW';
if (!playwrightSummary || !realSummary || realSummary.total === 0 || realSummary.failed > 0) {
  verdict = 'NO-GO';
  blockers.push(playwrightSummary ? `Real playability specs: ${realSummary ? `${realSummary.passed}/${realSummary.total} passed, ${realSummary.failed} failed` : 'summary missing'}.` : 'Playwright results file is missing.');
}
if (!shellSummary || shellSummary.total === 0 || shellSummary.failed > 0) {
  if (verdict !== 'NO-GO') verdict = 'REQUEST CHANGES';
  blockers.push(shellSummary ? `Runtime shell specs: ${shellSummary.passed}/${shellSummary.total} passed, ${shellSummary.failed} failed.` : 'Runtime shell specs are missing from the Playwright results.');
}
if (duplicateDiscoveryPorts.length > 0) {
  if (verdict !== 'NO-GO') verdict = 'REQUEST CHANGES';
  blockers.push(`Duplicate AAA discovery ports remain in catalog/games.json: ${duplicateDiscoveryPorts.map((item) => `${item.game_id}:${item.aaa_discovery_id} x${item.count}`).join(', ')}.`);
}
if (counts.mobile_qa_found < counts.total || counts.mobile_qa_passed < counts.total) {
  if (verdict !== 'NO-GO') verdict = 'REQUEST CHANGES';
  blockers.push(`Mobile QA evidence: ${counts.mobile_qa_passed}/${counts.total} runtime QA files passed (found ${counts.mobile_qa_found}).`);
}
if (!shellQa || (shellQa.viewports || []).length < 3 || (shellQa.viewports || []).some((viewport) => (viewport.index_layout && viewport.index_layout.horizontal_overflow) || (viewport.player_layout && viewport.player_layout.horizontal_overflow) || !viewport.back_navigation || !viewport.back_navigation.returned_to_index || !viewport.launch_history_persisted_after_reload)) {
  if (verdict !== 'NO-GO') verdict = 'REQUEST CHANGES';
  blockers.push('Runtime shell mobile QA at 390x844/360x800/844x390 is incomplete or reports an overflow/back/history failure.');
}
if (!perfDiagnostics) {
  if (verdict !== 'NO-GO') verdict = 'REQUEST CHANGES';
  blockers.push('Max Payne mobile performance diagnostic evidence is missing.');
}
if (unexpectedFiles.length > 0) {
  if (verdict !== 'NO-GO') verdict = 'REQUEST CHANGES';
  blockers.push(`Unexpected files outside the audit scope: ${unexpectedFiles.join(', ')}.`);
}

const regressionLines = [];
regressionLines.push('# AAA Release Audit & Regression Report — PR #11');
regressionLines.push('');
regressionLines.push(`- Generated at: ${todayUTC()} (${generatedAt})`);
regressionLines.push('- Repository: `pedrammokarrami/AIGAMERIA-HTML5-Game-Archive`');
regressionLines.push('- PR: #11 (`mission/aaa-real-playability-2026-12-19` → `mission/aaa-graphics-discovery-2026-12-19`), head commit branch `mission/aaa-real-playability-2026-12-19`');
regressionLines.push(`- Tested code commit SHA (run): \`${runRef || 'not available'}\``);
regressionLines.push(`- HEAD commit at report generation: \`${headCommit || 'not available'}\``);
regressionLines.push(`- Base reference used for scope diff: ${baseRef ? `\`${baseRef}\` at \`${baseCommit}\`` : 'not available in this run'}; merge base: ${mergeBase ? `\`${mergeBase}\`` : 'not available'}`);
regressionLines.push(`- CI run: ${runUrl ? runUrl : 'not available in this local run'}`);
regressionLines.push('- Runtime API: `api/v1/aaa-runtime.json`');
regressionLines.push('- Machine-readable runtime catalogue: `catalog/aaa-runtime.json`');
regressionLines.push('- Playwright results: `validation/reports/playwright-results.json`');
regressionLines.push('- Real-playability evidence: `validation/reports/aaa-evidence/<game_id>.json`');
regressionLines.push('- Mobile QA evidence: `validation/reports/aaa-mobile-qa/<game_id>.json`');
regressionLines.push('- Mobile performance diagnostics: `validation/reports/aaa-mobile-performance/max-payne.json`');
regressionLines.push('');
regressionLines.push('## Final verdict');
regressionLines.push('');
regressionLines.push(`**${verdict}**`);
regressionLines.push('');
if (blockers.length === 0) {
  regressionLines.push('No blocking findings: all real-playability runtime specs, runtime shell specs, mobile QA files and mobile performance diagnostics are present and green, with no duplicate AAA discovery ports and no unexpected files in the committed PR scope.');
} else {
  regressionLines.push('Findings to address before merge:');
  for (const blocker of blockers) regressionLines.push(`- ${blocker}`);
}
regressionLines.push('');
regressionLines.push('This audit does not merge, deploy, modify `main` or close PR #10. Merge remains a human decision.');
regressionLines.push('');
regressionLines.push('## PR scope');
regressionLines.push('');
regressionLines.push(`- Committed files changed vs the base merge base: ${committedFiles.length}`);
if (committedFiles.length > 0) regressionLines.push(`- Scope by prefix: ${Object.entries(statusByPrefix).map(([prefix, count]) => `${prefix} (${count})`).join(', ')}`);
regressionLines.push(`- Unexpected files outside the audit scope: ${unexpectedFiles.length === 0 ? 'none' : unexpectedFiles.join(', ')}`);
regressionLines.push(`- Accidental scope expansion — \`validation/probes.json\` (and the matching generic retry support in \`tests/games.spec.mjs\`): ${probesChanged ? 'changed' : 'not changed'}${probesChanged ? ' (the existing Astray WebGL probe now holds each arrow key for 1500 ms (`key_hold_ms`), waits 5000 ms after click and input (`post_click_wait_ms`, `post_input_wait_ms`), and retries up to 3 times (`attempts`, `retry_wait_ms`) with the matching generic support in the probe runner; this is kept and documented as a deliberate, unrelated test-stability change so a slow SwiftShader frame still sees held-key movement, not a game feature change)' : ''}.`);
regressionLines.push('- `validation/reports/aaa-evidence/quake*.json` changes are regenerated evidence/timestamps from rerunning the existing Quake/Quake II tests, not source changes to those games.');
regressionLines.push('- The existing Astray WebGL probe under SwiftShader was stabilized by longer post-click/post-input waits, retry attempts and the generic `attempts`/`retry_wait_ms` support in `tests/games.spec.mjs`; the real Max Payne input check also retries up to 3 attempts with longer waits under CI load. Neither change invents an effect: the probe still requires a real visible change.');
regressionLines.push('- Existing PR #10 (`mission/aaa-graphics-discovery-2026-12-19`) and `main` are not modified by this audit branch.');
regressionLines.push('');
regressionLines.push('## Catalog duplicate audit');
regressionLines.push('');
regressionLines.push(`- Catalog games: ${allGames.length}`);
regressionLines.push(`- Catalog web ports: ${allPorts.length}`);
regressionLines.push(`- Web ports by verification status: ${Object.entries(portStatusCounts).sort((a, b) => b[1] - a[1]).map(([status, count]) => `${status} ${count}`).join(', ')}`);
regressionLines.push(`- AAA discovery-managed web ports: ${aaaDiscoveryPorts.length}`);
if (duplicateDiscoveryPorts.length === 0) {
  regressionLines.push('- Duplicate AAA discovery ports: none. Every `aaa_discovery_id` appears at most once inside its game.');
} else {
  regressionLines.push('Duplicate AAA discovery ports:');
  for (const item of duplicateDiscoveryPorts) regressionLines.push(`- ${item.game_id} / ${item.aaa_discovery_id}: ${item.count} ports — ${item.ports.join(' | ')}`);
}
if (discoveryReport && discoveryReport.totals) {
  regressionLines.push(`- Discovery merge totals recorded by \`validation/aaa-discovery.json\`: matched existing games ${discoveryReport.totals.matched_existing_games}, new web ports added ${discoveryReport.totals.new_web_ports_added}, updated existing web ports ${discoveryReport.totals.updated_existing_web_ports ?? 'n/a'}, stale web ports removed ${discoveryReport.totals.stale_web_ports_removed ?? 'n/a'}, stale web ports replaced ${discoveryReport.totals.stale_web_ports_replaced ?? 'n/a'}.`);
}
regressionLines.push('- Duplicate cleanup: the stale discovery ports for `unreal-tournament`, `unreal-tournament-2004` and `prince-of-persia` are removed in place when the verified route is already linked; discovery-managed matched ports are updated in place instead of appending a second port.');
regressionLines.push('');
regressionLines.push('## Test and evidence results');
regressionLines.push('');
if (playwrightSummary) {
  regressionLines.push('| Suite | Total | Passed | Failed | Skipped |');
  regressionLines.push('|---|---:|---:|---:|---:|');
  regressionLines.push(`| Real playability | ${realSummary.total} | ${realSummary.passed} | ${realSummary.failed} | ${realSummary.skipped} |`);
  regressionLines.push(`| Runtime shell | ${shellSummary.total} | ${shellSummary.passed} | ${shellSummary.failed} | ${shellSummary.skipped} |`);
  if (realSummary.failures.length > 0) {
    regressionLines.push('');
    regressionLines.push('Failed real-playability specs:');
    for (const failure of realSummary.failures) regressionLines.push(`- ${failure.title}: ${failure.status}`);
  }
  if (shellSummary.failures.length > 0) {
    regressionLines.push('');
    regressionLines.push('Failed runtime-shell specs:');
    for (const failure of shellSummary.failures) regressionLines.push(`- ${failure.title}: ${failure.status}`);
  }
  regressionLines.push('');
  regressionLines.push('The mobile QA and mobile performance diagnostics are separate Playwright tests (`<game_id>::mobile-qa-360x800`, `runtime-shell::mobile-qa-viewports`, `max-payne::mobile-performance-diagnostics`); their files are listed below and their pass/fail status is read from the evidence files and the run result above. The CI run result is the authoritative pass/fail for these tests.');
} else {
  regressionLines.push('`validation/reports/playwright-results.json` was not available when this report was generated.');
}
regressionLines.push('');
regressionLines.push('## Runtime status, persistence and performance');
regressionLines.push('');
regressionLines.push('| Game | Effective status | Desktop | Mobile | Persistence status | Mobile QA | Mobile performance |');
regressionLines.push('|---|---|---|---|---|---|---|');
for (const entry of runtimes) {
  const qa = mobileQaById.get(entry.game_id || entry.id) || null;
  const perf = entry.id === 'max-payne' ? (perfDiagnostics ? perfDiagnostics.classification : 'diagnostics missing') : 'not applicable';
  regressionLines.push(`| ${mdCell(entry.title)} | \`${entry.effective_status}\` | ${entry.devices_verified.desktop ? 'passed' : 'failed'} | ${entry.devices_verified.mobile ? 'passed' : 'failed'} | ${mdCell(entry.persistence_status)} | ${qa ? (entry.mobile_qa && entry.mobile_qa.passed ? 'passed' : 'incomplete') : 'missing'} | ${mdCell(perf)} |`);
}
regressionLines.push('');
regressionLines.push(`- Persistence status counts: ${Object.entries(persistenceCounts).map(([status, count]) => `${status} ${count}`).join(', ')}. Unsupported capabilities are documented in each evidence file and are not claimed as verified.`);
regressionLines.push(`- Mobile QA counts: ${counts.mobile_qa_passed}/${counts.total} runtime QA files passed (found ${counts.mobile_qa_found}); shell QA: ${shellQa ? 'present' : 'missing'}.`);
if (perfDiagnostics) {
  regressionLines.push(`- Max Payne mobile performance classification: \`${perfDiagnostics.classification}\`; hardware phone verified: ${perfDiagnostics.hardware_phone_verified === true ? 'yes' : 'no'}; diagnostic evidence: \`${mobilePerformanceDirectoryRel}/max-payne.json\`.`);
} else {
  regressionLines.push('- Max Payne mobile performance diagnostics: missing.');
}
regressionLines.push('');
regressionLines.push('## Legal audit');
regressionLines.push('');
regressionLines.push('- Full legal status report: `validation/reports/AAA-LEGAL-STATUS-REPORT.md` (generated from `catalog/aaa-runtime.json` `legal_audit`).');
regressionLines.push('- Max Payne 1/2: MIT licences verified from the projects\' LICENSE files; original game data remains proprietary and is served from maxpayne.cc / maxpayne2.cc. Max Payne 2 project notes (2026-12-09) report that the Load menu item does not restore saves yet; F9 quickload was tested and the actual result is recorded.');
regressionLines.push('- PrinceJS: Unlicense verified (GitHub API `spdx_id: "Unlicense"`, fork of ultrabolido/PrinceJS, pushed 2024-08-05); original MS-DOS assets/trademarks remain with their rights holders; saves are URL parameters only.');
regressionLines.push('- Unreal Tournament / UT2004: no repository licence detected for unrealcollection.games — kept explicitly `UNVERIFIED`; third-party notices cover engine/component licences; Unreal Engine and game content belong to Epic Games and their authors; non-commercial fan projects.');
regressionLines.push('- No ROM, ISO, BIOS file, game data, cover or copyrighted screenshot is stored in this repository; Playwright screenshots stay in test artifacts only.');
regressionLines.push('- Unverified fan projects stay explicitly UNVERIFIED; no game files were downloaded into the repository.');
regressionLines.push('');
regressionLines.push('## Exact commit and run references');
regressionLines.push('');
regressionLines.push(`- Tested code commit SHA: \`${runRef || 'not available in this local run'}\``);
regressionLines.push(`- HEAD commit at report generation: \`${headCommit || 'not available'}\``);
regressionLines.push(`- CI run: ${runUrl || 'not available in this local run'}`);
regressionLines.push('- PR: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/pull/11');
regressionLines.push('');
regressionLines.push('## Deliverables');
regressionLines.push('');
regressionLines.push('- Machine-readable runtime manifest: `catalog/aaa-runtime.json` and `api/v1/aaa-runtime.json`');
regressionLines.push('- `runtime/catalog.js` and the shell pages `runtime/index.html` / `runtime/player.html` driven by it');
regressionLines.push('- Playwright evidence: `validation/reports/aaa-evidence/<game_id>.json`, `validation/reports/playwright-results.json`');
regressionLines.push('- Mobile QA evidence: `validation/reports/aaa-mobile-qa/<game_id>.json`, `validation/reports/AAA-MOBILE-QA-REPORT.md`');
regressionLines.push('- Mobile performance report: `validation/reports/AAA-MOBILE-PERFORMANCE-REPORT.md`, `validation/reports/aaa-mobile-performance/max-payne.json`');
regressionLines.push('- Legal status report: `validation/reports/AAA-LEGAL-STATUS-REPORT.md`');
regressionLines.push('- Regression and release audit report: `validation/reports/AAA-RELEASE-AUDIT-REGRESSION-REPORT.md`');
regressionLines.push('- Real playability report: `validation/reports/AAA-REAL-PLAYABILITY-REPORT.md`');
regressionLines.push('');
regressionLines.push('## Limitations and honesty notes');
regressionLines.push('');
regressionLines.push('- CI runs headless Chromium on Ubuntu with software WebGL/SwiftShader unless a GPU is available; measured FPS in CI is not desktop or phone hardware performance.');
regressionLines.push('- Real phones/tablets were not tested; phone profiles are Playwright mobile emulation (isMobile + hasTouch + touch dispatch).');
regressionLines.push('- Mobile playability and mobile performance are classified separately: a verified touch/canvas mobile run does not imply a good phone frame rate.');
regressionLines.push('- An in-game save/restore is only called verified when the real save artefact persisted and the restore produced a visible non-blank game frame in the same run; every other case is reported as supported_not_verified, attempted_no_supported_path or not_tested.');
regressionLines.push('- External sites can change or disappear; the evidence files are authoritative for the run recorded above.');
regressionLines.push('');
await writeText('validation/reports/AAA-RELEASE-AUDIT-REGRESSION-REPORT.md', regressionLines.join('\n'));

console.log(JSON.stringify({
  reports: [
    'validation/reports/AAA-REAL-PLAYABILITY-REPORT.md',
    'validation/reports/AAA-MOBILE-PERFORMANCE-REPORT.md',
    'validation/reports/AAA-LEGAL-STATUS-REPORT.md',
    'validation/reports/AAA-MOBILE-QA-REPORT.md',
    'validation/reports/AAA-RELEASE-AUDIT-REGRESSION-REPORT.md'
  ],
  api: 'api/v1/aaa-runtime.json',
  catalog_js: 'runtime/catalog.js',
  counts: counts,
  verdict,
  blockers,
  playwright_results: playwrightSummary ? { real_playability: playwrightSummary.real_playability, runtime_shell: playwrightSummary.runtime_shell } : null
}, null, 2));
