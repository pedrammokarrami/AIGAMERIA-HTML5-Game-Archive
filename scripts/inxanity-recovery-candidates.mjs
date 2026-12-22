// Builds the recovery candidates for the INXANITY titles whose Archive ports
// are not PLAYABLE: one candidate per (game, port) with the real game URL,
// taken only from the measured data already in this repository:
//   incoming/inxanity-payload.json -> evidence.games (the INXANITY verdicts and URLs)
//   catalog/games.json (the current ports and statuses)
// Nothing is invented: a port whose URL is only the INXANITY Games page is
// skipped unless the INXANITY evidence itself recorded a real game URL.
//
// Run with: node scripts/inxanity-recovery-candidates.mjs

import { readJson, writeJson, todayUTC, nowISO } from './lib.mjs';

const PAYLOAD_FILE = 'incoming/inxanity-payload.json';
const REPROBE_FILE = 'validation/url-reprobe.json';
const OUT_FILE = 'validation/recovery-candidates.json';

const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const array = (value) => (Array.isArray(value) ? value : []);
const isUrl = (value) => /^https?:\/\//i.test(text(value));
const INXANITY_PAGE = /^https?:\/\/(www\.)?inxanitylabs\.com\//i;
const REPO_ROOT = /^https?:\/\/github\.com\/[^/]+\/[^/]+\/?$/i;

const [payload, reprobe, gamesData] = await Promise.all([
  readJson(PAYLOAD_FILE),
  readJson(REPROBE_FILE).catch(() => null),
  readJson('catalog/games.json')
]);

const evidenceGames =
  payload && payload.evidence && payload.evidence.games && typeof payload.evidence.games === 'object'
    ? payload.evidence.games
    : {};
const mergeTarget = new Map();
for (const merge of array(payload && payload.game_merges)) mergeTarget.set(text(merge.slug), text(merge.game_id));
const gameById = new Map(array(gamesData.games).map((game) => [text(game.id), game]));
const reprobeByPort = new Map();
for (const result of array(reprobe && reprobe.results)) {
  reprobeByPort.set(`${text(result.game_id)}::${result.port_index}`, result);
}

function categoryOf(port, verdict, reprobed) {
  if (reprobed && reprobed.ok) return 'http_only';
  if (text(port.verification_status) === 'UNAVAILABLE') return 'unavailable';
  if (text(port.verification_status) === 'BROKEN') return 'broken';
  if (text(port.verification_status) === 'EXTERNAL_ONLY') return 'external_only';
  return 'partially_playable';
}

function realUrl(...values) {
  for (const value of values) {
    const url = text(value);
    if (!isUrl(url)) continue;
    if (INXANITY_PAGE.test(url)) continue;
    if (REPO_ROOT.test(url)) continue;
    return url;
  }
  return '';
}

const candidates = [];
const skipped = [];
for (const row of Object.values(evidenceGames)) {
  const verdict = text(row.verdict).toUpperCase();
  if (verdict === 'PLAYABLE') continue;
  const slug = text(row.game_id);
  const archiveId = mergeTarget.get(slug) || slug;
  const game = gameById.get(archiveId) || null;
  if (!game) {
    skipped.push({ game_id: archiveId, reason: 'the archive catalog has no record of this game' });
    continue;
  }
  const ports = array(game.web_ports);
  let added = 0;
  for (const [index, port] of ports.entries()) {
    if (text(port.verification_status) === 'PLAYABLE') continue;
    const url = realUrl(port.launch_url, port.source_url, row.url);
    if (!url) {
      skipped.push({
        game_id: archiveId,
        port_index: index,
        reason: 'no direct game URL is recorded: only the INXANITY Games page or a source repository page exists and the INXANITY evidence records no hosted game URL'
      });
      continue;
    }
    const key = `${archiveId}::${index}`;
    const reprobed = reprobeByPort.get(key) || null;
    candidates.push({
      key,
      game_id: archiveId,
      port_index: index,
      port_name: text(port.name),
      url,
      url_source:
        url === text(port.launch_url) ? 'launch_url' : url === text(port.source_url) ? 'source_url' : 'inxanity-evidence-url',
      current_status: text(port.verification_status),
      inxanity_slug: slug,
      inxanity_verdict: verdict,
      inxanity_reason: text(row.reason) || text(row.evidence) || '',
      category: categoryOf(port, verdict, reprobed),
      http_only: Boolean(reprobed && reprobed.ok),
      url_reprobe: reprobed
        ? {
            probe_url: text(reprobed.probe_url) || null,
            http_status: reprobed.http_status ?? null,
            ok: Boolean(reprobed.ok),
            checked_at: text(reprobed.checked_at) || null,
            status_before: text(reprobed.status_before) || null,
            status_after: text(reprobed.status_after) || null
          }
        : null,
      scheme: text(url).toLowerCase().startsWith('https://') ? 'https' : 'http'
    });
    added += 1;
  }
  if (!added) {
    skipped.push({ game_id: archiveId, reason: 'every port is already PLAYABLE or has no real game URL' });
  }
}

const order = { http_only: 1, external_only: 2, partially_playable: 3, broken: 4, unavailable: 5 };
candidates.sort(
  (a, b) =>
    (order[a.category] || 9) - (order[b.category] || 9) ||
    a.game_id.localeCompare(b.game_id) ||
    a.port_index - b.port_index
);
const byCategory = {};
for (const one of candidates) byCategory[one.category] = (byCategory[one.category] || 0) + 1;
const titles = new Set(candidates.map((one) => one.game_id));
const report = {
  schema_version: 'aigameria.archive-inxanity-recovery-candidates/1',
  generated_at: nowISO(),
  checked_at: todayUTC(),
  source: {
    payload: PAYLOAD_FILE,
    evidence: 'incoming/inxanity-payload.json -> evidence.games (the 306 INXANITY titles)',
    archive_catalog: 'catalog/games.json',
    url_reprobe: REPROBE_FILE,
    note: 'One candidate per (game, port) whose Archive port is not PLAYABLE, with the real game URL recorded by the source. The INXANITY Games page itself is never probed as a game surface.'
  },
  summary: {
    candidates: candidates.length,
    titles: titles.size,
    by_category: byCategory,
    http_only: candidates.filter((one) => one.http_only).length,
    skipped: skipped.length
  },
  skipped,
  candidates
};
await writeJson(OUT_FILE, report);
console.log(JSON.stringify(report.summary, null, 2));
