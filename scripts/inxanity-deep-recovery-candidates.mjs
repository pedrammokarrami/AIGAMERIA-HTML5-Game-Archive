// Builds the deep-recovery probe list for every still-unresolved title from
// the current catalog ports and the recorded INXANITY page. It does not invent
// URLs and it does not change the catalog.

import { readJson, writeJson, todayUTC, nowISO } from './lib.mjs';

const PAYLOAD_FILE = 'incoming/inxanity-payload.json';
const REPORT_FILE = 'validation/inxanity-recovery.json';
const CATALOG_FILE = 'catalog/games.json';
const ALT_FILE = 'validation/deep-recovery-alternatives.json';
const PREVIOUS_RESULTS = 'validation/deep-recovery-results/summary.json';
const OUT_FILE = 'validation/deep-recovery-candidates.json';

const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const array = (value) => (Array.isArray(value) ? value : []);
const isHttp = (value) => /^https?:\/\//i.test(text(value));
const REPO_ROOT = /^https?:\/\/github\.com\/[^/]+\/[^/]+\/?$/i;
const INXANITY_PAGE = /^https?:\/\/(www\.)?inxanitylabs\.com\//i;

const [payload, report, catalog, alternatives, previous] = await Promise.all([
  readJson(PAYLOAD_FILE).catch(() => null),
  readJson(REPORT_FILE),
  readJson(CATALOG_FILE),
  readJson(ALT_FILE).catch(() => null),
  readJson(PREVIOUS_RESULTS).catch(() => null)
]);

const mergeTarget = new Map();
for (const merge of array(payload && payload.game_merges)) mergeTarget.set(text(merge.slug), text(merge.game_id));
const gameById = new Map(array(catalog.games).map((game) => [text(game.id), game]));
const reportById = new Map(array(report.games).map((row) => [text(row.game_id), row]));
const baselineUnresolved = array(report.unresolved_games).map(text).filter(Boolean);
const recoveredIds = new Set(
  array(previous && previous.results)
    .filter((row) => row.status === 'PLAYABLE' || row.status === 'PARTIALLY_PLAYABLE')
    .map((row) => text(row.game_id))
);
const previousByUrl = new Map();
for (const row of array(previous && previous.results)) {
  previousByUrl.set(`${text(row.game_id)}::${text(row.url)}`, row);
}
const unresolved = baselineUnresolved.filter((id) => !recoveredIds.has(id));

const candidates = [];
for (const unresolvedId of unresolved) {
  const archiveId = mergeTarget.get(unresolvedId) || unresolvedId;
  const game = gameById.get(archiveId) || gameById.get(unresolvedId) || null;
  if (!game) continue;
  const row = reportById.get(archiveId) || reportById.get(unresolvedId) || {};
  const title = text(game.title) || text(row.title) || archiveId;
  for (const [portIndex, port] of array(game.web_ports).entries()) {
    const seen = new Set();
    const add = (url, source) => {
      const value = text(url);
      if (!isHttp(value) || seen.has(value)) return;
      if (source === 'deep-recovery-source-repository' && REPO_ROOT.test(value)) return;
      if (source === 'deep-recovery-inxanity-page') return;
      const before = previousByUrl.get(`${archiveId}::${value}`);
      if (before && before.status === 'NOT_RECOVERED') {
        if (Number(before.http_status) >= 400 || /^HTTP \d+/.test(text(before.reason)) || /navigation failed/i.test(text(before.reason))) {
          return;
        }
      }
      seen.add(value);
      candidates.push({
        key: `${archiveId}::${portIndex}::${source.replace(/^deep-recovery-/, '')}`,
        game_id: archiveId,
        title,
        port_name: text(port.name),
        port_index: portIndex,
        url: value,
        url_source: source,
        category: 'deep_recovery',
        recorded_url: text(port.launch_url) || text(port.source_url) || null,
        baseline_outcome: text(row.outcome) || null,
        candidate_source: `Recorded Archive port URL from catalog/games.json (${source.replace(/^deep-recovery-/, '')})`,
        license_note: 'The Archive port keeps its recorded license and legal_status; this does not invent redistribution permission.'
      });
    };
    add(port.launch_url, 'deep-recovery-launch-url');
    add(port.source_url, 'deep-recovery-source-url');
    add(port.source_repository, 'deep-recovery-source-repository');
    add(row.inxanity_url, 'deep-recovery-inxanity-page');
    if (!seen.size && isHttp(row.inxanity_url)) add(row.inxanity_url, 'deep-recovery-inxanity-page');
  }
}

const seenAlt = new Set(candidates.map((one) => `${one.game_id}::${one.port_index}::${one.url}`));
for (const alt of array(alternatives && alternatives.candidates)) {
  const id = text(alt.game_id);
  const url = text(alt.url);
  if (!id || !isHttp(url) || !unresolved.includes(id)) continue;
  const key = `${id}::${Number(alt.port_index)}::${url}`;
  if (seenAlt.has(key)) continue;
  const game = gameById.get(id) || null;
  const row = reportById.get(id) || {};
  const port = game ? array(game.web_ports)[Number(alt.port_index)] : null;
  seenAlt.add(key);
  candidates.push({
    ...alt,
    title: text(alt.title) || text(game && game.title) || id,
    port_name: text(alt.port_name) || text(port && port.name) || new URL(url).hostname,
    port_index: Number(alt.port_index),
    url,
    url_source: text(alt.url_source) || 'deep-recovery-alternative',
    category: 'deep_recovery',
    recorded_url: text(port && port.launch_url) || text(port && port.source_url) || text(row.inxanity_url) || null,
    baseline_outcome: text(row.outcome) || null
  });
}

const bySource = {};
for (const one of candidates) bySource[one.url_source] = (bySource[one.url_source] || 0) + 1;
const summary = {
  schema_version: 'aigameria.archive-deep-recovery-candidates/1',
  generated_at: nowISO(),
  checked_at: todayUTC(),
  source: {
    report: REPORT_FILE,
    catalog: CATALOG_FILE,
    payload: PAYLOAD_FILE,
    note: 'Every still-unresolved title and every recorded port URL already in the Archive, plus the recorded INXANITY page as a last-resort launcher; a repository root is never used as a game surface.'
  },
  summary: {
    unresolved_titles: unresolved.length,
    candidates: candidates.length,
    titles: new Set(candidates.map((one) => one.game_id)).size,
    by_url_source: bySource
  },
  candidates
};
await writeJson(OUT_FILE, summary);
console.log(JSON.stringify(summary.summary, null, 2));
