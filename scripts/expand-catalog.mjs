import { readJson, writeJson, todayUTC, unique } from './lib.mjs';

const RAW_BASE = 'https://raw.githubusercontent.com/libretro/libretro-database/master/dat/';
const today = todayUTC();

const NEW_PLATFORMS = [
  { id: 'gamecube', name: 'Nintendo GameCube', aliases: ['GameCube', 'GC'], family: 'Nintendo', manufacturer: 'Nintendo', release_year: 2001, generation: 6, handheld: false, browser_track: 'research_only', notes: 'No verified browser/WASM runtime in this review. Games are cataloged for console coverage; native Dolphin is not a browser emulator.' },
  { id: 'wii', name: 'Nintendo Wii', aliases: ['Wii'], family: 'Nintendo', manufacturer: 'Nintendo', release_year: 2006, generation: 7, handheld: false, browser_track: 'research_only', notes: 'No verified browser/WASM runtime in this review.' },
  { id: 'wii-u', name: 'Nintendo Wii U', aliases: ['Wii U'], family: 'Nintendo', manufacturer: 'Nintendo', release_year: 2012, generation: 8, handheld: false, browser_track: 'research_only', notes: 'No verified browser/WASM runtime in this review.' },
  { id: 'nintendo-switch', name: 'Nintendo Switch', aliases: ['Switch'], family: 'Nintendo', manufacturer: 'Nintendo', release_year: 2017, generation: '8/9', handheld: false, browser_track: 'research_only', notes: 'Hybrid console; no verified general browser/WASM runtime in this review.' },
  { id: 'sega-32x', name: 'Sega 32X', aliases: ['32X', 'Mega 32X'], family: 'Sega', manufacturer: 'Sega', release_year: 1994, generation: 4, handheld: false, browser_track: 'browser_candidate', notes: 'PicoDrive/Genesis Plus GX core route is plausible via RetroArch WASM; per-game browser compatibility is not individually tested and user files are required.' },
  { id: 'dreamcast', name: 'Dreamcast', aliases: ['Sega Dreamcast'], family: 'Sega', manufacturer: 'Sega', release_year: 1998, generation: 6, handheld: false, browser_track: 'research_only', notes: 'Flycast and native emulation exist, but no verified general browser/WASM route was confirmed in this review.' },
  { id: 'pc-engine', name: 'PC Engine / TurboGrafx-16', aliases: ['PC Engine', 'TurboGrafx-16', 'TurboGrafx', 'PCE'], family: 'Other', manufacturer: 'NEC', release_year: 1987, generation: 4, handheld: false, browser_track: 'browser_candidate', notes: 'Mednafen PCE core route is plausible via RetroArch WASM; user-supplied files and per-game compatibility testing are required.' },
  { id: 'xbox-one', name: 'Xbox One', aliases: ['XONE'], family: 'Microsoft', manufacturer: 'Microsoft', release_year: 2013, generation: 8, handheld: false, browser_track: 'unsupported_research', notes: 'No verified browser-compatible emulator or general port in this review; research only.' },
  { id: 'xbox-series', name: 'Xbox Series X/S', aliases: ['Xbox Series'], family: 'Microsoft', manufacturer: 'Microsoft', release_year: 2020, generation: 9, handheld: false, browser_track: 'unsupported_research', notes: 'No verified browser-compatible emulator or general port in this review; research only.' }
];

const NEW_GENRES = [
  { id: 'shooter', name: 'Shooter' },
  { id: 'simulation', name: 'Simulation' },
  { id: 'music', name: 'Music / rhythm' },
  { id: 'education', name: 'Education' },
  { id: 'board-card', name: 'Board / card' },
  { id: 'unclassified', name: 'Unclassified / other' }
];

const NEW_SOURCES = [
  {
    id: 'libretro-database',
    name: 'libretro-database',
    url: 'https://github.com/libretro/libretro-database',
    repository: 'https://github.com/libretro/libretro-database',
    kind: 'metadata_database',
    license: 'CC-BY-SA-4.0',
    license_status: 'CLEAR',
    reviewed_at: today,
    covers: ['DAT metadata for Nintendo, Sony, Sega, SNK and other systems', 'PS1 serial/title list (ps1.idlst)', 'No-Intro-style DAT entries', 'GameTDB-derived GameCube, Wii, DS, 3DS, Switch and Wii U DATs'],
    runs_in_browser: 'not_applicable',
    technology: ['DAT', 'No-Intro/GameTDB metadata'],
    official_game_source: false,
    iframe_or_page: 'Metadata repository; not a player page',
    asset_requirements: ['No ROM/BIOS content; metadata only'],
    suitable_for_aigameria: 'metadata_source',
    notes: ['GitHub API on 2026-12-17 reports CC-BY-SA-4.0.', 'The expansion uses a selected subset of DAT titles and metadata; it does not download ROMs, BIOS or game images.']
  },
  {
    id: 'openvgdb',
    name: 'OpenVGDB',
    url: 'https://github.com/OpenVGDB/OpenVGDB',
    repository: 'https://github.com/OpenVGDB/OpenVGDB',
    kind: 'metadata_database',
    license: null,
    license_status: 'UNCLEAR',
    reviewed_at: today,
    covers: ['A public video-game metadata database project'],
    runs_in_browser: 'not_applicable',
    technology: ['SQLite database (not stored in this archive)'],
    official_game_source: false,
    iframe_or_page: 'not applicable',
    asset_requirements: ['No ROM/BIOS content in this repository'],
    suitable_for_aigameria: 'research_only',
    notes: ['GitHub API on 2026-12-17 reports license=null, size 0 and last push 2021-11-11; the README is minimal. This expansion did not use OpenVGDB records because a current, license-clear data file was not confirmed.']
  },
  {
    id: 'retro-database-gametdb',
    name: 'RobLoach/libretro-database-gametdb',
    url: 'https://github.com/RobLoach/libretro-database-gametdb',
    repository: 'https://github.com/RobLoach/libretro-database-gametdb',
    kind: 'metadata_builder',
    license: null,
    license_status: 'UNCLEAR',
    reviewed_at: today,
    covers: ['Builds libretro-database GameCube and Wii DATs from GameTDB data'],
    runs_in_browser: 'not_applicable',
    technology: ['JavaScript build scripts', 'GameTDB-derived DATs'],
    official_game_source: false,
    iframe_or_page: 'not applicable',
    asset_requirements: ['No game files; metadata build tool'],
    suitable_for_aigameria: 'research_only',
    notes: ['GitHub API on 2026-12-17 reports license=null and 2 stars. The DAT output is consumed through libretro-database (CC-BY-SA-4.0); GameTDB upstream terms were not separately established.']
  }
];

const PLATFORM_PRIORITY = ['playstation', 'nes', 'snes', 'sega-saturn', 'neo-geo', 'nintendo-ds', 'pc-engine', 'sega-32x', 'gamecube', 'nintendo-3ds', 'nintendo-switch', 'wii', 'wii-u'];
const PLATFORM_PREFIX = { playstation: 'ps1', nes: 'nes', snes: 'snes', 'sega-saturn': 'saturn', 'neo-geo': 'neogeo', 'nintendo-ds': 'nds', 'pc-engine': 'pce', 'sega-32x': '32x', gamecube: 'gc', 'nintendo-3ds': '3ds', 'nintendo-switch': 'switch', wii: 'wii', 'wii-u': 'wiiu' };
const EXISTING_GRAPHICS = {
  '2048': '2D', 'a-dark-room': '2D', 'hextris': '2D', 'hexgl': '3D', 'astray': '3D', 'floppy-bird': '2D', 'chrome-dino': '2D', 'freeciv': '2D/3D', 'browserquest': '2D',
  'wolfenstein-3d': '2D/3D', 'doom': '2D/3D', 'prince-of-persia': '2D', 'dune-ii': '2D', 'the-secret-of-monkey-island': '2D', 'day-of-the-tentacle': '2D', 'duke-nukem-3d': '2D/3D', 'warcraft-ii': '2D',
  'half-life': '3D', 'counter-strike-1-6': '3D', 'quake': '3D', 'quake-ii': '3D', 'quake-iii-arena': '3D', 'return-to-castle-wolfenstein': '3D', 'red-alert-2': '2D/3D', 'grand-theft-auto-iii': '3D', 'the-simpsons-hit-and-run': '3D', 'need-for-speed-most-wanted': '3D', 'lego-island': '3D', 'diablo': '2D/3D', 'minecraft-1-8-8': '3D', 'marble-blast-gold': '3D', 'the-binding-of-isaac-repentance-plus': '2D',
  'battle-city': '2D', 'zelda-ii': '2D', 'super-mario-64': '3D', 'majoras-mask': '3D', 'banjo-kazooie': '3D', 'conkers-bad-fur-day': '3D', 'tomb-raider': '3D', 'crash-bash': '3D', 'formula-one-06': '3D', 'tekken-5': '3D', 'ssx-3': '3D', 'god-of-war-chains-of-olympus': '3D', 'sonic-the-hedgehog-sms': '2D', 'river-raid': '2D', 'pac-man': '2D', 'halo-combat-evolved': '3D'
};

const ROUTES = {
  playstation: { graphics: '2D/3D', type: 'emulator', emulator_id: 'emulatorjs', core_id: 'pcsx-rearmed', label: 'EmulatorJS / PCSX-ReARMed browser route', homepage: 'https://emulatorjs.org/', repo: 'https://github.com/EmulatorJS/EmulatorJS', assets: ['PlayStation disc image (BIN/CUE, ISO, CHD or PBP)', 'PlayStation BIOS (SCPH-1001/5501 or another legally dumped compatible BIOS)'], bios: ['PlayStation BIOS'], formats: ['bin/cue', 'iso', 'chd', 'pbp'], license: 'GPL-3.0 (EmulatorJS frontend); PCSX-ReARMed core license UNVERIFIED' },
  nes: { graphics: '2D', type: 'emulator', emulator_id: 'emulatorjs', core_id: 'fceumm', label: 'EmulatorJS / FCEUmm browser route', homepage: 'https://emulatorjs.org/', repo: 'https://github.com/EmulatorJS/EmulatorJS', assets: ['NES ROM (.nes)', 'Famicom Disk System BIOS only for .fds images'], bios: ['Famicom Disk System BIOS (FDS images only)'], formats: ['nes', 'unf', 'fds'], license: 'GPL-3.0 (EmulatorJS frontend); FCEUmm core license UNVERIFIED' },
  snes: { graphics: '2D', type: 'emulator', emulator_id: 'emulatorjs', core_id: 'snes9x', label: 'EmulatorJS / Snes9x browser route', homepage: 'https://emulatorjs.org/', repo: 'https://github.com/EmulatorJS/EmulatorJS', assets: ['SNES ROM (.sfc or .smc)'], bios: ['Coprocessor BIOS only for supported special cases'], formats: ['sfc', 'smc'], license: 'GPL-3.0 (EmulatorJS frontend); Snes9x core license UNVERIFIED' },
  'sega-saturn': { graphics: '2D/3D', type: 'emulator', emulator_id: 'emulatorjs', core_id: 'mednafen-saturn', label: 'EmulatorJS / Mednafen Saturn browser route', homepage: 'https://emulatorjs.org/', repo: 'https://github.com/EmulatorJS/EmulatorJS', assets: ['Sega Saturn disc image (BIN/CUE, CHD or ISO)', 'Sega Saturn BIOS (legally dumped)'], bios: ['Sega Saturn BIOS'], formats: ['bin/cue', 'chd', 'iso'], license: 'GPL-3.0 (EmulatorJS frontend); Mednafen Saturn core license UNVERIFIED' },
  'neo-geo': { graphics: '2D', type: 'emulator', emulator_id: 'emulatorjs', core_id: 'fbneo', label: 'EmulatorJS / FinalBurn Neo browser route', homepage: 'https://emulatorjs.org/', repo: 'https://github.com/EmulatorJS/EmulatorJS', assets: ['Neo Geo ROM set (.zip)', 'neogeo.zip BIOS archive (legally dumped)'], bios: ['neogeo.zip'], formats: ['zip romset'], license: 'GPL-3.0 (EmulatorJS frontend); FinalBurn Neo core license UNVERIFIED' },
  'nintendo-ds': { graphics: '2D/3D', type: 'emulator', emulator_id: 'emulatorjs', core_id: 'melonds', label: 'EmulatorJS / melonDS browser route', homepage: 'https://emulatorjs.org/', repo: 'https://github.com/EmulatorJS/EmulatorJS', assets: ['Nintendo DS ROM (.nds)', 'Nintendo DS BIOS/firmware images if required by the selected core'], bios: ['Nintendo DS BIOS/firmware (core dependent)'], formats: ['nds'], license: 'GPL-3.0 (EmulatorJS frontend); melonDS core license UNVERIFIED' },
  'sega-32x': { graphics: '2D/3D', type: 'emulator', emulator_id: 'emulatorjs', core_id: 'picodrive', label: 'EmulatorJS / PicoDrive browser route (plausible, unverified)', homepage: 'https://emulatorjs.org/', repo: 'https://github.com/EmulatorJS/EmulatorJS', assets: ['Sega 32X ROM', 'Sega 32X BIOS if required by the core'], bios: ['Sega 32X BIOS (if required)'], formats: ['32x', 'bin'], license: 'GPL-3.0 (EmulatorJS frontend); PicoDrive core license UNVERIFIED' },
  'pc-engine': { graphics: '2D/3D', type: 'emulator', emulator_id: 'emulatorjs', core_id: 'mednafen-pce', label: 'EmulatorJS / Mednafen PCE browser route (plausible, unverified)', homepage: 'https://emulatorjs.org/', repo: 'https://github.com/EmulatorJS/EmulatorJS', assets: ['PC Engine ROM (.pce) or CD image (BIN/CUE)', 'PC Engine CD BIOS for CD images'], bios: ['PC Engine CD BIOS'], formats: ['pce', 'bin/cue', 'iso'], license: 'GPL-3.0 (EmulatorJS frontend); Mednafen PCE core license UNVERIFIED' }
};
const RESEARCH_ROUTE = { graphics: '3D' };

const SOURCE_CONFIGS = [
  { platform: 'playstation', label: 'libretro-database ps1.idlst', url: `${RAW_BASE}ps1.idlst`, format: 'idlst', quota: 220, known: ['Gran Turismo', 'Tekken 3', 'Metal Gear Solid', 'Resident Evil', 'Crash Bandicoot', 'Spyro the Dragon', 'Tony Hawk\'s Pro Skater', 'Driver', 'Final Fantasy VII', 'Final Fantasy VIII', 'Final Fantasy IX', 'Silent Hill', 'Tomb Raider'] },
  { platform: 'nes', label: 'libretro-database NES DAT', url: `${RAW_BASE}Nintendo%20-%20Nintendo%20Entertainment%20System.dat`, format: 'dat', quota: 100, known: ['Super Mario Bros.', 'The Legend of Zelda', 'Metroid', 'Mega Man', 'Castlevania', 'Contra', 'Final Fantasy', 'Punch-Out!!', 'Kirby\'s Adventure', 'DuckTales', 'Ninja Gaiden', 'Excitebike', 'Ice Climber', 'Kid Icarus'] },
  { platform: 'snes', label: 'libretro-database SNES Virtual Console DAT', url: `${RAW_BASE}Nintendo%20-%20Super%20Nintendo%20Entertainment%20System.dat`, format: 'dat', quota: 15, known: ['Super Mario World', 'The Legend of Zelda: A Link to the Past', 'Chrono Trigger', 'Super Metroid', 'Super Mario Kart', 'EarthBound', 'Donkey Kong Country', 'F-Zero', 'Mega Man X', 'Super Punch-Out!!', 'Kirby Super Star', 'Star Fox', 'Final Fantasy VI', 'Secret of Mana'] },
  { platform: 'sega-saturn', label: 'libretro-database Sega Saturn DAT', url: `${RAW_BASE}Sega%20-%20Saturn.dat`, format: 'dat', quota: 2, known: ['NiGHTS into Dreams...', 'Policenauts'] },
  { platform: 'neo-geo', label: 'libretro-database Neo Geo DAT', url: `${RAW_BASE}SNK%20-%20Neo%20Geo.dat`, format: 'dat', quota: 40, known: ['Metal Slug', 'Metal Slug 2', 'Metal Slug 3', 'The King of Fighters \'98', 'Samurai Shodown', 'Fatal Fury', 'Garou: Mark of the Wolves', 'Art of Fighting', 'Aero Fighters 2', '2020 Super Baseball'] },
  { platform: 'nintendo-ds', label: 'libretro-database Nintendo DS DAT', url: `${RAW_BASE}Nintendo%20-%20Nintendo%20DS.dat`, format: 'dat', quota: 80, known: [] },
  { platform: 'gamecube', label: 'libretro-database GameCube DAT', url: `${RAW_BASE}Nintendo%20-%20GameCube.dat`, format: 'dat', quota: 70, known: [] },
  { platform: 'nintendo-3ds', label: 'libretro-database Nintendo 3DS DAT', url: `${RAW_BASE}Nintendo%20-%20Nintendo%203DS.dat`, format: 'dat', quota: 70, known: [] },
  { platform: 'nintendo-switch', label: 'libretro-database Nintendo Switch DAT', url: `${RAW_BASE}Nintendo%20-%20Nintendo%20Switch.dat`, format: 'dat', quota: 80, known: [] },
  { platform: 'wii', label: 'libretro-database Nintendo Wii DAT', url: `${RAW_BASE}Nintendo%20-%20Wii.dat`, format: 'dat', quota: 40, known: [] },
  { platform: 'wii-u', label: 'libretro-database Nintendo Wii U DAT', url: `${RAW_BASE}Nintendo%20-%20Wii%20U.dat`, format: 'dat', quota: 20, known: [] }
];

function normalizeTitle(value) {
  return String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^the\s+/, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function baseTitle(value) {
  let title = String(value || '').replace(/\s*\[[^\]]*\]\s*/g, ' ').replace(/\s+/g, ' ').trim();
  let previous;
  do {
    previous = title;
    title = title.replace(/\s*\([^()]*\)\s*$/g, '').trim();
  } while (title !== previous);
  return title.replace(/\s+/g, ' ').trim();
}

function slugify(value) {
  return normalizeTitle(value).replace(/\s+/g, '-').slice(0, 60).replace(/-+$/g, '') || 'game';
}

function regionRank(region) {
  const value = String(region || '').toLowerCase();
  if (value.includes('usa') || value.includes('world') || value.includes('united states')) return 0;
  if (value.includes('europe') || value.includes('australia')) return 1;
  if (value.includes('japan')) return 2;
  return 3;
}

function regionFromIdlst(serial) {
  if (/^(SLUS|SCUS|SLUS_|SCUS_)/i.test(serial)) return 'USA';
  if (/^(SLES|SCES|SLED|SCED)/i.test(serial)) return 'Europe';
  if (/^(SLPS|SCPS|SLPM|SIPS|ESPM|SLPS_)/i.test(serial)) return 'Japan';
  return 'Unknown';
}

function parseDat(text) {
  const games = [];
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed === 'game (') {
      current = { name: null };
      continue;
    }
    if (!current) continue;
    if (trimmed === ')') {
      if (current.name) games.push(current);
      current = null;
      continue;
    }
    const quoted = trimmed.match(/^([a-z_]+)\s+"([^"]*)"/i);
    if (quoted) {
      const key = quoted[1].toLowerCase();
      if (key === 'name' && !current.name) current.name = quoted[2];
      else if (['developer', 'publisher', 'genre', 'description', 'region', 'serial'].includes(key) && current[key] === undefined) current[key] = quoted[2];
      continue;
    }
    const year = trimmed.match(/^releaseyear\s+(\d{4})/i);
    if (year && current.releaseyear === undefined) current.releaseyear = Number(year[1]);
  }
  return games;
}

function parseIdlst(text) {
  const entries = [];
  for (const line of text.split(/\r?\n/)) {
    const match = line.trim().match(/^([A-Za-z0-9-]+)\s+"(.+)"$/);
    if (match) entries.push({ serial: match[1], title: match[2] });
  }
  return entries;
}

function isExcludedTitle(value) {
  return /\b(demo|beta|prototype|proto|pirate|unl|aftermarket|hack|homebrew|test|sample|program|kiosk|rental|promo|bios|virtual console|switch online|e-reader|debug|unlicensed|non-game|applications?)\b/i.test(value);
}

function mapGenre(raw) {
  const out = new Set();
  const text = String(raw || '').toLowerCase();
  const rules = [
    [/role.?play|\brpg\b/, 'role-playing'],
    [/first.?person|fps/, 'first-person-shooter'],
    [/shoot.?em|shmup/, 'shoot-em-up'],
    [/shooter|shooting/, 'shooter'],
    [/platform/, 'platformer'],
    [/puzzle/, 'puzzle'],
    [/racing|driving|driving\/racing/, 'racing'],
    [/sport/, 'sports'],
    [/fight/, 'fighting'],
    [/strateg/, 'strategy'],
    [/simulat|management|building/, 'simulation'],
    [/adventure/, 'adventure'],
    [/action/, 'action'],
    [/arcade/, 'arcade'],
    [/music|rhythm/, 'music'],
    [/education/, 'education'],
    [/board|card|casino/, 'board-card'],
    [/party/, 'party'],
    [/puzzle|casual/, 'casual']
  ];
  for (const [regex, id] of rules) if (regex.test(text)) out.add(id);
  if (out.size === 0) out.add('unclassified');
  return [...out].slice(0, 4);
}

async function fetchText(url) {
  let lastError = null;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await fetch(url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(90_000),
        headers: { 'user-agent': 'AIGAMERIA-Archive-Expansion/2.0 (+https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive)' }
      });
      if (!response.ok) return { ok: false, status: response.status, error: `HTTP ${response.status}`, text: null };
      const text = await response.text();
      return { ok: true, status: response.status, error: null, text };
    } catch (error) {
      lastError = error.message;
      if (attempt === 1) await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
  return { ok: false, status: null, error: lastError || 'fetch failed', text: null };
}

function selectCandidates(candidates, quota, knownTitles) {
  const byNorm = new Map(candidates.map((candidate) => [candidate.norm, candidate]));
  const chosen = [];
  const used = new Set();
  for (const known of knownTitles) {
    const candidate = byNorm.get(normalizeTitle(known));
    if (candidate && !used.has(candidate.norm)) {
      chosen.push(candidate);
      used.add(candidate.norm);
    }
  }
  const rest = candidates.filter((candidate) => !used.has(candidate.norm)).sort((a, b) => a.title.localeCompare(b.title));
  const need = Math.max(0, quota - chosen.length);
  if (rest.length <= need) {
    for (const candidate of rest) {
      chosen.push(candidate);
      used.add(candidate.norm);
    }
  } else if (need > 0) {
    for (let index = 0; index < need; index += 1) {
      const position = need === 1 ? 0 : Math.floor((index * (rest.length - 1)) / (need - 1));
      const candidate = rest[position];
      if (candidate && !used.has(candidate.norm)) {
        chosen.push(candidate);
        used.add(candidate.norm);
      }
    }
    for (const candidate of rest) {
      if (chosen.length >= quota) break;
      if (!used.has(candidate.norm)) {
        chosen.push(candidate);
        used.add(candidate.norm);
      }
    }
  }
  return chosen.slice(0, quota);
}

function executionStatusForExisting(game) {
  const statuses = game.web_ports.map((port) => port.verification_status);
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

function enrichExisting(game) {
  const statuses = game.web_ports.map((port) => port.verification_status);
  const assets = unique(game.web_ports.flatMap((port) => port.asset_requirements || []));
  const controllers = unique(game.web_ports.flatMap((port) => port.controller_support || []));
  const repos = unique(game.web_ports.map((port) => port.source_repository).filter(Boolean));
  const evidence = unique(game.web_ports.map((port) => port.test_report).filter(Boolean));
  const issues = unique(game.web_ports.flatMap((port) => port.known_issues || []));
  const dates = game.web_ports.map((port) => port.last_verified).filter(Boolean).sort();
  return {
    ...game,
    description: game.description ?? null,
    cover_image_source: game.cover_image_source ?? null,
    gameplay_screenshot_sources: game.gameplay_screenshot_sources ?? [],
    graphics_type: game.graphics_type ?? EXISTING_GRAPHICS[game.id] ?? null,
    graphics_type_source: game.graphics_type_source ?? (EXISTING_GRAPHICS[game.id] ? 'curated' : 'unknown'),
    execution_status: game.execution_status ?? executionStatusForExisting(game),
    emulator_requirements: game.emulator_requirements ?? game.web_ports.map((port) => ({ name: port.name, engine: port.engine ?? null, emulator_id: port.emulator_id ?? null, core_id: port.core_id ?? null, status: port.verification_status })),
    required_user_assets: game.required_user_assets ?? assets,
    bios_requirements: game.bios_requirements ?? [],
    supported_file_formats: game.supported_file_formats ?? [],
    controller_support: game.controller_support ?? controllers,
    save_support: game.save_support ?? null,
    browser_compatibility: game.browser_compatibility ?? null,
    source_repositories: game.source_repositories ?? repos,
    license_information: game.license_information ?? { game: game.legal_status, web_ports: unique(game.web_ports.map((port) => port.license).filter(Boolean)), metadata_source: 'curated baseline' },
    verification_date: game.verification_date ?? (dates.length ? dates[dates.length - 1] : null),
    verification_evidence: game.verification_evidence ?? evidence,
    known_issues: game.known_issues ?? issues,
    metadata_source: game.metadata_source ?? 'curated baseline',
    source_refs: game.source_refs ?? []
  };
}

function makeWebPort(platform, entry, sourceLabel) {
  const route = ROUTES[platform];
  if (route && route.type === 'emulator') {
    return {
      name: route.label,
      platform,
      source_url: route.homepage,
      source_repository: route.repo,
      source_metadata_url: entry.sourceUrl,
      technology: ['WebAssembly', 'JavaScript'],
      engine: `RetroArch WASM core: ${route.core_id}`,
      launch_url: null,
      launch_method: 'external',
      iframe_supported: null,
      controller_support: ['keyboard', 'gamepad'],
      keyboard_support: true,
      gamepad_support: true,
      touch_support: true,
      fullscreen_supported: true,
      mobile_support: null,
      desktop_support: true,
      requires_internet: true,
      license: route.license,
      legal_status: 'UNVERIFIED',
      asset_requirements: route.assets,
      verification_status: 'NEEDS_USER_ASSETS',
      last_verified: null,
      known_issues: [
        'Generic emulator route only; this specific title has not been verified in Playwright.',
        'The user must supply legally obtained game files; no ROM, ISO or BIOS is included.'
      ],
      test_report: null,
      web_port_release_year: null,
      emulator_id: route.emulator_id,
      core_id: route.core_id,
      compatibility_status: 'NEEDS_COMPATIBILITY_TEST',
      notes: [sourceLabel, `Metadata source: ${entry.sourceUrl}`, 'Browser route requires the user to load their own files into the emulator.']
    };
  }
  return {
    name: 'No verified browser route (research only)',
    platform,
    source_url: entry.sourceUrl,
    source_repository: 'https://github.com/libretro/libretro-database',
    source_metadata_url: entry.sourceUrl,
    technology: [],
    engine: null,
    launch_url: null,
    launch_method: 'external',
    iframe_supported: null,
    controller_support: [],
    keyboard_support: null,
    gamepad_support: null,
    touch_support: null,
    fullscreen_supported: null,
    mobile_support: null,
    desktop_support: null,
    requires_internet: false,
    license: 'CC-BY-SA-4.0 (metadata source only; no browser port verified)',
    legal_status: 'UNVERIFIED',
    asset_requirements: ['No verified browser-compatible runtime for this console; research only. No ROM/BIOS is included.'],
    verification_status: 'RESEARCH_ONLY',
    last_verified: null,
    known_issues: ['No verified general browser/WASM emulator or port for this console was confirmed in this review.'],
    test_report: null,
    web_port_release_year: null,
    emulator_id: null,
    core_id: null,
    compatibility_status: 'RESEARCH_ONLY',
    notes: [sourceLabel, `Metadata source: ${entry.sourceUrl}`, 'Cataloged for console coverage; not counted as a browser-playable route.']
  };
}

function makeGameRecord(group, usedIds, existingPlatforms) {
  const entries = [...group.entries].sort((a, b) => {
    if (a.year && b.year && a.year !== b.year) return a.year - b.year;
    if (a.year && !b.year) return -1;
    if (!a.year && b.year) return 1;
    return PLATFORM_PRIORITY.indexOf(a.platform) - PLATFORM_PRIORITY.indexOf(b.platform);
  });
  const original = entries[0];
  const prefix = PLATFORM_PREFIX[original.platform] || 'game';
  let id = `${prefix}-${slugify(group.title)}`;
  let suffix = 2;
  while (usedIds.has(id)) {
    id = `${prefix}-${slugify(group.title)}-${suffix}`;
    suffix += 1;
  }
  usedIds.add(id);

  const platformEntries = new Map();
  for (const entry of entries) {
    if (!platformEntries.has(entry.platform)) platformEntries.set(entry.platform, entry);
  }
  const platformReleases = [...platformEntries.values()].map((entry) => ({
    platform: entry.platform,
    release_year: entry.year ?? null,
    is_original: entry.platform === original.platform,
    region: entry.region ?? null,
    notes: `Source: ${entry.sourceLabel}`
  }));

  const webPorts = [...platformEntries.values()].map((entry) => makeWebPort(entry.platform, entry, entry.sourceLabel));
  const executionStatus = webPorts.some((port) => port.verification_status === 'NEEDS_USER_ASSETS') ? 'NEEDS_USER_ASSETS' : 'RESEARCH_ONLY';
  const graphicsValues = unique(entries.map((entry) => ROUTES[entry.platform]?.graphics ?? RESEARCH_ROUTE.graphics).filter(Boolean));
  const graphicsType = graphicsValues.length === 1 ? graphicsValues[0] : '2D/3D';
  const genres = unique(entries.flatMap((entry) => mapGenre(entry.genreRaw)));
  const developer = entries.map((entry) => entry.developer).find(Boolean) ?? null;
  const publisher = entries.map((entry) => entry.publisher).find(Boolean) ?? null;
  const description = entries.map((entry) => entry.description).find(Boolean) ?? null;
  const assets = unique(webPorts.filter((port) => port.verification_status === 'NEEDS_USER_ASSETS').flatMap((port) => port.asset_requirements));
  const bios = unique(entries.flatMap((entry) => ROUTES[entry.platform]?.bios || []));
  const formats = unique(entries.flatMap((entry) => ROUTES[entry.platform]?.formats || []));
  const emulatorRequirements = webPorts.filter((port) => port.emulator_id).map((port) => ({ platform: port.platform, emulator_id: port.emulator_id, core_id: port.core_id, execution_status: 'NEEDS_USER_ASSETS', compatibility_status: 'NEEDS_COMPATIBILITY_TEST' }));
  const repos = unique(['https://github.com/libretro/libretro-database', ...webPorts.map((port) => port.source_repository).filter(Boolean)]);
  const knownIssues = unique(webPorts.flatMap((port) => port.known_issues));
  const sourceRefs = entries.map((entry) => ({ platform: entry.platform, source_url: entry.sourceUrl, source_label: entry.sourceLabel, source_title: entry.sourceTitle, serial: entry.serial ?? null }));

  return {
    id,
    title: group.title,
    aliases: [],
    developer,
    publisher,
    original_release_year: original.year ?? null,
    genre: genres,
    original_platform: original.platform,
    platform_releases: platformReleases,
    web_ports: webPorts,
    artwork: [],
    legal_status: 'UNVERIFIED',
    notes: [
      'Cataloged from libretro-database metadata (CC-BY-SA-4.0); no ROM, BIOS or game image is included.',
      'Original platform is selected from the earliest known release year in the available metadata; unknown first-release order may differ.',
      `Graphics type uses the platform default (${graphicsType}); individual titles may differ.`
    ],
    description,
    cover_image_source: null,
    gameplay_screenshot_sources: [],
    graphics_type: graphicsType,
    graphics_type_source: 'platform_default',
    execution_status: executionStatus,
    emulator_requirements: emulatorRequirements,
    required_user_assets: assets,
    bios_requirements: bios,
    supported_file_formats: formats,
    controller_support: executionStatus === 'NEEDS_USER_ASSETS' ? ['keyboard', 'gamepad'] : [],
    save_support: executionStatus === 'NEEDS_USER_ASSETS' ? 'Core dependent; not individually tested' : 'No verified browser save support',
    browser_compatibility: executionStatus === 'NEEDS_USER_ASSETS' ? 'EmulatorJS/RetroArch WASM; not tested per game or per browser' : 'No verified browser route',
    source_repositories: repos,
    license_information: {
      metadata_source: 'CC-BY-SA-4.0 (libretro-database)',
      game_data: 'UNVERIFIED',
      runtime: executionStatus === 'NEEDS_USER_ASSETS' ? 'EmulatorJS: GPL-3.0; core license UNVERIFIED' : 'No verified browser runtime; research only'
    },
    verification_date: null,
    verification_evidence: [entries[0].sourceUrl],
    known_issues: knownIssues,
    metadata_source: unique(entries.map((entry) => entry.sourceLabel)).join('; '),
    source_refs: sourceRefs
  };
}

const [gamesData, platformsData, genresData, sourcesData, emulatorsData, coresData] = await Promise.all([
  readJson('catalog/games.json'), readJson('catalog/platforms.json'), readJson('catalog/genres.json'), readJson('catalog/sources.json'), readJson('catalog/emulators.json'), readJson('catalog/cores.json')
]);

const existingGames = gamesData.games.map(enrichExisting);
const existingPlatforms = new Set(platformsData.platforms.map((platform) => platform.id));
const platforms = [...platformsData.platforms];
for (const platform of NEW_PLATFORMS) if (!existingPlatforms.has(platform.id)) platforms.push(platform);
const platformIdSet = new Set(platforms.map((platform) => platform.id));

const genres = [...genresData.genres];
const genreIdSet = new Set(genres.map((genre) => genre.id));
for (const genre of NEW_GENRES) if (!genreIdSet.has(genre.id)) genres.push(genre);

const sources = [...sourcesData.sources];
const sourceIdSet = new Set(sources.map((source) => source.id));
for (const source of NEW_SOURCES) if (!sourceIdSet.has(source.id)) sources.push(source);

const existingTitles = new Set(existingGames.flatMap((game) => [game.title, ...(game.aliases || [])].map(normalizeTitle)));
const usedIds = new Set(existingGames.map((game) => game.id));
const fetchLog = [];
const allCandidates = [];
const expansionComplete = existingGames.length >= 1000;
if (expansionComplete) {
  fetchLog.push({ platform: 'all', label: 'Expansion threshold reached (1000+ unique games); source fetch skipped to keep runs idempotent', url: null, ok: true, status: null, parsed: 0, unique: 0, skipped_existing: existingGames.length, selected: 0 });
  console.log(`EXPANSION_SKIPPED existing=${existingGames.length} threshold=1000`);
}

for (const config of (expansionComplete ? [] : SOURCE_CONFIGS)) {
  const response = await fetchText(config.url);
  if (!response.ok) {
    fetchLog.push({ platform: config.platform, label: config.label, url: config.url, ok: false, status: response.status, error: response.error, parsed: 0, selected: 0 });
    console.error(`SOURCE_FAIL ${config.platform}: ${response.error}`);
    continue;
  }
  const parsed = config.format === 'idlst' ? parseIdlst(response.text) : parseDat(response.text);
  const byNorm = new Map();
  let skippedExisting = 0;
  for (const entry of parsed) {
    if (config.format === 'dat' && (isExcludedTitle(entry.name) || !entry.name)) continue;
    const title = baseTitle(config.format === 'dat' ? entry.name : entry.title);
    if (!title) continue;
    const norm = normalizeTitle(title);
    if (!norm || existingTitles.has(norm)) {
      if (existingTitles.has(norm)) skippedExisting += 1;
      continue;
    }
    const region = config.format === 'idlst' ? regionFromIdlst(entry.serial) : (entry.region || 'Unknown');
    let year = entry.releaseyear ? Number(entry.releaseyear) : null;
    if (year && (year < 1950 || year > 2026)) year = null;
    const candidate = {
      platform: config.platform,
      title,
      norm,
      sourceTitle: config.format === 'dat' ? entry.name : entry.title,
      sourceLabel: config.label,
      sourceUrl: config.url,
      developer: entry.developer ?? null,
      publisher: entry.publisher ?? null,
      year,
      genreRaw: entry.genre ?? null,
      description: entry.description ?? null,
      region,
      serial: entry.serial ?? null
    };
    const old = byNorm.get(norm);
    if (!old) byNorm.set(norm, candidate);
    else if (regionRank(region) < regionRank(old.region)) byNorm.set(norm, { ...candidate, developer: candidate.developer ?? old.developer, publisher: candidate.publisher ?? old.publisher, description: candidate.description ?? old.description, year: candidate.year ?? old.year });
    else byNorm.set(norm, { ...old, developer: old.developer ?? candidate.developer, publisher: old.publisher ?? candidate.publisher, description: old.description ?? candidate.description, year: old.year ?? candidate.year });
  }
  const candidates = [...byNorm.values()];
  const selected = selectCandidates(candidates, config.quota, config.known || []);
  allCandidates.push(...selected);
  fetchLog.push({ platform: config.platform, label: config.label, url: config.url, ok: true, status: response.status, parsed: parsed.length, unique: candidates.length, skipped_existing: skippedExisting, selected: selected.length });
  console.log(`SOURCE_OK ${config.platform}: parsed=${parsed.length} unique=${candidates.length} skipped_existing=${skippedExisting} selected=${selected.length}`);
}

const grouped = new Map();
for (const candidate of allCandidates) {
  if (!grouped.has(candidate.norm)) grouped.set(candidate.norm, { norm: candidate.norm, title: candidate.title, entries: [] });
  grouped.get(candidate.norm).entries.push(candidate);
}

const newGames = [];
for (const group of [...grouped.values()].sort((a, b) => a.title.localeCompare(b.title))) {
  newGames.push(makeGameRecord(group, usedIds, platformIdSet));
}

const allGames = [...existingGames, ...newGames];
const expansionSummary = {
  generated_at: today,
  baseline_games: 48,
  total_games: allGames.length,
  added_games: Math.max(0, allGames.length - 48),
  expansion_threshold_reached: expansionComplete,
  new_platforms: NEW_PLATFORMS.map((platform) => platform.id),
  new_genres: NEW_GENRES.map((genre) => genre.id),
  new_sources: NEW_SOURCES.map((source) => source.id),
  source_fetch_log: fetchLog,
  emulator_count: emulatorsData.emulators.length,
  core_count: coresData.cores.length
};

await writeJson('catalog/games.json', { schema_version: '1.0.0', description: 'Canonical game records. One record is one game; alternate console releases live in platform_releases and alternate browser implementations live in web_ports. Unknown facts are null. verification_status is overwritten only from real Playwright test results; see validation/probes.json and validation/reports/. Extended fields are additive for backward compatibility.', games: allGames });
await writeJson('catalog/platforms.json', { schema_version: '1.0.0', description: platformsData.description, platforms });
await writeJson('catalog/genres.json', { schema_version: '1.0.0', genres });
await writeJson('catalog/sources.json', { schema_version: sourcesData.schema_version || '1.0.0', reviewed_at: today, description: sourcesData.description, sources });
await writeJson('validation/expansion-summary.json', expansionSummary);

console.log(JSON.stringify({ baseline_games: 48, added_games: newGames.length, total_games: allGames.length, platforms: platforms.length, genres: genres.length, sources: sources.length, expansion_summary: 'validation/expansion-summary.json' }, null, 2));
