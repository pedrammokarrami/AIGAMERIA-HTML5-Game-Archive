import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, writeJson, ROOT } from './lib.mjs';
import { computeMetrics, VERIFICATION_STATUSES, LEGAL_STATUSES } from './catalog-metrics.mjs';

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
const aaaManifest = await optionalJson('catalog/aaa-discovery.json');
const aaaDiscoveryReport = await optionalJson('validation/aaa-discovery.json');
const aaaVerification = await optionalJson('validation/aaa-verification.json');

const games = gamesData.games;
const platforms = platformsData.platforms;
const genres = genresData.genres;
const sources = sourcesData.sources;
const metrics = computeMetrics({ games, platforms, sources });

const AAA_STATUSES = [
  'PLAYABLE_VERIFIED',
  'BROWSER_PORT',
  'ENGINE_AVAILABLE',
  'BYOG_REQUIRED',
  'CLOUD_ONLY',
  'RESEARCH_REQUIRED',
  'BLOCKED'
];
const AAA_RUNTIME_STRATEGY = {
  PLAYABLE_VERIFIED: 'verified_browser_play',
  BROWSER_PORT: 'browser_port',
  ENGINE_AVAILABLE: 'engine_or_source_build',
  BYOG_REQUIRED: 'bring_your_own_game_files',
  CLOUD_ONLY: 'cloud_streaming',
  RESEARCH_REQUIRED: 'research',
  BLOCKED: 'blocked'
};
const HIGH_GRAPHICS_TIERS = ['AAA_3D', '3D_HIGH'];

function normalizeName(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function increment(object, key) {
  const name = key === null || key === undefined ? 'null' : String(key);
  object[name] = (object[name] || 0) + 1;
}

function fallbackControls(spec) {
  return {
    keyboard: spec.browser ? true : null,
    mouse: spec.browser ? true : null,
    gamepad: null,
    touch: null,
    mobile: null,
    desktop: spec.browser ? true : null,
    requires_internet: spec.browser ? true : null,
    controller_support: spec.browser ? ['keyboard', 'mouse'] : []
  };
}

const mappingById = new Map((aaaDiscoveryReport?.entries || []).map((entry) => [entry.manifest_id, entry]));
const verificationById = new Map((aaaVerification?.results || []).map((entry) => [entry.manifest_id, entry]));
const catalogGameById = new Map(games.map((game) => [game.id, game]));
const catalogGamesByTitle = new Map();
for (const game of games) {
  const normalized = normalizeName(game.title);
  if (!catalogGamesByTitle.has(normalized)) catalogGamesByTitle.set(normalized, []);
  catalogGamesByTitle.get(normalized).push(game);
}

const aaaGames = [];
const aaaCounts = {
  total: 0,
  by_status: Object.fromEntries(AAA_STATUSES.map((status) => [status, 0])),
  by_declared_status: Object.fromEntries(AAA_STATUSES.map((status) => [status, 0])),
  by_graphics_tier: {},
  by_franchise: {},
  by_platform: {},
  by_runtime_strategy: {},
  by_legal_status: {},
  browser_executable: 0,
  needs_user_files: 0,
  gameplay_tested: 0,
  high_graphics_3d: 0
};

if (aaaManifest && Array.isArray(aaaManifest.games)) {
  for (const spec of aaaManifest.games) {
    const mapping = mappingById.get(spec.id) || null;
    const verification = verificationById.get(spec.id) || null;
    let catalogGame = mapping?.catalog_game_id ? catalogGameById.get(mapping.catalog_game_id) || null : null;
    if (!catalogGame) catalogGame = catalogGameById.get(spec.id) || null;
    if (!catalogGame) {
      const titleMatches = catalogGamesByTitle.get(normalizeName(spec.title)) || [];
      if (titleMatches.length === 1) catalogGame = titleMatches[0];
    }
    const effectiveStatus = verification?.effective_status || catalogGame?.aaa_effective_status || catalogGame?.aaa_status || spec.status;
    const declaredStatus = spec.status;
    const gameplayTested = Boolean(verification?.gameplay_tested || catalogGame?.aaa_gameplay_tested);
    const verifiedPortIndex = Number.isInteger(verification?.catalog_web_port_index) ? verification.catalog_web_port_index : -1;
    const portIndex = catalogGame
      ? verifiedPortIndex >= 0 && verifiedPortIndex < catalogGame.web_ports.length
        ? verifiedPortIndex
        : catalogGame.web_ports.findIndex((port) => port.aaa_discovery_id === spec.id)
      : -1;
    const controls = mapping?.controls || catalogGame?.aaa_controls || fallbackControls(spec);
    const runtimeStrategy = AAA_RUNTIME_STRATEGY[effectiveStatus] || AAA_RUNTIME_STRATEGY[declaredStatus] || null;

    const entry = {
      id: spec.id,
      catalog_game_id: catalogGame?.id ?? null,
      existing_catalog_id: catalogGame?.id ?? null,
      title: spec.title,
      franchise: spec.franchise,
      year: spec.year,
      developer: spec.dev ?? null,
      publisher: spec.pub ?? null,
      genres: spec.genres || [],
      platforms: spec.platforms || [],
      original_platform: spec.original_platform || null,
      graphics_tier: spec.tier,
      graphics_3d: spec.three_d,
      project: spec.project,
      engine: spec.engine,
      source_repository: spec.repo ?? null,
      source_url: spec.url,
      license: spec.license,
      legal_status: spec.legal,
      legal: {
        status: spec.legal,
        port_license: spec.license,
        asset_requirements: spec.requirements || [],
        needs_user_files: Boolean(spec.needs_files)
      },
      maintenance_status: spec.maintenance,
      last_activity: spec.last_activity,
      requirements: spec.requirements || [],
      browser_executable: Boolean(spec.browser),
      needs_user_files: Boolean(spec.needs_files),
      gameplay_tested: gameplayTested,
      status: effectiveStatus,
      declared_status: declaredStatus,
      execution_status: effectiveStatus,
      runtime_strategy: runtimeStrategy,
      controls,
      limitations: spec.limitations,
      description: spec.description,
      cover_image_url: null,
      media_url: spec.media_url,
      screenshot_sources: [spec.media_url],
      evidence_file: verification?.evidence_file ?? null,
      evidence_status: verification?.evidence_status ?? null,
      verified_at: verification?.verified_at ?? null,
      catalog_web_port_index: portIndex >= 0 ? portIndex : (mapping?.catalog_web_port_index ?? null),
      catalog_web_ports: catalogGame
        ? catalogGame.web_ports.map((port, index) => ({
            port_index: index,
            name: port.name,
            verification_status: port.verification_status,
            launch_url: port.launch_url ?? null,
            source_url: port.source_url,
            source_repository: port.source_repository ?? null,
            aaa_discovery_id: port.aaa_discovery_id ?? null
          }))
        : []
    };

    aaaGames.push(entry);
    aaaCounts.total += 1;
    increment(aaaCounts.by_status, effectiveStatus);
    increment(aaaCounts.by_declared_status, declaredStatus);
    increment(aaaCounts.by_graphics_tier, spec.tier);
    increment(aaaCounts.by_franchise, spec.franchise);
    for (const platform of spec.platforms || []) increment(aaaCounts.by_platform, platform);
    increment(aaaCounts.by_runtime_strategy, runtimeStrategy);
    increment(aaaCounts.by_legal_status, spec.legal);
    if (spec.browser) aaaCounts.browser_executable += 1;
    if (spec.needs_files) aaaCounts.needs_user_files += 1;
    if (gameplayTested) aaaCounts.gameplay_tested += 1;
    if (HIGH_GRAPHICS_TIERS.includes(spec.tier)) aaaCounts.high_graphics_3d += 1;
  }
}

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

const aaaStatusLegend = aaaManifest?.status_definitions || Object.fromEntries(AAA_STATUSES.map((status) => [status, null]));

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
const aaaGeneratedFrom = aaaManifest ? ['catalog/aaa-discovery.json', 'validation/aaa-verification.json'] : [];

await writeJson(`${apiRoot}/index.json`, {
  schema_version: '1.0.0',
  generated_from: ['catalog/games.json', 'catalog/platforms.json', 'catalog/genres.json', 'catalog/sources.json', ...aaaGeneratedFrom],
  endpoints: {
    all_games: 'api/v1/games.json',
    playable_games: 'api/v1/playable-games.json',
    platforms: 'api/v1/platforms.json',
    platform_games: 'api/v1/platforms/{platform-id}.json',
    genres: 'api/v1/genres.json',
    sources: 'api/v1/sources.json',
    search_index: 'api/v1/search-index.json',
    stats: 'api/v1/stats.json',
    ...(aaaManifest ? { aaa_games: 'api/v1/aaa-games.json' } : {})
  },
  filters: {
    name: 'title, aliases',
    year: 'original_release_year, web_ports[].web_port_release_year, platform_releases[].release_year',
    genre: 'genre[]',
    verification_status: 'web_ports[].verification_status',
    technology: 'web_ports[].technology[]',
    license: 'web_ports[].license, legal_status',
    platform: 'original_platform, platform_releases[].platform',
    ...(aaaManifest
      ? {
          aaa_status: 'api/v1/aaa-games.json games[].status',
          aaa_graphics_tier: 'api/v1/aaa-games.json games[].graphics_tier',
          aaa_runtime_strategy: 'api/v1/aaa-games.json games[].runtime_strategy'
        }
      : {})
  },
  notes: [
    'The static API is independent of any emulator. AIGAMERIA may fetch these files directly from GitHub or GitHub Pages.',
    'Only web ports with verification_status PLAYABLE have passed an automated Playwright probe. UNVERIFIED entries are explicitly not playable claims.',
    ...(aaaManifest
      ? [
          'api/v1/aaa-games.json is the separate AAA and high-graphics discovery layer. Its status is PLAYABLE_VERIFIED only when validation/aaa-verification.json records passing real Playwright evidence; other entries keep their declared discovery status.'
        ]
      : [])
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

if (aaaManifest) {
  await writeJson(`${apiRoot}/aaa-games.json`, {
    schema_version: '1.0.0',
    source_manifest: 'catalog/aaa-discovery.json',
    source_catalog: 'catalog/games.json',
    verification_file: 'validation/aaa-verification.json',
    description: aaaManifest.description || null,
    media_policy: aaaManifest.media_policy || null,
    status_definitions: aaaStatusLegend,
    status_legend: aaaStatusLegend,
    counts: aaaCounts,
    games: aaaGames
  });
}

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
  computed_from: ['catalog/games.json', 'catalog/platforms.json', 'catalog/sources.json', 'catalog/genres.json', ...aaaGeneratedFrom],
  metrics,
  status_legend: statusLegend,
  ...(aaaManifest
    ? {
        aaa_discovery: {
          source_manifest: 'catalog/aaa-discovery.json',
          verification_file: 'validation/aaa-verification.json',
          api_file: 'api/v1/aaa-games.json',
          counts: aaaCounts
        }
      }
    : {})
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
  aaa_games: aaaGames.length,
  aaa_playable_verified: aaaCounts.by_status.PLAYABLE_VERIFIED || 0,
  api_root: apiRoot
}, null, 2));
