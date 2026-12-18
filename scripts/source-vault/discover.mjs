import {
  CATALOG_REL, CONFIG_REL, DISCOVERY_REL, readJson, writeJson, nowISO, ghApi, sleep, normalizeRepo,
} from './lib.mjs';

async function main() {
  const config = await readJson(CONFIG_REL);
  const catalog = await readJson(CATALOG_REL);
  const catalogRepos = new Set(
    (catalog.projects || []).map((candidate) => {
      try { return normalizeRepo(candidate.repo).key; } catch { return String(candidate.repo || '').toLowerCase(); }
    }),
  );
  const queries = config.discovery?.queries || [];
  const perPage = config.discovery?.per_page || 5;
  const delayMs = config.discovery?.delay_ms_between_queries || 2200;

  const results = [];
  const unique = new Map();
  let errors = 0;

  for (let i = 0; i < queries.length; i += 1) {
    const entry = queries[i];
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(entry.query)}&sort=stars&order=desc&per_page=${perPage}`;
    const response = await ghApi(url, { accept: 'application/vnd.github+json', retries: 2 });
    if (!response.ok) {
      errors += 1;
      results.push({
        category: entry.category,
        query: entry.query,
        ok: false,
        error: response.error || `http_${response.status}`,
        total_count: null,
        items: [],
      });
      console.log(`[discovery:error] ${entry.query} — ${response.error}`);
    } else {
      const items = (response.data?.items || []).map((item) => {
        const key = String(item.full_name || '').toLowerCase();
        const record = {
          full_name: item.full_name,
          html_url: item.html_url,
          description: item.description || null,
          stars: item.stargazers_count ?? null,
          forks: item.forks_count ?? null,
          language: item.language || null,
          license: item.license?.spdx_id || 'UNVERIFIED',
          archived: Boolean(item.archived),
          last_push: item.pushed_at || null,
          in_catalog: catalogRepos.has(key),
        };
        if (!unique.has(key) && !record.in_catalog) unique.set(key, record);
        return record;
      });
      results.push({
        category: entry.category,
        query: entry.query,
        ok: true,
        total_count: response.data?.total_count ?? null,
        items,
      });
      console.log(`[discovery] ${entry.query} — ${items.length} top results (${response.data?.total_count ?? '?'} total)`);
    }
    if (i < queries.length - 1) await sleep(delayMs);
  }

  const discoveredOnly = [...unique.values()].sort((a, b) => (b.stars || 0) - (a.stars || 0));
  const output = {
    schema_version: '1.0.0',
    generated_at: nowISO(),
    discovery_method: 'GitHub repository search API (top results per query, stars-sorted)',
    note: 'Search results are discovery candidates only. They are not imported automatically unless explicitly curated into source-vault/source-catalog.json.',
    catalog_unique_count: catalogRepos.size,
    extra_unique_count: discoveredOnly.length,
    total_unique_discovered_count: catalogRepos.size + discoveredOnly.length,
    query_count: queries.length,
    error_count: errors,
    queries: results,
    discovered_not_in_catalog: discoveredOnly,
  };
  await writeJson(DISCOVERY_REL, output);
  console.log(`Discovery summary: queries=${queries.length}, errors=${errors}, extra_unique=${discoveredOnly.length}, catalog_unique=${catalogRepos.size}`);
}

main().catch((error) => {
  console.error(error);
  // Discovery is best-effort. Preserve previous results rather than failing the import job.
  process.exitCode = 0;
});
