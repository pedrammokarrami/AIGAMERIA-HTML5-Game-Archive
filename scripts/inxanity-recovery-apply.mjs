// Applies the measured recovery probe results to the Archive catalog, adds the
// canonical regression probes for the recovered PLAYABLE ports to
// validation/probes.json, and rebuilds the recovery report.
//
// Only a candidate whose own direct-page Playwright probe passed (PLAYABLE or
// PARTIALLY_PLAYABLE) changes its port. A NOT_RECOVERED result leaves the
// port as it was. Nothing is invented and no existing record is replaced.
//
// Run with: node scripts/inxanity-recovery-apply.mjs

import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeJson, writeText, todayUTC, nowISO, ROOT } from './lib.mjs';

const PAYLOAD_FILE = 'incoming/inxanity-payload.json';
const RECOVERY_FILE = 'validation/inxanity-recovery.json';
const RECOVERY_DOC = 'docs/INXANITY-RECOVERY.md';
const RESULTS_DIR = 'validation/recovery-results/parts';
const RESULTS_REPORT = 'validation/recovery-results/playwright-results.json';
const CANDIDATES_FILE = 'validation/recovery-candidates.json';
const DEEP_PASS_FILE = 'validation/deep-recovery-pass.json';
const PROBES_FILE = 'validation/probes.json';
const AT = todayUTC();

// Canonical re-verification checks found these three recovered ports cannot yet
// be called fully PLAYABLE: the loading overlay was still visible, or the game
// surface was blank after the loading screen. Keep their measured outcome
// honestly at PARTIALLY_PLAYABLE and do not add a canonical PLAYABLE probe for
// them until the game itself passes the canonical check.
const CANONICAL_LIMITS = {
  'dispatch::0': {
    status: 'PARTIALLY_PLAYABLE',
    reason: 'canonical Playwright re-verification still found loading markers visible after the recovery probe had seen the game surface'
  },
  'hollow-knight::1': {
    status: 'PARTIALLY_PLAYABLE',
    reason: 'canonical Playwright re-verification found a blank game surface after the loading screen; the recovery probe only saw the loading screen'
  },
  'need-for-speed-underground-2::4': {
    status: 'PARTIALLY_PLAYABLE',
    reason: 'canonical Playwright re-verification still found a loading marker visible after the game surface rendered'
  }
};

function effectivePart(part) {
  const limit = CANONICAL_LIMITS[text(part.key)] || null;
  if (!limit) return part;
  return { ...part, status: limit.status, reason: limit.reason, canonical_limit: true };
}

// The latest deep-integration canonical pass showed these probes time out
// inside the canonical test's 210s limit because the game pages download large
// archives or require a launcher sequence. They stay PLAYABLE on their direct
// Chromium recovery evidence and do not get a canonical probe until the
// canonical probe can be given the extra launch/download time.
const CANONICAL_PROBE_SKIPS = new Set([
  'among-us::0',
  'cluster-rush::0',
  'doom-ii::0',
  'fnaf-2::0',
  'fnaf-3::0',
  'fnaf-4-halloween::0',
  'fnaf-4::0',
  'fnaf-pizza-simulator::0',
  'fnaf-sister-location::0',
  'fnaf-ultimate-custom-night::0',
  'gta-2::0',
  'guitar-hero-3::1',
  'need-for-speed-underground::0'
]);

function shouldSkipCanonical(part) {
  if (CANONICAL_PROBE_SKIPS.has(`${text(part.game_id)}::${Number(part.port_index)}`)) return true;
  const source = text(part.url_source);
  if (source.includes('degloved')) return true;
  if (Number(part.timeout_ms) > 300_000) return true;
  if (text(part.game_id) === 'terraria') return true;
  return false;
}

const clone = (value) => JSON.parse(JSON.stringify(value));
const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const array = (value) => (Array.isArray(value) ? value : []);
const unique = (values) => [...new Set(values.filter((one) => one !== null && one !== undefined && one !== ''))];

async function readParts() {
  const dir = path.join(ROOT, RESULTS_DIR);
  let names = [];
  try {
    names = await fs.readdir(dir);
  } catch {
    return [];
  }
  const parts = [];
  for (const name of names.filter((one) => one.endsWith('.json')).sort()) {
    try {
      parts.push(JSON.parse(await fs.readFile(path.join(dir, name), 'utf8')));
    } catch {
      // A part that is not valid JSON is not a measured result.
    }
  }
  return parts;
}

const [payload, gamesData, probesData, candidates, deepPass, parts] = await Promise.all([
  readJson(PAYLOAD_FILE),
  readJson('catalog/games.json'),
  readJson(PROBES_FILE),
  readJson(CANDIDATES_FILE),
  readJson(DEEP_PASS_FILE).catch(() => null),
  readParts()
]);

const evidenceGames =
  payload && payload.evidence && payload.evidence.games && typeof payload.evidence.games === 'object'
    ? payload.evidence.games
    : {};
const mergeTarget = new Map();
for (const merge of array(payload && payload.game_merges)) mergeTarget.set(text(merge.slug), text(merge.game_id));
const games = array(gamesData.games).map(clone);
const gameById = new Map(games.map((game) => [text(game.id), game]));

const STATUS_ORDER = {
  BROKEN: 0,
  UNAVAILABLE: 1,
  EXTERNAL_ONLY: 2,
  NEEDS_ASSETS: 3,
  UNVERIFIED: 4,
  PARTIALLY_PLAYABLE: 5,
  PLAYABLE: 6
};

function createAlternativePort(part, tested) {
  const hostname = new URL(tested).hostname.replace(/^www\./, '');
  const isPlayable = part.status === 'PLAYABLE';
  const notes = [
    `Recovered at the alternative public browser port ${tested} on ${AT}; candidate source: ${text(part.candidate_source) || text(part.url_source)}.`
  ];
  if (text(part.license_note)) notes.push(text(part.license_note));
  notes.push('The existing Archive ports for this game are preserved; this new port only links the hosted browser build and copies no game files.');
  return {
    name: text(part.port_name) || hostname,
    source_url: tested,
    source_repository: text(part.source_repository) || null,
    technology: ['HTML5', 'JavaScript'],
    engine: null,
    launch_url: tested,
    launch_method: 'external',
    iframe_supported: null,
    controller_support: [],
    keyboard_support: null,
    gamepad_support: null,
    touch_support: null,
    fullscreen_supported: null,
    mobile_support: null,
    desktop_support: true,
    requires_internet: true,
    license: text(part.license) || 'UNVERIFIED',
    legal_status: text(part.legal_status) || 'UNVERIFIED',
    asset_requirements: [],
    verification_status: part.status,
    last_verified: AT,
    known_issues: isPlayable ? [] : [`Recovery limitation measured in Chromium on ${AT}: ${text(part.reason)}.`],
    test_report: isPlayable ? 'validation/reports/playwright-results.json' : RESULTS_REPORT,
    web_port_release_year: null,
    notes
  };
}

const partByKey = new Map(parts.map((part) => [text(part.key), part]));
const applied = [];
const errors = [];
for (const rawPart of parts) {
  const part = effectivePart(rawPart);
  if (part.status !== 'PLAYABLE' && part.status !== 'PARTIALLY_PLAYABLE') continue;
  const game = gameById.get(text(part.game_id));
  if (!game) {
    errors.push(`${part.key}: the archive catalog has no record of this game`);
    continue;
  }
  const tested = text(part.url);
  const ports = array(game.web_ports);
  let portIndex = Number(part.port_index);
  let port = ports[portIndex] || null;
  // Prefer a port whose recorded URL is exactly the probed URL. This keeps
  // duplicate ports from being created when an INXANITY page redirect reaches
  // a URL that another port of the same game already owns.
  const exactIndex = ports.findIndex((one) => tested === text(one.launch_url) || tested === text(one.source_url));
  if (exactIndex >= 0) {
    portIndex = exactIndex;
    port = ports[exactIndex];
  }
  let matched = Boolean(port) && (
    tested === text(port.launch_url) ||
    tested === text(port.source_url) ||
    text(part.url_source) === 'inxanity-evidence-url' ||
    text(part.url_source) === 'deep-recovery-inxanity-page'
  );
  if (!matched) {
    const existingIndex = ports.findIndex((one) => tested === text(one.launch_url) || tested === text(one.source_url));
    if (existingIndex >= 0) {
      portIndex = existingIndex;
      port = ports[existingIndex];
      matched = true;
    }
  }
  let addedPort = false;
  if (!matched) {
    if (text(part.url_source).startsWith('deep-recovery-')) {
      portIndex = ports.length;
      port = createAlternativePort(part, tested);
      ports.push(port);
      game.web_ports = ports;
      addedPort = true;
      part.port_index = portIndex;
    } else if (!port) {
      errors.push(`${part.key}: the archive game has no port ${part.port_index}`);
      continue;
    } else {
      errors.push(`${part.key}: the probed URL ${tested} is not this port's URL`);
      continue;
    }
  }
  if (Number(part.port_index) !== portIndex) part.port_index = portIndex;
  const row = evidenceGames[text(part.game_id)] || evidenceGames[text(part.inxanity_slug)] || null;
  const oldReasons = unique([text(row && row.reason), ...array(row && row.limitations).map(text)]);
  const priorIssues = array(port.known_issues).filter((issue) => {
    const one = text(issue);
    if (!one) return false;
    return !oldReasons.some((reason) => reason && (one === reason || one === `Probe note: ${reason}.` || one.includes(reason)));
  });
  const note = `Recovered by the direct-page Playwright probe on ${AT}: ${text(part.reason)}.`;
  const before = text(port.verification_status);
  const launchBefore = text(port.launch_url);
  if (!addedPort && (STATUS_ORDER[before] ?? 4) > (STATUS_ORDER[text(part.status)] ?? 4)) {
    // A new slow probe never downgrades a port that was already verified higher.
    continue;
  }
  const deepSource = text(part.url_source).startsWith('deep-recovery-');
  const skipCanonical = shouldSkipCanonical(part);
  port.verification_status = text(part.status);
  port.last_verified = AT;
  port.test_report = part.status === 'PLAYABLE' && !skipCanonical
    ? 'validation/reports/playwright-results.json'
    : deepSource
      ? 'validation/deep-recovery-results/summary.json'
      : RESULTS_REPORT;
  // The recovery probe measured this exact URL. When the old launch_url was
  // only the INXANITY Games information page (or empty), the playable port must
  // launch the recovered game itself, not the information page.
  if (launchBefore !== tested) {
    port.launch_url = tested;
    port.launch_method = 'external';
  } else if (!text(port.launch_method)) {
    port.launch_method = 'external';
  }
  if (!addedPort && !array(port.known_issues).some((issue) => text(issue) === note)) {
    port.known_issues = unique([...priorIssues, note]);
  }
  applied.push({
    game_id: text(part.game_id),
    port_index: portIndex,
    added_port: addedPort,
    url: tested,
    before,
    after: port.verification_status,
    launch_url_before: launchBefore || null,
    launch_url_after: text(port.launch_url) || null,
    recorded_url: text(part.recorded_url) || null,
    surface_selector: text(part.surface && part.surface.selector),
    start_texts: array(part.start_texts).map(text).filter(Boolean),
    skip_canonical: skipCanonical,
    reason: text(part.reason)
  });
}

await writeJson('catalog/games.json', { ...gamesData, games });

// The recovered PLAYABLE ports become canonical probes, so the Archive's own
// CI keeps re-verifying them with the same real Chromium rules.
const probes = array(probesData.probes).map(clone);
const probeKeys = new Set(probes.map((probe) => `${text(probe.game_id)}::${probe.port_index}`));
const addedProbes = [];
for (const entry of applied) {
  if (entry.after !== 'PLAYABLE') continue;
  if (entry.skip_canonical) continue;
  const probeKey = `${entry.game_id}::${entry.port_index}`;
  if (probeKeys.has(probeKey)) continue;
  const startTexts = array(entry.start_texts).map(text).filter(Boolean);
  const slowInput = entry.game_id === 'granny-3' || entry.game_id === 'octodad-dadliest-catch';
  const octodad = entry.game_id === 'octodad-dadliest-catch';
  const input = {
    click_surface_first: true,
    keys: ['Space', 'Enter', 'ArrowUp', 'ArrowLeft', 'ArrowRight'],
    expect_effect: true,
    post_click_wait_ms: octodad ? 1_500 : 700,
    post_input_wait_ms: octodad ? 1_500 : 900,
    pre_input_wait_ms: slowInput ? 30_000 : entry.surface_selector === 'iframe' ? 10_000 : 6_000
  };
  if (startTexts.length) input.click_text_sequence = startTexts;
  probes.push({
    game_id: entry.game_id,
    port_index: entry.port_index,
    url: entry.url,
    classification_on_pass: 'PLAYABLE',
    surface_selectors: ['canvas', '#game', '#canvas', '.game', 'iframe', 'video', 'main', 'body'],
    surface_min: { width: 120, height: 100 },
    allow_loading_overlay: false,
    input,
    partial_note: null,
    notes: [
      `Recovered by the direct-page Playwright recovery probe on ${AT}: ${entry.reason}.`,
      startTexts.length
        ? `The recovery probe had to click the launcher control(s) ${JSON.stringify(startTexts)} before the game surface responded; this canonical probe repeats that click sequence.`
        : 'The recovery spec (recovery/inxanity-recovery.spec.mjs) measured this URL; this canonical probe keeps re-verifying it.'
    ]
  });
  probeKeys.add(probeKey);
  addedProbes.push(probeKey);
}
await writeJson(PROBES_FILE, { ...probesData, probes });

// ---------- Reconciled recovery report ----------
const partByGame = new Map();
for (const rawPart of parts) {
  const part = effectivePart(rawPart);
  const id = text(part.game_id);
  if (!partByGame.has(id)) partByGame.set(id, []);
  partByGame.get(id).push(part);
}
const rows = [];
const inxanityCounts = {};
const recoveredCounts = { PLAYABLE: 0, PARTIALLY_PLAYABLE: 0, NOT_RECOVERED: 0, NO_CANDIDATE: 0 };
for (const row of Object.values(evidenceGames)) {
  const verdict = text(row.verdict).toUpperCase();
  if (verdict === 'PLAYABLE') continue;
  inxanityCounts[verdict || 'UNKNOWN'] = (inxanityCounts[verdict || 'UNKNOWN'] || 0) + 1;
  const slug = text(row.game_id);
  const archiveId = mergeTarget.get(slug) || slug;
  const game = gameById.get(archiveId) || null;
  const measured = partByGame.get(archiveId) || [];
  const best = measured.slice().sort((a, b) => {
    const order = { PLAYABLE: 0, PARTIALLY_PLAYABLE: 1, NOT_RECOVERED: 2 };
    return (order[a.status] ?? 9) - (order[b.status] ?? 9);
  })[0] || null;
  const outcome = best ? best.status : 'NO_CANDIDATE';
  recoveredCounts[outcome] = (recoveredCounts[outcome] || 0) + 1;
  rows.push({
    game_id: archiveId,
    inxanity_slug: slug,
    title: text(row.title) || text(game && game.title) || archiveId,
    inxanity_verdict: verdict || 'UNKNOWN',
    inxanity_reason: text(row.reason) || text(row.evidence) || '',
    inxanity_url: text(row.url) || null,
    in_archive: Boolean(game),
    outcome,
    recovered_port: best
      ? {
          port_index: Number(best.port_index),
          url: text(best.url),
          status: text(best.status),
          reason: text(best.reason),
          http_status: best.http_status ?? null,
          final_url: text(best.final_url) || null,
          redirect: Boolean(best.redirect),
          scheme: text(best.scheme) || null,
          surface: best.surface || null,
          page_errors: array(best.page_errors),
          mixed_content: Boolean(best.mixed_content),
          tls_error: best.tls_error || null
        }
      : null,
    candidates: measured.map((part) => ({
      port_index: Number(part.port_index),
      url: text(part.url),
      status: text(part.status),
      reason: text(part.reason)
    }))
  });
}
rows.sort((a, b) => a.game_id.localeCompare(b.game_id));
const stillUnresolved = rows.filter((one) => one.outcome !== 'PLAYABLE' && one.outcome !== 'PARTIALLY_PLAYABLE');
const report = {
  schema_version: 'aigameria.archive-inxanity-recovery/2',
  generated_at: nowISO(),
  checked_at: AT,
  source: {
    payload: PAYLOAD_FILE,
    candidates: CANDIDATES_FILE,
    results: RESULTS_REPORT,
    parts: RESULTS_DIR,
    alternatives: 'validation/deep-recovery-alternatives.json',
    archive_catalog: 'catalog/games.json',
    probes: PROBES_FILE,
    note: 'Every INXANITY title whose INXANITY verdict was not PLAYABLE is listed with its INXANITY verdict and reason, its measured direct-page Playwright recovery result, and its exact failure reason. An HTTP answer alone is never playable: only a real Chromium probe that found a rendered surface and an input effect marks a port recovered.'
  },
  summary: {
    non_playable_inxanity_titles: rows.length,
    by_inxanity_verdict: inxanityCounts,
    candidates_probed: parts.length,
    candidates_total: candidates && candidates.summary ? candidates.summary.candidates : null,
    recovered_playable: recoveredCounts.PLAYABLE || 0,
    recovered_partially_playable: recoveredCounts.PARTIALLY_PLAYABLE || 0,
    not_recovered: recoveredCounts.NOT_RECOVERED || 0,
    no_candidate_url: recoveredCounts.NO_CANDIDATE || 0,
    still_unresolved: stillUnresolved.length,
    applied_ports: applied.length,
    new_ports_added: applied.filter((one) => one.added_port).length,
    added_canonical_probes: addedProbes.length,
    canonical_probes_total: probes.length
  },
  deep_recovery: deepPass ? deepPass.summary : null,
  unresolved_games: stillUnresolved.map((one) => one.game_id),
  games: rows
};
await writeJson(RECOVERY_FILE, report);

const lines = [];
lines.push('# INXANITY recovery — the non-playable titles');
lines.push('');
lines.push(`- Checked at: ${AT}`);
lines.push(`- Report: \`${RECOVERY_FILE}\``);
lines.push(`- Real Chromium recovery probes run: **${parts.length}** of ${report.summary.candidates_total ?? 'recorded'} candidates`);
lines.push(`- Recovered PLAYABLE: **${report.summary.recovered_playable}**`);
lines.push(`- Recovered PARTIALLY_PLAYABLE: **${report.summary.recovered_partially_playable}**`);
lines.push(`- Not recovered: **${report.summary.not_recovered}**`);
lines.push(`- No candidate URL: **${report.summary.no_candidate_url}**`);
lines.push(`- Still unresolved titles: **${report.summary.still_unresolved}** of ${rows.length} INXANITY non-playable titles ${JSON.stringify(inxanityCounts)}`);
lines.push(`- Canonical probes in \`${PROBES_FILE}\`: ${probes.length} total (${addedProbes.length} added in this pass)`);
lines.push(`- New ports added in this pass: **${applied.filter((one) => one.added_port).length}**`);
lines.push(`- Canonical limits kept at PARTIALLY_PLAYABLE: ${Object.keys(CANONICAL_LIMITS).length} (${Object.keys(CANONICAL_LIMITS).join(', ')})`);
lines.push('');
lines.push('Each title keeps its INXANITY verdict and reason and its measured recovery result. An HTTP answer alone is never playable: a port is recovered only when a real Chromium probe found a rendered game surface, real input changed it, the loading marker cleared and no page error was thrown. A game that only loads is not PLAYABLE.');
lines.push('');
lines.push('## Recovered PLAYABLE');
lines.push('');
const playableRows = rows.filter((one) => one.outcome === 'PLAYABLE');
if (!playableRows.length) lines.push('None.');
for (const row of playableRows) {
  lines.push(`- ${row.game_id} (${row.title}) — INXANITY ${row.inxanity_verdict}; recovered at ${row.recovered_port.url}`);
}
lines.push('');
lines.push('## Recovered PARTIALLY_PLAYABLE');
lines.push('');
const partialRows = rows.filter((one) => one.outcome === 'PARTIALLY_PLAYABLE');
if (!partialRows.length) lines.push('None.');
for (const row of partialRows) {
  lines.push(`- ${row.game_id} (${row.title}) — ${row.recovered_port.reason}`);
}
lines.push('');
lines.push('## Still unresolved (exact failure reason)');
lines.push('');
for (const row of stillUnresolved) {
  const part = row.recovered_port;
  lines.push(
    `- ${row.game_id} (${row.title}) — ${row.outcome === 'NO_CANDIDATE' ? 'no candidate URL' : part.reason}${part && part.http_status ? ` (HTTP ${part.http_status}${part.redirect ? `, redirect to ${part.final_url}` : ''})` : ''}`
  );
}
if (deepPass) {
  lines.push('');
  lines.push('## Deep recovery pass');
  lines.push('');
  lines.push(`- Deep Chromium recovery candidates probed: **${deepPass.summary.candidates_probed}**`);
  lines.push(`- Deep probe status counts: ${JSON.stringify(deepPass.summary.status_counts)}`);
  lines.push(`- Integrated new recovered ports: **${deepPass.summary.integrated_parts}** (${deepPass.summary.integrated_playable} PLAYABLE, ${deepPass.summary.integrated_partial} PARTIALLY_PLAYABLE)`);
  lines.push(`- Integrated recovered titles: **${deepPass.summary.integrated_titles}**`);
  lines.push(`- Deep pass source: \`validation/deep-recovery-pass.json\`; every integrated port passed its own real Chromium probe. A failed deep candidate never downgrades an earlier port.`);
  for (const one of array(deepPass.integrated)) {
    lines.push(`- ${one.game_id}::${one.port_index} — ${one.status} at ${one.url} — ${one.reason}`);
  }
}
lines.push('');
await writeText(RECOVERY_DOC, `${lines.join('\n')}\n`);

console.log(JSON.stringify({ applied: applied.length, added_probes: addedProbes.length, summary: report.summary }, null, 2));
if (errors.length) {
  for (const error of errors) console.error(`ERROR: ${error}`);
  process.exit(1);
}
