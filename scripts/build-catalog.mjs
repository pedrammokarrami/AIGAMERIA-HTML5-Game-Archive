import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeJson, ROOT } from './lib.mjs';
import { computeMetrics, VERIFICATION_STATUSES, LEGAL_STATUSES } from './catalog-metrics.mjs';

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

const statusDescriptions = {
  PLAYABLE: 'Real Chromium/Playwright probe passed: game surface visible, no fatal page error, non-blank surface, loading overlay cleared, and input effect observed (or documented DOM input effect).',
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
  best_status: game.web_ports.map((port) => port.verification_status).sort((a, b) => {
    const order = ['PLAYABLE', 'PARTIALLY_PLAYABLE', 'NEEDS_USER_ASSETS', 'NEEDS_ASSETS', 'EXTERNAL_ONLY', 'NEEDS_COMPATIBILITY_TEST', 'UNVERIFIED', 'BROKEN', 'UNAVAILABLE', 'RESEARCH_ONLY'];
    return order.indexOf(a) - order.indexOf(b);
  })[0],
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
    external_only: 'api/v1/external-only.json',
    ports: 'api/v1/ports.json',
    compatibility: 'api/v1/compatibility.json',
    genres: 'api/v1/genres.json',
    sources: 'api/v1/sources.json',
    search_index: 'api/v1/search-index.json',
    stats: 'api/v1/stats.json'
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
    'Only web ports with verification_status PLAYABLE have passed an automated Playwright probe. UNVERIFIED, RESEARCH_ONLY, NEEDS_USER_ASSETS and NEEDS_COMPATIBILITY_TEST entries are not playable claims.',
    'Existing API paths and legacy verification values (NEEDS_ASSETS, UNVERIFIED) are preserved for backward compatibility.'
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
  note: 'This file only contains games with a web port that passed a real Playwright probe (PLAYABLE) or the limited checks documented for PARTIALLY_PLAYABLE. UNVERIFIED, EXTERNAL_ONLY and NEEDS_ASSETS entries are excluded.',
  games: playableGames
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
  execution_status: game.execution_status ?? null,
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
    emulator_id: port.emulator_id,
    core_id: port.core_id,
    asset_requirements: port.asset_requirements,
    bios_requirements: port.bios_requirements,
    compatibility_status: port.compatibility_status,
    launch_url: port.launch_url
  }))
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
    browser_partial_games: relatedGames.filter((game) => game.web_ports.some((port) => port.verification_status === 'PARTIALLY_PLAYABLE')).map((game) => game.id),
    games: relatedGames
  });
}

console.log(JSON.stringify({
  games: metrics.games.total,
  web_ports: metrics.web_ports.total,
  playable_web_ports: metrics.web_ports.playable,
  partially_playable_web_ports: metrics.web_ports.partially_playable,
  platform_files: platformStats.length,
  api_root: apiRoot
}, null, 2));
