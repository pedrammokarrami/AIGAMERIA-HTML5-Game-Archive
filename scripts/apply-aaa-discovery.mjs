import fs from 'node:fs/promises';
import { readJson, writeJson, todayUTC, nowISO, isHttpUrl, normalizeUrl } from './lib.mjs';
import { LEGAL_STATUSES } from './catalog-metrics.mjs';

const STATUS_VALUES = [
  'PLAYABLE_VERIFIED',
  'BROWSER_PORT',
  'ENGINE_AVAILABLE',
  'BYOG_REQUIRED',
  'CLOUD_ONLY',
  'RESEARCH_REQUIRED',
  'BLOCKED'
];

const STATUS_TO_LEGACY = {
  PLAYABLE_VERIFIED: 'UNVERIFIED',
  BROWSER_PORT: 'UNVERIFIED',
  ENGINE_AVAILABLE: 'UNVERIFIED',
  BYOG_REQUIRED: 'NEEDS_ASSETS',
  CLOUD_ONLY: 'EXTERNAL_ONLY',
  RESEARCH_REQUIRED: 'UNVERIFIED',
  BLOCKED: 'UNVERIFIED'
};

const RUNTIME_STRATEGY = {
  PLAYABLE_VERIFIED: 'verified_browser_play',
  BROWSER_PORT: 'browser_port',
  ENGINE_AVAILABLE: 'engine_or_source_build',
  BYOG_REQUIRED: 'bring_your_own_game_files',
  CLOUD_ONLY: 'cloud_streaming',
  RESEARCH_REQUIRED: 'research',
  BLOCKED: 'blocked'
};

const SHARED_GENERIC_LAUNCH_URLS = new Set([
  'https://js-dos.com/',
  'https://emulatorjs.org/',
  'https://tabstationtoo.github.io/tabstationtoo',
  'https://www.openra.net/',
  'http://xproger.info/projects/openlara',
  'https://xproger.info/projects/openlara',
  'https://unrealcollection.games/'
]);

const errors = [];
function fail(message) {
  errors.push(message);
}

function isKebabId(value) {
  return typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function isStringArray(value) {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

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

function uniqueStrings(value) {
  return [...new Set(value)];
}

function increment(object, key) {
  const name = key === null || key === undefined ? 'null' : String(key);
  object[name] = (object[name] || 0) + 1;
}

function stripNegatedClauses(value) {
  return String(value || '').replace(/\b(?:no|without|not|never|does not|doesn't|do not|don't)\b[^.;\n]*/gi, ' ');
}

function deriveTechnology(spec) {
  const raw = [spec.project, spec.engine, ...spec.requirements, spec.description].filter(Boolean).join(' ');
  const text = stripNegatedClauses(raw);
  const technology = new Set();
  if (/webassembly|\bwasm\b/i.test(text)) technology.add('WebAssembly');
  if (/webgpu/i.test(text)) technology.add('WebGPU');
  if (/webgl\s*2|webgl2/i.test(text)) technology.add('WebGL2');
  else if (/webgl/i.test(text)) technology.add('WebGL');
  if (/websockets?/i.test(text)) technology.add('WebSockets');
  if (/phaser/i.test(text)) technology.add('Phaser');
  if (/emscripten/i.test(text)) technology.add('Emscripten');
  if (/dosbox|js-dos/i.test(text)) technology.add('DOSBox');
  if (/emulatorjs/i.test(text)) technology.add('EmulatorJS');
  if (/pcsx2/i.test(text)) technology.add('PCSX2');
  if (/ppsspp/i.test(text)) technology.add('PPSSPP');
  if (/devilutionx/i.test(text)) technology.add('DevilutionX');
  if (/openmw/i.test(text)) technology.add('OpenMW');
  if (/openra/i.test(text)) technology.add('OpenRA');
  if (/openlara/i.test(text)) technology.add('OpenLara');
  if (/xash3d/i.test(text)) technology.add('Xash3D');
  if (/cloud|remote streaming|remote console|streaming/i.test(text)) technology.add('Cloud streaming');
  if (spec.browser) technology.add('HTML5');
  if (technology.size === 0) technology.add(spec.browser ? 'HTML5' : 'Native engine');
  return [...technology];
}

function buildDiscoveryPort(spec, legacyStatus, launchUrl, controls, technology) {
  return {
    name: `AAA discovery: ${spec.project}`,
    source_url: spec.repo || spec.url,
    source_repository: spec.repo || null,
    technology,
    engine: spec.engine || null,
    launch_url: launchUrl,
    launch_method: 'external',
    iframe_supported: null,
    controller_support: controls.controller_support,
    keyboard_support: controls.keyboard,
    gamepad_support: controls.gamepad,
    touch_support: controls.touch,
    fullscreen_supported: null,
    mobile_support: controls.mobile,
    desktop_support: controls.desktop,
    requires_internet: controls.requires_internet,
    license: spec.license,
    legal_status: spec.legal,
    asset_requirements: mapAssetRequirements(spec, legacyStatus),
    verification_status: legacyStatus,
    last_verified: null,
    known_issues: [
      'AAA discovery merge: not Playwright-verified yet; verification is tracked in validation/aaa-verification.json.',
      spec.limitations
    ],
    test_report: null,
    web_port_release_year: null,
    notes: [
      `AAA discovery manifest status: ${spec.status}.`,
      `Project: ${spec.project}.`,
      `Source: ${spec.repo || spec.url}`
    ],
    aaa_discovery_id: spec.id,
    aaa_discovery_source: 'catalog/aaa-discovery.json'
  };
}

function updateDiscoveryPort(port, fresh) {
  const preservedIssues = (Array.isArray(port.known_issues) ? port.known_issues : []).filter(
    (issue) =>
      typeof issue === 'string' &&
      (issue.startsWith('AAA real-playability Playwright verification') || issue.startsWith('AAA Playwright verification'))
  );
  const preserved = {
    verification_status: port.verification_status,
    last_verified: port.last_verified,
    test_report: port.test_report,
    known_issues: [...fresh.known_issues, ...preservedIssues],
    aaa_gameplay_tested: port.aaa_gameplay_tested,
    aaa_verified_at: port.aaa_verified_at
  };
  Object.assign(port, fresh, preserved);
  return port;
}

function isDiscoveryManagedPort(port, spec) {
  return Boolean(
    port &&
      (port.aaa_discovery_id === spec.id ||
        port.aaa_discovery_source === 'catalog/aaa-discovery.json')
  );
}

function isStaleDiscoveryPort(port, spec) {
  return Boolean(
    port &&
      port.aaa_discovery_id === spec.id &&
      typeof port.name === 'string' &&
      port.name.startsWith('AAA discovery:')
  );
}

function deriveControls(spec) {
  const text = [spec.limitations, ...spec.requirements, spec.description].join(' ').toLowerCase();
  const browser = Boolean(spec.browser);
  const negativeMobile = /(desktop|pc)\s*-?\s*only|no touch|not phone|iphone\/ipad safari not supported|not mobile-friendly|not phone-friendly/.test(text);
  const positiveMobile = /(phone|mobile|tablet|iphone|ipad)/.test(text);
  const mobileSupport = browser ? (negativeMobile ? false : (positiveMobile ? true : null)) : null;
  const negativeTouch = /no touch|no touch layout|touch controls absent/.test(text);
  const positiveTouch = /touch/.test(text);
  const touchSupport = browser ? (negativeTouch ? false : (positiveTouch ? true : null)) : null;
  const negativeGamepad = /no controller|without controller/.test(text);
  const positiveGamepad = /gamepad|controller support/.test(text);
  const gamepadSupport = browser ? (negativeGamepad ? false : (positiveGamepad ? true : null)) : null;
  const keyboardSupport = browser ? true : null;
  const desktopSupport = browser ? !/mobile\s*-?\s*only/.test(text) : null;
  const requiresInternet = browser ? true : (/cloud|stream|online|multiplayer/.test(text) ? true : null);
  const controllerSupport = [];
  if (keyboardSupport) controllerSupport.push('keyboard');
  if (desktopSupport) controllerSupport.push('mouse');
  if (gamepadSupport === true) controllerSupport.push('gamepad');
  if (touchSupport === true) controllerSupport.push('touch');
  return {
    keyboard: keyboardSupport,
    mouse: desktopSupport ? true : null,
    gamepad: gamepadSupport,
    touch: touchSupport,
    mobile: mobileSupport,
    desktop: desktopSupport,
    requires_internet: requiresInternet,
    controller_support: controllerSupport
  };
}

function computeLaunchUrl(spec, legacyStatus) {
  if (!isHttpUrl(spec.url)) return null;
  if (legacyStatus === 'EXTERNAL_ONLY') return spec.url;
  if (spec.status === 'BROWSER_PORT' || spec.status === 'PLAYABLE_VERIFIED') return spec.url;
  if (spec.status === 'BYOG_REQUIRED') {
    if (SHARED_GENERIC_LAUNCH_URLS.has(normalizeUrl(spec.url))) return null;
    try {
      if (new URL(spec.url).hostname.toLowerCase() === 'github.com') return null;
    } catch {
      return null;
    }
    return spec.url;
  }
  return null;
}

function mapAssetRequirements(spec, legacyStatus) {
  if (legacyStatus === 'NEEDS_ASSETS') return [...spec.requirements];
  if (legacyStatus === 'EXTERNAL_ONLY') return [];
  if (spec.needs_files) return [...spec.requirements];
  return [];
}

function routeMatchesPort(port, spec) {
  const wanted = new Set([spec.url, spec.repo].filter(isHttpUrl).map(normalizeUrl));
  if (wanted.size === 0) return false;
  const actual = [port.source_url, port.source_repository, port.launch_url].filter(isHttpUrl).map(normalizeUrl);
  return actual.some((url) => wanted.has(url));
}

const manifest = await readJson('catalog/aaa-discovery.json');
const [catalogData, platformsData, genresData] = await Promise.all([
  readJson('catalog/games.json'),
  readJson('catalog/platforms.json'),
  readJson('catalog/genres.json')
]);

const games = catalogData.games;
const gamesBefore = games.length;
const platformIds = new Set(platformsData.platforms.map((platform) => platform.id));
const genreIds = new Set(genresData.genres.map((genre) => genre.id));

if (!manifest || manifest.schema_version !== '1.0.0') fail('catalog/aaa-discovery.json must declare schema_version 1.0.0');
if (!Array.isArray(manifest.games) || manifest.games.length === 0) fail('catalog/aaa-discovery.json must contain a non-empty games array');

const manifestGames = Array.isArray(manifest.games) ? manifest.games : [];
const manifestIds = new Set();

for (const spec of manifestGames) {
  const prefix = `aaa-discovery ${spec?.id ?? '(missing id)'}`;
  if (!spec || typeof spec !== 'object') {
    fail('aaa-discovery entry must be an object');
    continue;
  }
  if (!isKebabId(spec.id)) fail(`${prefix}: id is not kebab-case`);
  if (manifestIds.has(spec.id)) fail(`${prefix}: duplicate manifest id`);
  manifestIds.add(spec.id);
  if (typeof spec.title !== 'string' || !spec.title.trim()) fail(`${prefix}: title is required`);
  if (!Number.isInteger(spec.year) || spec.year < 1950 || spec.year > 2026) fail(`${prefix}: invalid year ${spec.year}`);
  if (spec.dev !== null && typeof spec.dev !== 'string') fail(`${prefix}: dev must be string or null`);
  if (spec.pub !== null && typeof spec.pub !== 'string') fail(`${prefix}: pub must be string or null`);
  if (typeof spec.franchise !== 'string' || !spec.franchise.trim()) fail(`${prefix}: franchise is required`);
  if (!isStringArray(spec.genres) || spec.genres.length === 0) fail(`${prefix}: genres must be a non-empty string array`);
  for (const genre of spec.genres || []) {
    if (!genreIds.has(genre)) fail(`${prefix}: unknown genre ${genre}`);
  }
  if (!isStringArray(spec.platforms) || spec.platforms.length === 0) fail(`${prefix}: platforms must be a non-empty string array`);
  for (const platform of spec.platforms || []) {
    if (!platformIds.has(platform)) fail(`${prefix}: unknown platform ${platform}`);
  }
  if (!platformIds.has(spec.original_platform)) fail(`${prefix}: unknown original_platform ${spec.original_platform}`);
  if (!(spec.platforms || []).includes(spec.original_platform)) fail(`${prefix}: original_platform must be listed in platforms`);
  if (typeof spec.tier !== 'string' || !spec.tier.trim()) fail(`${prefix}: tier is required`);
  if (typeof spec.three_d !== 'string' || !spec.three_d.trim()) fail(`${prefix}: three_d is required`);
  if (typeof spec.project !== 'string' || !spec.project.trim()) fail(`${prefix}: project is required`);
  if (typeof spec.engine !== 'string' || !spec.engine.trim()) fail(`${prefix}: engine is required`);
  if (spec.repo !== null && !isHttpUrl(spec.repo)) fail(`${prefix}: repo must be an http(s) URL or null`);
  if (!isHttpUrl(spec.url)) fail(`${prefix}: url must be an http(s) URL`);
  if (typeof spec.license !== 'string' || !spec.license.trim()) fail(`${prefix}: license is required`);
  if (!STATUS_VALUES.includes(spec.status)) fail(`${prefix}: invalid status ${spec.status}`);
  if (!LEGAL_STATUSES.includes(spec.legal)) fail(`${prefix}: invalid legal ${spec.legal}`);
  if (typeof spec.maintenance !== 'string' || !spec.maintenance.trim()) fail(`${prefix}: maintenance is required`);
  if (typeof spec.last_activity !== 'string' || !spec.last_activity.trim()) fail(`${prefix}: last_activity is required`);
  if (!isStringArray(spec.requirements) || spec.requirements.length === 0) fail(`${prefix}: requirements must be a non-empty string array`);
  if (typeof spec.browser !== 'boolean') fail(`${prefix}: browser must be boolean`);
  if (typeof spec.needs_files !== 'boolean') fail(`${prefix}: needs_files must be boolean`);
  if (typeof spec.limitations !== 'string' || !spec.limitations.trim()) fail(`${prefix}: limitations is required`);
  if (typeof spec.description !== 'string' || !spec.description.trim()) fail(`${prefix}: description is required`);
  if (!isHttpUrl(spec.media_url)) fail(`${prefix}: media_url must be an http(s) URL`);
  if (spec.verify !== undefined) {
    if (!spec.verify || !isHttpUrl(spec.verify.url) || typeof spec.verify.age !== 'string' || typeof spec.verify.start !== 'string' || typeof spec.verify.canvas !== 'string' || !isStringArray(spec.verify.keys)) {
      fail(`${prefix}: verify must contain url, age, start, canvas and a keys string array`);
    }
  }
}

const existingByTitle = new Map();
for (const game of games) {
  const normalized = normalizeName(game.title);
  if (!existingByTitle.has(normalized)) existingByTitle.set(normalized, []);
  existingByTitle.get(normalized).push(game);
}

const entries = [];
const byStatus = {};
const byTier = {};
const byFranchise = {};
const byPlatform = {};
let newGamesAdded = 0;
let newWebPortsAdded = 0;
let matchedExistingGames = 0;
let matchedWithoutNewPort = 0;
let updatedExistingPorts = 0;
let stalePortsRemoved = 0;
let stalePortsReplaced = 0;

if (errors.length === 0) {
  for (const spec of manifestGames) {
    const legacyStatus = STATUS_TO_LEGACY[spec.status];
    const controls = deriveControls(spec);
    const technology = deriveTechnology(spec);
    let game = games.find((entry) => entry.id === spec.id) || null;
    let matchedBy = game ? 'id' : null;
    if (!game) {
      const titleMatches = existingByTitle.get(normalizeName(spec.title)) || [];
      if (titleMatches.length > 1) {
        fail(`aaa-discovery ${spec.id}: normalized title "${spec.title}" matches multiple existing games (${titleMatches.map((entry) => entry.id).join(', ')})`);
        continue;
      }
      if (titleMatches.length === 1) {
        game = titleMatches[0];
        matchedBy = 'title';
      }
    }

    const matched = Boolean(game);
    let newGame = false;
    let newPort = false;
    let routePresent = false;
    let existingPortIndex = null;
    let launchUrl = computeLaunchUrl(spec, legacyStatus);

    if (game) {
      matchedExistingGames += 1;
      const routePortIndex = game.web_ports.findIndex((port) => routeMatchesPort(port, spec));
      routePresent = routePortIndex >= 0;
      const stalePortIndex = game.web_ports.findIndex(
        (port, index) =>
          index !== routePortIndex && isStaleDiscoveryPort(port, spec)
      );
      if (routePresent) {
        const routePort = game.web_ports[routePortIndex];
        if (isDiscoveryManagedPort(routePort, spec)) {
          updateDiscoveryPort(routePort, buildDiscoveryPort(spec, legacyStatus, launchUrl, controls, technology));
          updatedExistingPorts += 1;
        } else {
          matchedWithoutNewPort += 1;
        }
        if (stalePortIndex >= 0) {
          game.web_ports.splice(stalePortIndex, 1);
          stalePortsRemoved += 1;
        }
        existingPortIndex = game.web_ports.indexOf(routePort);
      } else if (stalePortIndex >= 0) {
        game.web_ports[stalePortIndex] = buildDiscoveryPort(spec, legacyStatus, launchUrl, controls, technology);
        newPort = true;
        stalePortsReplaced += 1;
        existingPortIndex = stalePortIndex;
      } else {
        game.web_ports.push(buildDiscoveryPort(spec, legacyStatus, launchUrl, controls, technology));
        newPort = true;
        newWebPortsAdded += 1;
        existingPortIndex = game.web_ports.length - 1;
      }
    } else {
      const port = buildDiscoveryPort(spec, legacyStatus, launchUrl, controls, technology);
      const platforms = uniqueStrings(spec.platforms);
      game = {
        id: spec.id,
        title: spec.title,
        aliases: [],
        developer: spec.dev,
        publisher: spec.pub,
        original_release_year: spec.year,
        genre: [...spec.genres],
        original_platform: spec.original_platform,
        platform_releases: platforms.map((platform) => ({
          platform,
          release_year: platform === spec.original_platform ? spec.year : null,
          is_original: platform === spec.original_platform,
          region: null,
          notes: null
        })),
        web_ports: [port],
        artwork: [],
        legal_status: spec.legal,
        notes: [
          `Curated by the AAA & high-graphics gaming discovery merge (${todayUTC()}) from catalog/aaa-discovery.json. Recorded status: ${spec.status}. Not Playwright-verified unless validation/aaa-verification.json records passing evidence.`
        ]
      };
      games.push(game);
      newGame = true;
      newPort = true;
      newGamesAdded += 1;
      newWebPortsAdded += 1;
      existingPortIndex = 0;
    }

    Object.assign(game, {
      aaa_collection: true,
      aaa_manifest: 'catalog/aaa-discovery.json',
      aaa_discovery_id: spec.id,
      aaa_status: spec.status,
      aaa_effective_status: spec.status,
      aaa_franchise: spec.franchise,
      aaa_graphics_tier: spec.tier,
      aaa_graphics_3d: spec.three_d,
      aaa_project: spec.project,
      aaa_engine: spec.engine,
      aaa_runtime_strategy: RUNTIME_STRATEGY[spec.status],
      aaa_browser_executable: Boolean(spec.browser),
      aaa_needs_user_files: Boolean(spec.needs_files),
      aaa_gameplay_tested: false,
      aaa_controls: controls,
      aaa_limitations: spec.limitations,
      aaa_source_repository: spec.repo,
      aaa_source_url: spec.url,
      aaa_license: spec.license,
      aaa_legal: spec.legal,
      aaa_requirements: [...spec.requirements],
      aaa_media_url: spec.media_url,
      aaa_cover_image_url: null,
      aaa_maintenance: spec.maintenance,
      aaa_last_activity: spec.last_activity,
      aaa_verified_at: null,
      aaa_evidence_file: null
    });

    const entry = {
      manifest_id: spec.id,
      catalog_game_id: game.id,
      title: spec.title,
      franchise: spec.franchise,
      declared_status: spec.status,
      effective_status: spec.status,
      legacy_verification_status: legacyStatus,
      runtime_strategy: RUNTIME_STRATEGY[spec.status],
      graphics_tier: spec.tier,
      graphics_3d: spec.three_d,
      matched_existing_game: matched,
      matched_by: matchedBy,
      new_game: newGame,
      route_already_present: routePresent,
      new_web_port: newPort,
      catalog_web_port_index: existingPortIndex,
      browser_executable: Boolean(spec.browser),
      needs_user_files: Boolean(spec.needs_files),
      gameplay_tested: false,
      launch_url: launchUrl,
      source_url: spec.repo || spec.url,
      source_repository: spec.repo || null,
      controls,
      platforms: uniqueStrings(spec.platforms),
      original_platform: spec.original_platform,
      genres: [...spec.genres],
      evidence_file: `validation/reports/aaa-evidence/${spec.id}.json`,
      verify: Boolean(spec.verify)
    };
    entries.push(entry);
    increment(byStatus, spec.status);
    increment(byTier, spec.tier);
    increment(byFranchise, spec.franchise);
    for (const platform of entry.platforms) increment(byPlatform, platform);
  }
}

if (errors.length > 0) {
  console.error(`AAA discovery manifest FAILED with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

await writeJson('catalog/games.json', catalogData);

const report = {
  schema_version: '1.0.0',
  applied_at: todayUTC(),
  applied_at_iso: nowISO(),
  source_manifest: 'catalog/aaa-discovery.json',
  catalog_file: 'catalog/games.json',
  totals: {
    manifest_entries: manifestGames.length,
    verify_entries: entries.filter((entry) => entry.verify).length,
    matched_existing_games: matchedExistingGames,
    new_games_added: newGamesAdded,
    new_web_ports_added: newWebPortsAdded,
    matched_without_new_port: matchedWithoutNewPort,
    updated_existing_web_ports: updatedExistingPorts,
    stale_web_ports_removed: stalePortsRemoved,
    stale_web_ports_replaced: stalePortsReplaced,
    existing_catalog_games_before: gamesBefore,
    existing_catalog_games_after: games.length
  },
  status_definitions: manifest.status_definitions || {},
  media_policy: manifest.media_policy || null,
  by_status: byStatus,
  by_graphics_tier: byTier,
  by_franchise: byFranchise,
  by_platform: byPlatform,
  entries,
  notes: [
    'This file is generated by scripts/apply-aaa-discovery.mjs from catalog/aaa-discovery.json.',
    'Matched existing games keep their existing core fields; a discovery-managed web port is updated in place (technology, engine, controls, licence, asset requirements) while its verification fields and Playwright result notes are preserved.',
    'A duplicate earlier discovery port with the same aaa_discovery_id is removed when the verified route is already linked, or replaced in place when no route is linked yet; a new discovery port is appended only when neither exists.',
    'Declared discovery status is not a playable claim. A real Playwright pass is required before any web port becomes PLAYABLE or any entry becomes PLAYABLE_VERIFIED.',
    'status PLAYABLE_VERIFIED in the manifest is only effective after validation/aaa-verification.json records passed evidence.'
  ]
};

await writeJson('validation/aaa-discovery.json', report);

console.log(JSON.stringify({
  manifest_entries: manifestGames.length,
  matched_existing_games: matchedExistingGames,
  new_games_added: newGamesAdded,
  new_web_ports_added: newWebPortsAdded,
  matched_without_new_port: matchedWithoutNewPort,
  updated_existing_web_ports: updatedExistingPorts,
  stale_web_ports_removed: stalePortsRemoved,
  stale_web_ports_replaced: stalePortsReplaced,
  catalog_games_before: gamesBefore,
  catalog_games_after: games.length,
  by_status: byStatus
}, null, 2));
