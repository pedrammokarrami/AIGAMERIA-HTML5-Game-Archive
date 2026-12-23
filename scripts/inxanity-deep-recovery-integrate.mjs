// Integrates only the recovered parts from the deep Chromium / Playwright pass
// into the canonical recovery parts directory. An unresolved or failed deep
// candidate never removes or downgrades a previously verified port.

import fs from 'node:fs/promises';
import { readJson, writeJson, todayUTC, nowISO } from './lib.mjs';

const DEEP_SUMMARY = 'validation/deep-recovery-results/summary.json';
const DEEP_PASS = 'validation/deep-recovery-pass.json';
const PARTS_DIR = 'validation/recovery-results/parts';

const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const array = (value) => (Array.isArray(value) ? value : []);
const safeName = (value) => text(value).replace(/[^a-z0-9_.-]+/gi, '_');

const summary = await readJson(DEEP_SUMMARY);
const parts = array(summary.results);
const recovered = parts.filter((part) => part.status === 'PLAYABLE' || part.status === 'PARTIALLY_PLAYABLE');

await fs.mkdir(PARTS_DIR, { recursive: true });
for (const name of await fs.readdir(PARTS_DIR)) {
  if (name.startsWith('deep-') && name.endsWith('.json')) {
    await fs.unlink(`${PARTS_DIR}/${name}`);
  }
}

const integrated = [];
const integratedUrls = new Set();
for (const raw of recovered) {
  const key = text(raw.key);
  const gameId = text(raw.game_id);
  const url = text(raw.url);
  const status = text(raw.status);
  if (!key || !gameId || !url || !status) continue;
  const dedupe = `${gameId}::${raw.port_index}::${url}`;
  if (integratedUrls.has(dedupe)) continue;
  integratedUrls.add(dedupe);
  const filename = `deep-${safeName(key)}.json`;
  const part = {
    ...raw,
    original_key: key,
    key: `deep::${key}`,
    deep_recovery: true
  };
  await writeJson(`${PARTS_DIR}/${filename}`, part);
  integrated.push({
    game_id: gameId,
    title: text(raw.title) || gameId,
    port_index: Number(raw.port_index),
    url,
    url_source: text(raw.url_source),
    status,
    reason: text(raw.reason),
    surface_selector: text(raw.surface && raw.surface.selector),
    page_errors: array(raw.page_errors),
    input_effect: Boolean(raw.input_effect),
    loading_cleared: Boolean(raw.loading_cleared),
    candidate_source: text(raw.candidate_source) || null,
    license_note: text(raw.license_note) || null,
    file: filename
  });
}

const report = {
  schema_version: 'aigameria.archive-deep-recovery-pass/1',
  generated_at: nowISO(),
  checked_at: todayUTC(),
  source: {
    summary: DEEP_SUMMARY,
    alternatives: 'validation/deep-recovery-alternatives.json',
    parts: 'validation/deep-recovery-results/parts',
    integrated_parts: PARTS_DIR,
    note: 'Only a deep candidate whose own real Chromium probe found a non-blank rendered game surface is integrated. A failed or unresolved deep candidate never downgrades an existing catalog port.'
  },
  summary: {
    candidates_probed: parts.length,
    status_counts: summary.summary && summary.summary.counts ? summary.summary.counts : {},
    recovered_titles: summary.summary && summary.summary.recovered_titles ? summary.summary.recovered_titles : 0,
    integrated_parts: integrated.length,
    integrated_playable: integrated.filter((one) => one.status === 'PLAYABLE').length,
    integrated_partial: integrated.filter((one) => one.status === 'PARTIALLY_PLAYABLE').length,
    integrated_titles: new Set(integrated.map((one) => one.game_id)).size
  },
  integrated
};
await writeJson(DEEP_PASS, report);
console.log(JSON.stringify(report.summary, null, 2));
