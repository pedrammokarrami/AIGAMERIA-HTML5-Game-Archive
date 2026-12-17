import { readJson, writeJson, isHttpUrl, isDate, todayUTC, normalizeUrl } from './lib.mjs';
import { VERIFICATION_STATUSES, LEGAL_STATUSES, launchMethods, browserTracks, PLAYABILITY_CLASSES, playabilityClassForStatus, playabilityClassForGame, computeMetrics } from './catalog-metrics.mjs';

const errors = [];
const warnings = [];
let games = [];
let platforms = [];
let genres = [];
let sources = [];
let platformsData = { platforms: [] };
let genresData = { genres: [] };
let sourcesData = { sources: [] };
let gamesData = { games: [] };

function fail(message) {
  errors.push(message);
}

function warn(message) {
  warnings.push(message);
}

function isKebabId(value) {
  return typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function isStringArray(value) {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

try {
  [gamesData, platformsData, genresData, sourcesData] = await Promise.all([
    readJson('catalog/games.json'),
    readJson('catalog/platforms.json'),
    readJson('catalog/genres.json'),
    readJson('catalog/sources.json')
  ]);
} catch (error) {
  fail(`Catalog JSON could not be parsed: ${error.message}`);
}

if (Array.isArray(gamesData.games)) games = gamesData.games;
else fail('catalog/games.json must contain a games array');
if (Array.isArray(platformsData.platforms)) platforms = platformsData.platforms;
else fail('catalog/platforms.json must contain a platforms array');
if (Array.isArray(genresData.genres)) genres = genresData.genres;
else fail('catalog/genres.json must contain a genres array');
if (Array.isArray(sourcesData.sources)) sources = sourcesData.sources;
else fail('catalog/sources.json must contain a sources array');

const platformIds = new Set();
for (const platform of platforms) {
  if (!isKebabId(platform.id)) fail(`platform id is not kebab-case: ${platform.id}`);
  if (platformIds.has(platform.id)) fail(`duplicate platform id: ${platform.id}`);
  platformIds.add(platform.id);
  if (!platform.name) fail(`platform ${platform.id} has no name`);
  if (!browserTracks.includes(platform.browser_track)) fail(`platform ${platform.id} has invalid browser_track: ${platform.browser_track}`);
  if (platform.release_year !== null && (!Number.isInteger(platform.release_year) || platform.release_year < 1900 || platform.release_year > 2026)) {
    fail(`platform ${platform.id} has invalid release_year: ${platform.release_year}`);
  }
  if (typeof platform.handheld !== 'boolean') fail(`platform ${platform.id} has invalid handheld flag`);
}
if (platforms.find((platform) => platform.id === 'playstation-3')?.browser_track !== 'unsupported_research') {
  fail('playstation-3 must stay in Unsupported / Research, not browser-playable');
}
if (platforms.find((platform) => platform.id === 'playstation-4')?.browser_track !== 'unsupported_research') {
  fail('playstation-4 must stay in Unsupported / Research, not browser-playable');
}

const genreIds = new Set();
for (const genre of genres) {
  if (!isKebabId(genre.id)) fail(`genre id is not kebab-case: ${genre.id}`);
  if (genreIds.has(genre.id)) fail(`duplicate genre id: ${genre.id}`);
  genreIds.add(genre.id);
}

const sourceIds = new Set();
for (const source of sources) {
  if (!isKebabId(source.id)) fail(`source id is not kebab-case: ${source.id}`);
  if (sourceIds.has(source.id)) fail(`duplicate source id: ${source.id}`);
  sourceIds.add(source.id);
  if (!source.name) fail(`source ${source.id} has no name`);
  if (!isHttpUrl(source.url)) fail(`source ${source.id} has invalid url`);
  if (source.repository !== null && source.repository !== undefined && !isHttpUrl(source.repository)) fail(`source ${source.id} has invalid repository`);
  if (!['CLEAR', 'UNCLEAR'].includes(source.license_status)) fail(`source ${source.id} has invalid license_status`);
  if (source.license_status === 'CLEAR' && !source.license) fail(`source ${source.id} is CLEAR but has no license text`);
  if (!isDate(source.reviewed_at)) fail(`source ${source.id} has invalid reviewed_at`);
  if (!Array.isArray(source.asset_requirements)) fail(`source ${source.id} has invalid asset_requirements`);
  if (!Array.isArray(source.covers)) fail(`source ${source.id} has invalid covers`);
}

const gameIds = new Set();
for (const game of games) {
  const prefix = `game ${game.id ?? '(missing id)'}`;
  if (!isKebabId(game.id)) fail(`${prefix}: id is not kebab-case`);
  if (gameIds.has(game.id)) fail(`duplicate game id: ${game.id}`);
  gameIds.add(game.id);
  if (!game.title) fail(`${prefix}: title is required`);
  if (!isStringArray(game.aliases)) fail(`${prefix}: aliases must be a string array`);
  if (game.developer !== null && typeof game.developer !== 'string') fail(`${prefix}: developer must be string or null`);
  if (game.publisher !== null && typeof game.publisher !== 'string') fail(`${prefix}: publisher must be string or null`);
  if (game.original_release_year !== null && (!Number.isInteger(game.original_release_year) || game.original_release_year < 1950 || game.original_release_year > 2026)) {
    fail(`${prefix}: invalid original_release_year`);
  }
  if (!Array.isArray(game.genre) || game.genre.length === 0) fail(`${prefix}: genre must be a non-empty array`);
  for (const genre of game.genre) if (!genreIds.has(genre)) fail(`${prefix}: unknown genre ${genre}`);
  if (!platformIds.has(game.original_platform)) fail(`${prefix}: unknown original_platform ${game.original_platform}`);
  if (!Array.isArray(game.platform_releases) || game.platform_releases.length === 0) fail(`${prefix}: platform_releases must be a non-empty array`);
  const originals = [];
  for (const release of game.platform_releases) {
    if (!platformIds.has(release.platform)) fail(`${prefix}: unknown platform release ${release.platform}`);
    if (release.release_year !== null && (!Number.isInteger(release.release_year) || release.release_year < 1950 || release.release_year > 2026)) {
      fail(`${prefix}: invalid release_year on ${release.platform}`);
    }
    if (typeof release.is_original !== 'boolean') fail(`${prefix}: is_original must be boolean`);
    if (release.is_original) originals.push(release.platform);
  }
  if (originals.length !== 1) fail(`${prefix}: exactly one platform_release must be marked is_original (found ${originals.length})`);
  if (originals.length === 1 && originals[0] !== game.original_platform) fail(`${prefix}: original_platform does not match the is_original platform_release`);
  if (!LEGAL_STATUSES.includes(game.legal_status)) fail(`${prefix}: invalid legal_status ${game.legal_status}`);
  if (!Array.isArray(game.artwork)) fail(`${prefix}: artwork must be an array`);
  if (!isStringArray(game.notes)) fail(`${prefix}: notes must be a string array`);
  if (game.execution_status !== undefined && !['PLAYABLE', 'PLAYABLE_WITH_USER_FILES', 'PARTIALLY_PLAYABLE', 'NEEDS_USER_ASSETS', 'EXTERNAL_ONLY', 'NEEDS_COMPATIBILITY_TEST', 'BROKEN', 'UNAVAILABLE', 'RESEARCH_ONLY'].includes(game.execution_status)) {
    fail(`${prefix}: invalid execution_status ${game.execution_status}`);
  }
  if (game.playability_class !== undefined && !PLAYABILITY_CLASSES.includes(game.playability_class)) {
    fail(`${prefix}: invalid playability_class ${game.playability_class}`);
  }
  if (game.playability_class !== undefined && game.playability_class !== playabilityClassForGame(game)) {
    fail(`${prefix}: playability_class ${game.playability_class} does not match derived class ${playabilityClassForGame(game)}`);
  }
  if (game.graphics_type !== undefined && game.graphics_type !== null && !['2D', '3D', '2D/3D'].includes(game.graphics_type)) fail(`${prefix}: invalid graphics_type ${game.graphics_type}`);
  if (game.description !== undefined && game.description !== null && typeof game.description !== 'string') fail(`${prefix}: description must be string or null`);
  if (game.cover_image_source !== undefined && game.cover_image_source !== null && typeof game.cover_image_source !== 'string') fail(`${prefix}: cover_image_source must be string or null`);
  if (game.gameplay_screenshot_sources !== undefined && !isStringArray(game.gameplay_screenshot_sources)) fail(`${prefix}: gameplay_screenshot_sources must be a string array`);
  if (game.required_user_assets !== undefined && !isStringArray(game.required_user_assets)) fail(`${prefix}: required_user_assets must be a string array`);
  if (game.bios_requirements !== undefined && !isStringArray(game.bios_requirements)) fail(`${prefix}: bios_requirements must be a string array`);
  if (game.supported_file_formats !== undefined && !isStringArray(game.supported_file_formats)) fail(`${prefix}: supported_file_formats must be a string array`);
  if (game.controller_support !== undefined && !isStringArray(game.controller_support)) fail(`${prefix}: controller_support must be a string array`);
  if (game.source_repositories !== undefined && !isStringArray(game.source_repositories)) fail(`${prefix}: source_repositories must be a string array`);
  if (game.verification_evidence !== undefined && !isStringArray(game.verification_evidence)) fail(`${prefix}: verification_evidence must be a string array`);
  if (game.known_issues !== undefined && !isStringArray(game.known_issues)) fail(`${prefix}: known_issues must be a string array`);
  if (!Array.isArray(game.web_ports) || game.web_ports.length === 0) fail(`${prefix}: web_ports must be a non-empty array`);

  for (const [index, port] of (game.web_ports || []).entries()) {
    const pp = `${prefix} web_ports[${index}]`;
    if (!port.name) fail(`${pp}: name is required`);
    if (!isHttpUrl(port.source_url)) fail(`${pp}: invalid source_url`);
    if (port.source_repository !== null && port.source_repository !== undefined && !isHttpUrl(port.source_repository)) fail(`${pp}: invalid source_repository`);
    if (!Array.isArray(port.technology)) fail(`${pp}: technology must be an array`);
    if (port.verification_status !== 'RESEARCH_ONLY' && port.technology.length === 0) fail(`${pp}: technology must be a non-empty array unless RESEARCH_ONLY`);
    if (port.source_metadata_url !== undefined && port.source_metadata_url !== null && !isHttpUrl(port.source_metadata_url)) fail(`${pp}: invalid source_metadata_url`);
    if (port.emulator_id !== undefined && port.emulator_id !== null && typeof port.emulator_id !== 'string') fail(`${pp}: emulator_id must be string or null`);
    if (port.core_id !== undefined && port.core_id !== null && typeof port.core_id !== 'string') fail(`${pp}: core_id must be string or null`);
    if (port.engine !== null && typeof port.engine !== 'string') fail(`${pp}: engine must be string or null`);
    if (port.launch_url !== null && port.launch_url !== undefined && !isHttpUrl(port.launch_url)) fail(`${pp}: invalid launch_url`);
    if (!launchMethods.includes(port.launch_method)) fail(`${pp}: invalid launch_method ${port.launch_method}`);
    if (!isStringArray(port.controller_support)) fail(`${pp}: controller_support must be a string array`);
    if (!Array.isArray(port.asset_requirements)) fail(`${pp}: asset_requirements must be an array`);
    if (!VERIFICATION_STATUSES.includes(port.verification_status)) fail(`${pp}: invalid verification_status ${port.verification_status}`);
    if (port.playability_class !== undefined && !PLAYABILITY_CLASSES.includes(port.playability_class)) {
      fail(`${pp}: invalid playability_class ${port.playability_class}`);
    }
    if (port.playability_class !== undefined && port.playability_class !== playabilityClassForStatus(port.verification_status)) {
      fail(`${pp}: playability_class ${port.playability_class} does not match mapped class ${playabilityClassForStatus(port.verification_status)} for ${port.verification_status}`);
    }
    if (!LEGAL_STATUSES.includes(port.legal_status)) fail(`${pp}: invalid legal_status ${port.legal_status}`);
    if (!isStringArray(port.known_issues)) fail(`${pp}: known_issues must be a string array`);
    if (!isStringArray(port.notes)) fail(`${pp}: notes must be a string array`);
    if (port.last_verified !== null && port.last_verified !== undefined && !isDate(port.last_verified)) fail(`${pp}: invalid last_verified`);
    if (port.web_port_release_year !== null && port.web_port_release_year !== undefined && (!Number.isInteger(port.web_port_release_year) || port.web_port_release_year < 1950 || port.web_port_release_year > 2026)) {
      fail(`${pp}: invalid web_port_release_year`);
    }
    if (port.verification_status === 'PLAYABLE' || port.verification_status === 'PARTIALLY_PLAYABLE') {
      if (!port.launch_url) fail(`${pp}: ${port.verification_status} needs a launch_url`);
      if (!isDate(port.last_verified)) fail(`${pp}: ${port.verification_status} needs last_verified`);
      if (!port.test_report) fail(`${pp}: ${port.verification_status} needs a test_report`);
    }
    if (port.verification_status === 'PLAYABLE_WITH_USER_FILES') {
      if (!port.launch_url) fail(`${pp}: PLAYABLE_WITH_USER_FILES needs a launch_url`);
      if (!isDate(port.last_verified)) fail(`${pp}: PLAYABLE_WITH_USER_FILES needs last_verified`);
      if (!port.test_report) fail(`${pp}: PLAYABLE_WITH_USER_FILES needs a test_report`);
      if (port.asset_requirements.length === 0) fail(`${pp}: PLAYABLE_WITH_USER_FILES needs asset_requirements`);
    }
    if (port.verification_status === 'EXTERNAL_ONLY' && (!port.launch_url || port.launch_method !== 'external')) {
      fail(`${pp}: EXTERNAL_ONLY must have an external launch_url`);
    }
    if (port.verification_status === 'NEEDS_ASSETS' && port.asset_requirements.length === 0) {
      fail(`${pp}: NEEDS_ASSETS must list asset_requirements`);
    }
    if (port.verification_status === 'NEEDS_USER_ASSETS' && port.asset_requirements.length === 0) {
      fail(`${pp}: NEEDS_USER_ASSETS must list asset_requirements`);
    }
    if (port.verification_status === 'UNVERIFIED') {
      warn(`${pp}: legacy UNVERIFIED status is preserved for backward compatibility; new records use NEEDS_COMPATIBILITY_TEST or RESEARCH_ONLY`);
    }
    if (port.verification_status === 'UNAVAILABLE' && !port.last_verified) {
      warn(`${pp}: UNAVAILABLE has no last_verified date`);
    }
  }
}

let probesData = { probes: [] };
try {
  probesData = await readJson('validation/probes.json');
} catch (error) {
  fail(`validation/probes.json could not be parsed: ${error.message}`);
}
const probeTitles = new Set();
for (const [index, probe] of (Array.isArray(probesData.probes) ? probesData.probes : []).entries()) {
  const pp = `probe[${index}] ${probe.game_id ?? '(missing game_id)'}::${probe.port_index}`;
  if (!isHttpUrl(probe.url)) fail(`${pp}: invalid url`);
  if (!['PLAYABLE', 'PLAYABLE_WITH_USER_FILES', 'PARTIALLY_PLAYABLE'].includes(probe.classification_on_pass)) {
    fail(`${pp}: invalid classification_on_pass ${probe.classification_on_pass}`);
  }
  const title = `${probe.game_id}::${probe.port_index}`;
  if (probeTitles.has(title)) fail(`${pp}: duplicate probe title`);
  probeTitles.add(title);
  const game = games.find((entry) => entry.id === probe.game_id);
  if (!game) {
    fail(`${pp}: unknown game_id`);
    continue;
  }
  if (!Number.isInteger(probe.port_index) || probe.port_index < 0 || probe.port_index >= game.web_ports.length) {
    fail(`${pp}: unknown port_index`);
    continue;
  }
  const port = game.web_ports[probe.port_index];
  if (port.launch_url && normalizeUrl(port.launch_url) !== normalizeUrl(probe.url)) {
    warn(`${pp}: probe url ${probe.url} differs from web port launch_url ${port.launch_url}`);
  }
  if (probe.classification_on_pass === 'PLAYABLE_WITH_USER_FILES' && port.asset_requirements.length === 0) {
    fail(`${pp}: PLAYABLE_WITH_USER_FILES probe requires asset_requirements on the web port`);
  }
  if (!Array.isArray(probe.surface_selectors) || probe.surface_selectors.length === 0) {
    fail(`${pp}: surface_selectors must be a non-empty array`);
  }
}

let metrics = null;
try {
  metrics = computeMetrics({ games, platforms, sources });
} catch (error) {
  fail(`Metrics could not be computed: ${error.message}`);
}

const report = {
  checked_at: todayUTC(),
  status: errors.length === 0 ? 'PASS' : 'FAIL',
  errors,
  warnings,
  summary: metrics ? {
    games: metrics.games.total,
    web_ports: metrics.web_ports.total,
    web_ports_by_status: metrics.web_ports.by_status,
    games_by_execution_status: metrics.games.by_execution_status,
    games_by_graphics_type: metrics.games.by_graphics_type,
    games_with_playable_web_port: metrics.games.with_playable_web_port,
    games_with_partial_web_port_only: metrics.games.with_partial_web_port_only,
    games_requiring_user_files: metrics.games.requiring_user_files,
    games_by_legal_status: metrics.games.by_legal_status,
    sources_reviewed: metrics.sources.reviewed,
    sources_with_clear_license: metrics.sources.clear_license,
    platforms_with_playable_browser_game: metrics.platforms.with_playable_browser_game
  } : null
};

await writeJson('validation/catalog-validation.json', report);
console.log(JSON.stringify(report.summary, null, 2));
if (errors.length > 0) {
  console.error(`Catalog validation FAILED with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log(`Catalog validation PASS (${warnings.length} warning(s)).`);
