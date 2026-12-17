import { readJson, writeJson, todayUTC } from './lib.mjs';

const { sources } = await readJson('catalog/sources.json');
const summary = sources.map((source) => ({
  id: source.id,
  name: source.name,
  kind: source.kind,
  license: source.license,
  license_status: source.license_status,
  reviewed_at: source.reviewed_at,
  runs_in_browser: source.runs_in_browser,
  official_game_source: source.official_game_source,
  asset_requirements: source.asset_requirements,
  suitable_for_aigameria: source.suitable_for_aigameria
}));

await writeJson('validation/source-review.json', {
  reviewed_at: todayUTC(),
  count: summary.length,
  clear_license: summary.filter((source) => source.license_status === 'CLEAR').length,
  unclear_license: summary.filter((source) => source.license_status === 'CLEAR').length === 0 ? summary.length : summary.filter((source) => source.license_status !== 'CLEAR').length,
  sources: summary
});

console.table(summary.map((source) => ({
  id: source.id,
  kind: source.kind,
  license: source.license ?? 'unclear',
  status: source.license_status,
  browser: source.runs_in_browser,
  official_game_source: source.official_game_source
})));
