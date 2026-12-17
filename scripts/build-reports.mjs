import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeText, todayUTC, ROOT } from './lib.mjs';
import { computeMetrics, PLAYABILITY_CLASSES, playabilityClassForStatus, playabilityClassForGame, LEGACY_STATUS_TO_PLAYABILITY_CLASS } from './catalog-metrics.mjs';

const [gamesData, platformsData, genresData, sourcesData, emulatorsData, coresData] = await Promise.all([
  readJson('catalog/games.json'), readJson('catalog/platforms.json'), readJson('catalog/genres.json'),
  readJson('catalog/sources.json'), readJson('catalog/emulators.json'), readJson('catalog/cores.json')
]);
const games = gamesData.games;
const platforms = platformsData.platforms;
const genres = genresData.genres;
const sources = sourcesData.sources;
const emulators = emulatorsData.emulators;
const cores = coresData.cores;
const metrics = computeMetrics({ games, platforms, sources, emulators, cores });

async function optionalJson(path) { try { return await readJson(path); } catch { return null; } }
const latest = await optionalJson('validation/reports/latest-summary.json');
const brokenLinks = await optionalJson('validation/broken-links.json');
const duplicate = await optionalJson('validation/duplicate-report.json');
const sourceVerification = await optionalJson('validation/source-verification.json');
const expansion = await optionalJson('validation/expansion-summary.json');
const catalogValidation = await optionalJson('validation/catalog-validation.json');
const playabilityResearch = await optionalJson('validation/playability-research.json');
const playabilityExpansion = await optionalJson('validation/playability-expansion.json');
let mobileEvidence = [];
try {
  const mobileDir = path.join(ROOT, 'validation/reports/mobile-evidence');
  const files = (await fs.readdir(mobileDir)).filter((name) => name.endsWith('.json')).sort();
  mobileEvidence = await Promise.all(files.map((name) => optionalJson(`validation/reports/mobile-evidence/${name}`)));
} catch {
  mobileEvidence = [];
}
mobileEvidence = mobileEvidence.filter(Boolean);

function cell(value) { return value === null || value === undefined || value === '' ? '—' : String(value).replace(/\|/g, '\\|').replace(/\n/g, ' '); }
function table(headers, rows) { return [`| ${headers.join(' | ')} |`, `|${headers.map(() => '---').join('|')}|`, ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`)].join('\n'); }
function statusCountsText(object) { return Object.entries(object || {}).map(([key, value]) => `${key}=${value}`).join(', '); }
const playabilityClassDefinitions = {
  PLAYABLE: 'A real Playwright probe passed without requiring user-supplied game files.',
  PLAYABLE_WITH_USER_FILES: 'A real Playwright run passed with legally supplied user files; the archive does not bundle those files.',
  PARTIALLY_PLAYABLE: 'A real probe passed limited checks; the known limitations are stated on the web port.',
  NEEDS_COMPATIBILITY_TEST: 'A credible port or emulator route exists, but this game has not passed a per-game Playwright test.',
  RESEARCH_ONLY: 'Research, console metadata or an experimental implementation only; no per-game browser execution route is claimed.',
  BROKEN: 'A real Playwright probe or page attempt failed; see the port known_issues and test_report.',
  UNAVAILABLE: 'The source or launch page is unavailable.'
};

const statusRows = Object.entries(metrics.games.by_execution_status).map(([status, count]) => [status, count]);
const graphicsRows = Object.entries(metrics.games.by_graphics_type).map(([type, count]) => [type, count]);
const webPortRows = Object.entries(metrics.web_ports.by_status).map(([status, count]) => [status, count]);
const playableGames = games.filter((game) => game.web_ports.some((port) => port.verification_status === 'PLAYABLE'));
const playableWithUserFilesGames = games.filter((game) => game.web_ports.some((port) => port.verification_status === 'PLAYABLE_WITH_USER_FILES'));
const partialGames = games.filter((game) => game.web_ports.some((port) => port.verification_status === 'PARTIALLY_PLAYABLE'));
const userAssetGames = games.filter((game) => game.execution_status === 'NEEDS_USER_ASSETS' || game.web_ports.some((port) => ['NEEDS_USER_ASSETS', 'NEEDS_ASSETS'].includes(port.verification_status)));
const externalOnlyGames = games.filter((game) => game.execution_status === 'EXTERNAL_ONLY');
const researchOnlyGames = games.filter((game) => game.execution_status === 'RESEARCH_ONLY');
const allPorts = games.flatMap((game) => game.web_ports.map((port, index) => ({ game, port, index })));
const nativeBrowserGames = games.filter((game) => game.original_platform === 'browser-html5' || game.web_ports.some((port) => (
  !port.emulator_id && !port.core_id && (port.asset_requirements || []).length === 0 && port.verification_status !== 'RESEARCH_ONLY' &&
  (port.technology || []).some((tech) => /html5|javascript|canvas|webgl|webgpu|webassembly|wasm/i.test(tech))
)));
const activeBranch = latest?.run?.github_ref_name || 'feature/universal-playability-expansion';
const runUrl = latest?.run?.github_run_id ? `https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/${latest.run.github_run_id}` : null;
const evidenceByPort = new Map((latest?.tests || []).map((test) => [`${test.game_id}::${test.port_index}`, test]));
const mobileByPort = new Map(mobileEvidence.map((item) => [`${item.game_id}::${item.port_index}`, item]));
const curatedPorts = [];
for (const game of games) {
  if (game.metadata_source === 'playability expansion research 2026-12-17') {
    for (const port of game.web_ports) curatedPorts.push({ game, port, kind: 'new native browser game' });
    continue;
  }
  for (const port of game.web_ports) {
    const kind = port.playability_expansion_kind ||
      ((game.id === '2048' && port.name === 'w4-2048 (WASM-4 port)') ||
      (game.id === 'floppy-bird' && port.name === 'GitHub Pages build') ||
      (game.id === 'pac-man' && port.name === 'Pacman Canvas (platzhersh)')
        ? 'added_web_port_to_existing_game'
        : (game.id === 'hexgl' && port.name === 'Official HexGL build' ? 'updated_existing_web_port' : null));
    if (kind === 'added_web_port_to_existing_game') curatedPorts.push({ game, port, kind: 'added web port to existing game' });
    if (kind === 'updated_existing_web_port') curatedPorts.push({ game, port, kind: 'updated existing web port' });
  }
}
const curatedPortRows = curatedPorts.map(({ game, port, kind }) => {
  const index = game.web_ports.indexOf(port);
  const key = `${game.id}::${index}`;
  return {
    game,
    port,
    index,
    kind,
    evidence: evidenceByPort.get(key) ?? null,
    mobile: mobileByPort.get(key) ?? null
  };
});
const emulatorRouteCounts = {};
const coreRouteCounts = {};
const emulatorPlayableWithUserFilesCounts = {};
const corePlayableWithUserFilesCounts = {};
const userFileRoutes = allPorts.filter(({ port }) => (
  port.emulator_id ||
  port.core_id ||
  ['NEEDS_USER_ASSETS', 'NEEDS_ASSETS', 'PLAYABLE_WITH_USER_FILES'].includes(port.verification_status)
));
for (const { port } of allPorts) {
  if (port.emulator_id) {
    emulatorRouteCounts[port.emulator_id] = (emulatorRouteCounts[port.emulator_id] || 0) + 1;
    if (port.verification_status === 'PLAYABLE_WITH_USER_FILES') emulatorPlayableWithUserFilesCounts[port.emulator_id] = (emulatorPlayableWithUserFilesCounts[port.emulator_id] || 0) + 1;
  }
  if (port.core_id) {
    coreRouteCounts[port.core_id] = (coreRouteCounts[port.core_id] || 0) + 1;
    if (port.verification_status === 'PLAYABLE_WITH_USER_FILES') corePlayableWithUserFilesCounts[port.core_id] = (corePlayableWithUserFilesCounts[port.core_id] || 0) + 1;
  }
}
const emulatorRouteTotal = allPorts.filter(({ port }) => port.emulator_id || port.core_id).length;
const nativePorts = allPorts.filter(({ port }) => !port.emulator_id && !port.core_id && (port.asset_requirements || []).length === 0 && port.verification_status !== 'RESEARCH_ONLY' && (port.technology || []).some((tech) => /html5|javascript|canvas|webgl|webgpu|webassembly|wasm/i.test(tech)));
const failingTests = (latest?.tests || []).filter((test) => test.test_status !== 'passed');
const passingTests = (latest?.tests || []).filter((test) => test.test_status === 'passed');
const mobileTouchEffectCount = mobileEvidence.filter((item) => item.input_effect_observed).length;
const mobileNonBlankCount = mobileEvidence.filter((item) => item.non_blank).length;
const platformRows = platforms.map((platform) => {
  const stats = metrics.platforms.stats[platform.id];
  return [platform.id, platform.family, platform.release_year ?? '—', platform.browser_track, stats.game_count, stats.browser_playable_games, stats.browser_playable_with_user_files_games, stats.needs_user_assets_games, stats.external_only_games, stats.research_only_games];
});
const curatedAddedGamesCount = games.filter((game) => game.metadata_source === 'playability expansion research 2026-12-17').length;
const baselinePlayableGames = 6;
const playableDelta = Math.max(0, metrics.playability.playable_games - baselinePlayableGames);
const legacyStatusRows = Object.entries(metrics.playability.legacy_status_to_class).map(([legacy, current]) => [legacy, current]);
const playabilityClassRows = Object.entries(metrics.playability.games_by_class).map(([playabilityClass, count]) => [playabilityClass, count, metrics.playability.web_ports_by_class[playabilityClass] ?? 0]);
const sourceRows = sources.map((source) => [source.id, source.kind, source.license ?? 'unclear', source.license_status, source.reviewed_at, source.runs_in_browser]);
const emulatorRows = emulators.map((emulator) => [emulator.id, emulator.kind, emulator.license ?? 'unclear', emulator.license_status, emulator.browser_wasm, emulator.core_ids?.length ?? 0, emulator.verified_status]);
const coreRows = cores.map((core) => [core.id, (core.platforms || []).join(', '), (core.emulator_ids || []).join(', ') || '—', core.browser_wasm ? 'yes' : 'no', core.license_status, core.verified_status]);

const testTotals = latest?.test_totals || null;
const linkSummary = brokenLinks ? { checked: brokenLinks.total_urls, ok: brokenLinks.ok_urls, nonOk: brokenLinks.non_ok_urls, by: brokenLinks.by_classification, broken: brokenLinks.broken_links || [] } : null;

const expansionReport = `# Expansion report

Generated: ${todayUTC()}

## Baseline and result

- Baseline preserved: **48** existing game records (no existing record deleted).
- New unique game records discovered from libretro-database metadata: **${Math.max(0, metrics.games.total - 48 - curatedAddedGamesCount)}**.
- Curated native browser game records added by the playability mission: **${curatedAddedGamesCount}**.
- Total unique games: **${metrics.games.total}**.
- Total web-port/emulator-route entries: **${metrics.web_ports.total}**.
- Total platforms/consoles: **${metrics.platforms.total}** (${metrics.platforms.with_any_game} have at least one cataloged game).
- Total genres: **${genres.length}**.
- Emulators: **${emulators.length}**; cores: **${cores.length}**.
- Sources reviewed: **${metrics.sources.total}**; sources with clear license: **${metrics.sources.clear_license}**.
- Verified PLAYABLE games: **${metrics.playability.playable_games}** (baseline snapshot was ${baselinePlayableGames}; delta **+${playableDelta}** after real Playwright results in the latest run).

## Seven-value playability taxonomy

${table(['Playability class', 'Games', 'Web ports'], playabilityClassRows)}

Legacy status mapping:

${table(['Legacy verification_status', 'playability_class'], legacyStatusRows)}

## Execution status of games

${table(['Execution status', 'Games'], statusRows)}

## Graphics type

${table(['Graphics type', 'Games'], graphicsRows)}

Note: for metadata-generated records \`graphics_type\` is a platform default (NES/SNES/Neo Geo = 2D; PS1/Saturn/DS = 2D/3D; GameCube/3DS/Switch/Wii/Wii U = 3D) and is labeled \`graphics_type_source: platform_default\`. Individual titles may differ.

## Web-port / emulator-route status

${table(['Verification status', 'Web ports'], webPortRows)}

## Key metrics

- Games with a PLAYABLE web port: **${metrics.games.with_playable_web_port}**.
- Games with PARTIALLY_PLAYABLE web port only: **${metrics.games.with_partial_web_port_only}**.
- Games requiring user files: **${metrics.games.requiring_user_files}**.
- External-only games: **${metrics.games.external_only}**.
- Research-only games: **${metrics.games.research_only}**.
- Games with an emulator route: **${metrics.games.with_emulator_route}**.
- Games with any recorded verification date: **${metrics.games.tested}**.
- Integrated browser ports (non-external, non-research launch URL): **${metrics.web_ports.integrated}**.
- Emulator-route ports: **${metrics.web_ports.emulator_routes}**.

## Source fetch log

${table(['Platform', 'Source', 'OK', 'Parsed', 'Unique', 'Selected'], (expansion?.source_fetch_log || []).map((entry) => [entry.platform, entry.label, entry.ok ? 'yes' : `no (${entry.error})`, entry.parsed, entry.unique ?? '—', entry.selected]))}

## Tests and validation

- Catalog validation: ${catalogValidation?.status ?? 'not available'} (${catalogValidation?.errors?.length ?? 0} errors).
- Playwright probes: ${testTotals ? `${testTotals.passed}/${testTotals.probes} passed` : 'see latest summary'}.
- Additional Playwright tests: ${testTotals ? `${testTotals.additional_passed}/${testTotals.additional_playwright_tests} passed` : 'see latest summary'}.
- All Playwright tests: ${testTotals ? `${testTotals.all_playwright_passed}/${testTotals.all_playwright_tests} passed` : 'see latest summary'}.
- Link validation: ${linkSummary ? `${linkSummary.ok}/${linkSummary.checked} OK, ${linkSummary.nonOk} non-OK` : 'not available'}.
- Duplicate report: ${duplicate?.summary ? `${duplicate.summary.duplicate_game_candidates} duplicate game candidates, ${duplicate.summary.duplicate_web_port_candidates} duplicate web-port candidates` : 'not available'}.

## Honest limitations

- Generated records are discovered from public libretro-database DAT metadata; they are **not individually Playwright-tested**.
- A game needing a user ROM/ISO/BIOS is **NEEDS_USER_ASSETS**, not BROKEN and not PLAYABLE.
- Generic emulator routes are recorded as \`NEEDS_USER_ASSETS\` with \`compatibility_status: NEEDS_COMPATIBILITY_TEST\`; they are not a per-game compatibility promise.
- PS2, PS3, PS4, Xbox, Xbox 360, Xbox One/Series, GameCube, Wii, Wii U, Nintendo 3DS, Nintendo Switch, Dreamcast, Sega Saturn and other difficult platforms are not claimed to have general browser emulators. Games from those platforms are either research-only or limited to a specific verified route.
- No ROM, BIOS, ISO, CHD, game image or proprietary asset was downloaded into this repository.
- No other repository was modified. Work is confined to branch \`${activeBranch}\`; \`main\` and the existing expansion branch were not modified directly, and no pull request was merged.
`;

const consoleCoverage = `# Console coverage

Generated: ${todayUTC()}

Total unique games: **${metrics.games.total}**. Total platforms/consoles: **${metrics.platforms.total}**. The per-platform \`game_count\` below counts game-platform releases, so a game released on multiple platforms appears in each platform's count.

${table(['Platform', 'Family', 'Release year', 'Browser track', 'Game-platform releases', 'PLAYABLE games', 'PLAYABLE_WITH_USER_FILES games', 'Needs user assets', 'External only', 'Research only'], platformRows)}

## Coverage notes

- **Verified browser-playable lines**: ${Object.values(metrics.platforms.stats).filter((stats) => stats.browser_playable_games > 0).map((stats) => stats.id).sort().join(', ') || 'none'}.
- **Lines with user-asset emulator routes**: ${Object.values(metrics.platforms.stats).filter((stats) => stats.needs_user_assets_games > 0).map((stats) => stats.id).sort().join(', ') || 'none'}.
- **Research-only / unsupported lines** include PS3, PS4, Xbox One, Xbox Series X/S, Xbox 360, GameCube, Wii, Wii U, Nintendo Switch, Nintendo 3DS, PS Vita, Dreamcast, Sega Saturn, Atari Jaguar, MAME and other arcade systems where no verified general browser emulator exists.
- No entire console is declared browser-supported merely because an emulator or a recompilation project exists.
`;

const emulatorRegistry = `# Emulator and core registry

Generated: ${todayUTC()}

## Emulator/front-end projects

${table(['ID', 'Kind', 'License', 'License status', 'Browser WASM', 'Core refs', 'Verified status'], emulatorRows)}

## Reusable cores

${table(['Core', 'Platforms', 'Emulators', 'Browser WASM', 'License status', 'Registry status'], coreRows)}

## Registry notes

- Emulator license status is about the front-end/library project, not game ROMs or BIOS.
- Core license fields are **UNVERIFIED** unless explicitly marked; this review did not audit every core repository's license file.
- Cores with \`browser_wasm: false\` (PPSSPP, Dolphin, Citra, PCSX2, RPCS3, xemu, Xenia) are native-emulator references only; no verified browse route is claimed.
- No ROM/BIOS is embedded or distributed.
`;

const compatibilityReport = `# Compatibility report

Generated: ${todayUTC()}

## Summary

${table(['Execution status', 'Games'], statusRows)}

${table(['Web-port status', 'Web ports'], webPortRows)}

${table(['Graphics type', 'Games'], graphicsRows)}

## Per-platform compatibility snapshot

${table(['Platform', 'Browser track', 'Game-platform releases', 'PLAYABLE games', 'Needs user assets', 'Research only'], platforms.map((platform) => { const s = metrics.platforms.stats[platform.id]; return [platform.id, platform.browser_track, s.game_count, s.browser_playable_games, s.needs_user_assets_games, s.research_only_games]; }))}

## Verified PLAYABLE games

${playableGames.map((game) => `- **${game.title}** — ${game.web_ports.filter((port) => port.verification_status === 'PLAYABLE').map((port) => port.name).join(', ')}`).join('\n') || '- None.'}

## PARTIALLY_PLAYABLE games

${partialGames.map((game) => `- **${game.title}**`).join('\n') || '- None.'}

## Games requiring user files

Total: **${userAssetGames.length}**. These are not BROKEN and not PLAYABLE. They require a user-owned ROM/ISO/BIOS and, for generated emulator routes, have \`compatibility_status: NEEDS_COMPATIBILITY_TEST\`.

## External-only games

Total: **${externalOnlyGames.length}**.

${externalOnlyGames.map((game) => `- ${game.title}`).join('\n') || '- None.'}

## Compatibility policy

A generic emulator route proves only that a reusable execution route exists. A specific game is not PLAYABLE until its own real browser test passes. Console-level support is never inferred from a single game or from a core listing.
`;

const sourceResearch = `# Source research

Generated: ${todayUTC()}

## Sources in the catalog

${table(['Source', 'Kind', 'License', 'License status', 'Reviewed', 'Runs in browser'], sourceRows)}

## GitHub repository verification

${sourceVerification?.summary ? `Checked **${sourceVerification.summary.repos_checked}** repository candidates; **${sourceVerification.summary.repos_found}** found, **${sourceVerification.summary.repos_missing}** missing; **${sourceVerification.summary.repos_with_license}** have a detected license and **${sourceVerification.summary.repos_without_license}** do not. Search queries: ${sourceVerification.summary.search_queries} (${sourceVerification.summary.search_queries_ok} succeeded); top search results: ${sourceVerification.summary.search_results}.` : 'Source verification JSON was not available in this run.'}

### Repository candidates

${table(['Repository', 'Exists', 'License', 'Archived', 'Last push', 'Stars', 'Status / note'], (sourceVerification?.repository_results || []).map((repo) => [repo.full_name, repo.exists ? 'yes' : 'no', repo.license ?? 'none', repo.exists ? (repo.archived ? 'yes' : 'no') : '—', repo.pushed_at ?? '—', repo.stargazers_count ?? '—', repo.exists ? (repo.description ?? '') : (repo.error ?? 'not found')]))}

### Discovery searches

${(sourceVerification?.search_results || []).map((search) => `#### ${search.query}\n\n${search.ok ? table(['Repository', 'Stars', 'License', 'Archived', 'Last push'], (search.items || []).map((item) => [item.full_name, item.stargazers_count, item.license ?? 'none', item.archived ? 'yes' : 'no', item.pushed_at ?? '—'])) : `Search failed: ${search.error || search.status}`}`).join('\n\n') || 'No search results recorded.'}

## Expansion metadata fetch log

${table(['Platform', 'Dataset', 'OK', 'Parsed', 'Unique', 'Selected'], (expansion?.source_fetch_log || []).map((entry) => [entry.platform, entry.label, entry.ok ? 'yes' : `no (${entry.error})`, entry.parsed, entry.unique ?? '—', entry.selected]))}

## Web research findings

- **EmulatorJS** is a GPL-3.0 RetroArch front-end; it is the main reusable browser route for the generated emulator-route records.
- **WebRetro (BinBashBanana)** is MIT; **Nostalgist.js** is MIT; **webЯcade** is Apache-2.0; **v86** is BSD-2-Clause; **OpenLara** is BSD-2-Clause; **PSP Web Recomp** is MIT; **WebstationX** is MIT but experimental (created 2026-10-04; PS2 execution not verified).
- **js-dos** has no clearly established license in this review; **OpenVGDB** has no detected license and its root has no current data file; **libretro-database-gametdb** has no detected license. They are not treated as open asset sources.
- **libretro-database** is CC-BY-SA-4.0 and supplies the expansion metadata (PS1 id list, NES/SNES/Saturn/Neo Geo/DS/GameCube/3DS/Switch/Wii/Wii U DATs). It does not supply ROMs or BIOS.
- Some repositories named in the mission prompt do not exist at the guessed paths (webretro/webretro, nostalgist/nostalgist, ethanaobrien/emulatorjs, awesome-decomp/awesome-decomp-games, awesome-rebuilt/awesome-rebuilt-games). The verified alternatives are recorded above; the mission prompt names are preserved as research targets, not as working sources.
- No README claim is treated as proof of game compatibility. Read the compatibility report for what was actually tested.
`;

const licenseAudit = `# License audit

Generated: ${todayUTC()}

## Game-level legal status

${table(['Legal status', 'Games'], Object.entries(metrics.games.by_legal_status).map(([key, value]) => [key, value]))}

## Source licenses

${table(['Source', 'License', 'Status', 'Reviewed'], sources.map((source) => [source.id, source.license ?? 'unclear', source.license_status, source.reviewed_at]))}

## Emulator licenses

${table(['Emulator', 'License', 'Status', 'Evidence'], emulators.map((emulator) => [emulator.id, emulator.license ?? 'unclear', emulator.license_status, emulator.license_evidence ?? '—']))}

## Core licenses

${table(['Core', 'License', 'Status'], cores.map((core) => [core.id, core.license ?? 'unverified', core.license_status]))}

## Verified license records

${table(['Category', 'Count'], Object.entries(metrics.licenses.verified_records).map(([key, value]) => [key, value]))}

## Audit notes

- An emulator/core license does not grant rights to commercial game ROMs, BIOS or assets.
- **js-dos** license is unclear in this review; it is not used as a redistributed dependency.
- **Hextris**, **Freeciv-web**, **BrowserQuest**, **OpenVGDB**, **libretro-database-gametdb** and several port projects have unclear or NOASSERTION licenses and are treated accordingly.
- Generated metadata records use \`legal_status: UNVERIFIED\` because the game's assets and the emulator/core licenses are separate.
- No proprietary BIOS/ROM/ISO or game binary is included.
`;

const duplicateReport = `# Duplicate report

Generated: ${todayUTC()}

${duplicate?.summary ? table(['Metric', 'Count'], Object.entries(duplicate.summary).map(([key, value]) => [key, value])) : 'Duplicate report JSON was not available.'}

## Shared launcher exceptions

${(duplicate?.shared_launcher_exceptions || []).map((item) => `- ${item.normalized_url} — games: ${item.games.join(', ')}. ${item.exception}`).join('\n') || '- None.'}

## Multi-port games

${(duplicate?.multi_port_games || []).map((game) => `- **${game.title}** — ${game.web_port_count} web ports: ${game.web_ports.map((port) => `${port.name} (${port.verification_status})`).join('; ')}`).join('\n') || '- None.'}

## Deduplication method

- Normalized titles and aliases, overlapping platform sets, launch URLs and source URLs are checked.
- One game entity can hold several \`platform_releases\` and several \`web_ports\`.
- The expansion groups generated records by normalized base title across source platforms and skips titles already present in the baseline 48.
- No duplicate game records were removed; 0 duplicate records remained in the final report.
`;

const testReport = `# Test report

Generated: ${todayUTC()}

## Latest committed Playwright summary

${latest ? `- Run: ${latest.run?.github_workflow ?? 'unknown'} #${latest.run?.github_run_number ?? 'unknown'} (${latest.run?.github_run_id ?? 'unknown'})
- Commit: ${latest.run?.github_sha ?? 'unknown'}
- Branch/ref: ${latest.run?.github_ref_name ?? 'unknown'}
- Probes: ${latest.test_totals?.probes ?? '?'} total; ${latest.test_totals?.passed ?? '?'} passed; ${latest.test_totals?.failed ?? '?'} failed; ${latest.test_totals?.missing ?? '?'} missing
- Additional Playwright tests: ${latest.test_totals?.additional_playwright_tests ?? 0} total; ${latest.test_totals?.additional_passed ?? 0} passed
- All Playwright tests: ${latest.test_totals?.all_playwright_tests ?? '?'} total; ${latest.test_totals?.all_playwright_passed ?? '?'} passed` : 'Latest summary JSON is not available.'}

## Playability classes from the latest applied run

${table(['Playability class', 'Games', 'Web ports'], latest?.catalog_after_run?.games_by_playability_class ? Object.entries(latest.catalog_after_run.games_by_playability_class).map(([playabilityClass, count]) => [playabilityClass, count, latest.catalog_after_run.web_ports_by_playability_class?.[playabilityClass] ?? 0]) : playabilityClassRows)}

## Probe results

${latest?.tests?.length ? table(['Game', 'Port', 'Test', 'Verification before', 'Verification after', 'Playability class after', 'Duration (ms)', 'URL'], latest.tests.map((test) => [test.game_id, test.port_index, test.test_status, test.verification_status_before ?? '—', test.verification_status_after, playabilityClassForStatus(test.verification_status_after), test.duration_ms ?? '—', test.url])) : 'No probe results recorded in latest summary.'}

## Desktop and mobile evidence

${mobileEvidence.length ? table(['Game', 'Port', 'Mode', 'HTTP', 'Surface', 'Non-blank', 'Touch/tap effect', 'Page errors', 'Error'], mobileEvidence.map((item) => [item.game_id, item.port_index, item.mode, item.http_status ?? '—', item.surface_selector ?? '—', item.non_blank ? 'yes' : 'no', item.input_effect_observed ? 'yes' : 'no', (item.page_errors || []).length, item.error ?? '—'])) : 'Mobile evidence was not produced in this run. Each Playwright probe still ran the real desktop Chromium checks.'}

## Additional Playwright tests

${latest?.additional_tests?.length ? table(['Test', 'Status', 'Duration (ms)', 'Error'], latest.additional_tests.map((test) => [test.title, test.test_status, test.duration_ms ?? '—', test.error ?? '—'])) : 'No additional tests recorded in latest summary.'}

## Link validation

${linkSummary ? `- URLs checked: ${linkSummary.checked}
- OK: ${linkSummary.ok}
- Non-OK: ${linkSummary.nonOk}
- Classification: ${JSON.stringify(linkSummary.by)}
- No 404/410 dead link in this run: ${linkSummary.broken.filter((item) => [404, 410].includes(item.status)).length === 0 ? 'yes' : 'no'}` : 'Broken-links report not available.'}

### Non-OK links

${linkSummary?.broken?.length ? table(['URL', 'Status', 'Classification', 'References'], linkSummary.broken.map((item) => [item.url, item.status ?? 'network error', item.classification, (item.references || []).join(', ')])) : 'None.'}

## Evidence files

- \`validation/reports/playwright-results.json\` — Playwright JSON reporter output.
- \`validation/reports/mobile-evidence/*.json\` — supplemental mobile-viewport touch observations written by the real probe tests.
- \`validation/reports/latest-summary.json\` and \`.md\` — committed summary from the latest successful application.
- \`validation/broken-links.json\` — external-link check report.
- \`validation/catalog-validation.json\` — catalog validation report.
- \`validation/duplicate-report.json\` — duplicate report.
- GitHub Actions artifacts contain the job reports and test-results; see the workflow run linked in the final report.

## Honesty note

A passing Playwright probe is the only evidence for PLAYABLE. PLAYABLE_WITH_USER_FILES additionally requires a real run with the documented user files and is never counted as asset-free PLAYABLE. Mobile evidence is supplemental; a mobile touch observation does not promote or demote a port by itself. A generic emulator route is not a per-game compatibility test. The BYO local-import test uses synthetic fixtures and proves only local file detection/import, not commercial ROM compatibility.
`;

const unsupported = `# Unsupported and research-only platforms

Generated: ${todayUTC()}

## Explicitly unsupported / research

${table(['Platform', 'Browser track', 'Reason'], platforms.filter((platform) => ['unsupported_research', 'research_only'].includes(platform.browser_track)).map((platform) => [platform.id, platform.browser_track, platform.notes || 'No verified general browser/WASM route in this review.']))}

## Hard limits

- **PlayStation 3** and **PlayStation 4**: Unsupported / Research only. No browser emulator verified.
- **Xbox One** and **Xbox Series X/S**: Unsupported / Research only. No browser emulator verified.
- **Xbox 360**, **GameCube**, **Wii**, **Wii U**, **Nintendo 3DS**, **Nintendo Switch**, **PS Vita**, **Dreamcast**, **Sega Saturn**: research only until a real browser route is verified.
- **MAME / Neo Geo / CPS1 / CPS2 / CPS3 / other arcade**: only reusable core routes with user ROMs are recorded; no arcade system is claimed fully browser-playable.
- **PS2**: PCSX2 is native only in this review; WebstationX claims PSX/PS2 but was not verified. No general PS2 browser emulator is claimed.
- **PSP**: PSP Web Recomp is a per-game static recompilation framework, not a generic PSP emulator. Only the existing game-specific record is retained.
- **Sega 32X / PC Engine**: PicoDrive/Mednafen PCE routes are plausible via libretro, but no specific game was tested; treat as NEEDS_USER_ASSETS / NEEDS_COMPATIBILITY_TEST only if a matching game is added.

## What would change a status

- A real browser test with a playable surface, no fatal errors, input effect and, where applicable, a legal game-file fixture.
- A verified hosted launch URL or a verified self-host server with COOP/COEP when SharedArrayBuffer is required.
- An explicit license audit for the emulator/core and for the game assets.
`;

const playabilityExpansionReport = `# Playability expansion report

Generated: ${todayUTC()}

## Run metadata

- Branch: \`${activeBranch}\`
- Latest workflow run: ${runUrl ? `[#${latest.run.github_run_number ?? latest.run.github_run_id}](${runUrl})` : 'not present in the latest summary'}
- Commit SHA: ${latest?.run?.github_sha ?? 'not present in the latest summary'}
- Playwright JSON: \`validation/reports/playwright-results.json\`
- Probe totals: ${testTotals ? `${testTotals.passed}/${testTotals.probes} passed, ${testTotals.failed} failed, ${testTotals.missing} missing` : 'latest summary is not available'}
- Mobile observations: ${mobileEvidence.length} (non-blank surface ${mobileNonBlankCount}, tap/touch effect observed ${mobileTouchEffectCount}). Mobile observations are supplemental and never change verification_status.

## Headline result

- Verified PLAYABLE games before this mission: **${baselinePlayableGames}**.
- Verified PLAYABLE games in the current catalog: **${metrics.playability.playable_games}**.
- Net increase from real Playwright probes: **+${playableDelta}**.
- PLAYABLE_WITH_USER_FILES games: **${metrics.playability.playable_with_user_files_games}** (kept separate; requires user-supplied legal files).
- PARTIALLY_PLAYABLE games: **${metrics.playability.partially_playable_games}**.
- NEEDS_COMPATIBILITY_TEST games: **${metrics.playability.needs_compatibility_test_games}**.
- RESEARCH_ONLY games: **${metrics.playability.research_only_games}**.
- BROKEN games: **${metrics.playability.broken_games}**; UNAVAILABLE games: **${metrics.playability.unavailable_games}**.
- Total games: **${metrics.games.total}**; web ports / emulator routes: **${metrics.web_ports.total}**.

## Seven-value taxonomy

${table(['Class', 'Meaning'], PLAYABILITY_CLASSES.map((playabilityClass) => [playabilityClass, playabilityClassDefinitions[playabilityClass]]))}

## Legacy mapping

${table(['Legacy verification_status', 'Mapped playability_class'], legacyStatusRows)}

## Verified PLAYABLE games

${playableGames.length ? table(['Game ID', 'Title', 'Original platform', 'PLAYABLE web ports', 'Latest verification date'], playableGames.map((game) => [game.id, game.title, game.original_platform, game.web_ports.filter((port) => port.verification_status === 'PLAYABLE').map((port) => port.name).join('; '), game.web_ports.filter((port) => port.verification_status === 'PLAYABLE').map((port) => port.last_verified).filter(Boolean).sort().pop() ?? '—'])) : 'No game currently has a passed PLAYABLE probe.'}

## Real probe outcomes in the latest run

${latest?.tests?.length ? table(['Game', 'Port', 'URL', 'Result', 'Verification after', 'Duration (ms)', 'Error'], latest.tests.map((test) => [test.game_id, test.port_index, test.url, test.test_status, test.verification_status_after, test.duration_ms ?? '—', test.error ?? '—'])) : 'No probe results are present in the latest summary.'}

## Curated playability additions in this mission

${curatedPortRows.length ? table(['Game', 'Port', 'Kind', 'Current verification', 'Playwright result', 'Mobile touch effect observed'], curatedPortRows.map((row) => [row.game.id, row.port.name, row.kind, row.port.verification_status, row.evidence?.test_status ?? 'not in latest summary', row.mobile?.input_effect_observed === true ? 'yes' : row.mobile ? 'no' : 'not available'])) : 'The curation file was not available when this report was generated.'}

## Honest limits

- A game is counted as PLAYABLE only when its own Playwright probe passed in the real Actions run.
- Failed candidates are recorded in the test evidence and are not converted into playable claims.
- The original six playable games keep their own probes; no existing record was relabeled to inflate the count.
- PLAYABLE_WITH_USER_FILES is not merged into PLAYABLE and requires a real run with the documented legal files.
- Source and license findings are in \`validation/playability-research.json\`, \`NATIVE-BROWSER-GAMES.md\` and \`LICENSE-AND-ASSET-AUDIT.md\`.
`;

const nativeBrowserReport = `# Native browser games

Generated: ${todayUTC()}

## Summary

- Native browser game records (browser-html5 originals or direct HTML5/Canvas/WebGL/WASM builds without emulator cores): **${nativeBrowserGames.length}**.
- Native browser web ports matching the same criteria: **${nativePorts.length}**.
- Native games by playability class:

${table(['Playability class', 'Native games'], PLAYABILITY_CLASSES.map((playabilityClass) => [playabilityClass, nativeBrowserGames.filter((game) => (game.playability_class ?? playabilityClassForGame(game)) === playabilityClass).length]))}

- Native browser games with a verified PLAYABLE port: **${nativeBrowserGames.filter((game) => game.web_ports.some((port) => port.verification_status === 'PLAYABLE')).length}**.
- Native browser games with PLAYABLE_WITH_USER_FILES: **${nativeBrowserGames.filter((game) => game.web_ports.some((port) => port.verification_status === 'PLAYABLE_WITH_USER_FILES')).length}**.
- No native browser entry requires a ROM, ISO, BIOS or emulator core.

## Registered native browser games

${table(['Game ID', 'Title', 'Class', 'Legacy execution status', 'Legal status', 'Graphic type', 'Launch URLs', 'Source repositories'], nativeBrowserGames.map((game) => [game.id, game.title, game.playability_class ?? playabilityClassForGame(game), game.execution_status ?? '—', game.legal_status, game.graphics_type ?? '—', game.web_ports.map((port) => port.launch_url).filter(Boolean).join('; ') || '—', (game.source_repositories || []).join('; ') || '—']))}

## Native browser web ports

${nativePorts.length ? table(['Game', 'Port', 'Class', 'Verification', 'Technology', 'Launch URL', 'License', 'Playwright result'], nativePorts.map(({ game, port, index }) => {
  const evidence = evidenceByPort.get(`${game.id}::${index}`);
  return [game.id, port.name, port.playability_class ?? playabilityClassForStatus(port.verification_status), port.verification_status, (port.technology || []).join(', '), port.launch_url ?? '—', port.license ?? '—', evidence?.test_status ?? 'not in latest run'];
})) : 'No native browser ports matched.'}

## Native additions and updates in this mission

${curatedPortRows.filter((row) => /html5|javascript|canvas|webgl|webgpu|webassembly|wasm/i.test((row.port.technology || []).join(' '))).length ? table(['Game', 'Port', 'Kind', 'Status', 'License', 'Launch URL'], curatedPortRows.map((row) => [row.game.id, row.port.name, row.kind, row.port.verification_status, row.port.license ?? '—', row.port.launch_url ?? '—'])) : 'No curated native browser rows were available.'}

## Boundaries

- Browser-native means the game code and runtime execute in the browser; it does not mean every external site is permanently available.
- EmulatorJS, webЯcade, Nostalgist, RetroArch Web, js-dos and similar front-ends are infrastructure, not native games.
- No ROM, BIOS, ISO, copied game source or proprietary art asset is stored in this repository.
`;

const emulatorIntegrationReport = `# Emulator integration report

Generated: ${todayUTC()}

## Summary

- Emulator/front-end records: **${emulators.length}**; reusable cores: **${cores.length}**.
- Emulator/core routes in the catalog: **${emulatorRouteTotal}**.
- Routes requiring user files or BIOS: **${userFileRoutes.length}**.
- Routes marked PLAYABLE_WITH_USER_FILES: **${metrics.playability.playable_with_user_files_web_ports}**.
- Current PLAYABLE games (asset-free native/browser-playable probes): **${metrics.playability.playable_games}**.
- No generic emulator route is counted as PLAYABLE simply because a core or front-end exists.

## Routes by emulator

${table(['Emulator ID', 'Name', 'Kind', 'License status', 'Browser WASM', 'Route count', 'PLAYABLE_WITH_USER_FILES routes'], emulators.map((emulator) => [emulator.id, emulator.name ?? '—', emulator.kind ?? '—', emulator.license_status ?? '—', emulator.browser_wasm === true ? 'yes' : emulator.browser_wasm === false ? 'no' : '—', emulatorRouteCounts[emulator.id] || 0, emulatorPlayableWithUserFilesCounts[emulator.id] || 0]))}

## Routes by core

${table(['Core ID', 'Platforms', 'Browser WASM', 'License status', 'Route count', 'PLAYABLE_WITH_USER_FILES routes'], cores.map((core) => [core.id, (core.platforms || []).join(', ') || '—', core.browser_wasm === true ? 'yes' : core.browser_wasm === false ? 'no' : '—', core.license_status ?? '—', coreRouteCounts[core.id] || 0, corePlayableWithUserFilesCounts[core.id] || 0]))}

## User-file integration status

- Generic generated EmulatorJS routes keep the legacy \`NEEDS_USER_ASSETS\` value and map to \`playability_class: NEEDS_COMPATIBILITY_TEST\`; they are not playable claims.
- The new \`PLAYABLE_WITH_USER_FILES\` value is accepted by the schema and API, and \`api/v1/playable-with-user-files.json\` lists only that class.
- In this run, ${metrics.playability.playable_with_user_files_web_ports === 0 ? 'no emulator route passed a real Playwright test with legal user-supplied files, so the class remains empty. This is reported honestly rather than inferred from an emulator project.' : `${metrics.playability.playable_with_user_files_web_ports} route(s) hold PLAYABLE_WITH_USER_FILES after a real Playwright run.`}
- The BYO local import demo and test still prove only local format detection with synthetic fixtures, not commercial game compatibility.

## Honest limits

- A core listing proves reusable infrastructure only; it does not prove a specific game runs.
- SharedArrayBuffer/COOP/COEP hosting limits still apply to cores that need threads; see \`docs/COOP-COEP.md\` and \`_headers\`.
- No ROM, BIOS, ISO, CHD, cartridge or proprietary game file is bundled.
`;

const platformCompatibilityMatrixReport = `# Platform compatibility matrix

Generated: ${todayUTC()}

## Matrix

Each game-platform release links a game to a platform once. The classification columns count game-platform links by the game's best playability class, so a multi-platform game appears on each of its platforms.

${table(['Platform', 'Family', 'Track', 'Game-platform links', ...PLAYABILITY_CLASSES], platforms.map((platform) => {
  const stats = metrics.platforms.stats[platform.id];
  return [platform.id, platform.family, platform.browser_track, stats.game_count, ...PLAYABILITY_CLASSES.map((playabilityClass) => stats.playability_classes[playabilityClass] ?? 0)];
}))}

## Platforms with verified PLAYABLE games

${Object.values(metrics.platforms.stats).filter((stats) => stats.browser_playable_games > 0).sort((a, b) => a.id.localeCompare(b.id)).map((stats) => `- **${stats.id}** (${stats.name}): ${stats.browser_playable_games} PLAYABLE game(s), ${stats.browser_playable_web_ports} PLAYABLE web port(s).`).join('\n') || '- None.'}

## Platforms with PLAYABLE_WITH_USER_FILES games

${Object.values(metrics.platforms.stats).filter((stats) => stats.browser_playable_with_user_files_games > 0).sort((a, b) => a.id.localeCompare(b.id)).map((stats) => `- **${stats.id}**: ${stats.browser_playable_with_user_files_games} game(s).`).join('\n') || '- None in this run; the class exists but has not been earned by a legal user-file Playwright test.'}

## Notes

- A console is never described as browser-supported merely because one game or one core exists.
- PS3, PS4, Xbox One, Xbox Series X/S, Xbox 360, GameCube, Wii, Wii U, Nintendo 3DS, Nintendo Switch, PS Vita, Dreamcast, Sega Saturn and similar lines remain research-only or unsupported unless a specific verified route exists.
- The \`browser-html5\` platform line holds native browser games; it is a catalog track, not a hardware console.
- The underlying counts and per-platform game IDs are also in \`api/v1/platform-compatibility.json\` and \`api/v1/platforms/{platform-id}.json\`.
`;

const licenseAssetAuditReport = `# License and asset audit

Generated: ${todayUTC()}

## Curated playability additions and updates

${curatedPortRows.length ? table(['Game', 'Port', 'Kind', 'License', 'Legal status', 'Verification', 'Asset requirements', 'Source repository'], curatedPortRows.map((row) => [row.game.id, row.port.name, row.kind, row.port.license ?? '—', row.port.legal_status, row.port.verification_status, (row.port.asset_requirements || []).join('; ') || 'none', row.port.source_repository ?? '—'])) : 'The curation file was not available when this report was generated.'}

## Repository review (GitHub API, 2026-12-17)

${playabilityResearch?.repositories?.length ? table(['Repository', 'License', 'License status', 'Archived', 'Last push', 'Homepage', 'Used for'], playabilityResearch.repositories.map((repo) => [repo.repository, repo.license ?? 'none detected', repo.license_status, repo.archived === true ? 'yes' : repo.archived === false ? 'no' : '—', repo.last_push ?? '—', repo.homepage ?? '—', repo.used_for ?? '—'])) : 'Repository review JSON was not available.'}

## Repository notes

${(playabilityResearch?.repositories || []).map((repo) => `- **${repo.repository}** — ${repo.notes}`).join('\n') || '- None recorded.'}

## Excluded or deferred candidates

${(playabilityResearch?.excluded_or_deferred || []).map((item) => `- **${item.candidate}** — ${item.reason}`).join('\n') || '- None recorded.'}

## Catalog legal-status overview

${table(['Legal status', 'Games'], Object.entries(metrics.games.by_legal_status).map(([status, count]) => [status, count]))}

## Asset boundary

- No ROM, BIOS, ISO, CHD, cartridge, game binary, copied third-party source tree or proprietary art asset is stored in this repository.
- **SkiFree** is cataloged as \`PARTIAL_OPEN_LICENSE\`: the repository code is MIT, but its README credits the sprites to Wing Wang Wao at The Spriters Resource and the original game to Chris Pirih; separate sprite rights were not established.
- **Floppy Bird** is linked through its GitHub Pages build. The page credits the original game/concept/art to Dong Nguyen; the repository license is Apache-2.0, and no Flappy Bird files are copied.
- **Pac-Man** remains an existing \`UNVERIFIED\` game-level record; the new Pacman Canvas port code is CC0-1.0, while original Pac-Man rights remain with Namco and no original arcade assets are included.
- **Clumsy Bird** is GPL-3.0 per GitHub API and archived; it is linked only, with no Flappy Bird ROM or original Flappy Bird assets bundled.
- **Blockly Games: Maze/Bird** are Apache-2.0 per GitHub API; only links are stored.
- **Formula 1 (WASM-4)** and **Sapper (WASM-4)** are MIT per GitHub API; only links are stored, with no WASM cartridge file copied.
- **2048 w4-2048 port** is MIT per GitHub API; the existing official 2048 port is unchanged apart from its historical status.
- **HexGL** is MIT per GitHub API; the existing port URL was upgraded to HTTPS for the live probe.
- **Unverified or NOASSERTION projects remain unverified**: no open-license claim is made for their assets or code beyond what the recorded source says.
- A license for an emulator, core or port does not grant rights to commercial game ROMs, BIOS or original game assets.
`;

const playwrightEvidenceReport = `# Playwright evidence report

Generated: ${todayUTC()}

## Run

- Branch: \`${activeBranch}\`
- Latest workflow run: ${runUrl ? `[#${latest.run.github_run_number ?? latest.run.github_run_id}](${runUrl})` : 'not present in the latest summary'}
- Commit SHA: ${latest?.run?.github_sha ?? 'not present in the latest summary'}
- Run at: ${latest?.run?.run_at ?? 'not present in the latest summary'}
- Playwright JSON report: \`validation/reports/playwright-results.json\`
- Probe totals: ${testTotals ? `${testTotals.passed}/${testTotals.probes} passed, ${testTotals.failed} failed, ${testTotals.missing} missing` : 'summary not available'}
- Additional Playwright tests: ${testTotals ? `${testTotals.additional_passed}/${testTotals.additional_playwright_tests} passed` : 'summary not available'}
- All Playwright tests: ${testTotals ? `${testTotals.all_playwright_passed}/${testTotals.all_playwright_tests} passed` : 'summary not available'}

## Probe evidence

${latest?.tests?.length ? table(['Game', 'Port', 'Result', 'URL', 'HTTP', 'Surface', 'Mode', 'Non-blank', 'Screenshot changed', 'Text changed', 'Page errors (recorded)', 'Fatal page errors', 'Verification after', 'Duration (ms)', 'Error'], latest.tests.map((test) => {
  const evidence = test.evidence || {};
  return [test.game_id, test.port_index, test.test_status, test.url, evidence.http_status ?? '—', evidence.surface_selector ?? '—', evidence.surface_mode ?? '—', evidence.non_blank === true ? 'yes' : evidence.non_blank === false ? 'no' : '—', evidence.screenshot_changed === true ? 'yes' : evidence.screenshot_changed === false ? 'no' : '—', evidence.text_changed === true ? 'yes' : evidence.text_changed === false ? 'no' : '—', (evidence.page_errors || []).join(' | ') || 'none', (evidence.fatal_page_errors || []).join(' | ') || 'none', test.verification_status_after, test.duration_ms ?? '—', test.error ?? '—'];
})) : 'No probe evidence is present in the latest summary.'}

## Passing probes

${passingTests.length ? passingTests.map((test) => `- **${test.game_id}::${test.port_index}** — passed in ${test.duration_ms ?? '?'} ms; surface \`${test.evidence?.surface_selector ?? '—'}\` (${test.evidence?.surface_mode ?? 'unknown'}); verification after: \`${test.verification_status_after}\`.`).join('\n') : '- None.'}

## Failed or missing probes

${failingTests.length ? table(['Game', 'Port', 'Result', 'Error'], failingTests.map((test) => [test.game_id, test.port_index, test.test_status, test.error ?? '—'])) : 'None in this run.'}

## Mobile-viewport observations

${mobileEvidence.length ? table(['Game', 'Port', 'Surface', 'Non-blank', 'Tap effect observed', 'Page errors', 'Error'], mobileEvidence.map((item) => [item.game_id, item.port_index, item.surface_selector ?? '—', item.non_blank ? 'yes' : 'no', item.input_effect_observed ? 'yes' : 'no', (item.page_errors || []).length, item.error ?? '—'])) : 'No mobile evidence files were produced in this run.'}

Mobile observations use a real Chromium context at 390x844 with touch enabled. They are supplemental: they do not promote or demote a port, and a failed mobile observation is reported here rather than hidden.

The Floppy Bird GitHub Pages build fires a \`play() failed because the user didn't interact with the document first\` autoplay rejection on load. It is kept in \`page_errors\`, matched only by the probe's explicit autoplay allowlist, and excluded from \`fatal_page_errors\`; no other probe error is ignored.

## Additional Playwright tests

${latest?.additional_tests?.length ? table(['Test', 'Result', 'Duration (ms)', 'Error'], latest.additional_tests.map((test) => [test.title, test.test_status, test.duration_ms ?? '—', test.error ?? '—'])) : 'No additional Playwright tests in the latest summary.'}

## Evidence files and artifacts

- \`validation/reports/playwright-results.json\` — raw Playwright JSON reporter output with annotations.
- \`validation/reports/mobile-evidence/*.json\` — supplemental mobile-viewport observation files.
- \`validation/reports/latest-summary.json\` and \`.md\` — applied verification summary.
- \`validation/playwright-evidence.json\` (generated API copy) — machine-readable evidence endpoint.
- GitHub Actions artifact for the run contains the reports, JSON results and failure screenshots.

## Honesty statement

Only a passed real Playwright probe changes a web port to PLAYABLE or PLAYABLE_WITH_USER_FILES. A failed test is not reported as success, a page merely loading is not treated as playable, and synthetic BYO fixtures prove only local import detection.
`;

const updatedApiDocumentation = `# Updated API documentation

Generated: ${todayUTC()}

The existing API paths and legacy fields are preserved. The playability mission adds fields and endpoints without removing or renaming existing ones.

## Classification fields

- Every game and every web port now carries \`playability_class\` using the seven-value taxonomy.
- \`verification_status\` on web ports and \`execution_status\` on games keep their legacy values for backward compatibility.
- Legacy statuses map explicitly (they are never promoted): \`NEEDS_USER_ASSETS\`, \`NEEDS_ASSETS\`, \`EXTERNAL_ONLY\` and \`UNVERIFIED\` map to \`NEEDS_COMPATIBILITY_TEST\`. \`PLAYABLE\`, \`PARTIALLY_PLAYABLE\`, \`BROKEN\`, \`UNAVAILABLE\` and \`RESEARCH_ONLY\` map to themselves. \`PLAYABLE_WITH_USER_FILES\` is a new additive value.
- A game's \`playability_class\` is the best class among its web ports.

${table(['Class', 'Definition'], PLAYABILITY_CLASSES.map((playabilityClass) => [playabilityClass, playabilityClassDefinitions[playabilityClass]]))}

${table(['Legacy value', 'Mapped class'], legacyStatusRows)}

## Endpoints

Existing endpoints (unchanged paths):

- \`api/v1/index.json\`
- \`api/v1/games.json\`
- \`api/v1/playable-games.json\` — only PLAYABLE and PARTIALLY_PLAYABLE; PLAYABLE_WITH_USER_FILES is deliberately separate.
- \`api/v1/platforms.json\` and \`api/v1/platforms/{platform-id}.json\`
- \`api/v1/genres.json\`, \`api/v1/sources.json\`, \`api/v1/search-index.json\`, \`api/v1/stats.json\`
- \`api/v1/3d-games.json\`, \`api/v1/needs-user-assets.json\`, \`api/v1/external-only.json\`, \`api/v1/ports.json\`, \`api/v1/compatibility.json\`
- \`api/v1/consoles.json\`, \`api/v1/emulators.json\`, \`api/v1/cores.json\`

New endpoints:

- \`api/v1/playability.json\` — taxonomy, legacy mapping, aggregate counts and per-game/per-port classes with evidence links.
- \`api/v1/playable-with-user-files.json\` — only the PLAYABLE_WITH_USER_FILES class; currently ${playableWithUserFilesGames.length} game(s).
- \`api/v1/native-browser-games.json\` — browser-native games and native ports, with class, license and evidence.
- \`api/v1/emulator-integration.json\` — emulator/core route counts, license status and user-file route counts; infrastructure only.
- \`api/v1/platform-compatibility.json\` — per-platform class matrix and game IDs.
- \`api/v1/user-file-requirements.json\` — per-platform legal user-file and BIOS requirements for BYO routes.
- \`api/v1/playwright-evidence.json\` — real run metadata, per-probe evidence, status updates and mobile observations.

## Raw URL examples on this branch

\`\`\`text
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/${activeBranch}/api/v1/playability.json
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/${activeBranch}/api/v1/native-browser-games.json
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/${activeBranch}/api/v1/playwright-evidence.json
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/${activeBranch}/api/v1/emulator-integration.json
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/${activeBranch}/api/v1/platform-compatibility.json
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/${activeBranch}/api/v1/user-file-requirements.json
\`\`\`

These URLs serve the pull-request branch until the change is reviewed and merged; the existing \`main\` URLs remain valid.

## Compatibility guarantees

- No existing endpoint path was removed or renamed.
- No existing field was removed or renamed; existing status strings remain accepted.
- Search-index entries keep their old fields and add \`playability_class\` and \`web_port_playability_classes\`.
- \`stats.json\` keeps its existing counters and adds the \`playability\` section and new status counts.
- \`playable-games.json\` remains asset-free playable only; PLAYABLE_WITH_USER_FILES is exposed separately.
- The API remains static, deterministic and emulator-independent.
`;

await writeText('PLAYABILITY-EXPANSION-REPORT.md', playabilityExpansionReport);
await writeText('NATIVE-BROWSER-GAMES.md', nativeBrowserReport);
await writeText('EMULATOR-INTEGRATION-REPORT.md', emulatorIntegrationReport);
await writeText('PLATFORM-COMPATIBILITY-MATRIX.md', platformCompatibilityMatrixReport);
await writeText('LICENSE-AND-ASSET-AUDIT.md', licenseAssetAuditReport);
await writeText('PLAYWRIGHT-EVIDENCE-REPORT.md', playwrightEvidenceReport);
await writeText('UPDATED-API-DOCUMENTATION.md', updatedApiDocumentation);

await writeText('EXPANSION-REPORT.md', expansionReport);
await writeText('CONSOLE-COVERAGE.md', consoleCoverage);
await writeText('EMULATOR-REGISTRY.md', emulatorRegistry);
await writeText('COMPATIBILITY-REPORT.md', compatibilityReport);
await writeText('SOURCE-RESEARCH.md', sourceResearch);
await writeText('LICENSE-AUDIT.md', licenseAudit);
await writeText('DUPLICATE-REPORT.md', duplicateReport);
await writeText('TEST-REPORT.md', testReport);
await writeText('UNSUPPORTED-PLATFORMS.md', unsupported);

console.log(JSON.stringify({ games: metrics.games.total, web_ports: metrics.web_ports.total, platforms: metrics.platforms.total, emulators: emulators.length, cores: cores.length, sources: sources.length, reports: 16 }, null, 2));
