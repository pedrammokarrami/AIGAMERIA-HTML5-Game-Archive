import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeText, todayUTC, nowISO } from './lib.mjs';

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

function unique(values) {
  return [...new Set(values)];
}

const manifest = await readJson('catalog/aaa-discovery.json');
const api = await optionalJson('api/v1/aaa-games.json');
const verification = await optionalJson('validation/aaa-verification.json');
const discovery = await optionalJson('validation/aaa-discovery.json');
if (!api || !Array.isArray(api.games)) {
  console.error('api/v1/aaa-games.json is required before building the AAA report; run npm run build:catalog first.');
  process.exit(1);
}

let evidenceDirectoryFiles = [];
try {
  evidenceDirectoryFiles = (await fs.readdir(path.join(process.cwd(), 'validation/reports/aaa-evidence'))).filter((name) => name.endsWith('.json'));
} catch {
  evidenceDirectoryFiles = [];
}

const runUrl = process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
  ? `${process.env.GITHUB_SERVER_URL || 'https://github.com'}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
  : null;
const runRef = process.env.GITHUB_SHA || null;

const games = api.games;
const counts = api.counts || {};
const statusDefinitions = api.status_definitions || manifest.status_definitions || {};
const verificationResults = verification?.results || [];
const verificationById = new Map(verificationResults.map((entry) => [entry.manifest_id, entry]));
const discoveryEntries = discovery?.entries || [];
const discoveryById = new Map(discoveryEntries.map((entry) => [entry.manifest_id, entry]));

const statusOrder = [
  'PLAYABLE_VERIFIED',
  'BROWSER_PORT',
  'ENGINE_AVAILABLE',
  'BYOG_REQUIRED',
  'CLOUD_ONLY',
  'RESEARCH_REQUIRED',
  'BLOCKED'
];
const statusCounts = Object.fromEntries(statusOrder.map((status) => [status, 0]));
for (const game of games) {
  if (Object.prototype.hasOwnProperty.call(statusCounts, game.status)) statusCounts[game.status] += 1;
}
const declaredCounts = Object.fromEntries(statusOrder.map((status) => [status, 0]));
for (const game of games) {
  if (Object.prototype.hasOwnProperty.call(declaredCounts, game.declared_status)) declaredCounts[game.declared_status] += 1;
}

const verifiedGames = games.filter((game) => game.status === 'PLAYABLE_VERIFIED');
const promotedGames = verifiedGames.filter((game) => game.declared_status !== 'PLAYABLE_VERIFIED');
const browserExecutable = games.filter((game) => game.browser_executable).length;
const needsUserFiles = games.filter((game) => game.needs_user_files).length;
const gameplayTested = games.filter((game) => game.gameplay_tested).length;
const tierCounts = {};
for (const game of games) tierCounts[game.graphics_tier] = (tierCounts[game.graphics_tier] || 0) + 1;
const highGraphics3d = games.filter((game) => ['AAA_3D', '3D_HIGH'].includes(game.graphics_tier)).length;

const implementationCandidates = games
  .filter((game) => ['BROWSER_PORT', 'ENGINE_AVAILABLE', 'BYOG_REQUIRED'].includes(game.status))
  .slice()
  .sort((a, b) => {
    const order = { BROWSER_PORT: 0, ENGINE_AVAILABLE: 1, BYOG_REQUIRED: 2 };
    return (order[a.status] - order[b.status]) || a.title.localeCompare(b.title);
  });

const notRunnable = statusOrder
  .filter((status) => status !== 'PLAYABLE_VERIFIED')
  .map((status) => ({ status, games: games.filter((game) => game.status === status) }));

const verificationTargets = verificationResults.filter((entry) => entry.verify_defined);
const failedEvidence = verificationResults.filter((entry) => entry.evidence_passed === false);
const missingEvidence = verificationResults.filter((entry) => entry.verify_defined && entry.evidence_status === 'missing');

const lines = [];
lines.push('# AAA & High-Graphics Gaming Discovery Report');
lines.push('');
lines.push(`- Generated at: ${todayUTC()} (${nowISO()})`);
lines.push('- Source manifest: `catalog/aaa-discovery.json`');
lines.push('- Game catalog: `catalog/games.json`');
lines.push('- Machine-readable API: `api/v1/aaa-games.json`');
lines.push('- Verification overlay: `validation/aaa-verification.json`');
lines.push('- Real Playwright evidence: `validation/reports/aaa-evidence/<id>.json`');
lines.push('- Playwright results: `validation/reports/playwright-results.json`');
lines.push(`- CI run: ${runUrl ? runUrl : 'not available in this local run'}`);
if (runRef) lines.push(`- Commit SHA: \`${runRef}\``);
lines.push('');
lines.push('## Summary');
lines.push('');
lines.push('| Metric | Count |');
lines.push('|---|---:|');
lines.push(`| Discovered famous AAA / high-graphics games | ${games.length} |`);
lines.push(`| Actual PLAYABLE_VERIFIED (passing real Playwright evidence) | ${statusCounts.PLAYABLE_VERIFIED} |`);
lines.push(`| BROWSER_PORT (browser route found, not verified by this mission) | ${statusCounts.BROWSER_PORT} |`);
lines.push(`| ENGINE_AVAILABLE (open/source engine exists, no verified browser build) | ${statusCounts.ENGINE_AVAILABLE} |`);
lines.push(`| BYOG_REQUIRED (needs the user's legally owned files) | ${statusCounts.BYOG_REQUIRED} |`);
lines.push(`| CLOUD_ONLY (remote/cloud streaming only) | ${statusCounts.CLOUD_ONLY} |`);
lines.push(`| RESEARCH_REQUIRED (no verified browser execution route yet) | ${statusCounts.RESEARCH_REQUIRED} |`);
lines.push(`| BLOCKED | ${statusCounts.BLOCKED} |`);
lines.push(`| Browser-executable routes recorded | ${browserExecutable} |`);
lines.push(`| Entries needing user-owned files | ${needsUserFiles} |`);
lines.push(`| Entries with passing or recorded gameplay tests | ${gameplayTested} |`);
lines.push(`| High-graphics 3D entries (AAA_3D or 3D_HIGH) | ${highGraphics3d} |`);
lines.push(`| Real Playwright evidence files present | ${evidenceDirectoryFiles.length} |`);
lines.push(`| Promoted from declared status by passing evidence | ${promotedGames.length} |`);
lines.push('');
lines.push('The actual playable count is the number of entries whose `status` is `PLAYABLE_VERIFIED`, not the number of entries that mention a browser port or have a project link.');
lines.push('');
lines.push('## Status definitions');
lines.push('');
lines.push('| Status | Meaning |');
lines.push('|---|---|');
for (const status of statusOrder) {
  lines.push(`| \`${status}\` | ${mdCell(statusDefinitions[status] || 'See catalog/aaa-discovery.json.')} |`);
}
lines.push('');
lines.push('## Declared vs effective status');
lines.push('');
lines.push('| Status | Declared in manifest | Effective after evidence |');
lines.push('|---|---:|---:|');
for (const status of statusOrder) {
  lines.push(`| \`${status}\` | ${declaredCounts[status]} | ${statusCounts[status]} |`);
}
lines.push('');
lines.push('Declared statuses are research classifications from the discovery manifest. Effective statuses additionally apply `validation/aaa-verification.json`, which only promotes an entry to `PLAYABLE_VERIFIED` when a real Playwright evidence file passed the canvas, input, visible-change and fatal-error checks.');
lines.push('');
lines.push('## Graphics tier and platform coverage');
lines.push('');
lines.push('| Graphics tier | Count |');
lines.push('|---|---:|');
for (const tier of Object.keys(tierCounts).sort()) lines.push(`| ${mdCell(tier)} | ${tierCounts[tier]} |`);
lines.push('');
const franchiseCounts = {};
const platformCounts = {};
const legalCounts = {};
const strategyCounts = {};
for (const game of games) {
  franchiseCounts[game.franchise] = (franchiseCounts[game.franchise] || 0) + 1;
  for (const platform of game.platforms || []) platformCounts[platform] = (platformCounts[platform] || 0) + 1;
  legalCounts[game.legal_status] = (legalCounts[game.legal_status] || 0) + 1;
  strategyCounts[game.runtime_strategy] = (strategyCounts[game.runtime_strategy] || 0) + 1;
}
lines.push('Franchises represented: ' + Object.keys(franchiseCounts).sort().map((name) => `${name} (${franchiseCounts[name]})`).join(', ') + '.');
lines.push('');
lines.push('Platforms referenced: ' + Object.keys(platformCounts).sort().map((name) => `\`${name}\` (${platformCounts[name]})`).join(', ') + '.');
lines.push('');
lines.push('Runtime strategies: ' + Object.keys(strategyCounts).sort().map((name) => `\`${name}\` (${strategyCounts[name]})`).join(', ') + '.');
lines.push('');
lines.push('Legal statuses: ' + Object.keys(legalCounts).sort().map((name) => `\`${name}\` (${legalCounts[name]})`).join(', ') + '.');
lines.push('');
lines.push('## Actually verified playable games');
lines.push('');
if (verifiedGames.length === 0) {
  lines.push('No entry has passing AAA Playwright evidence in this run. All discovered entries remain at their declared research status; none is claimed as PLAYABLE_VERIFIED.');
} else {
  lines.push('| Game | Declared | Verified at | Evidence | Legacy web port | Official source |');
  lines.push('|---|---|---|---|---|---|');
  for (const game of verifiedGames) {
    const port = game.catalog_web_port_index !== null && game.catalog_game_id
      ? (game.catalog_web_ports || []).find((entry) => entry.port_index === game.catalog_web_port_index)
      : null;
    const legacy = port ? `\`${port.verification_status}\` (${port.name})` : 'see catalog/games.json';
    lines.push(`| ${mdCell(game.title)} | \`${game.declared_status}\` | ${mdCell(game.verified_at)} | \`${mdCell(game.evidence_file)}\` | ${mdCell(legacy)} | ${mdCell(game.source_repository || game.source_url)} |`);
  }
}
lines.push('');
lines.push('## Real Playwright verification targets');
lines.push('');
if (verificationTargets.length === 0) {
  lines.push('The current verification overlay records no Playwright target with passing evidence.');
} else {
  lines.push('| Game | Test entry | Evidence status | Passed | Effective status | Failure |');
  lines.push('|---|---|---|---|---|---|');
  for (const entry of verificationTargets) {
    lines.push(`| ${mdCell(entry.title)} | \`${mdCell(entry.manifest_id)}::aaa\` | ${mdCell(entry.evidence_status)} | ${entry.evidence_passed === true ? 'yes' : entry.evidence_passed === false ? 'no' : 'not recorded'} | \`${mdCell(entry.effective_status)}\` | ${mdCell(entry.failure_reason || '—')} |`);
  }
  lines.push('');
  lines.push('A target passes only when the real Chromium test loads the page, clicks the age/start controls, waits for a visible canvas, observes a non-blank canvas, sends real mouse/keyboard input and observes a visible canvas change with no fatal page errors. A screenshot or page load alone never promotes a status.');
  if (failedEvidence.length > 0) {
    lines.push('');
    lines.push('Failed evidence in this run: ' + failedEvidence.map((entry) => `${entry.manifest_id} (\`${entry.effective_status}\`)`).join(', ') + '. Failed evidence is never hidden or counted as playable.');
  }
  if (missingEvidence.length > 0) {
    lines.push('');
    lines.push('Missing evidence in this run: ' + missingEvidence.map((entry) => entry.manifest_id).join(', ') + '. These entries keep their declared status.');
  }
}
lines.push('');
lines.push('## Games worth implementing in AIGAMERIA next');
lines.push('');
lines.push('These are the discovered entries with an existing browser port, an open/source engine, or a documented BYOG route that have not yet passed AAA Playwright verification. Cloud-only and research-only entries are not listed as directly implementable.');
lines.push('');
if (implementationCandidates.length === 0) {
  lines.push('None.');
} else {
  lines.push('| Game | Effective status | Project | Engine | Requirements | Source |');
  lines.push('|---|---|---|---|---|---|');
  for (const game of implementationCandidates) {
    lines.push(`| ${mdCell(game.title)} | \`${game.status}\` | ${mdCell(game.project)} | ${mdCell(game.engine)} | ${mdCell((game.requirements || []).join('; '))} | ${mdCell(game.source_repository || game.source_url)} |`);
  }
}
lines.push('');
lines.push('## Not yet runnable / not yet verified (by status)');
lines.push('');
for (const group of notRunnable) {
  if (group.games.length === 0) continue;
  lines.push(`### ${group.status} (${group.games.length})`);
  lines.push('');
  for (const game of group.games) {
    lines.push(`- ${game.title} — ${game.source_repository || game.source_url}`);
  }
  lines.push('');
}
lines.push('## Full discovered catalog');
lines.push('');
lines.push('| Game | Year | Tier | Declared | Effective | Browser executable | Needs user files | Controls | Source / media |');
lines.push('|---|---:|---|---|---|---|---|---|---|');
for (const game of games) {
  const controls = game.controls?.controller_support?.length ? game.controls.controller_support.join(', ') : '—';
  lines.push(`| ${mdCell(game.title)} | ${game.year} | ${mdCell(game.graphics_tier)} | \`${game.declared_status}\` | \`${game.status}\` | ${game.browser_executable ? 'yes' : 'no'} | ${game.needs_user_files ? 'yes' : 'no'} | ${mdCell(controls)} | ${mdCell(game.source_repository || game.source_url)} |`);
}
lines.push('');
lines.push('## Legal, asset and security boundaries');
lines.push('');
lines.push('- No ROMs, ISOs, BIOS files, copyrighted game assets, covers or screenshots are stored in this repository. `cover_image_url` is `null`, and `media_url` / `screenshot_sources` are links to the official project or official game page.');
lines.push('- `BYOG_REQUIRED` entries need the user\'s own legally owned game files. Any future AIGAMERIA import must process those files locally and must not upload them to a server without a separate security review.');
lines.push('- `CLOUD_ONLY` entries are streaming services, not local browser builds. Their catalogue availability varies by region and subscription and is not verified by this mission.');
lines.push('- `legal_status` and `license` describe the port/engine or explicitly say `UNVERIFIED`; an open engine license never grants rights to original game data, names or trademarks.');
lines.push('- The existing archive never copies game data; `asset_requirements` lists what a user must supply.');
lines.push('');
lines.push('## Verification evidence and limitations');
lines.push('');
lines.push('- Real tests: `tests/games.spec.mjs` (existing catalog probes), `tests/aaa-playwright.spec.mjs` (AAA discovery verification targets) and `tests/aaa-real-playability.spec.mjs` (top-level runtime shell, desktop + mobile real-playability runs).');
lines.push('- Real-playability runtime layer: `catalog/aaa-runtime.json`, `runtime/index.html`, `runtime/player.html`, `api/v1/aaa-runtime.json` and `validation/reports/AAA-REAL-PLAYABILITY-REPORT.md`.');
lines.push('- Evidence files: `' + (evidenceDirectoryFiles.length ? evidenceDirectoryFiles.sort().map((name) => `validation/reports/aaa-evidence/${name}`).join('`, `') : 'none recorded') + '`.');
lines.push('- Machine-readable counts: `api/v1/aaa-games.json` and `api/v1/stats.json`.');
lines.push('- Verification overlay totals: ' + (verification?.totals ? `verify targets ${verification.totals.verify_entries}, evidence found ${verification.totals.evidence_found}, passed ${verification.totals.evidence_passed}, failed ${verification.totals.evidence_failed}, missing ${verification.totals.evidence_missing}, promoted ${verification.totals.promoted_to_playable_verified}` : 'no verification overlay was available at report time') + '.');
if (verification?.evidence_directory_error) {
  lines.push(`- Evidence directory note: ${verification.evidence_directory_error}`);
}
lines.push('- Quake verification target: Qwasm auto-downloads the shareware `quake106.zip` and verifies shareware Episode 1; the full game still needs a user-supplied `PAK1.PAK`. Quake II verification target: Qwasm2 auto-downloads the `q2-314-demo-x86.exe` demo and verifies the first three demo levels; the full game still needs user-supplied PAK files.');
lines.push('- Existing `catalog/games.json` web-port statuses are preserved separately. A prior probe can still be `BROKEN` (for example an old Q3JS or OpenLara probe); this mission does not claim it was re-verified. `catalog_web_ports` in the API shows the underlying catalog status next to each discovery entry.');
lines.push('- This report is generated from the manifest, the built API and the real evidence overlay; it does not test anything by itself. `PLAYABLE_VERIFIED` is a claim only when `validation/aaa-verification.json` records passed evidence for that entry.');
lines.push('- There is no synthetic count growth: statuses are never promoted from a README, screenshot, demo link or project page alone.');
lines.push('');
lines.push('## Sources');
lines.push('');
lines.push('Every entry has an official project or source link in the table above and in `api/v1/aaa-games.json` (`source_repository`, `source_url`, `media_url`). Research notes are recorded in `catalog/aaa-discovery.json`.');
lines.push('');

await writeText('validation/reports/AAA-GRAPHICS-DISCOVERY-REPORT.md', lines.join('\n'));

console.log(JSON.stringify({
  report: 'validation/reports/AAA-GRAPHICS-DISCOVERY-REPORT.md',
  discovered: games.length,
  playable_verified: statusCounts.PLAYABLE_VERIFIED,
  browser_port: statusCounts.BROWSER_PORT,
  engine_available: statusCounts.ENGINE_AVAILABLE,
  byog_required: statusCounts.BYOG_REQUIRED,
  cloud_only: statusCounts.CLOUD_ONLY,
  research_required: statusCounts.RESEARCH_REQUIRED,
  blocked: statusCounts.BLOCKED,
  evidence_files: evidenceDirectoryFiles.length
}, null, 2));
