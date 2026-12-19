import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeJson, todayUTC, nowISO } from './lib.mjs';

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

const evidenceDirRel = 'validation/reports/aaa-evidence';
const testReportRel = 'validation/reports/playwright-results.json';
const STATUS_VALUES = [
  'PLAYABLE_VERIFIED',
  'BROWSER_PORT',
  'ENGINE_AVAILABLE',
  'BYOG_REQUIRED',
  'CLOUD_ONLY',
  'RESEARCH_REQUIRED',
  'BLOCKED'
];
const RUNTIME_STRATEGY = {
  PLAYABLE_VERIFIED: 'verified_browser_play',
  BROWSER_PORT: 'browser_port',
  ENGINE_AVAILABLE: 'engine_or_source_build',
  BYOG_REQUIRED: 'bring_your_own_game_files',
  CLOUD_ONLY: 'cloud_streaming',
  RESEARCH_REQUIRED: 'research',
  BLOCKED: 'blocked'
};

function increment(object, key) {
  const name = key === null || key === undefined ? 'null' : String(key);
  object[name] = (object[name] || 0) + 1;
}

function normalizeName(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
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

const manifest = await readJson('catalog/aaa-discovery.json');
const catalogData = await readJson('catalog/games.json');
let discoveryReport = null;
try {
  discoveryReport = await readJson('validation/aaa-discovery.json');
} catch {
  discoveryReport = null;
}

const games = catalogData.games;
const entriesById = new Map((discoveryReport?.entries || []).map((entry) => [entry.manifest_id, entry]));
const existingByTitle = new Map();
for (const game of games) {
  const normalized = normalizeName(game.title);
  if (!existingByTitle.has(normalized)) existingByTitle.set(normalized, []);
  existingByTitle.get(normalized).push(game);
}

const evidenceById = new Map();
let evidenceDirectoryError = null;
try {
  const names = await fs.readdir(path.join(process.cwd(), evidenceDirRel));
  for (const name of names) {
    if (!name.endsWith('.json')) continue;
    try {
      const parsed = JSON.parse(await fs.readFile(path.join(process.cwd(), evidenceDirRel, name), 'utf8'));
      if (parsed && typeof parsed.game_id === 'string') evidenceById.set(parsed.game_id, parsed);
    } catch {
      // An unreadable evidence file is handled below as invalid/missing for its game.
    }
  }
} catch (error) {
  evidenceDirectoryError = error.message;
}

const date = todayUTC();
const results = [];
const byDeclaredStatus = {};
const byEffectiveStatus = Object.fromEntries(STATUS_VALUES.map((status) => [status, 0]));
let evidenceFound = 0;
let evidencePassed = 0;
let evidenceFailed = 0;
let evidenceMissing = 0;
let gameplayTested = 0;
let promoted = 0;
let legacyPortsMarkedPlayable = 0;
let legacyPortsMarkedBroken = 0;

for (const spec of manifest.games || []) {
  const declaredStatus = spec.status;
  const mapping = entriesById.get(spec.id) || null;
  let game = null;
  if (mapping?.catalog_game_id) game = games.find((entry) => entry.id === mapping.catalog_game_id) || null;
  if (!game) game = games.find((entry) => entry.id === spec.id) || null;
  if (!game) {
    const titleMatches = existingByTitle.get(normalizeName(spec.title)) || [];
    if (titleMatches.length === 1) game = titleMatches[0];
  }

  const evidenceRel = `${evidenceDirRel}/${spec.id}.json`;
  const evidence = evidenceById.get(spec.id) || null;
  let evidenceStatus = 'missing';
  let passed = null;
  if (evidence) {
    evidenceFound += 1;
    passed = evidencePasses(evidence);
    evidenceStatus = passed ? 'passed' : 'failed';
    if (passed) evidencePassed += 1;
    else evidenceFailed += 1;
  } else {
    evidenceMissing += 1;
  }

  let effectiveStatus = declaredStatus;
  if (passed) {
    effectiveStatus = 'PLAYABLE_VERIFIED';
  } else if (declaredStatus === 'PLAYABLE_VERIFIED') {
    effectiveStatus = 'BROWSER_PORT';
  }
  const tested = Boolean(passed);
  if (tested) gameplayTested += 1;

  let portIndex = -1;
  if (game) {
    portIndex = game.web_ports.findIndex((port) => port.aaa_discovery_id === spec.id);
    if (portIndex < 0) {
      portIndex = game.web_ports.findIndex((port) => port.name === `AAA discovery: ${spec.project}`);
    }
    const port = portIndex >= 0 ? game.web_ports[portIndex] : null;
    game.aaa_effective_status = effectiveStatus;
    game.aaa_gameplay_tested = tested;
    game.aaa_verified_at = tested ? date : null;
    game.aaa_evidence_file = evidence ? evidenceRel : null;

    if (port && passed) {
      port.verification_status = 'PLAYABLE';
      port.last_verified = date;
      port.test_report = testReportRel;
      port.known_issues = (port.known_issues || []).filter(
        (issue) => !issue.startsWith('AAA discovery merge:') && !issue.startsWith('AAA Playwright verification failed on ')
      );
      const passNote = `AAA Playwright verification passed on ${date}: real Chromium run loaded the canvas, accepted mouse/keyboard input and observed a canvas change; see ${evidenceRel}.`;
      if (!port.known_issues.includes(passNote)) port.known_issues.push(passNote);
      port.aaa_gameplay_tested = true;
      port.aaa_verified_at = date;
      legacyPortsMarkedPlayable += 1;
      promoted += 1;
    } else if (port && evidence && passed === false) {
      port.verification_status = 'BROKEN';
      port.last_verified = date;
      port.test_report = testReportRel;
      port.known_issues = (port.known_issues || []).filter(
        (issue) => !issue.startsWith('AAA discovery merge:') && !issue.startsWith('AAA Playwright verification failed on ')
      );
      const failureNote = `AAA Playwright verification failed on ${date}: ${String(evidence.failure_reason || 'test did not pass').slice(0, 400)}`;
      port.known_issues.push(failureNote);
      port.aaa_gameplay_tested = false;
      port.aaa_verified_at = null;
      legacyPortsMarkedBroken += 1;
    }
  }

  increment(byDeclaredStatus, declaredStatus);
  if (Object.prototype.hasOwnProperty.call(byEffectiveStatus, effectiveStatus)) byEffectiveStatus[effectiveStatus] += 1;

  results.push({
    manifest_id: spec.id,
    catalog_game_id: game?.id ?? null,
    title: spec.title,
    franchise: spec.franchise,
    declared_status: declaredStatus,
    effective_status: effectiveStatus,
    runtime_strategy: RUNTIME_STRATEGY[effectiveStatus] || null,
    gameplay_tested: tested,
    evidence_file: evidence ? evidenceRel : null,
    evidence_found: Boolean(evidence),
    evidence_status: evidenceStatus,
    evidence_passed: passed,
    verified_at: tested ? date : null,
    test_report: tested ? testReportRel : null,
    catalog_web_port_index: game && portIndex >= 0 ? portIndex : null,
    failure_reason: evidence && passed === false ? (evidence.failure_reason || 'evidence did not meet the pass criteria') : null,
    verify_defined: Boolean(spec.verify),
    notes: passed
      ? ['Real Playwright evidence passed the canvas, input, change and fatal-error checks.']
      : spec.verify
        ? ['No passing AAA Playwright evidence was recorded; the declared status remains effective.']
        : ['This entry has no Playwright verification target yet; the declared status remains effective.']
  });
}

const report = {
  schema_version: '1.0.0',
  generated_at: date,
  run: runMeta,
  source_manifest: 'catalog/aaa-discovery.json',
  catalog_file: 'catalog/games.json',
  evidence_directory: evidenceDirRel,
  test_report: testReportRel,
  evidence_directory_error: evidenceDirectoryError,
  totals: {
    manifest_entries: results.length,
    verify_entries: results.filter((entry) => entry.verify_defined).length,
    evidence_found: evidenceFound,
    evidence_passed: evidencePassed,
    evidence_failed: evidenceFailed,
    evidence_missing: evidenceMissing,
    gameplay_tested: gameplayTested,
    promoted_to_playable_verified: promoted,
    legacy_ports_marked_playable: legacyPortsMarkedPlayable,
    legacy_ports_marked_broken: legacyPortsMarkedBroken
  },
  by_declared_status: byDeclaredStatus,
  by_effective_status: byEffectiveStatus,
  results,
  notes: [
    'A manifest entry becomes PLAYABLE_VERIFIED only when validation/reports/aaa-evidence/<id>.json passes: handed evidence has passed=true, canvas_visible=true, non_blank=true, screenshot_changed=true, input_performed=true and no page_errors.',
    'Legacy web port verification_status is updated only from the real AAA Playwright test result; failed evidence marks the catalog port BROKEN in this workspace, while the discovery manifest keeps its declared status.',
    'The discovery manifest is the declared research status; catalog/games.json and this verification overlay record the effective evidence-based status.',
    'Cloud-only, BYOG-required, engine-available and research entries without a real Playwright run stay at their declared effective status.'
  ]
};

await writeJson('catalog/games.json', catalogData);
await writeJson('validation/aaa-verification.json', report);

console.log(JSON.stringify({
  manifest_entries: results.length,
  verify_entries: report.totals.verify_entries,
  evidence_found: evidenceFound,
  evidence_passed: evidencePassed,
  evidence_failed: evidenceFailed,
  evidence_missing: evidenceMissing,
  gameplay_tested: gameplayTested,
  promoted_to_playable_verified: promoted,
  legacy_ports_marked_playable: legacyPortsMarkedPlayable,
  legacy_ports_marked_broken: legacyPortsMarkedBroken,
  by_effective_status: byEffectiveStatus
}, null, 2));
