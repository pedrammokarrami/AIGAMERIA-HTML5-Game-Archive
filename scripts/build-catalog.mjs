import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeJson, ROOT } from './lib.mjs';
import { computeMetrics, VERIFICATION_STATUSES, LEGAL_STATUSES, playabilityClassForGame, playabilityClassForStatus, executionStatusFromPorts } from './catalog-metrics.mjs';

async function optionalJson(relativePath) {
  try {
    return await readJson(relativePath);
  } catch {
    return null;
  }
}

const [gamesData, platformsData, genresData, sourcesData] = await Promise.all([
  readJson('catalog/games.json'),
  readJson('catalog/platforms.json'),
  readJson('catalog/genres.json'),
  readJson('catalog/sources.json')
]);

const games = gamesData.games;
const platforms = platformsData.platforms;
const genres = genresData.genres;
const sources = sourcesData.sources;
const metrics = computeMetrics({ games, platforms, sources });

const statusDescriptions = {
  PLAYABLE: 'Real Chromium/Playwright probe passed: game surface visible, no fatal page error, non-blank surface, loading overlay cleared, and input effect observed (or documented DOM input effect).',
  PARTIALLY_PLAYABLE: 'Real probe passed the limited checks recorded in the probe; the probe notes state what was not verified.',
  EXTERNAL_ONLY: 'Playable on the source website; this archive links to that page and did not copy the game.',
  NEEDS_ASSETS: 'The web build requires external game files/assets that are not included in this archive.',
  BROKEN: 'A real test attempted the page and failed; see known_issues/test_report.',
  UNVERIFIED: 'Identified from a source, but no independent Playwright verification has passed yet.',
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
  best_status: game.web_ports.map((port) => port.verification_status).sort((a, b) => {
    const order = ['PLAYABLE', 'PARTIALLY_PLAYABLE', 'NEEDS_ASSETS', 'EXTERNAL_ONLY', 'UNVERIFIED', 'UNAVAILABLE', 'BROKEN'];
    return order.indexOf(a) - order.indexOf(b);
  })[0],
  launch_urls: game.web_ports.map((port) => port.launch_url).filter(Boolean),
  legal_status: game.legal_status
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
    genres: 'api/v1/genres.json',
    sources: 'api/v1/sources.json',
    search_index: 'api/v1/search-index.json',
    stats: 'api/v1/stats.json',
    legendary_games: 'api/v1/legendary-games.json'
  },
  filters: {
    name: 'title, aliases',
    year: 'original_release_year, web_ports[].web_port_release_year, platform_releases[].release_year',
    genre: 'genre[]',
    verification_status: 'web_ports[].verification_status',
    technology: 'web_ports[].technology[]',
    license: 'web_ports[].license, legal_status',
    platform: 'original_platform, platform_releases[].platform'
  },
  notes: [
    'The static API is independent of any emulator. AIGAMERIA may fetch these files directly from GitHub or GitHub Pages.',
    'Only web ports with verification_status PLAYABLE have passed an automated Playwright probe. UNVERIFIED entries are explicitly not playable claims.'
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
  computed_from: ['catalog/games.json', 'catalog/platforms.json', 'catalog/sources.json', 'catalog/genres.json'],
  metrics,
  status_legend: statusLegend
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

const legendarySummary = await optionalJson('validation/legendary-expansion.json');
const legendaryManifest = await optionalJson('catalog/legendary-expansion.json');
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
function effectiveImplementation(game) {
  const stored = game.legendary_implementation_verification ?? 'NOT_VERIFIED';
  const hasPlayablePort = (game.web_ports || []).some((port) => port.verification_status === 'PLAYABLE');
  if (hasPlayablePort) return 'PLAYWRIGHT_PLAYABLE';
  if (stored === 'PLAYWRIGHT_PLAYABLE') return 'BROWSER_IMPLEMENTATION_IDENTIFIED';
  return stored;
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
  implementation_verification: effectiveImplementation(game),
  legal_status: game.legal_status,
  license: game.web_ports?.[0]?.license ?? game.license_information?.web_ports?.[0] ?? null,
  asset_requirements: game.required_user_assets ?? [],
  verification_status: game.execution_status ?? executionStatusFromPorts(game.web_ports),
  playability_class: game.playability_class ?? playabilityClassForGame(game),
  byog_supported: game.byog_supported === true,
  byog_file_formats: game.byog_file_formats ?? [],
  controller_support: game.controller_support ?? game.web_ports?.[0]?.controller_support ?? [],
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
  status_definitions: legendaryManifest?.status_definitions ?? legendarySummary?.status_definitions ?? {},
  counts: {
    games: legendaryEntries.length,
    by_legendary_status: legendaryStatusCounts,
    by_franchise: legendaryFranchiseCounts,
    by_platform: legendaryPlatformCounts,
    byog_supported: legendaryEntries.filter((game) => game.byog_supported).length,
    implementation_playwright_verified: legendaryEntries.filter((game) => game.implementation_verification === 'PLAYWRIGHT_PLAYABLE').length,
    implementation_browser_identified: legendaryEntries.filter((game) => game.implementation_verification === 'BROWSER_IMPLEMENTATION_IDENTIFIED').length,
    implementation_engine_browser_verified: legendaryEntries.filter((game) => game.implementation_verification === 'ENGINE_BROWSER_BUILD_VERIFIED').length,
    implementation_researched: legendaryEntries.filter((game) => game.implementation_verification === 'BROWSER_IMPLEMENTATION_RESEARCHED').length,
    implementation_not_verified: legendaryEntries.filter((game) => game.implementation_verification === 'NOT_VERIFIED').length,
    playable_now: legendaryPlayableNow.length,
  },
  implementation_levels: {
    PLAYWRIGHT_PLAYABLE: 'A real Playwright gameplay probe passed for a web port in this branch; the only level counted as PLAYABLE.',
    BROWSER_IMPLEMENTATION_IDENTIFIED: 'A browser build or port is identified by curated research but is NOT Playwright-verified in this branch; not PLAYABLE.',
    ENGINE_BROWSER_BUILD_VERIFIED: 'Engine/runtime-level browser evidence only; not a per-game gameplay pass; not PLAYABLE.',
    BROWSER_IMPLEMENTATION_RESEARCHED: 'Browser port or engine candidate researched; per-game verification still required.',
    NOT_VERIFIED: 'Research or native-only candidate; no browser or gameplay verification.',
  },
  playable_definition: 'PLAYABLE is a verification_status/playability_class that requires a real Playwright probe pass in this branch; legendary_status READY or BROWSER_PORT alone never makes a game playable.',
  playable_now: legendaryPlayableNow,
  byog_games: legendaryEntries.filter((game) => game.byog_supported).map((game) => ({ id: game.id, title: game.title, formats: game.byog_file_formats, runtime: game.runtime_strategy, runtime_url: game.runtime_url })),
  curated_report: legendarySummary ? 'validation/legendary-expansion.json' : null,
  note: 'No ROMs, ISOs, BIOS files or commercial game assets are stored in this repository. PLAYABLE requires a real Playwright pass in this branch; legendary_status READY/BROWSER_PORT are curated statuses and ENGINE_BROWSER_BUILD_VERIFIED is engine-level evidence only. BYOG files stay local: a valid format without proven identity is FORMAT_DETECTED_IDENTITY_UNCONFIRMED and the page never claims a runtime executed.',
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
