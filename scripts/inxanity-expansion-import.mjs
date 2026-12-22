// Registers the probe-verified expansion games (Catch The Cat and the
// channingbreeze/games collection) in the Archive catalog, and runs the
// recovery inventory of the Archive's non-playable INXANITY titles.
//
// The status comes only from the real Chromium probe evidence saved under
// incoming/inxanity-expansion/ (the two evidence files the INXANITY mission
// measured). 25 games are PLAYABLE and 10 are PARTIALLY_PLAYABLE; nothing is
// upgraded by hand, no game is authored and nothing existing is replaced.
//
// Run with: node scripts/inxanity-expansion-import.mjs

import { readJson, writeJson, writeText, todayUTC, nowISO } from './lib.mjs';
import { computeMetrics, VERIFICATION_STATUSES, launchMethods } from './catalog-metrics.mjs';

const CATCH_EVIDENCE = 'incoming/inxanity-expansion/catch-the-cat.evidence.json';
const COLLECTION_EVIDENCE = 'incoming/inxanity-expansion/phaser-collection.evidence.json';
const PAYLOAD_FILE = 'incoming/inxanity-payload.json';
const REPROBE_FILE = 'validation/url-reprobe.json';
const REPORT_FILE = 'validation/inxanity-expansion.json';
const RECOVERY_FILE = 'validation/inxanity-recovery.json';
const DOC_FILE = 'docs/INXANITY-EXPANSION.md';
const RECOVERY_DOC = 'docs/INXANITY-RECOVERY.md';
const REPORT_SCHEMA = 'aigameria.archive-inxanity-expansion/1';
const RECOVERY_SCHEMA = 'aigameria.archive-inxanity-recovery/1';
const PROBE_REF = '00bb289';
const CATCH_EVIDENCE_URL = `https://github.com/pedrammokarrami/aigameria-v5.01/blob/${PROBE_REF}/docs/inxanity/agents/catch-the-cat/evidence.json`;
const COLLECTION_EVIDENCE_URL = `https://github.com/pedrammokarrami/aigameria-v5.01/blob/${PROBE_REF}/docs/inxanity/agents/phaser-collection/evidence.json`;
const COLLECTION_REPOSITORY = 'https://github.com/channingbreeze/games';
const CATCH_URL = 'https://ganlvtech.github.io/phaser-catch-the-cat/';
const CATCH_REPOSITORY = 'https://github.com/ganlvtech/phaser-catch-the-cat';
const AT = todayUTC();

const clone = (value) => JSON.parse(JSON.stringify(value));
const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const array = (value) => (Array.isArray(value) ? value : []);
const unique = (values) => [...new Set(values.filter((one) => one !== null && one !== undefined && one !== ''))];

// The genre of each collection game, classified from the game's own README
// title; "other" is used when the title does not name a genre.
const COLLECTION_GENRES = {
  '2048': 'puzzle',
  '40963': 'puzzle',
  'allalive': 'arcade',
  'attackonball': 'arcade',
  'bike': 'arcade',
  'blindmoon': 'adventure',
  'bottle3': 'casual',
  'breakout3': 'arcade',
  'candytbc': 'puzzle',
  'circlepath': 'arcade',
  'donottapwhitetile': 'arcade',
  'eatball': 'action',
  'eliminate': 'puzzle',
  'findpath': 'other',
  'flappybird': 'endless-runner',
  'flappybird3': 'endless-runner',
  'fruitwar': 'arcade',
  'getthestarforyou': 'platformer',
  'jump': 'platformer',
  'jumpone': 'arcade',
  'nail': 'arcade',
  'p2ball': 'arcade',
  'plane': 'shoot-em-up',
  'prize': 'casual',
  'puzzle': 'puzzle',
  'quickrush3': 'endless-runner',
  'quitsmoke': 'casual',
  'rhythm': 'music',
  'rocket': 'arcade',
  'russianblock': 'puzzle',
  'shenjingmao': 'puzzle',
  'skeletonguard': 'strategy',
  'shoot': 'shoot-em-up',
  'tacit': 'party',
  'tank': 'action'
};
// "2048" already exists in the Archive catalog as the original game, and the
// README lists two games both titled "Flappybird" (flappybird and the Phaser 3
// folder flappybird3), so they keep their own distinct titles.
const COLLECTION_TITLES = {
  '2048': '2048 (channingbreeze/games)',
  'flappybird3': 'Flappybird (Phaser 3)'
};

const SOURCES_ADDED = [
  {
    id: 'channingbreeze-games',
    name: 'channingbreeze/games (Phaser games collection)',
    url: COLLECTION_REPOSITORY,
    repository: COLLECTION_REPOSITORY,
    kind: 'game_collection',
    license: 'MIT',
    license_status: 'CLEAR',
    reviewed_at: AT,
    covers: ['A collection of small Phaser games; each game is its own folder with an index.html or index.htm'],
    runs_in_browser: true,
    technology: ['HTML5', 'JavaScript', 'Canvas', 'Phaser'],
    official_game_source: true,
    iframe_or_page:
      'The repository files are served at their repository path; the README lists the official host http://game.webxinxin.com/ (it did not answer on 2026-12-22).',
    asset_requirements: ['No game asset is bundled by this archive; the games stay in their own repository.'],
    suitable_for_aigameria: 'external_link_only',
    notes:
      'GitHub API repository licence on 2026-12-22: MIT License. The licence covers the repository code; the archive copies no game code or asset.'
  },
  {
    id: 'ganlvtech-phaser-catch-the-cat',
    name: 'Catch The Cat (ganlvtech/phaser-catch-the-cat)',
    url: CATCH_URL,
    repository: CATCH_REPOSITORY,
    kind: 'game_port',
    license: 'MIT',
    license_status: 'CLEAR',
    reviewed_at: AT,
    covers: ['Catch The Cat, a Phaser 3 game with an official GitHub Pages build'],
    runs_in_browser: true,
    technology: ['HTML5', 'JavaScript', 'Canvas', 'Phaser 3', 'TypeScript'],
    official_game_source: true,
    iframe_or_page: 'The official GitHub Pages build of the game repository.',
    asset_requirements: ['No game asset is bundled by this archive; the game stays in its own repository.'],
    suitable_for_aigameria: 'external_link_only',
    notes:
      'GitHub API repository licence on 2026-12-22: MIT License. The licence covers the repository code; the archive copies no game code or asset.'
  }
];

const [catchEvidence, collectionEvidence, payload, reprobe, gamesData, platformsData, genresData, sourcesData] =
  await Promise.all([
    readJson(CATCH_EVIDENCE),
    readJson(COLLECTION_EVIDENCE),
    readJson(PAYLOAD_FILE),
    readJson(REPROBE_FILE).catch(() => null),
    readJson('catalog/games.json'),
    readJson('catalog/platforms.json'),
    readJson('catalog/genres.json'),
    readJson('catalog/sources.json')
  ]);

const genreIds = new Set(array(genresData.genres).map((genre) => text(genre.id)));
const platformIds = new Set(array(platformsData.platforms).map((platform) => text(platform.id)));

function profileOf(profiles, label) {
  return array(profiles).find((one) => one && one.profile === label) || null;
}

function profileReason(profiles, label) {
  const profile = profileOf(profiles, label);
  return profile ? text(profile.reason) : '';
}

function measuredGames() {
  const list = [];
  if (catchEvidence && text(catchEvidence.status) === 'PLAYABLE') {
    const profiles = array(catchEvidence.profiles);
    list.push({
      id: 'catch-the-cat',
      title: 'Catch The Cat',
      source: 'catch-the-cat',
      genre: 'puzzle',
      officialUrl: CATCH_URL,
      repository: CATCH_REPOSITORY,
      tech: ['HTML5', 'JavaScript', 'Canvas', 'Phaser 3'],
      engine: 'Phaser 3',
      verdict: 'PLAYABLE',
      evidenceUrl: CATCH_EVIDENCE_URL,
      desktopOk: Boolean(profileOf(profiles, 'desktop') && profileOf(profiles, 'desktop').status === 'PLAYABLE'),
      phoneOk: Boolean(profileOf(profiles, 'phone') && profileOf(profiles, 'phone').status === 'PLAYABLE'),
      desktopReason: profileReason(profiles, 'desktop'),
      phoneReason: profileReason(profiles, 'phone'),
      repoPath: ''
    });
  }
  for (const game of array(collectionEvidence && collectionEvidence.games)) {
    const status = text(game.status);
    if (status !== 'PLAYABLE' && status !== 'PARTIAL') continue;
    const profiles = array(game.profiles);
    list.push({
      id: `channingbreeze-${text(game.id)}`,
      title: COLLECTION_TITLES[text(game.id)] || text(game.title) || text(game.id),
      source: text(game.id),
      genre: COLLECTION_GENRES[text(game.id)] || 'other',
      officialUrl: text(game.official_url) || COLLECTION_REPOSITORY,
      repository: COLLECTION_REPOSITORY,
      tech: ['HTML5', 'JavaScript', 'Canvas', 'Phaser'],
      engine: 'Phaser',
      verdict: status === 'PLAYABLE' ? 'PLAYABLE' : 'PARTIALLY_PLAYABLE',
      evidenceUrl: COLLECTION_EVIDENCE_URL,
      desktopOk: Boolean(profileOf(profiles, 'desktop') && profileOf(profiles, 'desktop').status === 'PLAYABLE'),
      phoneOk: Boolean(profileOf(profiles, 'phone') && profileOf(profiles, 'phone').status === 'PLAYABLE'),
      desktopReason: profileReason(profiles, 'desktop'),
      phoneReason: profileReason(profiles, 'phone'),
      repoPath: text(game.repo_path)
    });
  }
  return list;
}

function archiveRecord(item) {
  const issues = [];
  if (item.verdict === 'PLAYABLE') {
    issues.push(
      item.id === 'catch-the-cat'
        ? 'Verified at its official GitHub Pages build by the real Chromium probe on desktop 1440x900 (mouse) and phone 390x844 (touch).'
        : 'Verified from the repository\'s own master tarball files served at their repository path by the real Chromium probe on desktop 1440x900 (mouse) and phone 390x844 (touch).'
    );
  } else {
    if (!item.desktopOk && item.desktopReason) issues.push(`Probe note (desktop): ${item.desktopReason}.`);
    if (!item.phoneOk && item.phoneReason) issues.push(`Probe note (phone): ${item.phoneReason}.`);
    if (!issues.length) issues.push('Probe note: a probe check did not pass.');
  }
  if (item.id !== 'catch-the-cat') {
    issues.push('The README official host http://game.webxinxin.com did not answer on 2026-12-22 (fetch failed); the probe served the repository\'s own files, not a copy of the game.');
  }
  const port = {
    name: item.id === 'catch-the-cat' ? 'Official GitHub Pages build' : 'channingbreeze/games master build',
    source_url: item.officialUrl,
    source_repository: item.repository,
    technology: item.tech,
    engine: item.engine,
    launch_url: item.officialUrl,
    launch_method: 'external',
    iframe_supported: null,
    controller_support: item.verdict === 'PLAYABLE' ? ['mouse', 'touch'] : [],
    keyboard_support: null,
    gamepad_support: null,
    touch_support: item.verdict === 'PLAYABLE' && item.phoneOk ? true : null,
    fullscreen_supported: null,
    mobile_support: item.phoneOk ? true : null,
    desktop_support: item.desktopOk ? true : null,
    requires_internet: true,
    license: 'MIT',
    legal_status: 'OPEN_LICENSE',
    asset_requirements: [],
    verification_status: item.verdict,
    last_verified: AT,
    known_issues: unique(issues),
    test_report: item.evidenceUrl,
    web_port_release_year: null,
    notes: [
      'The game\'s own repository licence is MIT (GitHub API licence record on 2026-12-22); the archive copies no game code or asset.',
      `The real Chromium probe evidence is ${item.evidenceUrl}.`
    ]
  };
  return {
    id: item.id,
    title: item.title,
    aliases: [],
    developer: null,
    publisher: null,
    original_release_year: null,
    genre: [item.genre],
    original_platform: 'browser-html5',
    platform_releases: [{ platform: 'browser-html5', release_year: null, is_original: true, region: null, notes: null }],
    web_ports: [port],
    artwork: [],
    legal_status: 'UNVERIFIED',
    notes: [
      `Probe-verified expansion game registered from the real Chromium evidence at ${item.evidenceUrl}.`,
      'No game code or asset is bundled in this repository; the game stays in its own repository.'
    ]
  };
}

const errors = [];
const measured = measuredGames();
const expandIds = new Set(measured.map((one) => one.id));
const records = measured.map((one) => {
  if (!VERIFICATION_STATUSES.includes(one.verdict)) errors.push(`${one.id}: invalid verification_status ${one.verdict}`);
  if (!genreIds.has(one.genre)) errors.push(`${one.id}: genre ${one.genre} is not in catalog/genres.json`);
  if (!platformIds.has('browser-html5')) errors.push('catalog/platforms.json has no browser-html5 platform');
  if (!/^https?:\/\//i.test(one.officialUrl)) errors.push(`${one.id}: source_url is not a public URL`);
  if (!launchMethods.includes('external')) errors.push('launch method external is not accepted');
  return archiveRecord(one);
});

const previousGames = array(gamesData.games).map(clone);
const existing = previousGames.filter((game) => !expandIds.has(text(game.id)));
const beforeCount = previousGames.length;
const ids = new Set(existing.map((game) => text(game.id)));
for (const record of records) {
  if (ids.has(record.id)) errors.push(`${record.id} is already in the catalog and not an expansion game`);
  ids.add(record.id);
}
const nextGames = [...existing, ...records];
await writeJson('catalog/games.json', { ...gamesData, games: nextGames });

const sources = array(sourcesData.sources).map(clone);
const addedSourceIds = new Set(SOURCES_ADDED.map((one) => one.id));
const nextSources = [...sources.filter((source) => !addedSourceIds.has(text(source.id))), ...SOURCES_ADDED.map(clone)];
await writeJson('catalog/sources.json', { ...sourcesData, sources: nextSources });

// ---------- Recovery inventory of the Archive's non-playable INXANITY titles ----------
const evidenceGames =
  payload && payload.evidence && payload.evidence.games && typeof payload.evidence.games === 'object'
    ? payload.evidence.games
    : {};
const mergeTarget = new Map();
for (const merge of array(payload && payload.game_merges)) mergeTarget.set(text(merge.slug), text(merge.game_id));
const gameById = new Map(nextGames.map((game) => [text(game.id), game]));
const reprobeByGame = new Map();
for (const result of array(reprobe && reprobe.results)) {
  const id = text(result.game_id);
  if (!id) continue;
  if (!reprobeByGame.has(id)) reprobeByGame.set(id, []);
  reprobeByGame.get(id).push({
    port_index: result.port_index ?? null,
    port_name: text(result.port_name) || null,
    probe_url: text(result.probe_url) || null,
    http_status: result.http_status ?? null,
    ok: Boolean(result.ok),
    checked_at: text(result.checked_at) || null,
    status_before: text(result.status_before) || null,
    status_after: text(result.status_after) || null
  });
}
const recoveryRows = [];
const verdictCounts = {};
for (const row of Object.values(evidenceGames)) {
  const verdict = text(row.verdict).toUpperCase();
  if (verdict === 'PLAYABLE') continue;
  verdictCounts[verdict || 'UNKNOWN'] = (verdictCounts[verdict || 'UNKNOWN'] || 0) + 1;
  const slug = text(row.game_id);
  const archiveId = mergeTarget.get(slug) || slug;
  const game = gameById.get(archiveId) || null;
  const testedUrl = text(row.url);
  const alternatives = [];
  for (const [index, port] of array(game && game.web_ports).entries()) {
    const status = text(port.verification_status);
    if (status !== 'PLAYABLE' && status !== 'PARTIALLY_PLAYABLE') continue;
    if (testedUrl && (text(port.launch_url) === testedUrl || text(port.source_url) === testedUrl)) continue;
    alternatives.push({
      port_index: index,
      name: text(port.name),
      url: text(port.launch_url) || text(port.source_url),
      verification_status: status,
      last_verified: port.last_verified || null
    });
  }
  const reprobed = reprobeByGame.get(archiveId) || [];
  const reachable = reprobed.filter((one) => one.ok);
  const resolution = alternatives.length
    ? 'alternative_port_in_archive'
    : reachable.length
      ? 'url_answers_runtime_probe_pending'
      : 'unresolved';
  recoveryRows.push({
    game_id: archiveId,
    inxanity_slug: slug,
    title: text(row.title) || text(game && game.title) || archiveId,
    inxanity_verdict: verdict || 'UNKNOWN',
    inxanity_reason: text(row.reason) || text(row.evidence) || '',
    inxanity_url: testedUrl || null,
    in_archive: Boolean(game),
    alternative_ports: alternatives,
    url_reprobe: reprobed,
    resolution
  });
}
recoveryRows.sort((a, b) => a.game_id.localeCompare(b.game_id));
const recoveryCounts = {
  non_playable: recoveryRows.length,
  by_inxanity_verdict: verdictCounts,
  alternative_port_in_archive: recoveryRows.filter((one) => one.resolution === 'alternative_port_in_archive').length,
  url_answers_runtime_probe_pending: recoveryRows.filter((one) => one.resolution === 'url_answers_runtime_probe_pending').length,
  unresolved: recoveryRows.filter((one) => one.resolution === 'unresolved').length
};
const recoveryReport = {
  schema_version: RECOVERY_SCHEMA,
  generated_at: nowISO(),
  checked_at: AT,
  source: {
    payload: PAYLOAD_FILE,
    evidence: 'incoming/inxanity-payload.json -> evidence.games (the 306 INXANITY titles)',
    archive_catalog: 'catalog/games.json',
    url_reprobe: REPROBE_FILE,
    note: 'Every non-playable INXANITY title (verdict not PLAYABLE) is listed with its own verdict, reason and tested URL. An alternative already in the Archive is a real port of the same game with its own measured status; an HTTP-answer-only URL is not playable until a runtime probe runs. Nothing is invented and no status is changed.'
  },
  summary: recoveryCounts,
  unresolved_games: recoveryRows.filter((one) => one.resolution === 'unresolved').map((one) => one.game_id),
  games: recoveryRows
};
await writeJson(RECOVERY_FILE, recoveryReport);

// ---------- Report ----------
const metrics = computeMetrics({ games: nextGames, platforms: platformsData.platforms, sources: nextSources });
const playable = records.filter((one) => array(one.web_ports)[0].verification_status === 'PLAYABLE');
const partial = records.filter((one) => array(one.web_ports)[0].verification_status === 'PARTIALLY_PLAYABLE');
const report = {
  schema_version: REPORT_SCHEMA,
  generated_at: nowISO(),
  checked_at: AT,
  status: errors.length ? 'FAIL' : 'PASS',
  evidence: {
    'catch-the-cat': { file: CATCH_EVIDENCE, url: CATCH_EVIDENCE_URL, status: text(catchEvidence && catchEvidence.status) },
    'channingbreeze-games': {
      file: COLLECTION_EVIDENCE,
      url: COLLECTION_EVIDENCE_URL,
      status: collectionEvidence && collectionEvidence.summary
        ? `PROBED (${collectionEvidence.summary.playable} PLAYABLE, ${collectionEvidence.summary.partial} PARTIAL, ${collectionEvidence.summary.not_playable} NOT_PLAYABLE, ${collectionEvidence.summary.blocked} BLOCKED)`
        : text(collectionEvidence && collectionEvidence.status)
    }
  },
  counts: {
    archive_before: beforeCount,
    registered: records.length,
    playable: playable.length,
    partially_playable: partial.length,
    archive_after: {
      games: nextGames.length,
      platforms: array(platformsData.platforms).length,
      genres: array(genresData.genres).length,
      sources: nextSources.length
    },
    web_ports_added: records.length
  },
  registered_ids: records.map((one) => one.id),
  playable_ids: playable.map((one) => one.id),
  partially_playable_ids: partial.map((one) => one.id),
  sources_added: SOURCES_ADDED.map((one) => ({ id: one.id, license: one.license, license_status: one.license_status })),
  recovery: { report: RECOVERY_FILE, summary: recoveryCounts },
  metrics,
  errors
};
await writeJson(REPORT_FILE, report);

const lines = [];
lines.push('# INXANITY expansion — probe-verified games in the Archive catalog');
lines.push('');
lines.push(`- Generated at: ${report.generated_at}`);
lines.push(`- Status: **${report.status}** (${errors.length} error(s))`);
lines.push(`- Evidence: \`incoming/inxanity-expansion/\` (the two real Chromium probe evidence files, copied from the INXANITY mission at commit \`${PROBE_REF}\`)`);
lines.push('- Reports: `validation/inxanity-expansion.json` and `validation/inxanity-recovery.json`');
lines.push('');
lines.push('## What was registered');
lines.push('');
lines.push(`- Games before: ${beforeCount}; registered: **${records.length}** (${playable.length} PLAYABLE, ${partial.length} PARTIALLY_PLAYABLE); games after: **${nextGames.length}**`);
lines.push(`- New sources: ${SOURCES_ADDED.map((one) => `\`${one.id}\` (${one.license}, ${one.license_status})`).join(', ')}`);
lines.push('- Each game keeps its own web port with the exact measured status, its MIT repository licence and its real probe evidence as `test_report`; no existing game is replaced and no game is authored.');
lines.push('');
lines.push('## Registered games');
lines.push('');
lines.push('| game id | title | status | repository | genre |');
lines.push('|---|---|---|---|---|');
for (const record of records) {
  const item = measured.find((one) => one.id === record.id);
  lines.push(`| ${record.id} | ${record.title.replace(/\|/g, '/')} | ${array(record.web_ports)[0].verification_status} | ${item ? item.repository : ''} | ${array(record.genre).join(', ')} |`);
}
lines.push('');
lines.push('## Notes on the evidence');
lines.push('');
lines.push('- Catch The Cat was probed at its official GitHub Pages build on desktop 1440x900 (mouse) and phone 390x844 (touch): the game loaded and rendered, real input changed its picture above the idle motion twice, and no JS error or failed request was seen.');
lines.push('- The channingbreeze/games collection was enumerated from its own master tarball (README game list and every folder with an index.html/index.htm). Each game was served from the repository\'s own extracted files at its repository path by a local static HTTP server and opened in real Chromium on the same two profiles; the README official host `http://game.webxinxin.com` did not answer (fetch failed).');
lines.push('- The collection\'s launch URL is the README official URL recorded by the source; the probe measured the same repository file served locally. A PARTIALLY_PLAYABLE game keeps its measured limitation in `known_issues`.');
lines.push('');
lines.push('## Recovery of the non-playable INXANITY titles');
lines.push('');
lines.push(`- Non-playable INXANITY titles: **${recoveryCounts.non_playable}** ${JSON.stringify(recoveryCounts.by_inxanity_verdict)}`);
lines.push(`- An alternative port already in the Archive: **${recoveryCounts.alternative_port_in_archive}**`);
lines.push(`- URL answers over HTTP, runtime Playwright probe still pending: **${recoveryCounts.url_answers_runtime_probe_pending}**`);
lines.push(`- Unresolved: **${recoveryCounts.unresolved}** — listed one by one in \`validation/inxanity-recovery.json\` and \`docs/INXANITY-RECOVERY.md\``);
lines.push('');
await writeText(DOC_FILE, `${lines.join('\n')}\n`);

const recoveryLines = [];
recoveryLines.push('# INXANITY recovery — the non-playable titles');
recoveryLines.push('');
recoveryLines.push(`- Checked at: ${AT}`);
recoveryLines.push(`- Report: \`${RECOVERY_FILE}\``);
recoveryLines.push(`- Non-playable INXANITY titles: **${recoveryCounts.non_playable}** ${JSON.stringify(recoveryCounts.by_inxanity_verdict)}`);
recoveryLines.push(`- Alternative port already in the Archive: **${recoveryCounts.alternative_port_in_archive}**`);
recoveryLines.push(`- URL answers over HTTP (runtime probe pending): **${recoveryCounts.url_answers_runtime_probe_pending}**`);
recoveryLines.push(`- Unresolved: **${recoveryCounts.unresolved}**`);
recoveryLines.push('');
recoveryLines.push('Each row records the INXANITY verdict and reason, the tested URL, any alternative port already in the Archive with its own measured status, and the HTTP URL re-probe result when one was recorded. An HTTP answer is never a playable claim.');
recoveryLines.push('');
recoveryLines.push('## Unresolved titles');
recoveryLines.push('');
for (const row of recoveryRows.filter((one) => one.resolution === 'unresolved')) {
  recoveryLines.push(`- ${row.game_id} (${row.title}) — ${row.inxanity_verdict}: ${row.inxanity_reason || 'no reason recorded'}`);
}
recoveryLines.push('');
await writeText(RECOVERY_DOC, `${recoveryLines.join('\n')}\n`);

console.log(JSON.stringify({ status: report.status, registered: records.length, playable: playable.length, partial: partial.length, games_after: nextGames.length, recovery: recoveryCounts }, null, 2));
if (errors.length) {
  for (const error of errors) console.error(`ERROR: ${error}`);
  process.exit(1);
}
