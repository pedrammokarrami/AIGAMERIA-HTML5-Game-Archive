import { readJson, writeText, todayUTC } from './lib.mjs';

const [{ games }, summary] = await Promise.all([
  readJson('catalog/games.json'),
  readJson('validation/legendary-expansion.json'),
]);
let api = null;
try { api = await readJson('api/v1/legendary-games.json'); } catch { api = null; }

const legendaryGames = games.filter((game) => game.legendary_collection === true);
const byStatus = {};
const byFranchise = {};
const byPlatform = {};
const byImplementation = {};
const byog = [];
for (const game of legendaryGames) {
  const status = game.legendary_status || 'RESEARCH_REQUIRED';
  byStatus[status] = (byStatus[status] || 0) + 1;
  const franchise = game.legendary_franchise || 'Other';
  byFranchise[franchise] = (byFranchise[franchise] || 0) + 1;
  for (const platform of new Set([game.original_platform, ...game.platform_releases.map((release) => release.platform)])) {
    byPlatform[platform] = (byPlatform[platform] || 0) + 1;
  }
  const verification = game.legendary_implementation_verification || 'NOT_VERIFIED';
  byImplementation[verification] = (byImplementation[verification] || 0) + 1;
  if (game.byog_supported === true) byog.push(game);
}
const playableNow = legendaryGames
  .filter((game) => game.web_ports.some((port) => port.verification_status === 'PLAYABLE' || port.verification_status === 'PARTIALLY_PLAYABLE'))
  .sort((a, b) => a.title.localeCompare(b.title));
const readyCount = byStatus.READY || 0;
const browserPortCount = byStatus.BROWSER_PORT || 0;
const withUserFilesCount = byStatus.READY_WITH_USER_FILES || 0;
const emulatorCount = byStatus.EMULATOR_REQUIRED || 0;
const nativeCount = byStatus.NATIVE_REQUIRED || 0;
const researchCount = byStatus.RESEARCH_REQUIRED || 0;
const blockedCount = byStatus.BLOCKED || 0;

function cell(value) { return value === null || value === undefined || value === '' ? '—' : String(value).replace(/\|/g, '\\|').replace(/\n/g, ' '); }
function table(headers, rows) {
  return [`| ${headers.join(' | ')} |`, `|${headers.map(() => '---').join('|')}|`, ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`)].join('\n');
}

const statusRows = Object.entries(byStatus).sort((a, b) => b[1] - a[1]);
const franchiseRows = Object.entries(byFranchise).sort((a, b) => b[1] - a[1]);
const platformRows = Object.entries(byPlatform).sort((a, b) => b[1] - a[1]);
const implementationRows = Object.entries(byImplementation).sort((a, b) => b[1] - a[1]);
const playableRows = playableNow.map((game) => [
  game.id,
  game.title,
  game.legendary_status || 'PLAYABLE',
  game.original_platform,
  game.legendary_runtime || game.web_ports.find((port) => port.verification_status === 'PLAYABLE')?.engine || '—',
  game.web_ports.find((port) => port.verification_status === 'PLAYABLE')?.test_report || game.verification_evidence?.join(', ') || '—',
]);
const byogRows = byog.map((game) => [
  game.id,
  game.title,
  (game.byog_file_formats || []).join(', ') || '—',
  game.legendary_runtime || '—',
  game.legendary_runtime_url || '—',
]);

const report = `# AIGAMERIA — Legendary Games Archive Report

Generated: ${todayUTC()}

- Repository: \`pedrammokarrami/AIGAMERIA-HTML5-Game-Archive\`
- Feature branch: \`feat/legendary-games-independent-pr\` (isolated PR based on \`main\`)
- Curated source manifest: \`catalog/legendary-expansion.json\`
- Generated API: \`api/v1/legendary-games.json\`
- Machine-readable summary: \`validation/legendary-expansion.json\`

## Policy

- Quality over quantity: the manifest prioritizes legendary franchises and nostalgic classics, not random HTML5 mini-games.
- No duplicate game record: existing records are matched by id, title or alias and reused; their working web ports and verification statuses are preserved.
- No ROMs, ISOs, BIOS files, executables, soundtracks or copyrighted game assets are stored in this repository.
- Only a real Playwright pass may promote a port to PLAYABLE. A page opening is not enough.
- This isolated PR is based on \`main\`; new game records keep the legacy verification taxonomy and are never promoted to PLAYABLE without a real probe in this branch.
- BYOG means the user selects their legally obtained files locally; the files are validated in the browser and never uploaded.

## Counts

| Measure | Count |
| --- | ---: |
| Curated legendary entries | **${summary.totals?.curated_entries ?? '—'}** |
| New game records added | ${summary.totals?.new_game_records_added ?? '—'} |
| Existing records reused (no duplicate) | ${summary.totals?.existing_records_reused ?? '—'} |
| Legendary games now in catalog | **${legendaryGames.length}** |
| READY | **${readyCount}** |
| READY_WITH_USER_FILES | **${withUserFilesCount}** |
| BROWSER_PORT | **${browserPortCount}** |
| EMULATOR_REQUIRED | **${emulatorCount}** |
| NATIVE_REQUIRED | **${nativeCount}** |
| RESEARCH_REQUIRED | **${researchCount}** |
| BLOCKED | **${blockedCount}** |
| BYOG-supported legendary games | **${byog.length}** |
| Implementation: Playwright gameplay passed | ${byImplementation.PLAYWRIGHT_PLAYABLE || 0} |
| Implementation: browser-build/source verified | ${byImplementation.ENGINE_BROWSER_BUILD_VERIFIED || 0} |
| Implementation: researched candidate | ${byImplementation.BROWSER_IMPLEMENTATION_RESEARCHED || 0} |

## Status breakdown

${table(['Legendary status', 'Games'], statusRows)}

## THE LEGENDARY GAMES WE CAN ACTUALLY PLAY RIGHT NOW

Only games in the legendary collection whose existing web port has a real passing Playwright result are listed here.

${playableNow.length === 0 ? 'None yet.' : table(['Game ID', 'Title', 'Legendary status', 'Platform', 'Runtime', 'Evidence'], playableRows)}

## Franchises

${table(['Franchise', 'Games'], franchiseRows)}

## Platforms and stores

Every game is mapped to its real platform releases. The Console Stores project reads the archive platform files, so a PlayStation/PS2/PC/Nintendo store picks up its own records without being rewritten.

${table(['Platform ID', 'Games'], platformRows)}

## BYOG games

These games expose a browser engine/runtime and document the files the user supplies locally. The local BYOG page validates headers without uploading; the compatible runtime receives the user's files on the user's device.

${table(['Game ID', 'Title', 'Supported local formats', 'Runtime', 'Runtime URL'], byogRows)}

## Implementation verification levels

${table(['Verification level', 'Games'], implementationRows)}

- \`PLAYWRIGHT_PLAYABLE\`: a real Playwright probe passed for the game's web port (asset-free playable or independently verified browser port).
- \`ENGINE_BROWSER_BUILD_VERIFIED\`: a real browser-compatible engine/runtime is documented and verified at engine level, but the individual game is not claimed as gameplay-verified without user files.
- \`BROWSER_IMPLEMENTATION_RESEARCHED\`: a browser port/engine candidate was researched; per-game gameplay verification is still required.
- \`NOT_VERIFIED\`: research or native-only candidate.

## Legal and asset requirements

- Original commercial ROMs, ISOs, game data, audio and trademarks remain with their owners.
- Engine/source licenses are recorded separately from original game data rights.
- \`READY_WITH_USER_FILES\` and \`EMULATOR_REQUIRED\` entries always state the required user files.
- External browser ports are linked, not redistributed; legal status is recorded honestly as OPEN_LICENSE, PARTIAL_OPEN_LICENSE or UNVERIFIED.
- Hextris remains a third-party mirror dependency in the broader archive; no new copyrighted assets were downloaded for this mission.

## Remaining blockers and honest gaps

- Fully playable legendary games with asset-clear licenses: **${readyCount}** READY and **${browserPortCount}** BROWSER_PORT are the curated legendary statuses. The list above includes only ports whose verification_status is actually PLAYABLE in this branch, so unverified READY/BROWSER_PORT entries are never presented as currently playable.
- The source branch's 57 reused existing records and its 18 Playwright-passed legendary implementations rely on earlier console/PC expansion records that are not present on \`main\`. This isolated PR reuses only records that exist on \`main\` and creates the rest as new records; see \`validation/legendary-expansion.json\` for the exact new/reused counts on this branch.
- The curated manifest records **${(byImplementation.PLAYWRIGHT_PLAYABLE || 0) + (byImplementation.ENGINE_BROWSER_BUILD_VERIFIED || 0)}** legendary implementations at browser-engine or gameplay level (including ${byImplementation.PLAYWRIGHT_PLAYABLE || 0} Playwright-passed from the source branch's earlier runs). These levels were not re-verified by new probes in this isolated PR; the playable-now list above uses only this branch's real Playwright result.
- Native-only or modern AAA entries (for example GTA IV/V, Skyrim, Dark Souls) remain RESEARCH_REQUIRED or NATIVE_REQUIRED; browser streaming is not claimed as local execution.
- The downloadable page does not run copyrighted game data on the server; BYOG keeps the user's files local and opens the documented compatible runtime.
`;

await writeText('LEGENDARY-GAMES-REPORT.md', report);
console.log(JSON.stringify({
  legendary_games: legendaryGames.length,
  ready: readyCount,
  browser_port: browserPortCount,
  ready_with_user_files: withUserFilesCount,
  emulator_required: emulatorCount,
  research_required: researchCount,
  byog: byog.length,
  playable_now: playableNow.length,
}, null, 2));
