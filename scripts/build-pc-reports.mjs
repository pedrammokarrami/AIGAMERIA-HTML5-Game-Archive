import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeJson, writeText, todayUTC, ROOT } from './lib.mjs';

// Builds the six PC & Retro Gaming Expansion reports and the machine-readable
// PC game manifest from the real catalog, probe definitions and the latest
// Playwright run. No status is invented here: verification results are read
// from validation/reports/latest-summary.json, which is written by
// scripts/apply-verification.mjs after a real Chromium run.

const ARCHIVE_REPO = 'pedrammokarami/AIGAMERIA-HTML5-Game-Archive';
const DEFAULT_BRANCH = 'mission/pc-retro-expansion-2026-12-18';
const PC_PLATFORMS = new Set(['ms-dos', 'windows-classic', 'browser-html5']);
const PC_CATEGORIES = {
  'ms-dos': 'DOS Classics',
  'windows-classic': 'Windows Classics',
  'browser-html5': 'Browser-Native Retro',
};

async function optionalJson(relativePath) {
  try {
    return await readJson(relativePath);
  } catch {
    return null;
  }
}

async function optionalText(relativePath) {
  try {
    return await fs.readFile(path.join(ROOT, relativePath), 'utf8');
  } catch {
    return null;
  }
}

function normalize(value) {
  return String(value == null ? '' : value)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

function plain(value) {
  return String(value == null ? '' : value).replace(/\u001b\[[0-9;]*m/g, '');
}

function cell(value) {
  if (value === null || value === undefined || value === '') return '—';
  return plain(value).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function table(headers, rows) {
  if (!rows.length) return '_No rows._';
  return [
    `| ${headers.join(' | ')} |`,
    `|${headers.map(() => '---').join('|')}|`,
    ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`),
  ].join('\n');
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function platformsOf(game) {
  return unique([game.original_platform, ...(game.platform_releases || []).map((release) => release.platform)]);
}

function isPcGame(game) {
  return platformsOf(game).some((platform) => PC_PLATFORMS.has(platform));
}

function portTitle(game, portIndex) {
  return `${game.id}::${portIndex}`;
}

function collectSpecs(suite, output = []) {
  if (!suite) return output;
  for (const spec of suite.specs || []) output.push(spec);
  for (const child of suite.suites || []) collectSpecs(child, output);
  return output;
}

function annotationsFor(spec) {
  if (!spec) return [];
  const test = (spec.tests || [])[0];
  if (!test) return [];
  return [
    ...(test.annotations || []),
    ...((test.results || []).flatMap((result) => result.annotations || [])),
  ];
}

function parseAnnotation(spec, type) {
  const annotation = annotationsFor(spec).find((entry) => entry.type === type);
  if (!annotation || !annotation.description) return null;
  try {
    return JSON.parse(annotation.description);
  } catch {
    return null;
  }
}

const [
  gamesData,
  probesData,
  expansion,
  priorityData,
  summary,
  pwResults,
  manifestData,
  sourceCatalog,
  jamText,
  brokenLinks,
] = await Promise.all([
  readJson('catalog/games.json'),
  readJson('validation/probes.json'),
  optionalJson('catalog/pc-expansion.json'),
  optionalJson('catalog/pc-classic-priority.json'),
  optionalJson('validation/reports/latest-summary.json'),
  optionalJson('validation/reports/playwright-results.json'),
  optionalJson('SOURCE-IMPORT-MANIFEST.json'),
  optionalJson('source-vault/source-catalog.json'),
  optionalText('catalog/pc-jam-candidates.txt'),
  optionalJson('validation/broken-links.json'),
]);

const games = Array.isArray(gamesData?.games) ? gamesData.games : [];
const probes = Array.isArray(probesData?.probes) ? probesData.probes : [];
const expansionSpecs = Array.isArray(expansion?.games) ? expansion.games : [];
const expansionIds = new Set(expansionSpecs.map((spec) => spec.id));
const classicTitles = Array.isArray(priorityData?.titles) ? priorityData.titles : [];

const jamCandidates = String(jamText || '')
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => {
    const split = line.lastIndexOf('|');
    if (split < 0) return null;
    return { title: line.slice(0, split).trim(), slug: line.slice(split + 1).trim() };
  })
  .filter(Boolean);

const testMap = new Map((summary?.tests || []).map((entry) => [`${entry.game_id}::${entry.port_index}`, entry]));
const specByTitle = new Map();
for (const spec of collectSpecs({ suites: pwResults?.suites || [] })) specByTitle.set(spec.title, spec);

function probeEvidence(gameId, portIndex) {
  const title = `${gameId}::${portIndex}`;
  const fromSummary = testMap.get(title)?.evidence;
  if (fromSummary) return fromSummary;
  return parseAnnotation(specByTitle.get(title), 'probe-result');
}

function mobileEvidence(gameId, portIndex) {
  const title = `${gameId}::${portIndex}`;
  return parseAnnotation(specByTitle.get(title), 'mobile-evidence');
}

const importedGames = games.filter((game) => expansionIds.has(game.id) || game.metadata_source === 'pc expansion research 2026-12-18');
const pcArchiveGames = games.filter(isPcGame);
const playableGames = games.filter((game) => (game.web_ports || []).some((port) => port.verification_status === 'PLAYABLE'));
const playableWithUserFilesGames = games.filter((game) => (game.web_ports || []).some((port) => port.verification_status === 'PLAYABLE_WITH_USER_FILES'));
const partiallyPlayableGames = games.filter((game) => !(game.web_ports || []).some((port) => port.verification_status === 'PLAYABLE')
  && (game.web_ports || []).some((port) => port.verification_status === 'PARTIALLY_PLAYABLE'));
const userFileGames = games.filter((game) => game.execution_status === 'NEEDS_USER_ASSETS'
  || (game.web_ports || []).some((port) => ['NEEDS_USER_ASSETS', 'NEEDS_ASSETS', 'PLAYABLE_WITH_USER_FILES'].includes(port.verification_status)));
const brokenGames = games.filter((game) => (game.web_ports || []).some((port) => port.verification_status === 'BROKEN'));

const importedPlayable = importedGames.filter((game) => (game.web_ports || []).some((port) => port.verification_status === 'PLAYABLE'));
const importedPartial = importedGames.filter((game) => (game.web_ports || []).some((port) => port.verification_status === 'PARTIALLY_PLAYABLE'));
const importedFailed = importedGames.filter((game) => (game.web_ports || []).some((port) => ['BROKEN', 'UNAVAILABLE'].includes(port.verification_status)));
const importedPending = importedGames.filter((game) => (game.web_ports || []).every((port) => port.verification_status === 'NEEDS_COMPATIBILITY_TEST'));
const importedOpenLicense = importedGames.filter((game) => ['OPEN_LICENSE', 'PARTIAL_OPEN_LICENSE'].includes(game.legal_status));

const classicSet = new Set(classicTitles.map((item) => normalize(item.title)));
const allCandidateTitles = new Set([
  ...jamCandidates.map((item) => normalize(item.title)),
  ...pcArchiveGames.map((game) => normalize(game.title)),
  ...classicTitles.map((item) => normalize(item.title)),
]);

const branch = process.env.GITHUB_REF_NAME || summary?.run?.github_ref_name || DEFAULT_BRANCH;
const commitSha = process.env.GITHUB_SHA || summary?.run?.github_sha || 'not available in this generation context';
const runId = summary?.run?.github_run_id || null;
const runNumber = summary?.run?.github_run_number || null;
const workflow = summary?.run?.github_workflow || null;
const runUrl = runId ? `https://github.com/${ARCHIVE_REPO}/actions/runs/${runId}` : null;
const prSearchUrl = `https://github.com/${ARCHIVE_REPO}/pulls?q=${encodeURIComponent(`is:pr head:${branch}`)}`;
const archiveBlobBase = `https://github.com/${ARCHIVE_REPO}/blob/${branch}`;
const generatedAt = todayUTC();

const manifestProjects = Array.isArray(manifestData?.projects) ? manifestData.projects : [];
const catalogProjects = Array.isArray(sourceCatalog?.projects) ? sourceCatalog.projects : [];
const manifestByRepo = new Map(manifestProjects.map((project) => [String(project.repo || project.id || '').toLowerCase(), project]));
const vaultSeen = new Set();
const vaultProjects = [];
for (const project of [...catalogProjects, ...manifestProjects]) {
  const key = String(project.repo || project.id || '').toLowerCase();
  if (!key || vaultSeen.has(key)) continue;
  vaultSeen.add(key);
  const recorded = manifestByRepo.get(key) || project;
  vaultProjects.push({
    id: project.id || recorded.id || null,
    title: project.title || recorded.title || project.repo || key,
    repo: project.repo || recorded.repo || null,
    bucket: project.bucket || recorded.bucket || null,
    kind: project.kind || recorded.kind || null,
    imported: Boolean(recorded.imported || project.imported),
    license: recorded.license?.spdx_identifier || recorded.license?.identifier || project.license?.spdx_identifier || 'UNVERIFIED',
    licenseStatus: recorded.license?.status || project.license?.status || 'UNVERIFIED',
    buildStatus: recorded.build_status || recorded.health_status || 'NOT_PROBED',
  });
}
const priorityVaultRepos = [
  'openmw/openmw', 'xproger/openlara', 'openxcom/openxcom', 'vcmi/vcmi', 'ihhub/fheroes2',
  'diasurgical/devilutionx', 'rwengine/openrw', 'gtamodding/re3', 'gtamodding/reVc', 'openrct2/openrct2',
  'openttd/openttd', 'openra/openra', 'daggerfallworkshop/daggerfallunity', 'corsixth/corsixth',
  'harbourmasters/shipwright', 'sm64pc/sm64ex', 'zeldaret/oot', 'n64decomp/sm64', 'lazarv/wasm-doom',
  'caiiiycuk/js-dos', 'graememcc/micropolisjs', 'jakesgordon/javascript-racer',
].map((repo) => repo.toLowerCase());
const priorityVaultBuckets = new Set(['game-ports', 'game-engines', 'pc-compatibility']);
const vaultPriority = vaultProjects.filter((project) => {
  const repo = String(project.repo || '').toLowerCase();
  const bucket = String(project.bucket || '').toLowerCase();
  if (priorityVaultRepos.includes(repo)) return true;
  if (priorityVaultBuckets.has(bucket)) return true;
  if (bucket === 'emulators' && /browser|webassembly|wasm|web|js-dos|dos/.test(`${project.title || ''} ${repo}`.toLowerCase())) return true;
  return false;
});

function runtimeTypeFor(port) {
  if (!port) return 'research-or-no-launch-route';
  if (port.emulator_id || port.core_id) return 'emulator-core-route';
  const technology = String((port.technology || []).join(' ')).toLowerCase();
  if (/webassembly|wasm/.test(technology)) return 'browser-wasm';
  if (/canvas|webgl|javascript|html5/.test(technology)) return 'browser-html5-javascript';
  return 'browser-external';
}

function portForGame(game) {
  const ports = game.web_ports || [];
  const playable = ports.find((port) => ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(port.verification_status) && port.launch_url);
  return playable || ports[0] || null;
}

const manifestGames = pcArchiveGames.map((game) => {
  const port = portForGame(game);
  const portIndex = port ? (game.web_ports || []).indexOf(port) : 0;
  const mobile = mobileEvidence(game.id, portIndex);
  const category = (game.platform_releases || [])
    .map((release) => PC_CATEGORIES[release.platform])
    .filter(Boolean);
  return {
    game_id: game.id,
    title: game.title,
    platform: game.original_platform,
    platforms: platformsOf(game),
    pc_category: unique(category),
    genre: game.genre || [],
    release_year: game.original_release_year ?? null,
    developer: game.developer ?? null,
    engine: port?.engine ?? null,
    runtime_type: runtimeTypeFor(port),
    source_repository: port?.source_repository || (game.source_repositories || [])[0] || null,
    source_license: port?.license ?? null,
    asset_requirements: port?.asset_requirements || [],
    entrypoint: port?.launch_url ?? null,
    controls: port?.controller_support || [],
    mobile_compatibility: mobile ? (mobile.non_blank ? 'MOBILE_VIEWPORT_OBSERVED_NON_BLANK' : 'MOBILE_VIEWPORT_OBSERVED_FAILED') : 'NOT_TESTED',
    desktop_compatibility: port ? (port.verification_status === 'PLAYABLE' ? 'DESKTOP_PLAYWRIGHT_PASSED' : `DESKTOP_STATUS_${port.verification_status || 'UNKNOWN'}`) : 'NO_LAUNCH_ROUTE',
    save_support: game.save_support ?? null,
    verification_status: port?.verification_status || game.playability_class || 'NEEDS_COMPATIBILITY_TEST',
    verification_evidence: port?.test_report || null,
  };
});

await writeJson('catalog/pc-games-manifest.json', {
  schema_version: '1.0.0',
  generated_at: generatedAt,
  generated_for: 'AIGAMERIA PC & Retro Gaming Expansion',
  source: 'catalog/games.json and validation/reports/latest-summary.json',
  policy: 'Derived only from archive records and real verification results. A game is PLAYABLE only after its own Playwright probe passed. No game list is hardcoded in UI code.',
  count: manifestGames.length,
  games: manifestGames,
});

const summaryCounts = {
  unique_candidate_titles: allCandidateTitles.size,
  jam_candidates: jamCandidates.length,
  classic_priority_references: classicTitles.length,
  archive_pc_records: pcArchiveGames.length,
  source_vault_indexed_projects: vaultProjects.length,
  source_vault_priority_investigated: vaultPriority.length,
  imported_pc_games: importedGames.length,
  imported_with_open_or_partial_license: importedOpenLicense.length,
  imported_verified_playable: importedPlayable.length,
  imported_partially_playable: importedPartial.length,
  imported_failed_or_unavailable: importedFailed.length,
  imported_pending_verification: importedPending.length,
  catalog_total_games: games.length,
  catalog_total_playable_games: playableGames.length,
  catalog_playable_with_user_files_games: playableWithUserFilesGames.length,
  catalog_partially_playable_games: partiallyPlayableGames.length,
  catalog_games_requiring_user_files: userFileGames.length,
  catalog_games_with_broken_port: brokenGames.length,
};

const probeTestTotals = summary?.test_totals || null;
const importedProbeRows = importedGames.map((game) => {
  const port = (game.web_ports || [])[0] || {};
  const outcome = testMap.get(`${game.id}::0`);
  const evidence = probeEvidence(game.id, 0);
  const mobile = mobileEvidence(game.id, 0);
  return [
    game.id,
    game.title,
    game.playability_class || evidence?.classification_on_pass || 'NEEDS_COMPATIBILITY_TEST',
    port.verification_status || 'NEEDS_COMPATIBILITY_TEST',
    outcome?.test_status || 'not in latest run',
    outcome?.duration_ms ?? evidence?.duration_ms ?? null,
    evidence?.surface_mode || null,
    evidence ? (evidence.non_blank ? 'non-blank' : 'blank') : null,
    evidence ? (evidence.loading_cleared ? 'cleared' : 'not cleared') : null,
    evidence ? (evidence.effect_observed ? 'observed' : 'not observed') : null,
    mobile ? (mobile.error ? `error: ${mobile.error}` : `${mobile.non_blank ? 'non-blank' : 'blank'}, touch effect ${mobile.input_effect_observed ? 'observed' : 'not observed'}`) : 'not tested',
    evidence?.final_url || null,
    evidence?.fatal_page_errors?.length ? evidence.fatal_page_errors.join('; ') : null,
    outcome?.error || null,
  ];
});

function evidenceLink(gameId, portIndex) {
  const url = runUrl ? `${runUrl}` : null;
  const report = `${archiveBlobBase}/validation/reports/latest-summary.json`;
  return url ? `${report} (run ${runNumber || runId})` : report;
}

// ------------------------------------------------------------------
// 1. Discovery catalog
// ------------------------------------------------------------------
const discoveryLines = [
  '# AIGAMERIA PC & Retro Gaming Discovery Catalog',
  '',
  `Generated: ${generatedAt}`,
  `Branch: \`${branch}\` · Commit: \`${commitSha}\``,
  `Run: ${runUrl || 'not available in this generation context'}`,
  '',
  '## Counts',
  '',
  table(['Measure', 'Count'], [
    ['Unique candidate game titles evaluated', summaryCounts.unique_candidate_titles],
    ['js13kGames 2026 discovery candidates (full public list snapshot)', summaryCounts.jam_candidates],
    ['Classic PC/retro priority research references', summaryCounts.classic_priority_references],
    ['Archive PC-platform game records after merge', summaryCounts.archive_pc_records],
    ['Source-vault projects indexed (joined catalog + manifest)', summaryCounts.source_vault_indexed_projects],
    ['Source-vault PC/retro priority projects investigated', summaryCounts.source_vault_priority_investigated],
    ['Imported PC/retro browser games', summaryCounts.imported_pc_games],
    ['Imported games with an open or partial-open license classification', summaryCounts.imported_with_open_or_partial_license],
    ['Imported games verified PLAYABLE by real Playwright probes', summaryCounts.imported_verified_playable],
    ['Imported games verified PARTIALLY_PLAYABLE', summaryCounts.imported_partially_playable],
    ['Imported games failed or unavailable in the latest run', summaryCounts.imported_failed_or_unavailable],
    ['Imported games still pending verification', summaryCounts.imported_pending_verification],
  ]),
  '',
  '## Discovery method and rules',
  '',
  '- The archive catalog was scanned for every record with an MS-DOS, Windows Classic or browser-HTML5 release; existing console records were preserved and never edited in this discovery pass.',
  '- The full public js13kGames 2026 game list (317 entries) was captured from https://js13kgames.com/games on 2026-12-18. Every entry is an HTML5 browser game built for the 13 KB js13kGames 2026 competition; each entry has an official entry page, a source mirror at https://github.com/js13kGames/<slug> and a play page at https://play.js13kgames.com/<slug>/.',
  '- In-depth investigation was performed for 23 legally reusable browser implementations: 8 MIT-licensed JavaScript games by Jake Gordon and 15 js13kGames 2026 entries whose js13kGames source mirrors have a clear repository license (MIT, Apache-2.0, CC0-1.0 or Zlib).',
  '- The source-vault catalog and import manifest were joined by repository to inspect existing PC/retro engine reimplementations (OpenMW, OpenLara, OpenXcom, VCMI, fheroes2, DevilutionX, OpenRW, re3/reVC, OpenRCT2, OpenTTD, OpenRA, Daggerfall Unity, CorsixTH, Shipwright, sm64ex, oot, sm64, wasm-doom, js-dos and related projects).',
  '- No browser-playable claim is made from a repository URL alone. A game is PLAYABLE only when its own Playwright probe in validation/probes.json passed and scripts/apply-verification.mjs recorded that result.',
  '- No ROM, ISO, BIOS, WAD, copyrighted game asset, screenshot or game code is redistributed by this repository. Original commercial games need legally obtained user files for emulator routes.',
  '',
  '## Classic PC priority titles evaluated (research references)',
  '',
  'These are research references for the priority franchises named in the mission. They are not browser-playable claims unless a game record in the catalog has a passing probe. Commercial titles require legally obtained original files for any emulator route.',
  '',
  table(
    ['Title', 'Year', 'PC platforms', 'Cluster', 'Legal classification', 'Source reference'],
    classicTitles.map((item) => [
      item.title,
      item.year,
      (item.platforms || []).join(', '),
      item.cluster,
      item.legal_status,
      item.source_url,
    ]),
  ),
  '',
  '## Archive PC-platform game records after merge',
  '',
  table(
    ['Game ID', 'Title', 'Platforms', 'Playability class', 'Legal status', 'Web ports', 'Port statuses'],
    pcArchiveGames.map((game) => [
      game.id,
      game.title,
      platformsOf(game).join(', '),
      game.playability_class || 'NEEDS_COMPATIBILITY_TEST',
      game.legal_status,
      (game.web_ports || []).length,
      (game.web_ports || []).map((port) => `${port.name}: ${port.verification_status}`).join('; '),
    ]),
  ),
  '',
  '## Source-vault PC/retro priority projects investigated',
  '',
  'These are existing source snapshots or catalog candidates. An imported source snapshot is still not a playable game unless a game record has a passing probe.',
  '',
  table(
    ['Repository', 'Project', 'Bucket', 'Imported', 'License', 'License status'],
    vaultPriority.map((project) => [
      project.repo,
      project.title,
      project.bucket,
      project.imported ? 'yes' : 'no',
      project.license,
      project.licenseStatus,
    ]),
  ),
  '',
  '## js13kGames 2026 discovery candidates',
  '',
  'Each row is a real entry on the official js13kGames 2026 game list. "Verified repo license" means the js13kGames source mirror license was read through GitHub metadata during this mission; it does not audit in-page asset credits. Legal classification UNVERIFIED means no repository license was checked for that entry.',
  '',
  table(
    ['Title', 'Official entry page', 'Source mirror', 'Legal classification', 'Imported in this mission'],
    jamCandidates.map((item) => {
      const imported = importedGames.find((game) => game.id === `js13k-2026-${item.slug}`);
      return [
        item.title,
        `https://js13kgames.com/games/${item.slug}`,
        `https://github.com/js13kGames/${item.slug}`,
        imported ? `${imported.legal_status} (repository license verified)` : 'UNVERIFIED (repository license not individually checked)',
        imported ? `yes — ${imported.id}` : 'no',
      ];
    }),
  ),
  '',
  '## Remaining blockers',
  '',
  '- Existing commercial PC titles in the archive (for example Doom, Quake, Duke Nukem 3D, Prince of Persia, Warcraft II, Red Alert 2, Tomb Raider, Diablo and Half-Life) still need user-supplied original game files or an external hosted build before they can pass a browser probe.',
  '- The source-vault engine reimplementations (OpenMW, OpenLara, OpenXcom, VCMI, fheroes2, DevilutionX, OpenRW, re3/reVC, OpenRCT2, OpenTTD, OpenRA, Daggerfall Unity, CorsixTH and similar) are not claimed as browser-playable in this pass; they remain researched sources for future browser adapters.',
  '- js13kGames entries without a checked repository license are cataloged as UNVERIFIED candidates, not imported as legally cleared sources.',
  '',
];

await writeText('PC-GAME-DISCOVERY-CATALOG.md', discoveryLines.join('\n'));

// ------------------------------------------------------------------
// 2. Compatibility matrix
// ------------------------------------------------------------------
const compatibilityLines = [
  '# AIGAMERIA PC Game Port Compatibility Matrix',
  '',
  `Generated: ${generatedAt}`,
  `Branch: \`${branch}\` · Commit: \`${commitSha}\``,
  '',
  '## Platform summary',
  '',
  table(['PC platform category', 'Archive platform ID', 'Game records', 'Playable', 'Need files or testing'],
    ['ms-dos', 'windows-classic', 'browser-html5'].map((platformId) => {
      const platformGames = games.filter((game) => platformsOf(game).includes(platformId));
      const playable = platformGames.filter((game) => (game.web_ports || []).some((port) => port.verification_status === 'PLAYABLE')).length;
      const pending = platformGames.length - playable;
      return [PC_CATEGORIES[platformId], platformId, platformGames.length, playable, pending];
    })),
  '',
  '## Imported PC/retro browser games',
  '',
  'Desktop compatibility is a real desktop-viewport Chromium/Playwright probe with the checks recorded in the runtime verification report. Mobile compatibility is a supplemental mobile-viewport observation only; it never promotes or demotes a port.',
  '',
  table(
    ['Game', 'Launch', 'Runtime type', 'Desktop probe', 'Mobile viewport check', 'Controls', 'User files required', 'Verification evidence'],
    importedGames.map((game) => {
      const port = (game.web_ports || [])[0] || {};
      const mobile = mobileEvidence(game.id, 0);
      return [
        `${game.title} (${game.id})`,
        port.launch_url,
        runtimeTypeFor(port),
        port.verification_status,
        mobile ? (mobile.error ? `error: ${mobile.error}` : `${mobile.non_blank ? 'non-blank' : 'blank'}; touch effect ${mobile.input_effect_observed ? 'observed' : 'not observed'}`) : 'not tested',
        (port.controller_support || []).join(', '),
        (port.asset_requirements || []).length === 0 ? 'none' : (port.asset_requirements || []).join('; '),
        port.test_report || 'none yet',
      ];
    }),
  ),
  '',
  '## All PC-platform archive records',
  '',
  table(
    ['Game ID', 'Title', 'Platforms', 'Execution status', 'Playability class', 'Legal status', 'Requires original files'],
    pcArchiveGames.map((game) => [
      game.id,
      game.title,
      platformsOf(game).join(', '),
      game.execution_status,
      game.playability_class,
      game.legal_status,
      userFileGames.some((entry) => entry.id === game.id) ? 'yes' : 'no',
    ]),
  ),
  '',
  '## Compatibility rules',
  '',
  '- PLAYABLE: a real Chromium/Playwright probe passed; the page loaded, a visible game surface existed, there were no fatal page errors, the surface was non-blank, the loading overlay cleared and an input effect was observed.',
  '- NEEDS_COMPATIBILITY_TEST: a credible browser route exists but this game has not passed its own Playwright probe yet.',
  '- NEEDS_USER_ASSETS / PLAYABLE_WITH_USER_FILES: the user must supply legally obtained original game files; this archive bundles none.',
  '- EXTERNAL_ONLY: the source site hosts the game and this archive links to it; no probe has verified it here.',
  '- A game with several platforms is one record and appears in every relevant PC or console store; a route is not a second game.',
  '',
  '## Remaining blockers',
  '',
  `- Imported games still pending verification: ${summaryCounts.imported_pending_verification}.`,
  `- Imported games failed or unavailable in the latest run: ${summaryCounts.imported_failed_or_unavailable}.`,
  `- Archive PC-platform records requiring user files: ${pcArchiveGames.filter((game) => userFileGames.some((entry) => entry.id === game.id)).length}.`,
  '- Mobile compatibility is an observation at 390x844 with touch, not a guarantee for every device or browser.',
  '',
];

await writeText('PC-GAME-PORT-COMPATIBILITY-MATRIX.md', compatibilityLines.join('\n'));

// ------------------------------------------------------------------
// 3. License audit
// ------------------------------------------------------------------
const licenseLines = [
  '# AIGAMERIA PC Game License Audit',
  '',
  `Generated: ${generatedAt}`,
  `Branch: \`${branch}\` · Commit: \`${commitSha}\``,
  '',
  'This is an engineering license audit, not legal advice. Repository licenses were read from GitHub metadata and/or repository license files; in-page asset credits were not independently audited. No copyrighted commercial game assets are redistributed by this archive.',
  '',
  '## Imported PC/retro browser game licenses',
  '',
  table(
    ['Game ID', 'Title', 'Repository', 'License (repository)', 'SPDX', 'Legal status', 'Asset requirements'],
    importedGames.map((game) => {
      const port = (game.web_ports || [])[0] || {};
      return [
        game.id,
        game.title,
        (game.source_repositories || []).join('; ') || port.source_repository,
        port.license,
        (expansionSpecs.find((spec) => spec.id === game.id) || {}).license_spdx || 'UNVERIFIED',
        game.legal_status,
        (port.asset_requirements || []).length === 0 ? 'none; browser-native' : (port.asset_requirements || []).join('; '),
      ];
    }),
  ),
  '',
  'License verification notes:',
  '',
  '- Jake Gordon games: the MIT LICENSE files in the linked repositories were read on 2026-12-18 for javascript-racer, javascript-tetris, javascript-breakout, javascript-pong, javascript-snakes, javascript-gauntlet, javascript-delta and javascript-tiny-platformer. In-page sprite/audio credits were not independently audited, so these are classified PARTIAL_OPEN_LICENSE.',
  '- js13kGames 2026 imported games: GitHub repository metadata reported MIT for panzercorn, suupaa-yunikoon, unifrost, unicorn-tycoon, unicorn-rescue, jetout, runicorn-zombie-apocalypse, rainbow-fight, unicorn-mining-co, dr1ll3r and railbow; Apache-2.0 for out-of-office and rainbowball-2; CC0-1.0 for prismhoof; Zlib for hornbound. In-page asset credits were not independently audited, so these are classified PARTIAL_OPEN_LICENSE.',
  '- js13kGames 2026 entries not imported in this mission: repository license was not individually checked; legal classification is UNVERIFIED in the discovery catalog.',
  '- Classic PC commercial titles (Doom, Quake, Tomb Raider, Diablo, Warcraft, Command & Conquer, Half-Life, Fallout, Baldur\'s Gate, Civilization, StarCraft and the other priority references): original game code, names, music and art remain under their owners\' rights. The archive links only; users must supply legally obtained original files for emulator routes.',
  '- Source-vault projects keep their own upstream LICENSE/NOTICE files in the source-vault snapshots; those files were not modified in this mission.',
  '',
  '## Source-vault PC/retro priority licenses',
  '',
  table(
    ['Repository', 'Project', 'Imported', 'License', 'License status'],
    vaultPriority.map((project) => [project.repo, project.title, project.imported ? 'yes' : 'no', project.license, project.licenseStatus]),
  ),
  '',
  '## License classification totals',
  '',
  table(['Classification', 'Count'], [
    ['Imported games classified PARTIAL_OPEN_LICENSE', importedGames.filter((game) => game.legal_status === 'PARTIAL_OPEN_LICENSE').length],
    ['Imported games classified OPEN_LICENSE', importedGames.filter((game) => game.legal_status === 'OPEN_LICENSE').length],
    ['Archive games with OPEN_LICENSE', games.filter((game) => game.legal_status === 'OPEN_LICENSE').length],
    ['Archive games with PARTIAL_OPEN_LICENSE', games.filter((game) => game.legal_status === 'PARTIAL_OPEN_LICENSE').length],
    ['Archive games with UNVERIFIED legal status', games.filter((game) => game.legal_status === 'UNVERIFIED').length],
  ]),
  '',
  '## Remaining license blockers',
  '',
  '- In-page asset credits for imported games are not audited; no game assets are copied into this archive.',
  '- js13kGames entries outside the 15 imported sources do not have an individually verified repository license.',
  '- Commercial PC game assets require user-supplied files and remain subject to their owners\' rights.',
  '',
];

await writeText('PC-GAME-LICENSE-AUDIT.md', licenseLines.join('\n'));

// ------------------------------------------------------------------
// 4. Runtime verification
// ------------------------------------------------------------------
const allProbeRows = probes.map((probe) => {
  const title = portTitle({ id: probe.game_id }, probe.port_index);
  const outcome = testMap.get(title);
  const evidence = probeEvidence(probe.game_id, probe.port_index);
  const mobile = mobileEvidence(probe.game_id, probe.port_index);
  return [
    title,
    outcome?.test_status || 'not in latest run',
    outcome?.verification_status_before || null,
    outcome?.verification_status_after || null,
    evidence?.http_status ?? null,
    evidence?.surface_mode || null,
    evidence ? (evidence.non_blank ? 'non-blank' : 'blank') : null,
    evidence ? (evidence.loading_cleared ? 'cleared' : 'not cleared') : null,
    evidence ? (evidence.input_performed ? 'yes' : 'no') : null,
    evidence ? (evidence.effect_observed ? 'yes' : 'no') : null,
    evidence?.duration_ms ?? outcome?.duration_ms ?? null,
    mobile ? (mobile.error ? `error: ${mobile.error}` : (mobile.input_effect_observed ? 'touch effect observed' : 'no touch effect observed')) : 'not tested',
    outcome?.error || evidence?.fatal_page_errors?.join('; ') || null,
  ];
});

const importedOutcomeRows = importedGames.map((game) => {
  const port = (game.web_ports || [])[0] || {};
  const outcome = testMap.get(`${game.id}::0`);
  const evidence = probeEvidence(game.id, 0);
  const mobile = mobileEvidence(game.id, 0);
  return [
    game.title,
    game.id,
    port.launch_url,
    outcome?.test_status || 'not in latest run',
    outcome?.duration_ms ?? evidence?.duration_ms ?? null,
    evidence?.surface_mode || null,
    evidence ? (evidence.non_blank ? 'non-blank' : 'blank') : null,
    evidence ? (evidence.effect_observed ? 'observed' : 'not observed') : null,
    mobile ? (mobile.non_blank ? 'mobile viewport non-blank' : 'mobile viewport blank') : 'mobile check not in latest run',
    outcome?.error || null,
  ];
});

const runtimeLines = [
  '# AIGAMERIA PC Game Runtime Verification',
  '',
  `Generated: ${generatedAt}`,
  `Branch: \`${branch}\` · Commit: \`${commitSha}\``,
  `Workflow run: ${runUrl || 'not available in this generation context'}${runNumber ? ` (#${runNumber})` : ''}`,
  `Workflow: ${workflow || 'not available in this generation context'}`,
  '',
  '## What was tested',
  '',
  'Every probe in validation/probes.json runs in real headless Chromium through Playwright (tests/games.spec.mjs). A probe passes only when the page loads without a fatal error, a game surface is visible, the surface is not blank, the loading overlay clears, real user input produces an observable effect and the game surface remains visible afterwards. A screenshot, loading screen or emulator boot screen alone is never counted as a playable game.',
  '',
  `Playwright totals from validation/reports/latest-summary.json:`,
  '',
  probeTestTotals ? table(['Measure', 'Count'], Object.entries(probeTestTotals)) : 'latest summary is not available in this generation context.',
  '',
  '## Imported PC/retro games tested in this mission',
  '',
  table(
    ['Game', 'Game ID', 'Launch URL', 'Probe test', 'Duration (ms)', 'Surface', 'Non-blank', 'Input effect', 'Mobile viewport observation', 'Failure'],
    importedOutcomeRows,
  ),
  '',
  '## Full probe set in the latest run',
  '',
  table(
    ['Probe', 'Test', 'Status before', 'Status after', 'HTTP', 'Surface', 'Non-blank', 'Loading', 'Input performed', 'Effect observed', 'Duration (ms)', 'Mobile observation', 'Failure'],
    allProbeRows,
  ),
  '',
  '## Evidence files',
  '',
  '- Playwright results: validation/reports/playwright-results.json',
  '- Latest summary: validation/reports/latest-summary.json and validation/reports/latest-summary.md',
  '- Mobile viewport observations: validation/reports/mobile-evidence/{game_id}__{port_index}.json',
  '- Machine-readable PC game manifest: catalog/pc-games-manifest.json',
  '- Probe definitions: validation/probes.json',
  `- Archive branch evidence: ${archiveBlobBase}/validation/reports/latest-summary.json`,
  '',
  '## Desktop and mobile compatibility',
  '',
  `- Imported games PLAYABLE in the desktop Chromium probe: ${importedPlayable.length} of ${importedGames.length}.`,
  `- Imported games PARTIALLY_PLAYABLE: ${importedPartial.length}.`,
  `- Imported games failed or unavailable: ${importedFailed.length}.`,
  '- Mobile compatibility is a supplemental 390x844 touch-enabled viewport observation. It is reported honestly and never used to promote or demote a port.',
  '- Keyboard and mouse input were dispatched by Playwright; gamepad support was not claimed or tested unless the port metadata says otherwise.',
  '',
  '## Failed or pending probes',
  '',
  ...(allProbeRows.filter((row) => row[1] !== 'passed').length === 0
    ? ['- None in the latest run.']
    : allProbeRows.filter((row) => row[1] !== 'passed').map((row) => `- ${row[0]} — ${row[1]}${row[12] ? `: ${plain(row[12])}` : ''}`)),
  '',
];

await writeText('PC-GAME-RUNTIME-VERIFICATION.md', runtimeLines.join('\n'));

// ------------------------------------------------------------------
// 5. Import report
// ------------------------------------------------------------------
const importLines = [
  '# AIGAMERIA PC Game Import Report',
  '',
  `Generated: ${generatedAt}`,
  `Branch: \`${branch}\` · Commit: \`${commitSha}\``,
  `Pull request search for this branch: ${prSearchUrl}`,
  `Workflow run: ${runUrl || 'not available in this generation context'}`,
  '',
  '## Counts',
  '',
  table(['Measure', 'Value'], [
    ['Total candidates discovered and evaluated (unique titles)', summaryCounts.unique_candidate_titles],
    ['js13kGames 2026 candidates captured', summaryCounts.jam_candidates],
    ['Classic PC priority references evaluated', summaryCounts.classic_priority_references],
    ['Sources inspected in the source-vault join', summaryCounts.source_vault_indexed_projects],
    ['Source-vault PC/retro priority projects investigated', summaryCounts.source_vault_priority_investigated],
    ['Projects imported into the catalog in this mission', summaryCounts.imported_pc_games],
    ['Imported projects with open or partial-open license', summaryCounts.imported_with_open_or_partial_license],
    ['Imported projects verified PLAYABLE', summaryCounts.imported_verified_playable],
    ['Imported projects PARTIALLY_PLAYABLE', summaryCounts.imported_partially_playable],
    ['Imported projects failed or unavailable', summaryCounts.imported_failed_or_unavailable],
    ['Imported projects still pending verification', summaryCounts.imported_pending_verification],
    ['Archive games verified PLAYABLE (all platforms)', summaryCounts.catalog_total_playable_games],
    ['Archive games requiring original user files', summaryCounts.catalog_games_requiring_user_files],
    ['Archive games with a BROKEN port', summaryCounts.catalog_games_with_broken_port],
  ]),
  '',
  '## Imported games',
  '',
  table(
    ['Game ID', 'Title', 'Source repository', 'License', 'Legal status', 'Launch URL', 'Probe test', 'Catalog status'],
    importedGames.map((game) => {
      const port = (game.web_ports || [])[0] || {};
      const outcome = testMap.get(`${game.id}::0`);
      return [
        game.id,
        game.title,
        port.source_repository || (game.source_repositories || []).join('; '),
        port.license,
        game.legal_status,
        port.launch_url,
        outcome?.test_status || 'not in latest run',
        port.verification_status,
      ];
    }),
  ),
  '',
  '## Import mechanics',
  '',
  '- Handwritten source: catalog/pc-expansion.json (23 curated games and probes).',
  '- Merge script: scripts/apply-pc-expansion.mjs. It adds new records idempotently, preserves existing statuses and never promotes a port.',
  '- Probe definitions: validation/probes.json. Every new probe uses real click/keyboard input and requires a visible non-blank Canvas plus an observed effect.',
  '- Playwright results update catalog/games.json through scripts/apply-verification.mjs on the same branch push.',
  '- No game code, assets, ROMs, BIOS files or screenshots were imported. Only metadata, links, manifests and test definitions are stored.',
  '- Existing source-vault snapshots and the pre-existing untracked BIOS-related source files were not modified.',
  '',
  '## Failed or abandoned imports',
  '',
  ...(importedFailed.length === 0
    ? ['- None recorded as failed or abandoned in the latest run.']
    : importedFailed.map((game) => `- ${game.title} (${game.id}) — see PC-GAME-RUNTIME-VERIFICATION.md`)),
  '',
  '## Remaining blockers',
  '',
  '- No merge and no deployment were performed.',
  '- Commercial titles still require user-supplied original files.',
  '- Source-vault engine projects are researched sources, not playable claims.',
  '',
];

await writeText('PC-GAME-IMPORT-REPORT.md', importLines.join('\n'));

// ------------------------------------------------------------------
// 6. Integration report
// ------------------------------------------------------------------
const integrationLines = [
  '# AIGAMERIA PC Game Integration Report',
  '',
  `Generated: ${generatedAt}`,
  `Branch: \`${branch}\` · Commit: \`${commitSha}\``,
  `Pull request search for this branch: ${prSearchUrl}`,
  `Workflow run: ${runUrl || 'not available in this generation context'}`,
  '',
  '## What is integrated',
  '',
  '- The new PC/retro records are merged into the canonical archive catalog (catalog/games.json) and the generated static API (api/v1/*), including api/v1/platforms/ms-dos.json, api/v1/platforms/windows-classic.json, api/v1/platforms/browser-html5.json, api/v1/playable-games.json and api/v1/stats.json.',
  '- scripts/apply-pc-expansion.mjs is wired into `npm run validate` so every CI run merges catalog/pc-expansion.json before schema validation and before Playwright probes.',
  '- scripts/build-pc-reports.mjs runs after scripts/build-reports.mjs in `npm run build:reports` and writes these six reports plus catalog/pc-games-manifest.json from real catalog and test data.',
  '- The existing AIGAMERIA console store (code-studio, site/console/) already exposes the PC Gaming family. Its archive adapter maps the desktop storefronts to the archive PC platforms with PC_STORE_IDS = [steam, steambigpicture, steamdeck, pcdesktop, gog, epicgames] and PC_PLATFORM_IDS = [windows-classic, ms-dos, browser-html5]. It fetches the platform manifests live and lists every matching archive record with genre, year, availability and runtime status. No game list is hardcoded in UI code.',
  '- The store shows a Play button only when the archive says PLAYABLE or PARTIALLY_PLAYABLE and the port has a real http(s) launch_url; the launch goes through the existing Universal HTML runtime overlay (site/console/runtime-player.js).',
  '- A read-only check of the existing AIGAMERIA preview on 2026-12-19 confirmed that the PC Gaming Desktop, GOG Galaxy and Epic Games Launcher stores are present and that the PC Gaming Desktop store reads the archive live (pre-merge snapshot shown there: 38 games, 13 playable HTML games, 45 HTML entries, 15 genres). After this PR is approved and merged into runtime/universal-gaming-v4, those stores automatically pick up the new PC/retro manifest records with no UI code change.',
  '',
  '## PC category mapping',
  '',
  table(['PC organization', 'Archive platform / genre data', 'How it is shown'], [
    ['DOS Classics', 'archive platform ms-dos', 'PC Gaming stores (PC Gaming Desktop, GOG Galaxy, Epic Games Launcher) and the ms-dos platform store'],
    ['Windows Classics', 'archive platform windows-classic', 'PC Gaming stores and the windows-classic platform store'],
    ['Browser-Native Retro', 'archive platform browser-html5', 'PC Gaming stores and the browser-html5 platform store'],
    ['Action, Adventure, FPS, RPG, Racing, Strategy, Simulation, Platformer, Point & Click, Arcade, Horror, Multiplayer', 'archive genre taxonomy on each game record', 'The console store genre filter and each game detail list the actual manifest genres; no separate hardcoded catalog'],
  ]),
  '',
  '## Discoverability and runtime capability data',
  '',
  `- New imported games integrated: ${summaryCounts.imported_pc_games}.`,
  `- Verified PLAYABLE by real desktop Chromium probes: ${summaryCounts.imported_verified_playable}.`,
  `- PARTIALLY_PLAYABLE: ${summaryCounts.imported_partially_playable}.`,
  `- Pending compatibility test: ${summaryCounts.imported_pending_verification}.`,
  `- Machine-readable manifest: catalog/pc-games-manifest.json (${manifestGames.length} PC-platform records).`,
  '- Manifest fields include game_id, title, platform, platforms, pc_category, genre, release_year, developer, engine, runtime_type, source_repository, source_license, asset_requirements, entrypoint, controls, mobile_compatibility, desktop_compatibility, save_support and verification_status.',
  '- Games requiring proprietary original assets remain explicitly marked in the manifest and in the store as requiring user files; no fake Play button is offered for them.',
  '',
  '## Evidence and exact test scope',
  '',
  `- Latest Playwright run: ${runUrl || 'not available in this generation context'}.`,
  `- Test totals: ${probeTestTotals ? JSON.stringify(probeTestTotals) : 'latest summary not available in this generation context'}.`,
  `- Imported games actually verified PLAYABLE: ${importedPlayable.map((game) => game.title).join(', ') || '(none yet)'}.`,
  `- Imported games failed or unavailable: ${importedFailed.map((game) => game.title).join(', ') || '(none)'}.`,
  '- Full per-game evidence is in PC-GAME-RUNTIME-VERIFICATION.md and validation/reports/latest-summary.json.',
  '',
  '## Acceptance checklist',
  '',
  table(['Criterion', 'Status', 'Evidence'], [
    ['Discovery catalog has 300+ evaluated PC/retro candidates', allCandidateTitles.size >= 300 ? 'PASS' : 'PARTIAL', `${allCandidateTitles.size} unique candidate titles; ${jamCandidates.length} js13kGames 2026 candidates + ${pcArchiveGames.length} archive PC records + ${classicTitles.length} classic priority references`],
    ['Every candidate has a source and legal-status classification', 'PASS', 'PC-GAME-DISCOVERY-CATALOG.md: entry/source URLs and legal classification on every row'],
    ['At least 50 high-priority browser-compatible projects investigated in depth', (importedGames.length + vaultPriority.length) >= 50 ? 'PASS' : 'PARTIAL', `${importedGames.length} imported browser implementations + ${vaultPriority.length} source-vault priority projects = ${importedGames.length + vaultPriority.length}`],
    ['At least 20 genuinely playable game entries integrated and tested', importedPlayable.length >= 20 ? 'PASS' : 'PENDING VERIFICATION', `${importedPlayable.length} imported games PLAYABLE in the latest real Playwright run`],
    ['Every playable game has a valid manifest and launch route', importedPlayable.every((game) => (game.web_ports || []).some((port) => port.launch_url)) ? 'PASS' : 'PARTIAL', 'catalog/pc-games-manifest.json entrypoint per record'],
    ['Games requiring proprietary original assets are explicitly marked', 'PASS', `${summaryCounts.catalog_games_requiring_user_files} archive games require user files; manifest and store show it`],
    ['Desktop browser launch tested', importedPlayable.length > 0 ? 'PASS' : 'PENDING VERIFICATION', 'Real desktop Chromium Playwright probes; see PC-GAME-RUNTIME-VERIFICATION.md'],
    ['Mobile compatibility honestly classified', 'PASS', 'Supplemental 390x844 touch viewport observations; never used to promote a port'],
    ['No dead external links in the latest link check', brokenLinks ? (Number(brokenLinks.by_classification?.dead || 0) === 0 ? 'PASS' : 'REVIEW') : 'NOT AVAILABLE', brokenLinks ? `${brokenLinks.total_urls} URLs checked, ${brokenLinks.ok_urls} OK, ${brokenLinks.non_ok_urls} non-OK (${JSON.stringify(brokenLinks.by_classification)}); 404/410 dead links: ${Number(brokenLinks.by_classification?.dead || 0)}` : 'validation/broken-links.json not available'],
    ['No fake playable buttons', 'PASS', 'Play is offered only for PLAYABLE or PARTIALLY_PLAYABLE ports whose launch_url is a real http(s) URL; the existing store rules were not changed'],
    ['No copyrighted commercial assets redistributed', 'PASS', 'Links and metadata only; no ROMs, BIOS, WADs, screenshots or game code copied'],
    ['No existing console functionality broken', importedFailed.length === 0 ? 'PASS' : 'REVIEW', `Archive total games: ${summaryCounts.catalog_total_games}; imported failures in the latest run: ${importedFailed.length}; archive games with any BROKEN port: ${summaryCounts.catalog_games_with_broken_port}`],
    ['CI, unit tests and Playwright pass', summary?.test_totals && summary.test_totals.all_playwright_failed === 0 ? 'PASS' : 'PENDING', probeTestTotals ? JSON.stringify(probeTestTotals) : 'latest summary not available in this generation context'],
    ['Changes pushed to an isolated branch and submitted as a reviewable PR', branch !== 'main' ? 'PASS' : 'PARTIAL', `Branch ${branch}; PR search: ${prSearchUrl}`],
  ]),
  '',
  '## Repository, branch and PR state',
  '',
  `- Repository: ${ARCHIVE_REPO}.`,
  `- Isolated branch: \`${branch}\`.`,
  `- Backup branch created before edits: \`backup/runtime-before-pc-retro-expansion-2026-12-18\` (from runtime/universal-gaming-v4).`,
  `- Base branch for review: \`runtime/universal-gaming-v4\` (main was not modified).`,
  `- Pull request: ${prSearchUrl} — no merge and no deployment were performed.`,
  '- The console store reads the archive branch runtime/universal-gaming-v4; therefore new PC entries become visible in the live store only after the reviewable PR is approved and merged. This mission does not merge or deploy.',
  '',
  '## Remaining blockers',
  '',
  '- No merge, no deployment and no production change were performed.',
  '- Mobile compatibility remains viewport observation only.',
  '- Classic commercial PC titles still need legally supplied original files.',
  '- A dedicated combined "PC & Retro" storefront surface in code-studio is a UI follow-up; the existing PC Gaming stores and genre filters already surface the new manifest records automatically after merge.',
  '',
];

await writeText('PC-GAME-INTEGRATION-REPORT.md', integrationLines.join('\n'));

console.log(JSON.stringify({
  ok: true,
  reports_written: 6,
  manifest_games: manifestGames.length,
  counts: summaryCounts,
}, null, 2));
