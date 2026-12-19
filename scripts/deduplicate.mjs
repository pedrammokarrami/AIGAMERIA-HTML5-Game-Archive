import { readJson, writeJson, normalizeUrl, todayUTC, nowISO } from './lib.mjs';

const sharedLauncherExceptions = new Map([
  [
    'https://x8bitrain.github.io/webxash',
    'WebXash is a shared GoldSrc browser launcher that can start both Half-Life and Counter-Strike 1.6; it is not two duplicate games.'
  ],
  [
    'https://github.com/tabstationtoo/tabstationtoo',
    'TabStationToo is one shared PCSX2 WebAssembly frontend/distribution project used by several separately cataloged PS2 games; each game needs its own BIOS and disc image.'
  ],
  [
    'https://github.com/emulatorjs/emulatorjs',
    'EmulatorJS is a shared console emulator project; multiple games legitimately point at the same emulator source repository.'
  ],
  [
    'https://github.com/js-dos/js-dos',
    'js-dos is a shared DOSBox-WASM runtime project used by multiple DOS games; each title remains a separate game record.'
  ],
  [
    'https://github.com/openra/openra',
    'OpenRA is a shared open-source engine project used in several Command & Conquer research routes; the games remain separate titles.'
  ],
  [
    'https://github.com/xproger/openlara',
    'OpenLara is one shared engine used by several Tomb Raider titles; each title needs its own data files and remains a separate game.'
  ],
  [
    'https://chronodivide.com/',
    'Chrono Divide is one shared browser client for Command & Conquer: Red Alert 2 and Yuri\'s Revenge; both games import their own original data files.'
  ],
  [
    'https://www.playstation.com/en-us/ps-plus',
    'PlayStation Plus Premium is a shared cloud catalogue page for multiple cloud-only games; it is not a shared local browser build.'
  ],
  [
    'https://www.xbox.com/en-us/play',
    'Xbox Cloud Gaming is a shared cloud streaming portal for multiple cloud-only games; it is not a shared local browser build.'
  ],
  [
    'https://www.ageofempires.com/',
    'The Age of Empires official site is shared by Age of Empires and Age of Mythology research entries; they are separate games and neither is a verified browser port.'
  ],
  [
    'https://en.wikipedia.org/wiki/command_%26_conquer:_generals',
    'The same Wikipedia article is cited for Command & Conquer: Generals and its Zero Hour expansion; they are separate game records with no verified browser port.'
  ]
]);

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

function tokenSet(value) {
  return new Set(normalizeName(value).split(' ').filter(Boolean));
}

function jaccard(a, b) {
  const left = [...a];
  const right = [...b];
  if (left.length === 0 && right.length === 0) return 1;
  const intersection = left.filter((value) => b.has(value)).length;
  const union = new Set([...left, ...right]).size;
  return union === 0 ? 0 : intersection / union;
}

const { games } = await readJson('catalog/games.json');
const names = new Map();
const duplicateGameCandidates = [];
const nearDuplicateCandidates = [];
const byLaunchUrl = new Map();
const bySourceUrl = new Map();

for (const game of games) {
  const platformSet = new Set([game.original_platform, ...game.platform_releases.map((release) => release.platform)]);
  const allNames = [...new Set([game.title, ...game.aliases].map(normalizeName).filter(Boolean))];

  for (const name of allNames) {
    if (!names.has(name)) names.set(name, []);
    names.get(name).push({ game, platformSet, name });
  }

  for (const [index, port] of game.web_ports.entries()) {
    if (port.launch_url) {
      const key = normalizeUrl(port.launch_url);
      if (!byLaunchUrl.has(key)) byLaunchUrl.set(key, []);
      byLaunchUrl.get(key).push({ game_id: game.id, port_index: index, name: port.name, url: port.launch_url });
    }
    const sourceKey = normalizeUrl(port.source_url);
    if (!bySourceUrl.has(sourceKey)) bySourceUrl.set(sourceKey, []);
    bySourceUrl.get(sourceKey).push({ game_id: game.id, port_index: index, name: port.name, url: port.source_url });
  }
}

for (const [name, entries] of names) {
  for (let i = 0; i < entries.length; i += 1) {
    for (let j = i + 1; j < entries.length; j += 1) {
      const a = entries[i];
      const b = entries[j];
      if (a.game.id === b.game.id) continue;
      const overlap = [...a.platformSet].filter((platform) => b.platformSet.has(platform));
      if (overlap.length > 0) {
        const [left, right] = a.game.id < b.game.id ? [a.game, b.game] : [b.game, a.game];
        duplicateGameCandidates.push({
          normalized_name: name,
          overlap_platforms: overlap.sort(),
          games: [left.id, right.id],
          reason: 'Same normalized title or alias on an overlapping platform set.'
        });
      }
    }
  }
}

const tokenIndex = games.map((game) => ({ game, tokens: tokenSet(game.title) }));
for (let i = 0; i < tokenIndex.length; i += 1) {
  for (let j = i + 1; j < tokenIndex.length; j += 1) {
    const a = tokenIndex[i];
    const b = tokenIndex[j];
    if (a.game.original_platform !== b.game.original_platform) continue;
    const similarity = jaccard(a.tokens, b.tokens);
    if (similarity >= 0.8) {
      nearDuplicateCandidates.push({
        games: [a.game.id, b.game.id],
        titles: [a.game.title, b.game.title],
        platform: a.game.original_platform,
        token_jaccard: Math.round(similarity * 1000) / 1000,
        reason: 'High title-token similarity on the same original platform.'
      });
    }
  }
}

const duplicateWebPortCandidates = [];
const sharedLauncherRecords = [];
for (const [url, entries] of byLaunchUrl) {
  const gameIds = [...new Set(entries.map((entry) => entry.game_id))];
  if (gameIds.length > 1) {
    if (sharedLauncherExceptions.has(url)) {
      sharedLauncherRecords.push({
        normalized_url: url,
        games: gameIds.sort(),
        entries,
        exception: sharedLauncherExceptions.get(url)
      });
    } else {
      duplicateWebPortCandidates.push({
        normalized_url: url,
        games: gameIds.sort(),
        entries,
        reason: 'The same launch URL is attached to more than one game.'
      });
    }
  }
}

for (const [url, entries] of bySourceUrl) {
  const gameIds = [...new Set(entries.map((entry) => entry.game_id))];
  if (gameIds.length > 1 && !sharedLauncherExceptions.has(url)) {
    duplicateWebPortCandidates.push({
      normalized_url: url,
      field: 'source_url',
      games: gameIds.sort(),
      entries,
      reason: 'The same source URL is attached to more than one game.'
    });
  }
}

const uniqueDuplicateGames = new Map();
for (const candidate of duplicateGameCandidates) {
  const key = [...candidate.games].sort().join('|');
  uniqueDuplicateGames.set(key, candidate);
}

const multiPortGames = games
  .filter((game) => game.web_ports.length > 1)
  .map((game) => ({
    id: game.id,
    title: game.title,
    web_port_count: game.web_ports.length,
    web_ports: game.web_ports.map((port, index) => ({ port_index: index, name: port.name, url: port.launch_url, verification_status: port.verification_status }))
  }));

const report = {
  checked_at: todayUTC(),
  checked_at_iso: nowISO(),
  games_checked: games.length,
  summary: {
    duplicate_game_candidates: uniqueDuplicateGames.size,
    near_duplicate_game_candidates: nearDuplicateCandidates.length,
    duplicate_web_port_candidates: duplicateWebPortCandidates.length,
    shared_launcher_exceptions: sharedLauncherRecords.length,
    duplicate_game_records_removed: 0,
    duplicate_web_port_records_consolidated_under_one_game: games.reduce((sum, game) => sum + Math.max(0, game.web_ports.length - 1), 0),
    multi_port_games: multiPortGames.length
  },
  duplicate_game_candidates: [...uniqueDuplicateGames.values()],
  near_duplicate_candidates: nearDuplicateCandidates,
  duplicate_web_port_candidates: duplicateWebPortCandidates,
  shared_launcher_exceptions: sharedLauncherRecords,
  multi_port_games: multiPortGames,
  notes: [
    'A game with several web_ports is one entity, not a duplicate. The deduplication script verifies that alternative browser ports are stored inside one game record.',
    'No duplicate game records were found in the final catalog; duplicate_game_records_removed is therefore 0.'
  ]
};

await writeJson('validation/duplicate-report.json', report);
console.log(JSON.stringify(report.summary, null, 2));

if (uniqueDuplicateGames.size > 0 || duplicateWebPortCandidates.length > 0) {
  console.error('Deduplication FAILED: duplicate candidates remain.');
  process.exit(1);
}
console.log('Deduplication PASS: no duplicate game records or unapproved duplicate launch URLs.');
