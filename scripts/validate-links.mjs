import { readJson, writeJson, nowISO } from './lib.mjs';

const { games } = await readJson('catalog/games.json');
const { sources } = await readJson('catalog/sources.json');

const linkMap = new Map();
function addLink(url, label) {
  if (!url) return;
  if (!linkMap.has(url)) linkMap.set(url, []);
  linkMap.get(url).push(label);
}

for (const game of games) {
  addLink(game.web_ports.find((port) => port.source_url === game.web_ports[0].source_url)?.source_url, `game:${game.id}:source_url`);
  for (const port of game.web_ports) {
    addLink(port.source_url, `game:${game.id}:source_url`);
    addLink(port.source_repository, `game:${game.id}:source_repository`);
    addLink(port.launch_url, `game:${game.id}:launch_url`);
  }
}
for (const source of sources) {
  addLink(source.url, `source:${source.id}:url`);
  addLink(source.repository, `source:${source.id}:repository`);
}

const urls = [...linkMap.keys()];
const results = [];
let nextIndex = 0;
const concurrency = 6;

function classify(status) {
  if (status === null) return 'network_error';
  if (status >= 200 && status < 400) return 'ok';
  if (status === 404 || status === 410) return 'dead';
  if (status === 401 || status === 403 || status === 429) return 'blocked';
  if (status >= 400 && status < 500) return 'client_error';
  if (status >= 500) return 'server_error';
  return 'unknown';
}

async function fetchOnce(url) {
  const response = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
    signal: AbortSignal.timeout(25_000),
    headers: {
      'user-agent': 'Mozilla/5.0 (compatible; AIGAMERIA-Archive-Validator/1.0; +https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive)',
      accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
      'accept-language': 'en-US,en;q=0.8'
    }
  });
  const status = response.status;
  const finalUrl = response.url;
  try {
    await response.body?.cancel();
  } catch {
    // The body may already be consumed or absent; the status is still valid.
  }
  return { status, finalUrl };
}

async function checkUrl(url) {
  const startedAt = Date.now();
  let attempt = 0;
  let last = { status: null, finalUrl: null, error: null };
  while (attempt < 2) {
    attempt += 1;
    try {
      last = await fetchOnce(url);
      if (![429, 502, 503, 504].includes(last.status) || attempt === 2) break;
      await new Promise((resolve) => setTimeout(resolve, 2_500));
    } catch (error) {
      last = { status: null, finalUrl: null, error: error.message };
      if (attempt === 2) break;
      await new Promise((resolve) => setTimeout(resolve, 1_500));
    }
  }
  const classification = last.error ? 'network_error' : classify(last.status);
  return {
    url,
    references: linkMap.get(url),
    status: last.status,
    final_url: last.finalUrl && last.finalUrl !== url ? last.finalUrl : null,
    classification,
    ok: classification === 'ok',
    error: last.error,
    attempts: attempt,
    duration_ms: Date.now() - startedAt
  };
}

async function worker() {
  while (nextIndex < urls.length) {
    const current = urls[nextIndex];
    nextIndex += 1;
    const result = await checkUrl(current);
    results.push(result);
    const marker = result.ok ? 'OK' : result.classification.toUpperCase();
    console.log(`${marker} ${result.status ?? 'ERR'} ${result.url}${result.error ? ` (${result.error})` : ''}`);
  }
}

await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, () => worker()));

results.sort((a, b) => a.url.localeCompare(b.url));
const byClassification = {};
for (const result of results) byClassification[result.classification] = (byClassification[result.classification] || 0) + 1;
const broken = results.filter((result) => !result.ok);

const report = {
  checked_at: new Date().toISOString(),
  method: 'HTTP GET with redirects followed; status 2xx/3xx is OK; 404/410 is dead; 401/403/429 is blocked; network failures are recorded separately.',
  total_urls: results.length,
  ok_urls: results.filter((result) => result.ok).length,
  non_ok_urls: broken.length,
  by_classification: byClassification,
  broken_links: broken,
  results
};

await writeJson('validation/broken-links.json', report);
console.log(JSON.stringify({
  total_urls: report.total_urls,
  ok_urls: report.ok_urls,
  non_ok_urls: report.non_ok_urls,
  by_classification: report.by_classification,
  generated_at: report.checked_at
}, null, 2));
