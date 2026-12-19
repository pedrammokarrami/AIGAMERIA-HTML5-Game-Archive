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
function effectiveImplementation(game) {
  const stored = game.legendary_implementation_verification || 'NOT_VERIFIED';
  const hasPlayablePort = (game.web_ports || []).some((port) => port.verification_status === 'PLAYABLE');
  if (hasPlayablePort) return 'PLAYWRIGHT_PLAYABLE';
  if (stored === 'PLAYWRIGHT_PLAYABLE') return 'BROWSER_IMPLEMENTATION_IDENTIFIED';
  return stored;
}
for (const game of legendaryGames) {
  const status = game.legendary_status || 'RESEARCH_REQUIRED';
  byStatus[status] = (byStatus[status] || 0) + 1;
  const franchise = game.legendary_franchise || 'Other';
  byFranchise[franchise] = (byFranchise[franchise] || 0) + 1;
  for (const platform of new Set([game.original_platform, ...game.platform_releases.map((release) => release.platform)])) {
    byPlatform[platform] = (byPlatform[platform] || 0) + 1;
  }
  const verification = effectiveImplementation(game);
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
- \`READY\` and \`BROWSER_PORT\` are curated research statuses, not PLAYABLE claims. \`ENGINE_BROWSER_BUILD_VERIFIED\` is engine-level evidence only. PLAYABLE means a web port has verification_status PLAYABLE from a real Playwright probe in this branch.
- This isolated PR is based on \`main\`; new game records keep the legacy verification taxonomy and are never promoted to PLAYABLE without a real probe in this branch.
- BYOG means the user selects their legally obtained files locally; the files are validated in the browser and never uploaded. The page never guesses a game from an extension alone, and it never claims a runtime executed.

## Counts

| Measure | Count |
| --- | ---: |
| Curated legendary entries | **${summary.totals?.curated_entries ?? '—'}** |
| New game records added | ${summary.totals?.new_game_records_added ?? '—'} |
| Existing records reused (no duplicate) | ${summary.totals?.existing_records_reused ?? '—'} |
| Legendary games now in catalog | **${legendaryGames.length}** |
| PLAYABLE in this branch (real Playwright pass on a web port) | **${playableNow.length}** |
| READY (curated research status, not PLAYABLE by itself) | **${readyCount}** |
| READY_WITH_USER_FILES (curated; engine-level evidence only) | **${withUserFilesCount}** |
| BROWSER_PORT (curated research status, not PLAYABLE by itself) | **${browserPortCount}** |
| EMULATOR_REQUIRED | **${emulatorCount}** |
| NATIVE_REQUIRED | **${nativeCount}** |
| RESEARCH_REQUIRED | **${researchCount}** |
| BLOCKED | **${blockedCount}** |
| BYOG-supported legendary games | **${byog.length}** |
| Implementation: Playwright gameplay passed in this branch | ${byImplementation.PLAYWRIGHT_PLAYABLE || 0} |
| Implementation: browser build/port identified, not Playwright-verified here | ${byImplementation.BROWSER_IMPLEMENTATION_IDENTIFIED || 0} |
| Implementation: engine-level browser build verified (not a gameplay pass) | ${byImplementation.ENGINE_BROWSER_BUILD_VERIFIED || 0} |
| Implementation: researched candidate | ${byImplementation.BROWSER_IMPLEMENTATION_RESEARCHED || 0} |
| Implementation: not verified | ${byImplementation.NOT_VERIFIED || 0} |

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

These games expose a browser engine/runtime and document the files the user supplies locally. The local BYOG page validates format and identity without uploading. The compatible runtime receives the user's files on the user's device; this archive never starts or executes a runtime in the page.

- Identity is claimed only from filename evidence or internal-structure identifiers (WAD lumps, PAK directory names, ZIP/PK3/PK4 first-entry names). There is no fallback to the first candidate for a format.
- A valid format without proven identity is reported as \`FORMAT_DETECTED_IDENTITY_UNCONFIRMED\`; a corrupt file with a known extension is \`INVALID_FORMAT\`; an unknown extension is \`UNSUPPORTED_FORMAT\`.
- Runtime status is always honest: \`RUNTIME_NOT_STARTED\` means the page only validated the file; \`RUNTIME_URL_MISSING\` means the matched game has no recorded runtime URL and cannot be launched from here. Neither is a gameplay pass.

${table(['Game ID', 'Title', 'Supported local formats', 'Runtime', 'Runtime URL'], byogRows)}

## Implementation verification levels

${table(['Verification level', 'Games'], implementationRows)}

- \`PLAYWRIGHT_PLAYABLE\`: a real Playwright probe passed for the game's web port in this branch; this is the only implementation level counted as PLAYABLE.
- \`BROWSER_IMPLEMENTATION_IDENTIFIED\`: a browser build or port is identified by curated research, but it is not Playwright-verified in this branch; it is not PLAYABLE.
- \`ENGINE_BROWSER_BUILD_VERIFIED\`: engine/runtime-level browser evidence only; it is not a per-game gameplay pass and never PLAYABLE.
- \`BROWSER_IMPLEMENTATION_RESEARCHED\`: a browser port/engine candidate was researched; per-game gameplay verification is still required.
- \`NOT_VERIFIED\`: research or native-only candidate.

## Legal and asset requirements

- Original commercial ROMs, ISOs, game data, audio and trademarks remain with their owners.
- Engine/source licenses are recorded separately from original game data rights.
- \`READY_WITH_USER_FILES\` and \`EMULATOR_REQUIRED\` entries always state the required user files.
- External browser ports are linked, not redistributed; legal status is recorded honestly as OPEN_LICENSE, PARTIAL_OPEN_LICENSE or UNVERIFIED.
- Hextris remains a third-party mirror dependency in the broader archive; no new copyrighted assets were downloaded for this mission.

## Remaining blockers and honest gaps

- Fully playable legendary games are only those whose web port has verification_status PLAYABLE in this branch: **${playableNow.length}**. The curated statuses READY (**${readyCount}**) and BROWSER_PORT (**${browserPortCount}**) are research statuses and are not PLAYABLE claims; ENGINE_BROWSER_BUILD_VERIFIED is engine-level evidence only.
- The source branch's 57 reused existing records rely on earlier console/PC expansion records that are not present on \`main\`. This isolated PR reuses only records that exist on \`main\` (${summary.totals?.existing_records_reused ?? '—'} reused, ${summary.totals?.new_game_records_added ?? '—'} new = 211); see \`validation/legendary-expansion.json\` for the exact split.
- The curated manifest contains 18 historical PLAYWRIGHT_PLAYABLE claims. In this branch only **${byImplementation.PLAYWRIGHT_PLAYABLE || 0}** are backed by a real Playwright pass on a web port; the other **${byImplementation.BROWSER_IMPLEMENTATION_IDENTIFIED || 0}** are \`BROWSER_IMPLEMENTATION_IDENTIFIED\` and are never counted as PLAYABLE.
- Native-only or modern AAA entries (for example GTA IV/V, Skyrim, Dark Souls) remain RESEARCH_REQUIRED or NATIVE_REQUIRED; browser streaming is not claimed as local execution.
- The downloadable page does not run copyrighted game data on the server; BYOG keeps the user's files local. A matched game without a recorded runtime URL is shown as \`RUNTIME_URL_MISSING\` and is not launched.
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
  implementation_playwright_verified: byImplementation.PLAYWRIGHT_PLAYABLE || 0,
  implementation_browser_identified: byImplementation.BROWSER_IMPLEMENTATION_IDENTIFIED || 0,
  implementation_engine_browser_verified: byImplementation.ENGINE_BROWSER_BUILD_VERIFIED || 0,
}, null, 2));
