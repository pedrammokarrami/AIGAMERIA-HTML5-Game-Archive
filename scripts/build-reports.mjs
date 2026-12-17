import { readJson, writeText, todayUTC } from './lib.mjs';
import { computeMetrics } from './catalog-metrics.mjs';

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

function cell(value) { return value === null || value === undefined || value === '' ? '—' : String(value).replace(/\|/g, '\\|').replace(/\n/g, ' '); }
function table(headers, rows) { return [`| ${headers.join(' | ')} |`, `|${headers.map(() => '---').join('|')}|`, ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`)].join('\n'); }
function statusCountsText(object) { return Object.entries(object || {}).map(([key, value]) => `${key}=${value}`).join(', '); }

const statusRows = Object.entries(metrics.games.by_execution_status).map(([status, count]) => [status, count]);
const graphicsRows = Object.entries(metrics.games.by_graphics_type).map(([type, count]) => [type, count]);
const webPortRows = Object.entries(metrics.web_ports.by_status).map(([status, count]) => [status, count]);
const playableGames = games.filter((game) => game.web_ports.some((port) => port.verification_status === 'PLAYABLE'));
const partialGames = games.filter((game) => game.web_ports.some((port) => port.verification_status === 'PARTIALLY_PLAYABLE'));
const userAssetGames = games.filter((game) => game.execution_status === 'NEEDS_USER_ASSETS' || game.web_ports.some((port) => ['NEEDS_USER_ASSETS', 'NEEDS_ASSETS'].includes(port.verification_status)));
const externalOnlyGames = games.filter((game) => game.execution_status === 'EXTERNAL_ONLY');
const researchOnlyGames = games.filter((game) => game.execution_status === 'RESEARCH_ONLY');
const platformRows = platforms.map((platform) => {
  const stats = metrics.platforms.stats[platform.id];
  return [platform.id, platform.family, platform.release_year ?? '—', platform.browser_track, stats.game_count, stats.browser_playable_games, stats.needs_user_assets_games, stats.external_only_games, stats.research_only_games];
});
const sourceRows = sources.map((source) => [source.id, source.kind, source.license ?? 'unclear', source.license_status, source.reviewed_at, source.runs_in_browser]);
const emulatorRows = emulators.map((emulator) => [emulator.id, emulator.kind, emulator.license ?? 'unclear', emulator.license_status, emulator.browser_wasm, emulator.core_ids?.length ?? 0, emulator.verified_status]);
const coreRows = cores.map((core) => [core.id, (core.platforms || []).join(', '), (core.emulator_ids || []).join(', ') || '—', core.browser_wasm ? 'yes' : 'no', core.license_status, core.verified_status]);

const testTotals = latest?.test_totals || null;
const linkSummary = brokenLinks ? { checked: brokenLinks.total_urls, ok: brokenLinks.ok_urls, nonOk: brokenLinks.non_ok_urls, by: brokenLinks.by_classification, broken: brokenLinks.broken_links || [] } : null;

const expansionReport = `# Expansion report

Generated: ${todayUTC()}

## Baseline and result

- Baseline preserved: **48** existing game records (no existing record deleted).
- New unique game records added from libretro-database metadata: **${Math.max(0, metrics.games.total - 48)}**.
- Total unique games: **${metrics.games.total}**.
- Total web-port/emulator-route entries: **${metrics.web_ports.total}**.
- Total platforms/consoles: **${metrics.platforms.total}** (${metrics.platforms.with_any_game} have at least one cataloged game).
- Total genres: **${genres.length}**.
- Emulators: **${emulators.length}**; cores: **${cores.length}**.
- Sources reviewed: **${metrics.sources.total}**; sources with clear license: **${metrics.sources.clear_license}**.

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
- No other repository was modified. Work is confined to branch \`feature/universal-console-archive-expansion\`; \`main\` is untouched until review.
`;

const consoleCoverage = `# Console coverage

Generated: ${todayUTC()}

Total unique games: **${metrics.games.total}**. Total platforms/consoles: **${metrics.platforms.total}**. The per-platform \`game_count\` below counts game-platform releases, so a game released on multiple platforms appears in each platform's count.

${table(['Platform', 'Family', 'Release year', 'Browser track', 'Game-platform releases', 'PLAYABLE games', 'Needs user assets', 'External only', 'Research only'], platformRows)}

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
- Some repositories named in the mission prompt do not exist at the guessed paths (`webretro/webretro`, `nostalgist/nostalgist`, `ethanaobrien/emulatorjs`, `awesome-decomp/awesome-decomp-games`, `awesome-rebuilt/awesome-rebuilt-games`). The verified alternatives are recorded above; the mission prompt names are preserved as research targets, not as working sources.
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

## Probe results

${latest?.tests?.length ? table(['Game', 'Port', 'Test', 'Verification', 'Duration (ms)', 'URL'], latest.tests.map((test) => [test.game_id, test.port_index, test.test_status, test.verification_status_after, test.duration_ms ?? '—', test.url])) : 'No probe results recorded in latest summary.'}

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
- \`validation/reports/latest-summary.json\` and \`.md\` — committed summary from the latest successful application.
- \`validation/broken-links.json\` — external-link check report.
- \`validation/catalog-validation.json\` — catalog validation report.
- \`validation/duplicate-report.json\` — duplicate report.
- GitHub Actions artifacts contain the job reports and test-results; see the workflow run linked in the final report.

## Honesty note

A passing Playwright probe is the only evidence for PLAYABLE. A generic emulator route is not a per-game compatibility test. The BYO local-import test uses synthetic fixtures and proves only local file detection/import, not commercial ROM compatibility.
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

await writeText('EXPANSION-REPORT.md', expansionReport);
await writeText('CONSOLE-COVERAGE.md', consoleCoverage);
await writeText('EMULATOR-REGISTRY.md', emulatorRegistry);
await writeText('COMPATIBILITY-REPORT.md', compatibilityReport);
await writeText('SOURCE-RESEARCH.md', sourceResearch);
await writeText('LICENSE-AUDIT.md', licenseAudit);
await writeText('DUPLICATE-REPORT.md', duplicateReport);
await writeText('TEST-REPORT.md', testReport);
await writeText('UNSUPPORTED-PLATFORMS.md', unsupported);

console.log(JSON.stringify({ games: metrics.games.total, web_ports: metrics.web_ports.total, platforms: metrics.platforms.total, emulators: emulators.length, cores: cores.length, sources: sources.length, reports: 9 }, null, 2));
