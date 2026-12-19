export const VERIFICATION_STATUSES = [
  'PLAYABLE',
  'PARTIALLY_PLAYABLE',
  'EXTERNAL_ONLY',
  'NEEDS_ASSETS',
  'BROKEN',
  'UNVERIFIED',
  'UNAVAILABLE'
];

export const LEGAL_STATUSES = ['OPEN_LICENSE', 'PARTIAL_OPEN_LICENSE', 'UNVERIFIED'];

// Additive helpers used by the legendary games collection. The legacy
// verification_status values remain the only ones stored in web_ports; a
// playability class is derived for reporting and is never used to promote a port.
export const PLAYABILITY_CLASSES = [
  'PLAYABLE',
  'PLAYABLE_WITH_USER_FILES',
  'PARTIALLY_PLAYABLE',
  'NEEDS_COMPATIBILITY_TEST',
  'RESEARCH_ONLY',
  'BROKEN',
  'UNAVAILABLE'
];

export const LEGACY_STATUS_TO_PLAYABILITY_CLASS = {
  PLAYABLE: 'PLAYABLE',
  PLAYABLE_WITH_USER_FILES: 'PLAYABLE_WITH_USER_FILES',
  PARTIALLY_PLAYABLE: 'PARTIALLY_PLAYABLE',
  NEEDS_COMPATIBILITY_TEST: 'NEEDS_COMPATIBILITY_TEST',
  NEEDS_USER_ASSETS: 'NEEDS_COMPATIBILITY_TEST',
  NEEDS_ASSETS: 'NEEDS_COMPATIBILITY_TEST',
  EXTERNAL_ONLY: 'NEEDS_COMPATIBILITY_TEST',
  UNVERIFIED: 'NEEDS_COMPATIBILITY_TEST',
  RESEARCH_ONLY: 'RESEARCH_ONLY',
  BROKEN: 'BROKEN',
  UNAVAILABLE: 'UNAVAILABLE'
};

export function playabilityClassForStatus(status) {
  return LEGACY_STATUS_TO_PLAYABILITY_CLASS[status] ?? 'NEEDS_COMPATIBILITY_TEST';
}

export function playabilityClassForGame(game) {
  const classes = (game.web_ports || []).map((port) => port.playability_class ?? playabilityClassForStatus(port.verification_status));
  return PLAYABILITY_CLASSES.find((status) => classes.includes(status)) ?? playabilityClassForStatus(game.execution_status ?? 'RESEARCH_ONLY');
}

export function executionStatusFromPorts(ports) {
  const statuses = (ports || []).map((port) => port.verification_status);
  if (statuses.includes('PLAYABLE')) return 'PLAYABLE';
  if (statuses.includes('PLAYABLE_WITH_USER_FILES')) return 'PLAYABLE_WITH_USER_FILES';
  if (statuses.includes('PARTIALLY_PLAYABLE')) return 'PARTIALLY_PLAYABLE';
  if (statuses.some((status) => ['NEEDS_USER_ASSETS', 'NEEDS_ASSETS'].includes(status))) return 'NEEDS_USER_ASSETS';
  if (statuses.includes('EXTERNAL_ONLY')) return 'EXTERNAL_ONLY';
  if (statuses.includes('BROKEN')) return 'BROKEN';
  if (statuses.includes('UNAVAILABLE')) return 'UNAVAILABLE';
  if (statuses.includes('RESEARCH_ONLY')) return 'RESEARCH_ONLY';
  return 'NEEDS_COMPATIBILITY_TEST';
}

export const launchMethods = ['external', 'iframe', 'internal'];
export const browserTracks = ['browser_candidate', 'research_only', 'unsupported_research'];

const PRIORITY = ['PLAYABLE', 'PARTIALLY_PLAYABLE', 'NEEDS_ASSETS', 'EXTERNAL_ONLY', 'UNVERIFIED', 'UNAVAILABLE', 'BROKEN'];

function increment(object, key) {
  const name = key === null || key === undefined ? 'null' : String(key);
  object[name] = (object[name] || 0) + 1;
}

export function computeMetrics({ games, platforms, sources }) {
  const platformIds = new Set(platforms.map((platform) => platform.id));
  const statusCounts = Object.fromEntries(VERIFICATION_STATUSES.map((status) => [status, 0]));
  const gameBestStatusCounts = Object.fromEntries(VERIFICATION_STATUSES.map((status) => [status, 0]));
  const legalStatusCounts = {};
  const genreCounts = {};
  const yearCounts = {};
  const familyCounts = {};
  const platformStats = {};

  for (const platform of platforms) {
    platformStats[platform.id] = {
      id: platform.id,
      name: platform.name,
      family: platform.family,
      release_year: platform.release_year,
      browser_track: platform.browser_track,
      game_count: 0,
      web_port_count: 0,
      browser_playable_games: 0,
      browser_playable_web_ports: 0,
      browser_partial_games: 0,
      browser_partial_web_ports: 0
    };
  }

  let webPortCount = 0;
  let playableWebPorts = 0;
  let partialWebPorts = 0;
  let externalOnlyWebPorts = 0;
  let needsAssetsWebPorts = 0;
  let unverifiedWebPorts = 0;
  let gamesWithPlayablePort = 0;
  let gamesWithPartialPort = 0;
  let gamesWithOpenLicense = 0;
  let gamesWithPartialOpenLicense = 0;
  let gamesWithUnverifiedLegal = 0;

  for (const game of games) {
    increment(legalStatusCounts, game.legal_status);
    if (game.legal_status === 'OPEN_LICENSE') gamesWithOpenLicense += 1;
    if (game.legal_status === 'PARTIAL_OPEN_LICENSE') gamesWithPartialOpenLicense += 1;
    if (game.legal_status === 'UNVERIFIED') gamesWithUnverifiedLegal += 1;
    increment(yearCounts, game.original_release_year);
    for (const genre of game.genre) increment(genreCounts, genre);

    const relatedPlatforms = new Set([
      game.original_platform,
      ...game.platform_releases.map((release) => release.platform)
    ].filter((id) => platformIds.has(id)));

    for (const platformId of relatedPlatforms) {
      const stats = platformStats[platformId];
      if (!stats) continue;
      stats.game_count += 1;
      increment(familyCounts, platforms.find((platform) => platform.id === platformId)?.family ?? 'Unknown');
    }

    const portStatuses = game.web_ports.map((port) => port.verification_status);
    for (const status of portStatuses) {
      statusCounts[status] = (statusCounts[status] || 0) + 1;
      webPortCount += 1;
      if (status === 'PLAYABLE') playableWebPorts += 1;
      if (status === 'PARTIALLY_PLAYABLE') partialWebPorts += 1;
      if (status === 'EXTERNAL_ONLY') externalOnlyWebPorts += 1;
      if (status === 'NEEDS_ASSETS') needsAssetsWebPorts += 1;
      if (status === 'UNVERIFIED') unverifiedWebPorts += 1;
    }

    const hasPlayable = portStatuses.includes('PLAYABLE');
    const hasPartial = portStatuses.includes('PARTIALLY_PLAYABLE');
    if (hasPlayable) gamesWithPlayablePort += 1;
    if (hasPartial && !hasPlayable) gamesWithPartialPort += 1;

    const best = PRIORITY.find((status) => portStatuses.includes(status)) ?? 'UNVERIFIED';
    gameBestStatusCounts[best] = (gameBestStatusCounts[best] || 0) + 1;

    for (const platformId of relatedPlatforms) {
      const stats = platformStats[platformId];
      if (!stats) continue;
      const playableCount = portStatuses.filter((status) => status === 'PLAYABLE').length;
      const partialCount = portStatuses.filter((status) => status === 'PARTIALLY_PLAYABLE').length;
      stats.web_port_count += portStatuses.length;
      stats.browser_playable_web_ports += playableCount;
      stats.browser_partial_web_ports += partialCount;
      if (playableCount > 0) stats.browser_playable_games += 1;
      if (partialCount > 0) stats.browser_partial_games += 1;
    }
  }

  const platformsWithAnyGame = Object.values(platformStats).filter((stats) => stats.game_count > 0).length;
  const platformsWithPlayableGame = Object.values(platformStats).filter((stats) => stats.browser_playable_games > 0).length;
  const platformsWithTestedGame = Object.values(platformStats).filter((stats) => stats.browser_playable_games + stats.browser_partial_games > 0).length;
  const platformsByFamily = {};
  for (const platform of platforms) {
    platformsByFamily[platform.family] = (platformsByFamily[platform.family] || 0) + 1;
  }

  return {
    games: {
      total: games.length,
      with_web_ports: games.filter((game) => game.web_ports.length > 0).length,
      with_playable_web_port: gamesWithPlayablePort,
      with_partial_web_port_only: gamesWithPartialPort,
      by_best_status: gameBestStatusCounts,
      by_legal_status: legalStatusCounts,
      open_license: gamesWithOpenLicense,
      partial_open_license: gamesWithPartialOpenLicense,
      unverified_legal: gamesWithUnverifiedLegal,
      multi_port_games: games.filter((game) => game.web_ports.length > 1).map((game) => ({
        id: game.id,
        title: game.title,
        web_port_count: game.web_ports.length,
        web_ports: game.web_ports.map((port) => ({ name: port.name, verification_status: port.verification_status }))
      }))
    },
    web_ports: {
      total: webPortCount,
      playable: playableWebPorts,
      partially_playable: partialWebPorts,
      external_only: externalOnlyWebPorts,
      needs_assets: needsAssetsWebPorts,
      unverified: unverifiedWebPorts,
      broken: statusCounts.BROKEN || 0,
      unavailable: statusCounts.UNAVAILABLE || 0,
      by_status: statusCounts
    },
    platforms: {
      total: platforms.length,
      with_any_game: platformsWithAnyGame,
      with_playable_browser_game: platformsWithPlayableGame,
      with_playable_or_partial_browser_game: platformsWithTestedGame,
      by_family: familyCounts,
      stats: platformStats
    },
    genres: {
      total: Object.keys(genreCounts).length,
      counts: genreCounts
    },
    years: yearCounts,
    sources: {
      total: sources.length,
      reviewed: sources.filter((source) => Boolean(source.reviewed_at)).length,
      clear_license: sources.filter((source) => source.license_status === 'CLEAR').length,
      unclear_license: sources.filter((source) => source.license_status !== 'CLEAR').length
    }
  };
}
