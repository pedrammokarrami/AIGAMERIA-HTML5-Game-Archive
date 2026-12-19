import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeJson, ROOT } from './lib.mjs';
import { computeMetrics, VERIFICATION_STATUSES, LEGAL_STATUSES, PLAYABILITY_CLASSES, playabilityClassForStatus, playabilityClassForGame, LEGACY_STATUS_TO_PLAYABILITY_CLASS } from './catalog-metrics.mjs';

const [gamesData, platformsData, genresData, sourcesData, emulatorsData, coresData] = await Promise.all([
  readJson('catalog/games.json'),
  readJson('catalog/platforms.json'),
  readJson('catalog/genres.json'),
  readJson('catalog/sources.json'),
  readJson('catalog/emulators.json'),
  readJson('catalog/cores.json')
]);

const games = gamesData.games;
const platforms = platformsData.platforms;
const genres = genresData.genres;
const sources = sourcesData.sources;
const emulators = emulatorsData.emulators;
const cores = coresData.cores;
const metrics = computeMetrics({ games, platforms, sources, emulators, cores });

async function optionalJson(relativePath) {
  try { return await readJson(relativePath); } catch { return null; }
}
const latestSummary = await optionalJson('validation/reports/latest-summary.json');
let mobileEvidence = [];
try {
  const mobileDir = path.join(ROOT, 'validation/reports/mobile-evidence');
  const files = (await fs.readdir(mobileDir)).filter((name) => name.endsWith('.json')).sort();
  mobileEvidence = await Promise.all(files.map((name) => optionalJson(`validation/reports/mobile-evidence/${name}`)));
} catch {
  mobileEvidence = [];
}

const statusDescriptions = {
  PLAYABLE: 'Real Chromium/Playwright probe passed: game surface visible, no fatal page error, non-blank surface, loading overlay cleared, and input effect observed (or documented DOM input effect).',
  PLAYABLE_WITH_USER_FILES: 'A real Chromium/Playwright execution passed only when the user supplied the documented legal ROM/ISO/BIOS/game files; the files are never bundled by this archive.',
  PARTIALLY_PLAYABLE: 'Real probe passed the limited checks recorded in the probe; the probe notes state what was not verified.',
  EXTERNAL_ONLY: 'Playable on the source website; this archive links to that page and did not copy the game.',
  NEEDS_USER_ASSETS: 'A real browser execution route exists, but the user must provide legally obtained ROM/ISO/BIOS or game files. This is not BROKEN and not PLAYABLE.',
  NEEDS_COMPATIBILITY_TEST: 'A credible emulator or port exists, but this specific game has not been individually verified.',
  NEEDS_ASSETS: 'Legacy status preserved for backward compatibility; equivalent to NEEDS_USER_ASSETS.',
  BROKEN: 'A real test attempted the page and failed; see known_issues/test_report.',
  UNVERIFIED: 'Legacy status preserved for backward compatibility; not an independent Playwright verification.',
  UNAVAILABLE: 'The source or launch page is unavailable.',
  RESEARCH_ONLY: 'Only technical research, a console metadata entry or an experimental implementation exists; no verified browser execution route is claimed.'
};
const playabilityClassDefinitions = {
  PLAYABLE: 'A real Playwright probe passed without requiring user-supplied game files.',
  PLAYABLE_WITH_USER_FILES: 'A real Playwright run passed with legally supplied user files; the archive does not bundle those files.',
  PARTIALLY_PLAYABLE: 'A real probe passed limited checks; the known limitations are stated on the web port.',
  NEEDS_COMPATIBILITY_TEST: 'A credible port or emulator route exists, but this game has not passed a per-game Playwright test. Legacy NEEDS_USER_ASSETS, NEEDS_ASSETS, EXTERNAL_ONLY and UNVERIFIED map here.',
  RESEARCH_ONLY: 'Research, console metadata or an experimental implementation only; no per-game browser execution route is claimed.',
  BROKEN: 'A real Playwright probe or page attempt failed; see the port known_issues and test_report.',
  UNAVAILABLE: 'The source or launch page is unavailable.'
};
const statusLegend = Object.fromEntries(VERIFICATION_STATUSES.map((status) => [status, statusDescriptions[status]]));

const platformStats = platforms.map((platform) => ({
  ...platform,
  stats: metrics.platforms.stats[platform.id]
}));

const publicGames = games;
const searchIndex = games.map((game) => ({
  id: game.id,
  title: game.title,
  aliases: game.aliases,
  developer: game.developer,
  original_release_year: game.original_release_year,
  platforms: [...new Set([game.original_platform, ...game.platform_releases.map((release) => release.platform)])],
  genres: game.genre,
  web_port_statuses: game.web_ports.map((port) => port.verification_status),
  web_port_playability_classes: game.web_ports.map((port) => port.playability_class ?? playabilityClassForStatus(port.verification_status)),
  best_status: game.web_ports.map((port) => port.verification_status).sort((a, b) => {
    const order = ['PLAYABLE', 'PLAYABLE_WITH_USER_FILES', 'PARTIALLY_PLAYABLE', 'NEEDS_USER_ASSETS', 'NEEDS_ASSETS', 'EXTERNAL_ONLY', 'NEEDS_COMPATIBILITY_TEST', 'UNVERIFIED', 'BROKEN', 'UNAVAILABLE', 'RESEARCH_ONLY'];
    return order.indexOf(a) - order.indexOf(b);
  })[0],
  playability_class: game.playability_class ?? playabilityClassForGame(game),
  launch_urls: game.web_ports.map((port) => port.launch_url).filter(Boolean),
  legal_status: game.legal_status,
  execution_status: game.execution_status ?? null,
  graphics_type: game.graphics_type ?? null,
  required_user_assets: game.required_user_assets ?? [],
  source_repositories: game.source_repositories ?? []
}));

function relatedGamesForPlatform(platformId) {
  return games
    .filter((game) => game.original_platform === platformId || game.platform_releases.some((release) => release.platform === platformId))
    .slice()
    .sort((a, b) => a.title.localeCompare(b.title));
}

const playableGames = games.filter((game) =>
  game.web_ports.some((port) => ['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(port.verification_status))
);
const playableWithUserFilesGames = games.filter((game) =>
  game.web_ports.some((port) => port.verification_status === 'PLAYABLE_WITH_USER_FILES')
);
const nativeBrowserGames = games.filter((game) => {
  if (game.original_platform === 'browser-html5') return true;
  return game.web_ports.some((port) => (
    !port.emulator_id &&
    !port.core_id &&
    (port.asset_requirements || []).length === 0 &&
    (port.technology || []).some((tech) => /html5|javascript|canvas|webgl|webgpu|webassembly|wasm/i.test(tech))
  ));
});

const apiRoot = 'api/v1';

await writeJson(`${apiRoot}/index.json`, {
  schema_version: '1.0.0',
  generated_from: ['catalog/games.json', 'catalog/platforms.json', 'catalog/genres.json', 'catalog/sources.json'],
  endpoints: {
    all_games: 'api/v1/games.json',
    playable_games: 'api/v1/playable-games.json',
    platforms: 'api/v1/platforms.json',
    platform_games: 'api/v1/platforms/{platform-id}.json',
    consoles: 'api/v1/consoles.json',
    emulators: 'api/v1/emulators.json',
    cores: 'api/v1/cores.json',
    games_3d: 'api/v1/3d-games.json',
    needs_user_assets: 'api/v1/needs-user-assets.json',
    user_file_requirements: 'api/v1/user-file-requirements.json',
    external_only: 'api/v1/external-only.json',
    ports: 'api/v1/ports.json',
    compatibility: 'api/v1/compatibility.json',
    playability: 'api/v1/playability.json',
    playable_with_user_files: 'api/v1/playable-with-user-files.json',
    native_browser_games: 'api/v1/native-browser-games.json',
    legendary_games: 'api/v1/legendary-games.json',
    emulator_integration: 'api/v1/emulator-integration.json',
    platform_compatibility: 'api/v1/platform-compatibility.json',
    playwright_evidence: 'api/v1/playwright-evidence.json',
    genres: 'api/v1/genres.json',
    sources: 'api/v1/sources.json',
    search_index: 'api/v1/search-index.json',
    stats: 'api/v1/stats.json'
  },
  playability_classes: Object.fromEntries(PLAYABILITY_CLASSES.map((playabilityClass) => [playabilityClass, playabilityClassDefinitions[playabilityClass]])),
  legacy_verification_status_to_playability_class: LEGACY_STATUS_TO_PLAYABILITY_CLASS,
  compatibility: {
    existing_paths_preserved: true,
    existing_verification_status_values_preserved: true,
    playability_class_added_to_games_and_web_ports: true
  },
  filters: {
    name: 'title, aliases',
    year: 'original_release_year, web_ports[].web_port_release_year, platform_releases[].release_year',
    genre: 'genre[]',
    verification_status: 'web_ports[].verification_status',
    execution_status: 'execution_status',
    graphics_type: 'graphics_type',
    technology: 'web_ports[].technology[]',
    license: 'web_ports[].license, legal_status',
    platform: 'original_platform, platform_releases[].platform',
    emulator: 'web_ports[].emulator_id, web_ports[].core_id'
  },
  notes: [
    'The static API is independent of any emulator. AIGAMERIA may fetch these files directly from GitHub or GitHub Pages.',
    'Only web ports with verification_status PLAYABLE have passed an automated Playwright probe without user files; PARTIALLY_PLAYABLE is limited to the documented probe checks. PLAYABLE_WITH_USER_FILES requires a real test with user-supplied legal files and is exposed in its own endpoint; it is not counted as asset-free PLAYABLE.',
    'Existing API paths and legacy verification values (NEEDS_ASSETS, UNVERIFIED, NEEDS_USER_ASSETS, EXTERNAL_ONLY) are preserved for backward compatibility. Every game and web port also carries playability_class using the current seven-value taxonomy.'
  ]
});

await writeJson(`${apiRoot}/games.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/games.json',
  count: publicGames.length,
  status_legend: statusLegend,
  legal_status_legend: {
    OPEN_LICENSE: 'The game or its web port has a clear open license covering the cataloged game code; see each web port license and notes.',
    PARTIAL_OPEN_LICENSE: 'Some components (for example the engine or port code) are open, while original game assets/names remain under separate rights; see notes.',
    UNVERIFIED: 'The rights status was not clearly established in this review.'
  },
  games: publicGames
});

await writeJson(`${apiRoot}/playable-games.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/games.json',
  included_statuses: ['PLAYABLE', 'PARTIALLY_PLAYABLE'],
  count: playableGames.length,
  note: 'This file only contains games with a web port that passed a real Playwright probe (PLAYABLE) or the limited checks documented for PARTIALLY_PLAYABLE. UNVERIFIED, EXTERNAL_ONLY, NEEDS_ASSETS and NEEDS_USER_ASSETS entries are excluded. PLAYABLE_WITH_USER_FILES is kept separate in playable-with-user-files.json because it requires user-supplied files.',
  games: playableGames
});

await writeJson(`${apiRoot}/playable-with-user-files.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/games.json',
  included_statuses: ['PLAYABLE_WITH_USER_FILES'],
  count: playableWithUserFilesGames.length,
  note: 'Only games with a web port marked PLAYABLE_WITH_USER_FILES are included. That status is set only after a real Playwright run with the user-supplied legal files described in asset_requirements; this archive bundles no ROM, ISO, BIOS or game files.',
  games: playableWithUserFilesGames
});

await writeJson(`${apiRoot}/platforms.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/platforms.json',
  count: platformStats.length,
  platforms: platformStats
});

await writeJson(`${apiRoot}/genres.json`, {
  schema_version: '1.0.0',
  count: genres.length,
  genres: genres.map((genre) => ({ ...genre, game_count: metrics.genres.counts[genre.id] || 0 }))
});

await writeJson(`${apiRoot}/sources.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/sources.json',
  count: sources.length,
  license_summary: metrics.sources,
  sources
});

await writeJson(`${apiRoot}/search-index.json`, {
  schema_version: '1.0.0',
  count: searchIndex.length,
  entries: searchIndex
});

await writeJson(`${apiRoot}/stats.json`, {
  schema_version: '1.0.0',
  computed_from: ['catalog/games.json', 'catalog/platforms.json', 'catalog/sources.json', 'catalog/genres.json', 'catalog/emulators.json', 'catalog/cores.json'],
  metrics,
  status_legend: statusLegend
});

const needsUserGames = games.filter((game) => game.execution_status === 'NEEDS_USER_ASSETS' || game.web_ports.some((port) => ['NEEDS_USER_ASSETS', 'NEEDS_ASSETS'].includes(port.verification_status)));
const externalOnlyGames = games.filter((game) => game.execution_status === 'EXTERNAL_ONLY');
const games3d = games.filter((game) => ['3D', '2D/3D'].includes(game.graphics_type));
const portsFlat = games.flatMap((game) => game.web_ports.map((port, index) => ({
  port_id: `${game.id}::${index}`,
  game_id: game.id,
  game_title: game.title,
  original_platform: game.original_platform,
  platform: port.platform ?? game.original_platform,
  port_index: index,
  name: port.name,
  verification_status: port.verification_status,
  playability_class: port.playability_class ?? playabilityClassForStatus(port.verification_status),
  execution_status: game.execution_status ?? null,
  game_playability_class: game.playability_class ?? playabilityClassForGame(game),
  graphics_type: game.graphics_type ?? null,
  launch_url: port.launch_url ?? null,
  launch_method: port.launch_method,
  technology: port.technology,
  engine: port.engine ?? null,
  emulator_id: port.emulator_id ?? null,
  core_id: port.core_id ?? null,
  source_url: port.source_url,
  source_repository: port.source_repository ?? null,
  source_metadata_url: port.source_metadata_url ?? null,
  license: port.license ?? null,
  legal_status: port.legal_status,
  asset_requirements: port.asset_requirements,
  bios_requirements: game.bios_requirements ?? [],
  last_verified: port.last_verified ?? null,
  known_issues: port.known_issues,
  test_report: port.test_report ?? null,
  compatibility_status: port.compatibility_status ?? (
    port.verification_status === 'PLAYABLE' ? 'TESTED_PLAYABLE' :
    port.verification_status === 'PARTIALLY_PLAYABLE' ? 'TESTED_PARTIAL' :
    ['NEEDS_USER_ASSETS', 'NEEDS_ASSETS'].includes(port.verification_status) ? 'NEEDS_USER_ASSETS' :
    port.verification_status === 'EXTERNAL_ONLY' ? 'EXTERNAL_ONLY' :
    port.verification_status === 'BROKEN' ? 'BROKEN' :
    port.verification_status === 'UNAVAILABLE' ? 'UNAVAILABLE' :
    port.verification_status === 'RESEARCH_ONLY' ? 'RESEARCH_ONLY' :
    'NEEDS_COMPATIBILITY_TEST'
  )
})));

const portCountsByPlatform = {};
const coreCounts = {};
for (const port of portsFlat) {
  portCountsByPlatform[port.platform] = (portCountsByPlatform[port.platform] || 0) + 1;
  if (port.core_id) coreCounts[port.core_id] = (coreCounts[port.core_id] || 0) + 1;
}

await writeJson(`${apiRoot}/consoles.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/platforms.json',
  count: platformStats.length,
  consoles: platformStats.map((platform) => ({ ...platform, console_id: platform.id })),
  note: 'Consoles and systems are the same taxonomy as platforms.json. Browser playability is carried by their game stats, never assumed from the console name.'
});

await writeJson(`${apiRoot}/emulators.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/emulators.json',
  count: emulators.length,
  license_summary: metrics.emulators,
  emulators
});

await writeJson(`${apiRoot}/cores.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/cores.json',
  count: cores.length,
  license_summary: metrics.cores,
  cores
});

await writeJson(`${apiRoot}/3d-games.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/games.json',
  included_graphics_types: ['3D', '2D/3D'],
  count: games3d.length,
  strict_3d_count: games.filter((game) => game.graphics_type === '3D').length,
  mixed_2d_3d_count: games.filter((game) => game.graphics_type === '2D/3D').length,
  note: 'Graphics type for generated records is a platform default where individual title classification was not available; see graphics_type_source on each record.',
  games: games3d
});

await writeJson(`${apiRoot}/needs-user-assets.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/games.json',
  count: needsUserGames.length,
  note: 'The game is not BROKEN merely because the user must provide ROM/ISO/BIOS. These entries are not counted as PLAYABLE.',
  games: needsUserGames
});

await writeJson(`${apiRoot}/external-only.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/games.json',
  count: externalOnlyGames.length,
  note: 'Playable only on the source website; no local integration or copied game content is claimed.',
  games: externalOnlyGames
});

await writeJson(`${apiRoot}/ports.json`, {
  schema_version: '1.0.0',
  count: portsFlat.length,
  note: 'Flat web-port and emulator-route registry. A route with verification_status NEEDS_USER_ASSETS requires the user’s own legal files and is not PLAYABLE.',
  ports: portsFlat
});

await writeJson(`${apiRoot}/compatibility.json`, {
  schema_version: '1.0.0',
  generated_from: ['catalog/games.json', 'catalog/cores.json', 'catalog/emulators.json'],
  summary: {
    games: games.length,
    ports: portsFlat.length,
    by_execution_status: metrics.games.by_execution_status,
    by_verification_status: metrics.web_ports.by_status,
    by_platform: portCountsByPlatform,
    by_core: coreCounts
  },
  routes: portsFlat.map((port) => ({
    port_id: port.port_id,
    game_id: port.game_id,
    platform: port.platform,
    execution_status: port.execution_status,
    verification_status: port.verification_status,
    playability_class: port.playability_class,
    emulator_id: port.emulator_id,
    core_id: port.core_id,
    asset_requirements: port.asset_requirements,
    bios_requirements: port.bios_requirements,
    compatibility_status: port.compatibility_status,
    launch_url: port.launch_url
  }))
});

const evidenceByPort = new Map();
for (const test of latestSummary?.tests || []) {
  evidenceByPort.set(`${test.game_id}::${test.port_index}`, test);
}
const mobileByPort = new Map();
for (const mobile of mobileEvidence.filter(Boolean)) {
  mobileByPort.set(`${mobile.game_id}::${mobile.port_index}`, mobile);
}

function portEvidence(gameId, index) {
  const key = `${gameId}::${index}`;
  return {
    playwright: evidenceByPort.get(key) ?? null,
    mobile: mobileByPort.get(key) ?? null
  };
}

function isNativeBrowserPort(port) {
  if (port.emulator_id || port.core_id) return false;
  if ((port.asset_requirements || []).length > 0) return false;
  if (port.verification_status === 'RESEARCH_ONLY') return false;
  return (port.technology || []).some((tech) => /html5|javascript|canvas|webgl|webgpu|webassembly|wasm/i.test(tech));
}

const nativePortsFlat = games.flatMap((game) => game.web_ports
  .map((port, index) => ({ game, port, index }))
  .filter(({ port }) => isNativeBrowserPort(port)));

const emulatorRoutes = portsFlat.filter((port) => port.emulator_id || port.core_id);
const emulatorRouteCounts = {};
const coreRouteCounts = {};
const emulatorPlayableRouteCounts = {};
const corePlayableRouteCounts = {};
for (const route of emulatorRoutes) {
  if (route.emulator_id) {
    emulatorRouteCounts[route.emulator_id] = (emulatorRouteCounts[route.emulator_id] || 0) + 1;
    if (route.playability_class === 'PLAYABLE_WITH_USER_FILES') emulatorPlayableRouteCounts[route.emulator_id] = (emulatorPlayableRouteCounts[route.emulator_id] || 0) + 1;
  }
  if (route.core_id) {
    coreRouteCounts[route.core_id] = (coreRouteCounts[route.core_id] || 0) + 1;
    if (route.playability_class === 'PLAYABLE_WITH_USER_FILES') corePlayableRouteCounts[route.core_id] = (corePlayableRouteCounts[route.core_id] || 0) + 1;
  }
}

const userFileRoutes = portsFlat.filter((port) =>
  port.emulator_id ||
  port.core_id ||
  ['NEEDS_USER_ASSETS', 'NEEDS_ASSETS', 'PLAYABLE_WITH_USER_FILES'].includes(port.verification_status)
);
const userFileRequirements = {
  schema_version: '1.0.0',
  generated_from: ['catalog/games.json', 'catalog/platforms.json', 'catalog/emulators.json', 'catalog/cores.json'],
  count: userFileRoutes.length,
  classified_playable_with_user_files: userFileRoutes.filter((route) => route.playability_class === 'PLAYABLE_WITH_USER_FILES').length,
  note: 'Every route listed here requires user-supplied legal game files or BIOS. Research-only metadata entries without an emulator/core route are excluded. A route is not PLAYABLE_WITH_USER_FILES until a real Playwright run with those files passes; generic emulator routes remain NEEDS_COMPATIBILITY_TEST. No ROM, ISO or BIOS is bundled.',
  platforms: Object.fromEntries([...new Set(userFileRoutes.map((route) => route.platform))].sort().map((platform) => {
    const routes = userFileRoutes.filter((route) => route.platform === platform);
    return [platform, {
      route_count: routes.length,
      by_playability_class: Object.fromEntries(PLAYABILITY_CLASSES.map((playabilityClass) => [playabilityClass, routes.filter((route) => route.playability_class === playabilityClass).length])),
      emulator_ids: [...new Set(routes.map((route) => route.emulator_id).filter(Boolean))].sort(),
      core_ids: [...new Set(routes.map((route) => route.core_id).filter(Boolean))].sort(),
      asset_requirements: [...new Set(routes.flatMap((route) => route.asset_requirements))].sort(),
      bios_requirements: [...new Set(routes.flatMap((route) => route.bios_requirements))].sort(),
      sample_games: [...new Set(routes.map((route) => route.game_id))].sort().slice(0, 12)
    }];
  })),
  routes: userFileRoutes.map((route) => ({
    port_id: route.port_id,
    game_id: route.game_id,
    game_title: route.game_title,
    platform: route.platform,
    name: route.name,
    verification_status: route.verification_status,
    playability_class: route.playability_class,
    launch_url: route.launch_url,
    emulator_id: route.emulator_id,
    core_id: route.core_id,
    asset_requirements: route.asset_requirements,
    bios_requirements: route.bios_requirements,
    compatibility_status: route.compatibility_status,
    last_verified: route.last_verified,
    test_report: route.test_report
  }))
};

await writeJson(`${apiRoot}/user-file-requirements.json`, userFileRequirements);

await writeJson(`${apiRoot}/playability.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/games.json',
  taxonomy_version: 'playability-2026-12-17',
  classes: PLAYABILITY_CLASSES,
  class_definitions: playabilityClassDefinitions,
  legacy_status_to_playability_class: LEGACY_STATUS_TO_PLAYABILITY_CLASS,
  summary: {
    games_by_class: metrics.playability.games_by_class,
    web_ports_by_class: metrics.playability.web_ports_by_class,
    legacy_games_by_execution_status: metrics.games.by_execution_status,
    games_with_playable_web_port: metrics.games.with_playable_web_port,
    games_with_playable_with_user_files_web_port: metrics.games.with_playable_with_user_files_web_port,
    legacy_status_preserved: true
  },
  note: 'playability_class is the additive seven-value taxonomy. verification_status and execution_status retain legacy values for compatibility. A game class is the best class among its web ports; PLAYABLE_WITH_USER_FILES is never merged into the asset-free PLAYABLE count.',
  games: games.map((game) => ({
    id: game.id,
    title: game.title,
    original_platform: game.original_platform,
    original_release_year: game.original_release_year,
    playability_class: game.playability_class ?? playabilityClassForGame(game),
    legacy_execution_status: game.execution_status ?? null,
    legacy_best_status: game.web_ports.map((port) => port.verification_status).sort((a, b) => {
      const order = ['PLAYABLE', 'PLAYABLE_WITH_USER_FILES', 'PARTIALLY_PLAYABLE', 'NEEDS_USER_ASSETS', 'NEEDS_ASSETS', 'EXTERNAL_ONLY', 'NEEDS_COMPATIBILITY_TEST', 'UNVERIFIED', 'BROKEN', 'UNAVAILABLE', 'RESEARCH_ONLY'];
      return order.indexOf(a) - order.indexOf(b);
    })[0] ?? null,
    web_ports: game.web_ports.map((port, index) => ({
      port_index: index,
      name: port.name,
      verification_status: port.verification_status,
      playability_class: port.playability_class ?? playabilityClassForStatus(port.verification_status),
      launch_url: port.launch_url ?? null,
      launch_method: port.launch_method,
      requires_user_files: port.asset_requirements.length > 0 || ['NEEDS_USER_ASSETS', 'NEEDS_ASSETS', 'PLAYABLE_WITH_USER_FILES'].includes(port.verification_status),
      asset_requirements: port.asset_requirements,
      license: port.license ?? null,
      legal_status: port.legal_status,
      last_verified: port.last_verified ?? null,
      test_report: port.test_report ?? null,
      evidence: portEvidence(game.id, index)
    }))
  }))
});

await writeJson(`${apiRoot}/native-browser-games.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/games.json',
  count: nativeBrowserGames.length,
  native_port_count: nativePortsFlat.length,
  by_playability_class: Object.fromEntries(PLAYABILITY_CLASSES.map((playabilityClass) => [playabilityClass, nativeBrowserGames.filter((game) => (game.playability_class ?? playabilityClassForGame(game)) === playabilityClass).length])),
  note: 'Native browser games are browser-html5 originals or direct HTML5/JavaScript/Canvas/WebGL/WASM implementations that need no emulator core, ROM or BIOS. A game or port is only PLAYABLE after its own real Playwright probe passes.',
  games: nativeBrowserGames.map((game) => ({
    id: game.id,
    title: game.title,
    developer: game.developer,
    original_release_year: game.original_release_year,
    genre: game.genre,
    original_platform: game.original_platform,
    graphics_type: game.graphics_type ?? null,
    legal_status: game.legal_status,
    playability_class: game.playability_class ?? playabilityClassForGame(game),
    legacy_execution_status: game.execution_status ?? null,
    description: game.description ?? null,
    source_repositories: game.source_repositories ?? [],
    web_ports: game.web_ports.map((port, index) => ({ port, index })).filter(({ port }) => isNativeBrowserPort(port)).map(({ port, index }) => ({
      port_index: index,
      name: port.name,
      source_url: port.source_url,
      source_repository: port.source_repository ?? null,
      launch_url: port.launch_url ?? null,
      launch_method: port.launch_method,
      technology: port.technology,
      engine: port.engine ?? null,
      license: port.license ?? null,
      legal_status: port.legal_status,
      verification_status: port.verification_status,
      playability_class: port.playability_class ?? playabilityClassForStatus(port.verification_status),
      last_verified: port.last_verified ?? null,
      test_report: port.test_report ?? null,
      asset_requirements: port.asset_requirements,
      evidence: portEvidence(game.id, index)
    }))
  }))
});

await writeJson(`${apiRoot}/emulator-integration.json`, {
  schema_version: '1.0.0',
  generated_from: ['catalog/emulators.json', 'catalog/cores.json', 'catalog/games.json'],
  summary: {
    emulators: emulators.length,
    cores: cores.length,
    emulator_routes: emulatorRoutes.length,
    routes_by_emulator: emulatorRouteCounts,
    routes_by_core: coreRouteCounts,
    playable_with_user_files_routes_by_emulator: emulatorPlayableRouteCounts,
    playable_with_user_files_routes_by_core: corePlayableRouteCounts,
    route_playability_classes: metrics.web_ports.by_playability_class,
    user_file_routes: userFileRoutes.length
  },
  note: 'This registry is infrastructure, not a playability claim. Generic EmulatorJS/libretro routes remain NEEDS_COMPATIBILITY_TEST and require user files; no ROM, BIOS or ISO is bundled. A specific emulator route is only PLAYABLE_WITH_USER_FILES after a real Playwright run with the documented legal files.',
  emulators: emulators.map((emulator) => ({
    ...emulator,
    route_count: emulatorRouteCounts[emulator.id] || 0,
    playable_with_user_files_route_count: emulatorPlayableRouteCounts[emulator.id] || 0
  })),
  cores: cores.map((core) => ({
    ...core,
    route_count: coreRouteCounts[core.id] || 0,
    playable_with_user_files_route_count: corePlayableRouteCounts[core.id] || 0
  })),
  user_file_requirements_endpoint: 'api/v1/user-file-requirements.json'
});

await writeJson(`${apiRoot}/platform-compatibility.json`, {
  schema_version: '1.0.0',
  generated_from: ['catalog/platforms.json', 'catalog/games.json'],
  classes: PLAYABILITY_CLASSES,
  summary: {
    platforms: metrics.platforms.total,
    platforms_with_any_game: metrics.platforms.with_any_game,
    platforms_with_playable_browser_game: metrics.platforms.with_playable_browser_game,
    platforms_with_playable_with_user_files_browser_game: metrics.platforms.with_playable_with_user_files_browser_game,
    platforms_with_playable_or_partial_browser_game: metrics.platforms.with_playable_or_partial_browser_game,
    games_by_playability_class: metrics.playability.games_by_class,
    web_ports_by_playability_class: metrics.playability.web_ports_by_class
  },
  note: 'Per-platform game counts include every platform release and map each game to its best playability class. Game-platform links can exceed unique games when a game has multiple console releases. Counts are not an assertion that an entire console is browser-playable.',
  platforms: platformStats.map((platform) => ({
    id: platform.id,
    name: platform.name,
    family: platform.family,
    manufacturer: platform.manufacturer,
    release_year: platform.release_year,
    browser_track: platform.browser_track,
    game_count: platform.game_count,
    web_port_count: platform.web_port_count,
    playability_classes: platform.playability_classes,
    browser_playable_games: metrics.platforms.stats[platform.id].browser_playable_games,
    browser_playable_web_ports: metrics.platforms.stats[platform.id].browser_playable_web_ports,
    browser_playable_with_user_files_games: platform.browser_playable_with_user_files_games,
    browser_partial_games: platform.browser_partial_games,
    needs_user_assets_games: platform.needs_user_assets_games,
    external_only_games: platform.external_only_games,
    research_only_games: platform.research_only_games,
    game_ids_by_playability_class: Object.fromEntries(PLAYABILITY_CLASSES.map((playabilityClass) => [
      playabilityClass,
      games.filter((game) => (game.playability_class ?? playabilityClassForGame(game)) === playabilityClass && (game.original_platform === platform.id || game.platform_releases.some((release) => release.platform === platform.id))).map((game) => game.id).sort()
    ]))
  }))
});

await writeJson(`${apiRoot}/playwright-evidence.json`, {
  schema_version: '1.0.0',
  source: 'validation/reports/latest-summary.json',
  results_file: 'validation/reports/playwright-results.json',
  run: latestSummary?.run ?? null,
  results_available: latestSummary?.results_available ?? false,
  test_totals: latestSummary?.test_totals ?? null,
  status_updates: latestSummary?.status_updates ?? [],
  additional_tests: latestSummary?.additional_tests ?? [],
  probes: (latestSummary?.tests || []).map((test) => ({
    ...test,
    mobile_evidence: mobileByPort.get(`${test.game_id}::${test.port_index}`) ?? null
  })),
  mobile_evidence: mobileEvidence.filter(Boolean),
  note: 'Only real Playwright JSON results are summarized here. verification_status PLAYABLE or PLAYABLE_WITH_USER_FILES is set only when the matching probe test passed. Mobile evidence is supplemental touch/viewport observation and does not change verification_status.'
});

const platformApiDir = path.join(ROOT, 'api/v1/platforms');
await fs.rm(platformApiDir, { recursive: true, force: true });
await fs.mkdir(platformApiDir, { recursive: true });
for (const platform of platformStats) {
  const relatedGames = relatedGamesForPlatform(platform.id);
  await writeJson(`${apiRoot}/platforms/${platform.id}.json`, {
    schema_version: '1.0.0',
    platform,
    count: relatedGames.length,
    browser_playable_games: relatedGames.filter((game) => game.web_ports.some((port) => port.verification_status === 'PLAYABLE')).map((game) => game.id),
    browser_playable_with_user_files_games: relatedGames.filter((game) => game.web_ports.some((port) => port.verification_status === 'PLAYABLE_WITH_USER_FILES')).map((game) => game.id),
    browser_partial_games: relatedGames.filter((game) => game.web_ports.some((port) => port.verification_status === 'PARTIALLY_PLAYABLE')).map((game) => game.id),
    games_by_playability_class: Object.fromEntries(PLAYABILITY_CLASSES.map((playabilityClass) => [
      playabilityClass,
      relatedGames.filter((game) => (game.playability_class ?? playabilityClassForGame(game)) === playabilityClass).map((game) => game.id)
    ])),
    games: relatedGames
  });
}

const legendarySummary = await optionalJson('validation/legendary-expansion.json');
const legendaryGames = games.filter((game) => game.legendary_collection === true);
const legendaryStatusCounts = {};
const legendaryFranchiseCounts = {};
const legendaryPlatformCounts = {};
for (const game of legendaryGames) {
  const status = game.legendary_status || 'RESEARCH_REQUIRED';
  legendaryStatusCounts[status] = (legendaryStatusCounts[status] || 0) + 1;
  const franchise = game.legendary_franchise || 'Other';
  legendaryFranchiseCounts[franchise] = (legendaryFranchiseCounts[franchise] || 0) + 1;
  for (const platform of new Set([game.original_platform, ...game.platform_releases.map((release) => release.platform)])) {
    legendaryPlatformCounts[platform] = (legendaryPlatformCounts[platform] || 0) + 1;
  }
}
const legendaryEntries = legendaryGames.map((game) => ({
  id: game.id,
  title: game.title,
  aliases: game.aliases,
  franchise: game.legendary_franchise ?? null,
  developer: game.developer,
  publisher: game.publisher,
  original_release_year: game.original_release_year,
  platforms: [...new Set([game.original_platform, ...game.platform_releases.map((release) => release.platform)])],
  original_platform: game.original_platform,
  genres: game.genre,
  legendary_status: game.legendary_status ?? 'RESEARCH_REQUIRED',
  runtime_strategy: game.legendary_runtime ?? null,
  engine: game.legendary_engine ?? null,
  runtime_url: game.legendary_runtime_url ?? null,
  implementation_verification: game.legendary_implementation_verification ?? 'NOT_VERIFIED',
  legal_status: game.legal_status,
  license: game.web_ports?.[0]?.license ?? game.license_information?.web_ports?.[0] ?? null,
  asset_requirements: game.required_user_assets ?? [],
  verification_status: game.execution_status ?? null,
  playability_class: game.playability_class ?? playabilityClassForGame(game),
  byog_supported: game.byog_supported === true,
  byog_file_formats: game.byog_file_formats ?? [],
  controller_support: game.controller_support ?? [],
  keyboard_support: game.web_ports?.[0]?.keyboard_support ?? null,
  touch_support: game.web_ports?.[0]?.touch_support ?? null,
  gamepad_support: game.web_ports?.[0]?.gamepad_support ?? null,
  save_support: game.save_support ?? null,
  web_ports: game.web_ports.map((port, index) => ({
    port_index: index,
    name: port.name,
    launch_url: port.launch_url ?? null,
    runtime_url: port.runtime_url ?? game.legendary_runtime_url ?? null,
    verification_status: port.verification_status,
    playability_class: port.playability_class ?? playabilityClassForStatus(port.verification_status),
    test_report: port.test_report ?? null,
    last_verified: port.last_verified ?? null,
    license: port.license ?? null,
    legal_status: port.legal_status,
    asset_requirements: port.asset_requirements ?? [],
  })),
}));
const legendaryPlayableNow = legendaryEntries
  .filter((game) => game.web_ports.some((port) => port.verification_status === 'PLAYABLE' || port.verification_status === 'PARTIALLY_PLAYABLE'))
  .sort((a, b) => a.title.localeCompare(b.title));

await writeJson(`${apiRoot}/legendary-games.json`, {
  schema_version: '1.0.0',
  source_file: 'catalog/games.json',
  curated_manifest: 'catalog/legendary-expansion.json',
  description: 'Curated legendary games across platforms, with honest mission statuses, runtime strategy, legal/asset requirements and BYOG support.',
  status_definitions: legendarySummary?.status_definitions ?? {},
  counts: {
    games: legendaryEntries.length,
    by_legendary_status: legendaryStatusCounts,
    by_franchise: legendaryFranchiseCounts,
    by_platform: legendaryPlatformCounts,
    byog_supported: legendaryEntries.filter((game) => game.byog_supported).length,
    implementation_engine_browser_verified: legendaryEntries.filter((game) => ['ENGINE_BROWSER_BUILD_VERIFIED', 'PLAYWRIGHT_PLAYABLE'].includes(game.implementation_verification)).length,
    implementation_playwright_verified: legendaryEntries.filter((game) => game.implementation_verification === 'PLAYWRIGHT_PLAYABLE').length,
    playable_now: legendaryPlayableNow.length,
  },
  playable_now: legendaryPlayableNow,
  byog_games: legendaryEntries.filter((game) => game.byog_supported).map((game) => ({ id: game.id, title: game.title, formats: game.byog_file_formats, runtime: game.runtime_strategy, runtime_url: game.runtime_url })),
  curated_report: legendarySummary ? 'validation/legendary-expansion.json' : null,
  note: 'No ROMs, ISOs, BIOS files or commercial game assets are stored in this repository. A PLAYABLE claim requires a real Playwright pass; other statuses are research or user-file routes and are never presented as asset-free playable games.',
  games: legendaryEntries,
});

console.log(JSON.stringify({
  games: metrics.games.total,
  web_ports: metrics.web_ports.total,
  playable_web_ports: metrics.web_ports.playable,
  partially_playable_web_ports: metrics.web_ports.partially_playable,
  platform_files: platformStats.length,
  legendary_games: legendaryEntries.length,
  legendary_playable_now: legendaryPlayableNow.length,
  api_root: apiRoot
}, null, 2));
