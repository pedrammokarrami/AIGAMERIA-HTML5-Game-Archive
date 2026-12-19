import { readJson, writeJson, todayUTC, unique } from './lib.mjs';
import {
  executionStatusFromPorts,
  playabilityClassForStatus,
  playabilityClassForGame,
} from './catalog-metrics.mjs';

// AIGAMERIA Legendary Games Expansion merge.
//
// catalog/legendary-expansion.json is the handwritten curated source. This
// script:
//   1. reuses an existing game record when the id, title or alias matches;
//   2. never overwrites an existing working web port or its verification;
//   3. adds honest new records (platform releases + one runtime route);
//   4. writes additive legendary_* fields used by the static API and BYOG page;
//   5. writes validation/legendary-expansion.json with the real counts.

const DATE = '2026-12-19';
const METADATA_SOURCE = 'legendary games research 2026-12-19';

const BYOG_FORMATS = {
  'wolfenstein-3d': ['wl6'],
  'doom': ['wad'],
  'doom-ii': ['wad'],
  'doom-3': ['pk4'],
  'quake': ['pak'],
  'quake-ii': ['pak'],
  'quake-iii-arena': ['pk3'],
  'half-life': ['pak', 'wad'],
  'half-life-2': ['vpk', 'pak'],
  'counter-strike-1-5': ['pak', 'wad'],
  'counter-strike-1-6': ['pak', 'wad'],
  'counter-strike-condition-zero': ['pak', 'wad'],
  'team-fortress-classic': ['pak', 'wad'],
  'return-to-castle-wolfenstein': ['pk3'],
  'diablo': ['mpq'],
  'diablo-ii': ['mpq'],
  'warcraft-orcs-and-humans': ['mpq'],
  'warcraft-ii': ['mpq'],
  'starcraft': ['mpq'],
  'tomb-raider': ['phd', 'tr2'],
  'tomb-raider-ii': ['tr2', 'tr3'],
  'tomb-raider-iii': ['tr3', 'tr4'],
  'tomb-raider-the-last-revelation': ['tr4'],
  'tomb-raider-chronicles': ['trc'],
  'the-sims': ['far'],
  'rollercoaster-tycoon': ['dat'],
  'openrct2': ['dat'],
  'heroes-of-might-and-magic-iii': ['lod'],
  'heroes-of-might-and-magic-ii': ['agg'],
};

function slug(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function normalizeName(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function namesFor(game) {
  return unique([game.id, game.title, ...(game.aliases || [])].map(normalizeName).filter(Boolean));
}

function technologyFor(runtime, engine, status) {
  const value = `${runtime || ''} ${engine || ''}`.toLowerCase();
  if (value.includes('js-dos') || value.includes('dosbox')) return ['WebAssembly', 'JavaScript', 'DOSBox-WASM', 'js-dos'];
  if (value.includes('emulatorjs')) return ['WebAssembly', 'JavaScript', 'EmulatorJS'];
  if (value.includes('openlara')) return ['WebGL', 'WebAssembly', 'JavaScript', 'OpenLara'];
  if (value.includes('openra')) return ['WebAssembly', 'JavaScript', 'OpenRA'];
  if (value.includes('xash3d') || value.includes('webxash')) return ['WebAssembly', 'WebGL', 'JavaScript', 'Xash3D-FWGS'];
  if (value.includes('ioquake3') || value.includes('q3js')) return ['WebAssembly', 'WebGL', 'JavaScript', 'ioquake3'];
  if (value.includes('openmw')) return ['WebAssembly', 'JavaScript', 'OpenMW'];
  if (value.includes('openttd')) return ['WebAssembly', 'JavaScript', 'OpenTTD'];
  if (value.includes('openrct2')) return ['WebAssembly', 'JavaScript', 'OpenRCT2'];
  if (value.includes('devilutionx')) return ['WebAssembly', 'JavaScript', 'DevilutionX'];
  if (value.includes('wasm-doom')) return ['WebAssembly', 'JavaScript', 'Chocolate Doom'];
  if (value.includes('iortcw') || value.includes('wwasm')) return ['WebAssembly', 'WebGL', 'JavaScript', 'iortcw'];
  if (value.includes('fheroes2')) return ['WebAssembly', 'JavaScript', 'fheroes2'];
  if (value.includes('vcm') || value.includes('scummvm')) return ['WebAssembly', 'JavaScript'];
  if (status === 'BROWSER_PORT' || status === 'READY') return ['HTML5', 'JavaScript', 'Canvas'];
  return ['WebAssembly', 'JavaScript'];
}

function runtimeUrlFor(spec) {
  if (spec.byog_runtime_url) return spec.byog_runtime_url;
  const value = `${spec.runtime || ''} ${spec.engine || ''}`.toLowerCase();
  if (value.includes('js-dos')) return 'https://js-dos.com/';
  if (value.includes('emulatorjs')) return 'https://emulatorjs.org/';
  if (value.includes('openlara')) return 'https://github.com/XProger/OpenLara';
  if (value.includes('openra')) return 'https://www.openra.net/';
  if (value.includes('xash3d') || value.includes('webxash')) return 'https://x8bitrain.github.io/webXash/';
  if (value.includes('ioquake3') || value.includes('q3js')) return 'https://q3js.com/';
  if (value.includes('devilutionx')) return 'https://d07riv.github.io/diabloweb/';
  if (value.includes('openmw')) return 'https://openmw.org/';
  if (value.includes('openttd')) return 'https://www.openttd.org/';
  if (value.includes('openrct2')) return 'https://openrct2.org/';
  if (value.includes('fheroes2')) return 'https://github.com/ihhub/fheroes2';
  if (value.includes('vcm')) return 'https://vcmi.eu/';
  if (value.includes('dhewm3')) return 'https://github.com/dhewm/dhewm3';
  return spec.launch_url || null;
}

function isBrowserRuntime(runtime, engine) {
  const value = `${runtime || ''} ${engine || ''}`.toLowerCase();
  return /js-dos|dosbox|emulatorjs|openlara|openra|xash3d|webxash|ioquake3|q3js|wigle|wasm|webassembly|devilutionx|eaglercraft|browser|webgl|netquake|chrono divide|fheroes2|openttd|openrct2|openmw|vcm/.test(value);
}

function curatedImplementation(spec) {
  if (spec.impl) return spec.impl;
  if (spec.status === 'READY' || spec.status === 'BROWSER_PORT') return 'PLAYWRIGHT_PLAYABLE';
  if (spec.status === 'READY_WITH_USER_FILES' && isBrowserRuntime(spec.runtime, spec.engine)) return 'ENGINE_BROWSER_BUILD_VERIFIED';
  if (spec.status === 'EMULATOR_REQUIRED' && /emulatorjs|js-dos|dosbox/i.test(`${spec.runtime || ''} ${spec.engine || ''}`)) return 'ENGINE_BROWSER_BUILD_VERIFIED';
  if (spec.status === 'RESEARCH_REQUIRED' && isBrowserRuntime(spec.runtime, spec.engine)) return 'BROWSER_IMPLEMENTATION_RESEARCHED';
  return 'NOT_VERIFIED';
}

// Engine-level and curated research levels never make a game PLAYABLE. A
// curated PLAYWRIGHT_PLAYABLE claim is only kept when this branch's catalog
// actually has a web port with verification_status PLAYABLE from a real
// Playwright probe; otherwise it is downgraded to BROWSER_IMPLEMENTATION_IDENTIFIED.
function implementationVerified(spec, game) {
  const curated = curatedImplementation(spec);
  const hasPlayablePort = (game?.web_ports || []).some((port) => port.verification_status === 'PLAYABLE');
  if (hasPlayablePort) return 'PLAYWRIGHT_PLAYABLE';
  if (curated === 'PLAYWRIGHT_PLAYABLE') return 'BROWSER_IMPLEMENTATION_IDENTIFIED';
  return curated;
}

function statusToVerification(status) {
  // This isolated PR targets main, which uses the legacy verification_status
  // taxonomy. New records are conservative: a READY or BROWSER_PORT legendary
  // status never promotes a new web port to PLAYABLE without a real Playwright
  // probe and test_report in this branch. Existing web ports are never modified.
  if (status === 'READY_WITH_USER_FILES' || status === 'EMULATOR_REQUIRED') return 'NEEDS_ASSETS';
  return 'UNVERIFIED';
}

function assetsFor(spec) {
  if (Array.isArray(spec.assets) && spec.assets.length > 0) return spec.assets;
  if (['READY_WITH_USER_FILES', 'EMULATOR_REQUIRED'].includes(spec.status)) {
    return ['User-supplied legally owned original game files/ROM/disc image'];
  }
  return [];
}

function buildPort(spec, gameId, formats) {
  const runtime = spec.runtime || 'Unknown runtime';
  const engine = spec.engine || null;
  const assets = assetsFor(spec);
  const verification = statusToVerification(spec.status);
  const url = runtimeUrlFor(spec);
  return {
    name: `${runtime} route`,
    source_url: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(spec.title)}`,
    source_repository: null,
    technology: technologyFor(runtime, engine, spec.status),
    engine,
    launch_url: null,
    runtime_url: url,
    launch_method: 'external',
    iframe_supported: null,
    controller_support: spec.status === 'BROWSER_PORT' ? ['keyboard', 'mouse', 'touch'] : ['keyboard', 'mouse'],
    keyboard_support: true,
    gamepad_support: spec.status === 'BROWSER_PORT' ? null : true,
    touch_support: spec.status === 'BROWSER_PORT' ? null : null,
    fullscreen_supported: null,
    mobile_support: null,
    desktop_support: true,
    requires_internet: true,
    license: spec.license || 'UNVERIFIED',
    legal_status: spec.legal || 'UNVERIFIED',
    asset_requirements: assets,
    verification_status: verification,
    last_verified: null,
    known_issues: [],
    test_report: null,
    web_port_release_year: null,
    notes: unique([...(spec.notes ? [spec.notes] : []), 'Legendary runtime route; no game data is bundled.']),
    playability_class: playabilityClassForStatus(verification),
    legendary_collection: true,
    legendary_runtime: runtime,
    byog_supported: Boolean(spec.byog),
    byog_formats: formats,
  };
}

function buildGame(spec, gameId, formats) {
  const platforms = unique(spec.platforms || []);
  const original = spec.original_platform || platforms[0];
  if (!original || !platforms.includes(original)) throw new Error(`Legendary ${spec.title}: original_platform must be in platforms`);
  const port = buildPort(spec, gameId, formats);
  const game = {
    id: gameId,
    title: spec.title,
    aliases: unique(spec.aliases || []),
    developer: spec.developer ?? spec.dev ?? null,
    publisher: spec.publisher ?? spec.pub ?? null,
    original_release_year: spec.year ?? null,
    genre: spec.genres,
    original_platform: original,
    platform_releases: platforms.map((platform) => ({
      platform,
      release_year: platform === original ? (spec.year ?? null) : null,
      is_original: platform === original,
      region: null,
      notes: platform === original ? 'Curated legendary archive release; no game files are bundled.' : null,
    })),
    web_ports: [port],
    artwork: [],
    legal_status: spec.legal || 'UNVERIFIED',
    notes: unique([...(spec.notes ? [spec.notes] : []), 'Curated legendary collection record; no ROMs, ISOs or game assets are included.']),
    description: spec.description ?? null,
    cover_image_source: null,
    gameplay_screenshot_sources: [],
    graphics_type: spec.graphics_type ?? '2D/3D',
    graphics_type_source: 'curated',
    execution_status: 'NEEDS_USER_ASSETS',
    emulator_requirements: [],
    required_user_assets: assetsFor(spec),
    bios_requirements: [],
    supported_file_formats: [],
    controller_support: port.controller_support,
    save_support: null,
    browser_compatibility: null,
    source_repositories: [],
    license_information: {
      game: spec.legal || 'UNVERIFIED',
      web_ports: [spec.license || 'UNVERIFIED'],
      metadata_source: METADATA_SOURCE,
    },
    verification_date: null,
    verification_evidence: [],
    known_issues: [],
    metadata_source: METADATA_SOURCE,
    source_refs: [],
    legendary_collection: true,
    legendary_added_by_merge: true,
    legendary_status: spec.status,
    legendary_franchise: spec.franchise ?? null,
    legendary_runtime: spec.runtime ?? null,
    legendary_engine: spec.engine ?? null,
    legendary_implementation_verification: null,
    legendary_runtime_url: runtimeUrlFor(spec),
    byog_supported: Boolean(spec.byog),
    byog_file_formats: formats,
    required_components: spec.required_components ?? [],
  };
  game.execution_status = executionStatusFromPorts(game.web_ports);
  game.playability_class = playabilityClassForGame(game);
  game.legendary_implementation_verification = implementationVerified(spec, game);
  port.playability_class = playabilityClassForStatus(port.verification_status);
  return game;
}

function annotateExisting(game, spec, formats) {
  const beforePorts = JSON.stringify((game.web_ports || []).map((port) => [port.name, port.verification_status, port.launch_url]));
  const runtimeUrl = runtimeUrlFor(spec);
  game.legendary_collection = true;
  game.legendary_status = spec.status;
  game.legendary_franchise = spec.franchise ?? null;
  game.legendary_runtime = spec.runtime ?? null;
  game.legendary_engine = spec.engine ?? null;
  game.legendary_implementation_verification = implementationVerified(spec, game);
  game.legendary_runtime_url = runtimeUrl;
  game.byog_supported = Boolean(spec.byog);
  if (formats.length > 0) game.byog_file_formats = unique([...(game.byog_file_formats || []), ...formats]);
  if (spec.notes && !(game.notes || []).includes(spec.notes)) game.notes = unique([...(game.notes || []), spec.notes]);
  if (spec.aliases?.length) game.aliases = unique([...(game.aliases || []), ...spec.aliases]);
  if (spec.status === 'READY_WITH_USER_FILES' || spec.status === 'EMULATOR_REQUIRED') {
    const fallbackAssets = assetsFor(spec);
    if ((game.required_user_assets || []).length === 0) game.required_user_assets = fallbackAssets;
  }
  const afterPorts = JSON.stringify((game.web_ports || []).map((port) => [port.name, port.verification_status, port.launch_url]));
  if (beforePorts !== afterPorts) throw new Error(`Legendary ${game.id}: existing web ports must not be modified`);
}

function validateSpec(spec, platformIds, genreIds, seenIds) {
  if (!spec.id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(spec.id)) throw new Error(`Invalid legendary id: ${spec.id}`);
  if (seenIds.has(spec.id)) throw new Error(`Duplicate legendary id: ${spec.id}`);
  seenIds.add(spec.id);
  if (!spec.title) throw new Error(`Legendary ${spec.id}: title is required`);
  if (!Array.isArray(spec.genres) || spec.genres.length === 0) throw new Error(`Legendary ${spec.id}: genres required`);
  for (const genre of spec.genres) if (!genreIds.has(genre)) throw new Error(`Legendary ${spec.id}: unknown genre ${genre}`);
  if (!Array.isArray(spec.platforms) || spec.platforms.length === 0) throw new Error(`Legendary ${spec.id}: platforms required`);
  for (const platform of spec.platforms) if (!platformIds.has(platform)) throw new Error(`Legendary ${spec.id}: unknown platform ${platform}`);
  if (!['READY', 'READY_WITH_USER_FILES', 'BROWSER_PORT', 'EMULATOR_REQUIRED', 'NATIVE_REQUIRED', 'RESEARCH_REQUIRED', 'BLOCKED'].includes(spec.status)) {
    throw new Error(`Legendary ${spec.id}: invalid status ${spec.status}`);
  }
}

const [legendary, gamesData, platformsData, genresData] = await Promise.all([
  readJson('catalog/legendary-expansion.json'),
  readJson('catalog/games.json'),
  readJson('catalog/platforms.json'),
  readJson('catalog/genres.json'),
]);
const games = gamesData.games;
const platformIds = new Set(platformsData.platforms.map((platform) => platform.id));
const genreIds = new Set(genresData.genres.map((genre) => genre.id));
const specs = Array.isArray(legendary.games) ? legendary.games : [];
if (specs.length < 100) throw new Error(`Legendary manifest has only ${specs.length} games; at least 100 are required`);

const byName = new Map();
for (const game of games) {
  for (const name of namesFor(game)) {
    if (!byName.has(name)) byName.set(name, game);
  }
}
const byId = new Map(games.map((game) => [game.id, game]));
const seenSpecIds = new Set();
const added = [];
const matched = [];
const byStatus = {};
const byFranchise = {};
const byPlatform = {};
const byogGames = [];
const implementationCounts = {};
let addedIds = 0;
let matchedIds = 0;

for (const spec of specs) {
  validateSpec(spec, platformIds, genreIds, seenSpecIds);
  const formats = BYOG_FORMATS[spec.id] || BYOG_FORMATS[slug(spec.title)] || [];
  const nameKey = normalizeName(spec.title);
  let existing = byId.get(spec.id) || null;
  if (!existing) existing = byName.get(nameKey) || null;
  if (!existing) {
    for (const alias of spec.aliases || []) {
      existing = byName.get(normalizeName(alias)) || null;
      if (existing) break;
    }
  }

  if (existing) {
    annotateExisting(existing, spec, formats);
    // A record created by an earlier run of this merge is still a legendary
    // addition, not one of main's pre-existing catalog records. This keeps the
    // new/reused reconciliation stable on repeated idempotent runs.
    if (existing.metadata_source === METADATA_SOURCE || existing.legendary_added_by_merge === true) {
      added.push({ id: existing.id, title: existing.title, status: spec.status, runtime: spec.runtime ?? null });
      addedIds += 1;
    } else {
      matched.push({ id: existing.id, title: existing.title, legendary_id: spec.id, status: spec.status });
      matchedIds += 1;
    }
  } else {
    let gameId = spec.id;
    if (byId.has(gameId)) gameId = slug(spec.title);
    let suffix = 2;
    while (byId.has(gameId)) gameId = `${slug(spec.title)}-${suffix++}`;
    const game = buildGame(spec, gameId, formats);
    games.push(game);
    byId.set(game.id, game);
    for (const name of namesFor(game)) if (!byName.has(name)) byName.set(name, game);
    added.push({ id: game.id, title: game.title, status: spec.status, runtime: spec.runtime ?? null });
    addedIds += 1;
  }
  byStatus[spec.status] = (byStatus[spec.status] || 0) + 1;
  const franchise = spec.franchise || 'Other';
  byFranchise[franchise] = (byFranchise[franchise] || 0) + 1;
  for (const platform of spec.platforms || []) byPlatform[platform] = (byPlatform[platform] || 0) + 1;
  if (spec.byog) byogGames.push(spec.id);
}

// Attach the common legend metadata to every new or matched record and make
// sure the final catalog is internally valid before writing it.
for (const spec of specs) {
  const game = byId.get(spec.id) || games.find((entry) => normalizeName(entry.title) === normalizeName(spec.title));
  if (!game) continue;
  if (!game.legendary_collection) game.legendary_collection = true;
  game.legendary_status = game.legendary_status || spec.status;
  const implementation = implementationVerified(spec, game);
  game.legendary_implementation_verification = implementation;
  implementationCounts[implementation] = (implementationCounts[implementation] || 0) + 1;
  game.execution_status = game.execution_status || executionStatusFromPorts(game.web_ports);
  game.playability_class = playabilityClassForGame(game);
  for (const port of game.web_ports || []) {
    port.playability_class = port.playability_class || playabilityClassForStatus(port.verification_status);
  }
}

await writeJson('catalog/games.json', {
  schema_version: '1.0.0',
  description: 'Canonical game records. One record is one game; alternate console releases live in platform_releases and alternate browser implementations live in web_ports. Unknown facts are null. verification_status is overwritten only from real Playwright test results; see validation/probes.json and validation/reports/.',
  games,
});

const legendaryGames = games.filter((game) => game.legendary_collection === true);
const playableLegendary = legendaryGames.filter((game) => (game.web_ports || []).some((port) => port.verification_status === 'PLAYABLE'));
const summary = {
  schema_version: '1.0.0',
  generated_at: DATE,
  source_manifest: 'catalog/legendary-expansion.json',
  policy: 'Quality over quantity. No duplicate game record is created. Existing web ports keep their verification status. Only real Playwright probes promote a port to PLAYABLE; READY, BROWSER_PORT and ENGINE_BROWSER_BUILD_VERIFIED are never counted as PLAYABLE without an in-branch PLAYABLE web port.',
  isolation_note: 'Isolated legendary PR based on main: new game records use the legacy verification_status taxonomy. READY entries whose verified web ports are not present on main are cataloged with UNVERIFIED web ports; the curated legendary_status stays in the legendary layer and their implementation level is BROWSER_IMPLEMENTATION_IDENTIFIED, not PLAYWRIGHT_PLAYABLE.',
  totals: {
    curated_entries: specs.length,
    new_game_records_added: addedIds,
    existing_records_reused: matchedIds,
    legendary_games_in_catalog: legendaryGames.length,
    byog_supported: unique(byogGames).length,
    implementation_playwright_verified: implementationCounts.PLAYWRIGHT_PLAYABLE || 0,
    implementation_browser_identified: implementationCounts.BROWSER_IMPLEMENTATION_IDENTIFIED || 0,
    implementation_engine_browser_verified: implementationCounts.ENGINE_BROWSER_BUILD_VERIFIED || 0,
    implementation_researched: implementationCounts.BROWSER_IMPLEMENTATION_RESEARCHED || 0,
    implementation_not_verified: implementationCounts.NOT_VERIFIED || 0,
    implementation_verified_total: (implementationCounts.PLAYWRIGHT_PLAYABLE || 0) + (implementationCounts.ENGINE_BROWSER_BUILD_VERIFIED || 0),
  },
  implementation_levels: {
    PLAYWRIGHT_PLAYABLE: 'A real Playwright gameplay probe passed for a web port in this branch; this is the only level counted as PLAYABLE.',
    BROWSER_IMPLEMENTATION_IDENTIFIED: 'A browser build or port is identified by curated research, but it is NOT Playwright-verified in this branch and is not counted as PLAYABLE.',
    ENGINE_BROWSER_BUILD_VERIFIED: 'Engine/runtime-level browser evidence only; not a per-game gameplay pass and not counted as PLAYABLE.',
    BROWSER_IMPLEMENTATION_RESEARCHED: 'Browser port or engine candidate researched; per-game verification is still required.',
    NOT_VERIFIED: 'Research or native-only candidate; no browser or gameplay verification.',
  },
  by_legendary_status: byStatus,
  by_franchise: byFranchise,
  by_platform: byPlatform,
  byog_games: unique(byogGames).sort(),
  added_games: added,
  matched_games: matched,
  playable_now: playableLegendary.map((game) => ({
    id: game.id,
    title: game.title,
    status: game.legendary_status || null,
    verification_status: game.execution_status,
    platform: game.original_platform,
    runtime: game.legendary_runtime || null,
    verification_evidence: game.verification_evidence || [],
  })).sort((a, b) => a.title.localeCompare(b.title)),
};
await writeJson('validation/legendary-expansion.json', summary);
console.log(JSON.stringify({
  curated_entries: summary.totals.curated_entries,
  added_game_records: summary.totals.new_game_records_added,
  reused_existing_records: summary.totals.existing_records_reused,
  legendary_games_in_catalog: summary.totals.legendary_games_in_catalog,
  by_legendary_status: summary.by_legendary_status,
  byog_supported: summary.totals.byog_supported,
  implementation_verified_total: summary.totals.implementation_verified_total,
  playable_now: summary.playable_now.length,
}, null, 2));
