// Applies the INXANITY Games acquisition payload to the AIGAMERIA HTML5 &
// WASM Game Archive catalog without touching any existing archive game:
//   - platform_additions and genre_additions are appended only when their ids
//     are new;
//   - every game_additions record is appended as a new game;
//   - every game_merges record only appends aliases, web_ports and notes to
//     the existing archive game (every other field is compared before/after);
//   - sources.json gains the INXANITY Games source with license_status UNCLEAR;
//   - every added port keeps license UNVERIFIED and legal_status UNVERIFIED;
//   - a relative test_report is rewritten to the real public evidence URL.
//
// Run with: node scripts/inxanity-import.mjs
// Verify only the catalog already on disk: node scripts/inxanity-import.mjs --verify-only

import { readJson, writeJson, writeText, todayUTC, nowISO, normalizeUrl } from './lib.mjs';
import {
  computeMetrics,
  VERIFICATION_STATUSES,
  LEGAL_STATUSES,
  launchMethods,
  browserTracks
} from './catalog-metrics.mjs';

const PAYLOAD_FILE = 'incoming/inxanity-payload.json';
const EVIDENCE_URL =
  'https://github.com/pedrammokarrami/aigameria-v5.01/blob/main/apps/web/game-library/inxanity/evidence.json';
const SOURCE_ID = 'inxanity-games';
const REPORT_SCHEMA = 'aigameria.archive-inxanity-import/1';
const EXPECTED = {
  inxanity_titles: 306,
  game_additions: 284,
  game_merges: 22,
  platform_additions: 2,
  genre_additions: 10,
  evidence_playable_rows: 214
};
const verifyOnly = process.argv.includes('--verify-only');
// The probe-verified expansion games (Catch The Cat and the channingbreeze/games
// collection) are registered in the same catalog by scripts/inxanity-expansion-import.mjs;
// see validation/inxanity-expansion.json.
const EXPANSION_GAMES = 35;

const clone = (value) => JSON.parse(JSON.stringify(value));
const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const array = (value) => (Array.isArray(value) ? value : []);
const isKebabId = (value) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const isPublicUrl = (value) => typeof value === 'string' && /^https?:\/\//i.test(value.trim());

function sourceRecord() {
  return {
    id: SOURCE_ID,
    name: 'INXANITY Games',
    url: 'https://www.inxanitylabs.com/games',
    repository: null,
    kind: 'game_portal',
    license: null,
    license_status: 'UNCLEAR',
    reviewed_at: '2026-12-21',
    covers: [
      '306 browser games catalogued by INXANITY Games (PC, PS2, PSP, Mobile and Multiplayer categories)'
    ],
    runs_in_browser: true,
    technology: ['HTML5', 'JavaScript', 'WebAssembly', 'WebGL'],
    official_game_source: false,
    iframe_or_page:
      'INXANITY links to fan ports and web builds made and hosted by their creators; this archive records the links only.',
    asset_requirements: [
      'Some ports need the game files the player already owns; no ROM, ISO, BIOS or game asset is bundled by this archive.'
    ],
    suitable_for_aigameria: 'external_link_only',
    notes:
      'INXANITY Games publishes no per-port licence, so every INXANITY web port keeps license UNVERIFIED and legal_status UNVERIFIED. The archive copies no game code or asset, only the source link and its public description.'
  };
}

// A port added to the archive keeps the INXANITY licence status (UNVERIFIED)
// and points its test report at the real evidence file in AIGAMERIA, never at
// a relative path that does not exist in the Archive repository.
function preparePort(port, origin) {
  const next = clone(port);
  next.license = 'UNVERIFIED';
  next.legal_status = 'UNVERIFIED';
  const report = text(next.test_report);
  if (report && !/^https?:\/\//i.test(report) && report.includes('inxanity/evidence.json')) {
    next.test_report = EVIDENCE_URL;
  }
  next.known_issues = array(next.known_issues).map(text).filter(Boolean);
  next.notes = array(next.notes).map(text).filter(Boolean);
  next.asset_requirements = array(next.asset_requirements).map(text).filter(Boolean);
  next.controller_support = array(next.controller_support).map(text).filter(Boolean);
  next.technology = array(next.technology).map(text).filter(Boolean);
  if (next.launch_url === undefined) next.launch_url = null;
  if (next.test_report === undefined) next.test_report = null;
  if (next.last_verified === undefined) next.last_verified = null;
  if (!next.notes.length) next.notes = [`Imported from INXANITY Games (${origin}).`];
  return next;
}

function addedPortProblems(prefix, port) {
  const problems = [];
  if (port.license !== 'UNVERIFIED') problems.push(`${prefix}: license is not UNVERIFIED`);
  if (port.legal_status !== 'UNVERIFIED') problems.push(`${prefix}: legal_status is not UNVERIFIED`);
  if (!launchMethods.includes(port.launch_method)) problems.push(`${prefix}: invalid launch_method`);
  if (!VERIFICATION_STATUSES.includes(port.verification_status)) {
    problems.push(`${prefix}: invalid verification_status`);
  }
  if (text(port.test_report) && !isPublicUrl(port.test_report) && !/^validation\//.test(text(port.test_report))) {
    problems.push(`${prefix}: test_report is not a public URL`);
  }
  if (['PLAYABLE', 'PARTIALLY_PLAYABLE'].includes(port.verification_status)) {
    if (!port.launch_url || !port.last_verified || !port.test_report) {
      problems.push(`${prefix}: tested status lost its launch/verified/report fields`);
    }
  }
  if (port.verification_status === 'EXTERNAL_ONLY' && (!port.launch_url || port.launch_method !== 'external')) {
    problems.push(`${prefix}: EXTERNAL_ONLY must keep an external launch_url`);
  }
  return problems;
}

function uniqueStrings(values) {
  return [...new Set(values.filter(Boolean))];
}

// The one place a real probe result changes a port: only the URL the probe
// opened is upgraded, and only to the verdict it measured. The record comes
// from the saved INXANITY evidence file; every other port is left untouched.
function applyEvidenceToPort(port, record, verifiedFallback) {
  if (!record || !text(record.url)) return port;
  const tested = text(record.url);
  if (tested !== text(port.launch_url) && tested !== text(port.source_url)) return port;
  const verifiedAt = text(record.at) || text(verifiedFallback);
  const verdict = text(record.verdict).toUpperCase();
  const reason = text(record.reason);
  const limitations = array(record.limitations).map(text).filter(Boolean);
  if (verdict === 'PLAYABLE' || verdict === 'PARTIALLY_PLAYABLE') {
    const notes =
      verdict === 'PLAYABLE'
        ? []
        : [`Probe note: ${reason || 'the frame rendered the game, but not every check passed.'}`];
    return {
      ...port,
      launch_url: tested,
      verification_status: verdict,
      iframe_supported: record.iframe_supported === true ? true : record.iframe_supported === false ? false : true,
      last_verified: verifiedAt || port.last_verified || null,
      test_report: EVIDENCE_URL,
      known_issues: uniqueStrings([...array(port.known_issues), ...notes, ...limitations])
    };
  }
  if (verdict === 'BROKEN' || verdict === 'FAILED') {
    return {
      ...port,
      verification_status: 'BROKEN',
      last_verified: verifiedAt || port.last_verified || null,
      test_report: EVIDENCE_URL,
      known_issues: uniqueStrings([
        ...array(port.known_issues),
        `Playwright probe failed: ${reason || 'the page did not play inside AIGAMERIA'}`
      ])
    };
  }
  if (verdict === 'EXTERNAL_ONLY') {
    return {
      ...port,
      verification_status: 'EXTERNAL_ONLY',
      launch_url: tested,
      launch_method: 'external',
      iframe_supported: record.iframe_supported === false ? false : port.iframe_supported,
      last_verified: verifiedAt || port.last_verified || null,
      test_report: EVIDENCE_URL,
      known_issues: uniqueStrings([
        ...array(port.known_issues),
        `Frame probe: ${reason || 'the game did not render inside a frame of AIGAMERIA'}`
      ])
    };
  }
  if (verdict === 'NEEDS_ASSETS') {
    return {
      ...port,
      verification_status: 'NEEDS_ASSETS',
      last_verified: verifiedAt || port.last_verified || null,
      test_report: EVIDENCE_URL,
      asset_requirements: array(port.asset_requirements).length
        ? port.asset_requirements
        : ['The game files from the copy you own.'],
      known_issues: uniqueStrings([
        ...array(port.known_issues),
        `Playwright probe: ${reason || 'the port asks for the game files before it plays.'}`
      ])
    };
  }
  if (verdict === 'UNAVAILABLE') {
    return {
      ...port,
      launch_url: null,
      verification_status: 'UNAVAILABLE',
      iframe_supported: null,
      last_verified: verifiedAt || port.last_verified || null,
      test_report: EVIDENCE_URL,
      known_issues: uniqueStrings([
        ...array(port.known_issues),
        `Playwright probe: ${reason || 'the source is unavailable.'}`
      ])
    };
  }
  return port;
}

async function persistedCatalogProblems(payload) {
  const problems = [];
  let gamesData;
  let platformsData;
  let genresData;
  let sourcesData;
  try {
    [gamesData, platformsData, genresData, sourcesData] = await Promise.all([
      readJson('catalog/games.json'),
      readJson('catalog/platforms.json'),
      readJson('catalog/genres.json'),
      readJson('catalog/sources.json')
    ]);
  } catch (error) {
    return { problems: [`catalog files could not be read from disk: ${error.message}`], games: [], platforms: [], genres: [], sources: [], titles: [], duplicates: [] };
  }
  const games = array(gamesData.games);
  const platforms = array(platformsData.platforms);
  const genres = array(genresData.genres);
  const sources = array(sourcesData.sources);
  const gameById = new Map();
  const duplicates = [];
  for (const game of games) {
    const id = text(game.id);
    if (gameById.has(id)) duplicates.push(id);
    gameById.set(id, game);
  }
  if (duplicates.length) problems.push(`duplicate game ids on disk: ${duplicates.join(', ')}`);
  if (games.length !== 48 + EXPECTED.game_additions + EXPANSION_GAMES) {
    problems.push(`catalog/games.json has ${games.length} games on disk; expected ${48 + EXPECTED.game_additions + EXPANSION_GAMES}`);
  }
  if (platforms.length !== 38 + EXPECTED.platform_additions) {
    problems.push(`catalog/platforms.json has ${platforms.length} platforms on disk; expected ${38 + EXPECTED.platform_additions}`);
  }
  if (genres.length !== 25 + EXPECTED.genre_additions) {
    problems.push(`catalog/genres.json has ${genres.length} genres on disk; expected ${25 + EXPECTED.genre_additions}`);
  }
  if (!sources.some((source) => source.id === SOURCE_ID)) {
    problems.push(`catalog/sources.json has no ${SOURCE_ID} source on disk`);
  }
  const platformIds = new Set(platforms.map((platform) => text(platform.id)));
  const genreIds = new Set(genres.map((genre) => text(genre.id)));
  for (const platform of array(payload.platform_additions)) {
    if (!platformIds.has(text(platform.id))) problems.push(`platform addition ${platform.id} is not on disk`);
  }
  for (const genre of array(payload.genre_additions)) {
    if (!genreIds.has(text(genre.id))) problems.push(`genre addition ${genre.id} is not on disk`);
  }
  for (const platform of platforms) {
    if (!browserTracks.includes(platform.browser_track)) {
      problems.push(`platform ${platform.id} has invalid browser_track on disk`);
    }
  }
  for (const game of games) {
    for (const [index, port] of array(game.web_ports).entries()) {
      if (!VERIFICATION_STATUSES.includes(port.verification_status)) {
        problems.push(`${game.id} web_ports[${index}] has invalid verification_status on disk`);
      }
      if (!LEGAL_STATUSES.includes(port.legal_status)) {
        problems.push(`${game.id} web_ports[${index}] has invalid legal_status on disk`);
      }
    }
  }

  const titles = [];

  for (const game of array(payload.game_additions)) {
    const id = text(game.id);
    const onDisk = gameById.get(id);
    if (!onDisk) {
      problems.push(`new INXANITY game ${id} is not on disk`);
      continue;
    }
    if (text(onDisk.title) !== text(game.title)) problems.push(`new game ${id} title differs on disk`);
    if (onDisk.legal_status !== 'UNVERIFIED') problems.push(`new game ${id} legal_status is not UNVERIFIED on disk`);
    for (const [index, port] of array(onDisk.web_ports).entries()) {
      for (const problem of addedPortProblems(`${id} web_ports[${index}]`, port)) problems.push(problem);
    }
    titles.push({ id, title: text(onDisk.title), kind: 'new', ports: array(onDisk.web_ports).length });
  }

  for (const merge of array(payload.game_merges)) {
    const id = text(merge.game_id);
    const onDisk = gameById.get(id);
    if (!onDisk) {
      problems.push(`merged archive game ${id} is not on disk`);
      continue;
    }
    titles.push({ id, title: text(onDisk.title), kind: 'merged', ports_added: 0 });
  }

  const uniqueTitles = new Set(titles.map((one) => one.id));
  if (titles.length !== EXPECTED.inxanity_titles) {
    problems.push(`only ${titles.length} of ${EXPECTED.inxanity_titles} INXANITY titles are on disk`);
  }
  if (uniqueTitles.size !== EXPECTED.inxanity_titles) {
    problems.push(`INXANITY title ids are not unique on disk (${uniqueTitles.size})`);
  }
  return { problems, games, platforms, genres, sources, titles, duplicates };
}

const payload = await readJson(PAYLOAD_FILE);
const payloadProblems = [];
const payloadAdditions = array(payload.game_additions);
const payloadMerges = array(payload.game_merges);
const payloadPlatforms = array(payload.platform_additions);
const payloadGenres = array(payload.genre_additions);
if (payloadAdditions.length !== EXPECTED.game_additions) {
  payloadProblems.push(`payload has ${payloadAdditions.length} game_additions; expected ${EXPECTED.game_additions}`);
}
if (payloadMerges.length !== EXPECTED.game_merges) {
  payloadProblems.push(`payload has ${payloadMerges.length} game_merges; expected ${EXPECTED.game_merges}`);
}
if (payloadPlatforms.length !== EXPECTED.platform_additions) {
  payloadProblems.push(`payload has ${payloadPlatforms.length} platform_additions; expected ${EXPECTED.platform_additions}`);
}
if (payloadGenres.length !== EXPECTED.genre_additions) {
  payloadProblems.push(`payload has ${payloadGenres.length} genre_additions; expected ${EXPECTED.genre_additions}`);
}
if (payloadAdditions.length + payloadMerges.length !== EXPECTED.inxanity_titles) {
  payloadProblems.push(
    `payload represents ${payloadAdditions.length + payloadMerges.length} INXANITY titles; expected ${EXPECTED.inxanity_titles}`
  );
}
for (const game of payloadAdditions) {
  if (!isKebabId(text(game.id))) payloadProblems.push(`game addition id is not kebab-case: ${game.id}`);
}
if (payloadProblems.length) {
  for (const problem of payloadProblems) console.error(`PROBLEM: ${problem}`);
  throw new Error(`INXANITY payload is not the expected acquisition (${payloadProblems.length} problem(s))`);
}

const precheck = await persistedCatalogProblems(payload);
if (verifyOnly) {
  const result = precheck;
  if (result.problems.length) {
    for (const problem of result.problems) console.error(`PROBLEM: ${problem}`);
    throw new Error(`persisted INXANITY import check FAILED (${result.problems.length} problem(s))`);
  }
  console.log(
    JSON.stringify(
      {
        status: 'PASS',
        checked_on_disk: true,
        inxanity_titles: result.titles.length,
        archive_games: result.games.length,
        archive_platforms: result.platforms.length,
        archive_genres: result.genres.length,
        archive_sources: result.sources.length
      },
      null,
      2
    )
  );
  process.exit(0);
}

// A later workflow run on the same branch must not apply the payload twice:
// when all 306 titles are already persisted and clean on disk, nothing changes.
if (precheck.problems.length === 0 && precheck.games.length === 48 + EXPECTED.game_additions + EXPANSION_GAMES) {
  console.log(
    JSON.stringify(
      {
        status: 'PASS',
        already_imported: true,
        inxanity_titles: precheck.titles.length,
        archive_games: precheck.games.length,
        archive_platforms: precheck.platforms.length,
        archive_genres: precheck.genres.length,
        archive_sources: precheck.sources.length
      },
      null,
      2
    )
  );
  process.exit(0);
}

const [gamesData, platformsData, genresData, sourcesData] = await Promise.all([
  readJson('catalog/games.json'),
  readJson('catalog/platforms.json'),
  readJson('catalog/genres.json'),
  readJson('catalog/sources.json')
]);
const games = array(gamesData.games).map(clone);
const platforms = array(platformsData.platforms).map(clone);
const genres = array(genresData.genres).map(clone);
const sources = array(sourcesData.sources).map(clone);
const before = {
  games: games.length,
  platforms: platforms.length,
  genres: genres.length,
  sources: sources.length
};

const errors = [];
const evidenceErrors = [];
const platformIds = new Set(platforms.map((platform) => text(platform.id)));
const genreIds = new Set(genres.map((genre) => text(genre.id)));
const gameById = new Map(games.map((game) => [text(game.id), game]));

// Apply the saved real probe evidence to the existing archive games first:
// only a port whose exact URL the probe opened changes its verification
// fields, the same way Console TV applies the evidence. An existing archive
// game is never replaced and its licence fields stay as recorded.
const evidenceGames = (payload.evidence && payload.evidence.games) || {};
const evidenceFallbackAt = text(payload.evidence && payload.evidence.at) || text(payload.generated_at) || todayUTC();
const evidenceUpdates = [];
for (const game of games) {
  const record = evidenceGames[text(game.id)];
  if (!record) continue;
  game.web_ports = array(game.web_ports).map((port) => {
    const next = applyEvidenceToPort(clone(port), record, evidenceFallbackAt);
    if (JSON.stringify(next) !== JSON.stringify(port)) {
      evidenceUpdates.push({
        game_id: text(game.id),
        port_name: text(port.name),
        url: text(record.url),
        before: text(port.verification_status),
        after: text(next.verification_status)
      });
    }
    return next;
  });
}

for (const addition of payloadPlatforms) {
  const id = text(addition.id);
  if (!id) {
    errors.push('a platform addition has no id');
    continue;
  }
  if (platformIds.has(id)) {
    errors.push(`platform addition ${id} already exists in the Archive`);
    continue;
  }
  const platform = clone(addition);
  delete platform.stats;
  platforms.push(platform);
  platformIds.add(id);
}

for (const addition of payloadGenres) {
  const id = text(addition.id);
  if (!id) {
    errors.push('a genre addition has no id');
    continue;
  }
  if (genreIds.has(id)) {
    errors.push(`genre addition ${id} already exists in the Archive`);
    continue;
  }
  genres.push({ id, name: text(addition.name) || id });
  genreIds.add(id);
}

if (!sources.some((source) => source.id === SOURCE_ID)) {
  sources.push(sourceRecord());
}

const mergeReports = [];
const addedPorts = [];

for (const merge of payloadMerges) {
  const id = text(merge.game_id);
  const game = gameById.get(id);
  if (!game) {
    errors.push(`merge ${id} targets a game the Archive does not have`);
    continue;
  }
  const beforeSnapshot = clone(game);
  let addedAliases = 0;
  const addedPortIndexes = [];
  const seenUrls = new Set(
    array(game.web_ports)
      .flatMap((port) => [normalizeUrl(port.launch_url), normalizeUrl(port.source_url)])
      .filter(Boolean)
  );
  for (const alias of array(merge.aliases)) {
    const one = text(alias);
    if (!one) continue;
    const lower = one.toLowerCase();
    if (lower === text(game.title).toLowerCase() || lower === text(game.id).toLowerCase()) continue;
    if (array(game.aliases).some((seen) => text(seen).toLowerCase() === lower)) continue;
    game.aliases = array(game.aliases);
    game.aliases.push(one);
    addedAliases += 1;
  }
  for (const port of array(merge.web_ports)) {
    const urls = [normalizeUrl(port.launch_url), normalizeUrl(port.source_url)].filter(Boolean);
    if (urls.some((url) => seenUrls.has(url))) continue;
    game.web_ports = array(game.web_ports);
    const prepared = preparePort(port, `https://www.inxanitylabs.com/games/${merge.slug || id}`);
    addedPortIndexes.push(game.web_ports.length);
    game.web_ports.push(prepared);
    urls.forEach((url) => seenUrls.add(url));
    addedPorts.push({ game_id: id, port: prepared, added_to: 'merge' });
  }
  game.notes = array(game.notes);
  for (const note of array(merge.notes)) {
    const one = text(note);
    if (one && !game.notes.includes(one)) game.notes.push(one);
  }
  for (const key of Object.keys(beforeSnapshot)) {
    if (['aliases', 'web_ports', 'notes'].includes(key)) continue;
    if (JSON.stringify(beforeSnapshot[key]) !== JSON.stringify(game[key])) {
      errors.push(`merge ${id} overwrote the existing field ${key}`);
    }
  }
  mergeReports.push({
    game_id: id,
    slug: text(merge.slug),
    title: text(game.title),
    added_aliases: addedAliases,
    added_ports: addedPortIndexes.length,
    added_port_indexes: addedPortIndexes
  });
}

for (const addition of payloadAdditions) {
  const id = text(addition.id);
  if (!id) {
    errors.push('a game addition has no id');
    continue;
  }
  if (gameById.has(id)) {
    errors.push(`game addition ${id} already exists in the Archive`);
    continue;
  }
  const game = clone(addition);
  game.legal_status = 'UNVERIFIED';
  game.web_ports = array(game.web_ports).map((port) =>
    preparePort(port, `https://www.inxanitylabs.com/games/${id}`)
  );
  game.notes = array(game.notes).map(text).filter(Boolean);
  game.aliases = array(game.aliases).map(text).filter(Boolean);
  const provenance = `Imported from INXANITY Games (https://www.inxanitylabs.com/games/${id}); the browser port licence is recorded as UNVERIFIED.`;
  if (!game.notes.some((note) => note.includes('INXANITY Games'))) game.notes.push(provenance);
  games.push(game);
  gameById.set(id, game);
  for (const [index, port] of game.web_ports.entries()) {
    addedPorts.push({ game_id: id, port, added_to: 'new', port_index: index });
  }
}

// Every evidence row that records a real probe URL must be attached to a port
// with that exact URL and the measured verdict; no status is invented for a
// different URL and no probe result is left unrecorded.
const KNOWN_EVIDENCE_VERDICTS = [
  'PLAYABLE',
  'PARTIALLY_PLAYABLE',
  'EXTERNAL_ONLY',
  'BROKEN',
  'FAILED',
  'NEEDS_ASSETS',
  'UNAVAILABLE'
];
const evidenceApplied = [];
const evidencePlayableApplied = [];
for (const row of Object.values(evidenceGames).filter(Boolean)) {
  const verdict = text(row.verdict).toUpperCase();
  const url = text(row.url);
  if (!url) continue;
  if (!KNOWN_EVIDENCE_VERDICTS.includes(verdict)) {
    evidenceErrors.push(`evidence row ${row.game_id} has an unknown verdict ${verdict || '(none)'}`);
    continue;
  }
  const game = gameById.get(text(row.game_id));
  if (!game) {
    evidenceErrors.push(`evidence row ${row.game_id} has no archive game`);
    continue;
  }
  const matches = array(game.web_ports).filter(
    (port) => text(port.launch_url) === url || text(port.source_url) === url
  );
  if (!matches.length) {
    evidenceErrors.push(`evidence row ${row.game_id} probes ${url} but no web port records that exact URL`);
    continue;
  }
  const expectedStatus = verdict === 'FAILED' ? 'BROKEN' : verdict;
  const matched = matches.filter((port) => port.verification_status === expectedStatus);
  if (!matched.length) {
    evidenceErrors.push(`evidence row ${row.game_id} is ${verdict} for ${url} but the port status does not match`);
    continue;
  }
  for (const port of matched) {
    if (text(port.test_report) !== EVIDENCE_URL) {
      evidenceErrors.push(`evidence row ${row.game_id} tested port did not point at the real evidence URL`);
    }
    if (text(port.last_verified) !== text(row.at)) {
      evidenceErrors.push(`evidence row ${row.game_id} tested port did not record its real probe date`);
    }
  }
  const entry = { game_id: text(row.game_id), verdict, status: expectedStatus, url, at: text(row.at) };
  evidenceApplied.push(entry);
  if (verdict === 'PLAYABLE' || verdict === 'PARTIALLY_PLAYABLE') evidencePlayableApplied.push(entry);
}
if (evidencePlayableApplied.length !== EXPECTED.evidence_playable_rows) {
  evidenceErrors.push(
    `only ${evidencePlayableApplied.length} of the ${EXPECTED.evidence_playable_rows} PLAYABLE/PARTIALLY_PLAYABLE evidence rows were applied`
  );
}

// Persist the merged catalog only after every merge/addition check passed.
if (!errors.length) {
  gamesData.games = games;
  platformsData.platforms = platforms;
  genresData.genres = genres;
  sourcesData.sources = sources;
  await writeJson('catalog/games.json', gamesData);
  await writeJson('catalog/platforms.json', platformsData);
  await writeJson('catalog/genres.json', genresData);
  await writeJson('catalog/sources.json', sourcesData);
}

// Re-read the files from disk: the 306 INXANITY titles are only a result when
// they are actually stored in the Archive repository, not in memory.
const disk = await persistedCatalogProblems(payload);
const problems = [...errors, ...evidenceErrors, ...disk.problems];
const diskGameById = new Map((disk.games || []).map((game) => [text(game.id), game]));
const mergeAddedPortsByGameId = new Map(mergeReports.map((merge) => [merge.game_id, merge.added_ports]));
const titles = (disk.titles || []).map((one) =>
  one.kind === 'merged' && mergeAddedPortsByGameId.has(one.id)
    ? { ...one, ports_added: mergeAddedPortsByGameId.get(one.id) }
    : one
);
for (const merge of mergeReports) {
  const onDisk = diskGameById.get(merge.game_id);
  if (!onDisk) continue;
  for (const index of merge.added_port_indexes) {
    const port = array(onDisk.web_ports)[index];
    if (!port) {
      problems.push(`merge ${merge.game_id} added port ${index} is missing on disk`);
      continue;
    }
    for (const problem of addedPortProblems(`${merge.game_id} web_ports[${index}]`, port)) {
      problems.push(problem);
    }
  }
}
const mergedTitles = titles.filter((one) => one.kind === 'merged');
const newTitles = titles.filter((one) => one.kind === 'new');

if (disk.games.length === 48 + EXPECTED.game_additions) {
  const metrics = computeMetrics({
    games: disk.games,
    platforms: disk.platforms,
    sources: disk.sources
  });
  const report = {
    schema_version: REPORT_SCHEMA,
    generated_at: nowISO(),
    checked_at: todayUTC(),
    status: problems.length ? 'FAIL' : 'PASS',
    payload_file: PAYLOAD_FILE,
    payload_generated_at: text(payload.generated_at),
    evidence_url: EVIDENCE_URL,
    counts: {
      archive_before: before,
      payload: {
        inxanity_titles: payloadAdditions.length + payloadMerges.length,
        game_additions: payloadAdditions.length,
        game_merges: payloadMerges.length,
        platform_additions: payloadPlatforms.length,
        genre_additions: payloadGenres.length,
        ports_added: addedPorts.length
      },
      archive_after: {
        games: metrics.games.total,
        platforms: metrics.platforms.total,
        genres: metrics.genres.total,
        sources: metrics.sources.total,
        web_ports: metrics.web_ports.total
      },
      inxanity_titles_represented: titles.length,
      inxanity_new_titles: newTitles.length,
      inxanity_merged_titles: mergedTitles.length,
      evidence_playable_or_partial_rows_applied: evidencePlayableApplied.length,
      evidence_rows_with_url_verified: evidenceApplied.length,
      existing_archive_ports_updated_by_evidence: evidenceUpdates.length,
      duplicate_game_ids: (disk.duplicates || []).length
    },
    after_metrics: metrics,
    platforms_added: payloadPlatforms.map((one) => ({ id: one.id, name: one.name })),
    genres_added: payloadGenres.map((one) => ({ id: one.id, name: one.name })),
    source_added: SOURCE_ID,
    merges: mergeReports,
    evidence_updates: evidenceUpdates,
    licence_policy: {
      new_game_legal_status: 'UNVERIFIED',
      added_port_license: 'UNVERIFIED',
      added_port_legal_status: 'UNVERIFIED',
      existing_archive_games_not_replaced: true,
      existing_archive_verification_fields_updated_only_from_exact_url_evidence: true
    },
    checks: {
      all_306_inxanity_titles_persisted_on_disk: titles.length === EXPECTED.inxanity_titles,
      no_duplicate_game_ids: (disk.duplicates || []).length === 0,
      all_new_games_match_their_payload_title: !problems.some((problem) => problem.includes('title differs on disk')),
      every_added_port_keeps_unverified_licence: !problems.some((problem) => problem.includes('UNVERIFIED')),
      every_evidence_row_matched_an_exact_url_port: evidenceErrors.length === 0,
      exact_evidence_url_status_matches: evidencePlayableApplied.length === EXPECTED.evidence_playable_rows,
      evidence_playable_rows_applied: evidencePlayableApplied.length,
      evidence_rows_with_url_verified: evidenceApplied.length
    },
    title_index: titles.slice().sort((a, b) => a.id.localeCompare(b.id)),
    errors: problems
  };

  await writeText('validation/inxanity-import.json', `${JSON.stringify(report, null, 2)}\n`);

  const lines = [
    '# INXANITY Games import into the AIGAMERIA HTML5 & WASM Game Archive',
    '',
    `- Generated at: ${report.generated_at}`,
    `- Status: **${report.status}** (${problems.length} error(s))`,
    `- Payload: \`${PAYLOAD_FILE}\` (generated ${report.payload_generated_at})`,
    `- Probe evidence: ${EVIDENCE_URL}`,
    '',
    '## Counts',
    '',
    '| metric | before | after |',
    '|---|---:|---:|',
    `| Games | ${before.games} | ${metrics.games.total} |`,
    `| Platforms | ${before.platforms} | ${metrics.platforms.total} |`,
    `| Genres | ${before.genres} | ${metrics.genres.total} |`,
    `| Sources | ${before.sources} | ${metrics.sources.total} |`,
    `| Web ports | - | ${metrics.web_ports.total} |`,
    '',
    '## INXANITY acquisition',
    '',
    `- INXANITY titles represented in the Archive catalog: **${titles.length} / ${EXPECTED.inxanity_titles}**`,
    `- New archive game records: **${newTitles.length}**`,
    `- Existing archive games merged into without replacing them: **${mergedTitles.length}**`,
    `- New platforms: **${payloadPlatforms.length}** (${payloadPlatforms.map((one) => `\`${one.id}\``).join(', ')})`,
    `- New genres: **${payloadGenres.length}** (${payloadGenres.map((one) => `\`${one.id}\``).join(', ')})`,
    `- New source: **\`${SOURCE_ID}\`** with \`license_status: "UNCLEAR"\``,
    `- Exact-URL probe rows applied (PLAYABLE/PARTIALLY_PLAYABLE): **${evidencePlayableApplied.length}**`,
    `- Evidence rows with a probe URL matched to an exact port: **${evidenceApplied.length}**`,
    `- Existing archive ports updated from exact-URL probe evidence: **${evidenceUpdates.length}**`,
    `- Duplicate game ids: **${(disk.duplicates || []).length}**`,
    '',
    'The import is only successful when every one of the 306 INXANITY titles is present in',
    '`catalog/games.json` on disk (284 new records + 22 merged archive records), with zero',
    'duplicate game ids and every added port still `license: "UNVERIFIED"` / `legal_status: "UNVERIFIED"`.',
    'Existing archive games are never replaced: a merge only appends aliases, web_ports and notes.',
    '',
    '## Web port statuses after the import',
    '',
    '| status | web ports |',
    '|---|---:|',
    ...VERIFICATION_STATUSES.map((status) => `| ${status} | ${metrics.web_ports.by_status[status] || 0} |`),
    '',
    '## Existing archive games that received INXANITY ports',
    '',
    '| archive game | INXANITY slug | title | added aliases | added ports |',
    '|---|---|---|---:|---:|',
    ...mergeReports.map(
      (merge) =>
        `| ${merge.game_id} | ${merge.slug} | ${merge.title.replace(/\|/g, '\\|')} | ${merge.added_aliases} | ${merge.added_ports} |`
    ),
    '',
    '## Checks',
    '',
    `- 306/306 INXANITY titles persisted on disk: ${report.checks.all_306_inxanity_titles_persisted_on_disk ? 'PASS' : 'FAIL'}`,
    `- 0 duplicate game ids: ${report.checks.no_duplicate_game_ids ? 'PASS' : 'FAIL'}`,
    `- Added ports keep UNVERIFIED licence and legal status: ${report.checks.every_added_port_keeps_unverified_licence ? 'PASS' : 'FAIL'}`,
    `- Playable/partial status only on the exact probed URL: ${report.checks.exact_evidence_url_status_matches ? 'PASS' : 'FAIL'}`,
    '',
    'The Archive\'s own `npm run validate` (schema + deduplication) and `npm run build:catalog`',
    'must run on the generated catalog before this import is considered ready.',
    ''
  ];
  if (problems.length) {
    lines.push('## Errors', '');
    for (const problem of problems) lines.push(`- ${problem}`);
    lines.push('');
  }
  await writeText('docs/INXANITY-IMPORT.md', lines.join('\n'));
  console.log(
    JSON.stringify(
      {
        status: report.status,
        errors: problems.length,
        archive_games: metrics.games.total,
        archive_platforms: metrics.platforms.total,
        archive_genres: metrics.genres.total,
        archive_sources: metrics.sources.total,
        web_ports: metrics.web_ports.total,
        web_ports_by_status: metrics.web_ports.by_status,
        inxanity_titles: titles.length,
        inxanity_new: newTitles.length,
        inxanity_merged: mergedTitles.length,
        evidence_rows_applied: evidenceApplied.length
      },
      null,
      2
    )
  );
} else {
  for (const problem of problems) console.error(`PROBLEM: ${problem}`);
  console.log(JSON.stringify({ status: 'FAIL', errors: problems.length }, null, 2));
}

if (problems.length) {
  for (const problem of problems.slice(0, 100)) console.error(`PROBLEM: ${problem}`);
  process.exit(1);
}
console.log('INXANITY import PASS: 306/306 titles are on disk in the Archive catalog.');
