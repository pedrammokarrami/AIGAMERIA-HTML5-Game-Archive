export const VERIFICATION_STATUSES = [
  'PLAYABLE',
  'PLAYABLE_WITH_USER_FILES',
  'PARTIALLY_PLAYABLE',
  'NEEDS_USER_ASSETS',
  'EXTERNAL_ONLY',
  'NEEDS_COMPATIBILITY_TEST',
  'BROKEN',
  'UNVERIFIED',
  'UNAVAILABLE',
  'RESEARCH_ONLY',
  'NEEDS_ASSETS'
];

export const EXECUTION_STATUSES = [
  'PLAYABLE',
  'PLAYABLE_WITH_USER_FILES',
  'PARTIALLY_PLAYABLE',
  'NEEDS_USER_ASSETS',
  'EXTERNAL_ONLY',
  'NEEDS_COMPATIBILITY_TEST',
  'BROKEN',
  'UNAVAILABLE',
  'RESEARCH_ONLY'
];

export const PLAYABILITY_CLASSES = [
  'PLAYABLE',
  'PLAYABLE_WITH_USER_FILES',
  'PARTIALLY_PLAYABLE',
  'NEEDS_COMPATIBILITY_TEST',
  'RESEARCH_ONLY',
  'BROKEN',
  'UNAVAILABLE'
];

// The new playability taxonomy is additive. Legacy verification_status values are
// preserved for API compatibility and mapped explicitly to one of the seven
// current classes; they are never promoted by this mapping.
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

export const GRAPHICS_TYPES = ['2D', '3D', '2D/3D', 'unknown'];
export const LEGAL_STATUSES = ['OPEN_LICENSE', 'PARTIAL_OPEN_LICENSE', 'UNVERIFIED'];
export const launchMethods = ['external', 'iframe', 'internal'];
export const browserTracks = ['browser_candidate', 'research_only', 'unsupported_research'];

const PRIORITY = ['PLAYABLE', 'PLAYABLE_WITH_USER_FILES', 'PARTIALLY_PLAYABLE', 'NEEDS_USER_ASSETS', 'NEEDS_ASSETS', 'EXTERNAL_ONLY', 'NEEDS_COMPATIBILITY_TEST', 'UNVERIFIED', 'BROKEN', 'UNAVAILABLE', 'RESEARCH_ONLY'];

function increment(object, key) {
  const name = key === null || key === undefined ? 'null' : String(key);
  object[name] = (object[name] || 0) + 1;
}

export function computeMetrics({ games, platforms, sources, emulators = [], cores = [] }) {
  const platformIds = new Set(platforms.map((platform) => platform.id));
  const statusCounts = Object.fromEntries(VERIFICATION_STATUSES.map((status) => [status, 0]));
  const gameBestStatusCounts = Object.fromEntries(VERIFICATION_STATUSES.map((status) => [status, 0]));
  const executionStatusCounts = Object.fromEntries(EXECUTION_STATUSES.map((status) => [status, 0]));
  const playabilityPortCounts = Object.fromEntries(PLAYABILITY_CLASSES.map((status) => [status, 0]));
  const playabilityGameCounts = Object.fromEntries(PLAYABILITY_CLASSES.map((status) => [status, 0]));
  const graphicsTypeCounts = Object.fromEntries(GRAPHICS_TYPES.map((type) => [type, 0]));
  const legalStatusCounts = {};
  const genreCounts = {};
  const yearCounts = {};
  const familyGameLinks = {};
  const platformStats = {};

  for (const platform of platforms) {
    platformStats[platform.id] = {
      id: platform.id,
      name: platform.name,
      family: platform.family,
      manufacturer: platform.manufacturer,
      generation: platform.generation,
      release_year: platform.release_year,
      browser_track: platform.browser_track,
      game_count: 0,
      web_port_count: 0,
      browser_playable_games: 0,
      browser_playable_web_ports: 0,
      browser_playable_with_user_files_games: 0,
      browser_playable_with_user_files_web_ports: 0,
      browser_partial_games: 0,
      browser_partial_web_ports: 0,
      needs_user_assets_games: 0,
      external_only_games: 0,
      research_only_games: 0,
      playability_classes: Object.fromEntries(PLAYABILITY_CLASSES.map((status) => [status, 0])),
      execution_status: Object.fromEntries(EXECUTION_STATUSES.map((status) => [status, 0]))
    };
  }

  let webPortCount = 0;
  let playableWebPorts = 0;
  let playableWithUserFilesWebPorts = 0;
  let partialWebPorts = 0;
  let externalOnlyWebPorts = 0;
  let needsUserAssetWebPorts = 0;
  let needsCompatibilityWebPorts = 0;
  let researchOnlyWebPorts = 0;
  let unverifiedWebPorts = 0;
  let brokenWebPorts = 0;
  let unavailableWebPorts = 0;
  let integratedBrowserPorts = 0;
  let testedWebPorts = 0;
  let emulatorRoutePorts = 0;
  let gamesWithPlayablePort = 0;
  let gamesWithPlayableWithUserFilesPort = 0;
  let gamesWithPartialPort = 0;
  let gamesWithOpenLicense = 0;
  let gamesWithPartialOpenLicense = 0;
  let gamesWithUnverifiedLegal = 0;
  let gamesRequiringUserFiles = 0;
  let externalOnlyGames = 0;
  let researchOnlyGames = 0;
  let testedGames = 0;
  let gamesWithEmulatorRoute = 0;

  for (const game of games) {
    increment(legalStatusCounts, game.legal_status);
    if (game.legal_status === 'OPEN_LICENSE') gamesWithOpenLicense += 1;
    if (game.legal_status === 'PARTIAL_OPEN_LICENSE') gamesWithPartialOpenLicense += 1;
    if (game.legal_status === 'UNVERIFIED') gamesWithUnverifiedLegal += 1;
    increment(yearCounts, game.original_release_year);
    increment(graphicsTypeCounts, game.graphics_type ?? 'unknown');
    increment(executionStatusCounts, game.execution_status ?? 'RESEARCH_ONLY');
    for (const genre of game.genre) increment(genreCounts, genre);

    const relatedPlatforms = new Set([
      game.original_platform,
      ...game.platform_releases.map((release) => release.platform)
    ].filter((id) => platformIds.has(id)));

    for (const platformId of relatedPlatforms) {
      const stats = platformStats[platformId];
      if (!stats) continue;
      stats.game_count += 1;
      const platform = platforms.find((item) => item.id === platformId);
      increment(familyGameLinks, platform?.family ?? 'Unknown');
      increment(stats.execution_status, game.execution_status ?? 'RESEARCH_ONLY');
    }

    const portStatuses = game.web_ports.map((port) => port.verification_status);
    const gamePlayabilityClass = playabilityClassForGame(game);
    for (const port of game.web_ports) {
      const status = port.verification_status;
      const portPlayabilityClass = port.playability_class ?? playabilityClassForStatus(status);
      statusCounts[status] = (statusCounts[status] || 0) + 1;
      webPortCount += 1;
      playabilityPortCounts[portPlayabilityClass] += 1;
      if (status === 'PLAYABLE') playableWebPorts += 1;
      if (status === 'PLAYABLE_WITH_USER_FILES') playableWithUserFilesWebPorts += 1;
      if (status === 'PARTIALLY_PLAYABLE') partialWebPorts += 1;
      if (status === 'EXTERNAL_ONLY') externalOnlyWebPorts += 1;
      if (status === 'NEEDS_USER_ASSETS' || status === 'NEEDS_ASSETS') needsUserAssetWebPorts += 1;
      if (status === 'NEEDS_COMPATIBILITY_TEST') needsCompatibilityWebPorts += 1;
      if (status === 'RESEARCH_ONLY') researchOnlyWebPorts += 1;
      if (status === 'UNVERIFIED') unverifiedWebPorts += 1;
      if (status === 'BROKEN') brokenWebPorts += 1;
      if (status === 'UNAVAILABLE') unavailableWebPorts += 1;
      if (port.launch_url && !['EXTERNAL_ONLY', 'RESEARCH_ONLY'].includes(status)) integratedBrowserPorts += 1;
      if (port.last_verified) testedWebPorts += 1;
      if (port.emulator_id) emulatorRoutePorts += 1;
    }

    const hasPlayable = portStatuses.includes('PLAYABLE');
    const hasPlayableWithUserFiles = portStatuses.includes('PLAYABLE_WITH_USER_FILES');
    const hasPartial = portStatuses.includes('PARTIALLY_PLAYABLE');
    const hasUserAssets = portStatuses.some((status) => ['NEEDS_USER_ASSETS', 'NEEDS_ASSETS'].includes(status)) || game.execution_status === 'NEEDS_USER_ASSETS';
    const hasExternalOnly = game.execution_status === 'EXTERNAL_ONLY' || (portStatuses.includes('EXTERNAL_ONLY') && !hasPlayable && !hasPartial && !hasUserAssets && !hasPlayableWithUserFiles);
    const hasResearchOnly = game.execution_status === 'RESEARCH_ONLY';
    const hasEmulatorRoute = game.web_ports.some((port) => Boolean(port.emulator_id));
    const hasTested = game.web_ports.some((port) => Boolean(port.last_verified));

    if (hasPlayable) gamesWithPlayablePort += 1;
    if (hasPlayableWithUserFiles) gamesWithPlayableWithUserFilesPort += 1;
    if (hasPartial && !hasPlayable && !hasPlayableWithUserFiles) gamesWithPartialPort += 1;
    if (hasUserAssets) gamesRequiringUserFiles += 1;
    if (hasExternalOnly) externalOnlyGames += 1;
    if (hasResearchOnly) researchOnlyGames += 1;
    if (hasTested) testedGames += 1;
    if (hasEmulatorRoute) gamesWithEmulatorRoute += 1;
    playabilityGameCounts[gamePlayabilityClass] += 1;

    const best = PRIORITY.find((status) => portStatuses.includes(status)) ?? 'UNVERIFIED';
    gameBestStatusCounts[best] = (gameBestStatusCounts[best] || 0) + 1;

    for (const platformId of relatedPlatforms) {
      const stats = platformStats[platformId];
      if (!stats) continue;
      const playableCount = portStatuses.filter((status) => status === 'PLAYABLE').length;
      const playableWithUserFilesCount = portStatuses.filter((status) => status === 'PLAYABLE_WITH_USER_FILES').length;
      const partialCount = portStatuses.filter((status) => status === 'PARTIALLY_PLAYABLE').length;
      stats.web_port_count += portStatuses.length;
      stats.browser_playable_web_ports += playableCount;
      stats.browser_playable_with_user_files_web_ports += playableWithUserFilesCount;
      stats.browser_partial_web_ports += partialCount;
      if (playableCount > 0) stats.browser_playable_games += 1;
      if (playableWithUserFilesCount > 0) stats.browser_playable_with_user_files_games += 1;
      if (partialCount > 0) stats.browser_partial_games += 1;
      if (hasUserAssets) stats.needs_user_assets_games += 1;
      if (hasExternalOnly) stats.external_only_games += 1;
      if (hasResearchOnly) stats.research_only_games += 1;
      stats.playability_classes[gamePlayabilityClass] += 1;
    }
  }

  const platformsWithAnyGame = Object.values(platformStats).filter((stats) => stats.game_count > 0).length;
  const platformsWithPlayableGame = Object.values(platformStats).filter((stats) => stats.browser_playable_games > 0).length;
  const platformsWithPlayableWithUserFilesGame = Object.values(platformStats).filter((stats) => stats.browser_playable_with_user_files_games > 0).length;
  const platformsWithTestedGame = Object.values(platformStats).filter((stats) => stats.browser_playable_games + stats.browser_partial_games > 0).length;
  const platformsWithUserAssetRoute = Object.values(platformStats).filter((stats) => stats.needs_user_assets_games > 0).length;
  const platformsByFamily = {};
  for (const platform of platforms) increment(platformsByFamily, platform.family);

  const emulatorLicenseCounts = { CLEAR: 0, UNCLEAR: 0 };
  for (const emulator of emulators) increment(emulatorLicenseCounts, emulator.license_status === 'CLEAR' ? 'CLEAR' : 'UNCLEAR');
  const coreLicenseCounts = { CLEAR: 0, UNCLEAR: 0 };
  for (const core of cores) increment(coreLicenseCounts, core.license_status === 'CLEAR' ? 'CLEAR' : 'UNCLEAR');

  const verifiedLicenseRecords = {
    sources_clear: sources.filter((source) => source.license_status === 'CLEAR').length,
    emulators_clear: emulatorLicenseCounts.CLEAR,
    cores_clear: coreLicenseCounts.CLEAR,
    games_open_license: gamesWithOpenLicense,
    games_partial_open_license: gamesWithPartialOpenLicense
  };
  verifiedLicenseRecords.total = verifiedLicenseRecords.sources_clear + verifiedLicenseRecords.emulators_clear + verifiedLicenseRecords.cores_clear + verifiedLicenseRecords.games_open_license + verifiedLicenseRecords.games_partial_open_license;

  return {
    games: {
      total: games.length,
      with_web_ports: games.filter((game) => game.web_ports.length > 0).length,
      with_playable_web_port: gamesWithPlayablePort,
      with_playable_with_user_files_web_port: gamesWithPlayableWithUserFilesPort,
      with_partial_web_port_only: gamesWithPartialPort,
      by_best_status: gameBestStatusCounts,
      by_execution_status: executionStatusCounts,
      by_playability_class: playabilityGameCounts,
      by_graphics_type: graphicsTypeCounts,
      by_legal_status: legalStatusCounts,
      open_license: gamesWithOpenLicense,
      partial_open_license: gamesWithPartialOpenLicense,
      unverified_legal: gamesWithUnverifiedLegal,
      requiring_user_files: gamesRequiringUserFiles,
      external_only: externalOnlyGames,
      research_only: researchOnlyGames,
      needs_compatibility_test: executionStatusCounts.NEEDS_COMPATIBILITY_TEST || 0,
      tested: testedGames,
      with_emulator_route: gamesWithEmulatorRoute,
      multi_port_games: games.filter((game) => game.web_ports.length > 1).map((game) => ({
        id: game.id,
        title: game.title,
        web_port_count: game.web_ports.length,
        playability_class: playabilityClassForGame(game),
        web_ports: game.web_ports.map((port) => ({ name: port.name, verification_status: port.verification_status, playability_class: port.playability_class ?? playabilityClassForStatus(port.verification_status) }))
      }))
    },
    web_ports: {
      total: webPortCount,
      playable: playableWebPorts,
      playable_with_user_files: playableWithUserFilesWebPorts,
      partially_playable: partialWebPorts,
      external_only: externalOnlyWebPorts,
      needs_assets: statusCounts.NEEDS_ASSETS || 0,
      needs_user_assets: statusCounts.NEEDS_USER_ASSETS || 0,
      needs_compatibility_test: needsCompatibilityWebPorts,
      research_only: researchOnlyWebPorts,
      unverified: unverifiedWebPorts,
      broken: brokenWebPorts,
      unavailable: unavailableWebPorts,
      integrated: integratedBrowserPorts,
      tested: testedWebPorts,
      emulator_routes: emulatorRoutePorts,
      by_playability_class: playabilityPortCounts,
      by_status: statusCounts
    },
    playability: {
      classes: PLAYABILITY_CLASSES,
      legacy_status_to_class: LEGACY_STATUS_TO_PLAYABILITY_CLASS,
      games_by_class: playabilityGameCounts,
      web_ports_by_class: playabilityPortCounts,
      playable_games: playabilityGameCounts.PLAYABLE,
      playable_with_user_files_games: playabilityGameCounts.PLAYABLE_WITH_USER_FILES,
      partially_playable_games: playabilityGameCounts.PARTIALLY_PLAYABLE,
      needs_compatibility_test_games: playabilityGameCounts.NEEDS_COMPATIBILITY_TEST,
      research_only_games: playabilityGameCounts.RESEARCH_ONLY,
      broken_games: playabilityGameCounts.BROKEN,
      unavailable_games: playabilityGameCounts.UNAVAILABLE,
      playable_web_ports: playabilityPortCounts.PLAYABLE,
      playable_with_user_files_web_ports: playabilityPortCounts.PLAYABLE_WITH_USER_FILES,
      legacy_status_preserved: true
    },
    platforms: {
      total: platforms.length,
      with_any_game: platformsWithAnyGame,
      with_playable_browser_game: platformsWithPlayableGame,
      with_playable_with_user_files_browser_game: platformsWithPlayableWithUserFilesGame,
      with_playable_or_partial_browser_game: platformsWithTestedGame,
      with_user_asset_route: platformsWithUserAssetRoute,
      by_family: familyGameLinks,
      platforms_by_family: platformsByFamily,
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
    },
    emulators: {
      total: emulators.length,
      clear_license: emulatorLicenseCounts.CLEAR,
      unclear_license: emulatorLicenseCounts.UNCLEAR,
      browser_wasm: emulators.filter((emulator) => emulator.browser_wasm === true).length
    },
    cores: {
      total: cores.length,
      clear_license: coreLicenseCounts.CLEAR,
      unclear_license: coreLicenseCounts.UNCLEAR,
      browser_wasm: cores.filter((core) => core.browser_wasm === true).length,
      no_verified_browser_route: cores.filter((core) => core.browser_wasm === false).length
    },
    licenses: {
      verified_records: verifiedLicenseRecords
    }
  };
}
