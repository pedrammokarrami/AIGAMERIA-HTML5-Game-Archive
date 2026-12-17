import { writeJson, nowISO } from './lib.mjs';

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || null;
const headers = { 'user-agent': 'AIGAMERIA-Archive-Source-Research/1.0', accept: 'application/vnd.github+json' };
if (token) headers.authorization = `Bearer ${token}`;

const repoCandidates = [
  'ultimatejeeves/WebstationX', 'CodingChar/RS1Emulator', 'TabStationToo/TabStationToo',
  'brayanspagnol/ps2-web', 'alvaro-zamorano/ps2web', 'Mpcsj/ps1-web-emulator',
  'EmulatorJS/EmulatorJS', 'webretro/webretro', 'nostalgist/nostalgist', 'ethanaobrien/emulatorjs',
  'awesome-decomp/awesome-decomp-games', 'awesome-rebuilt/awesome-rebuilt-games',
  'BinBashBanana/webretro', 'arianrhodsandlot/nostalgist', 'SubmitGame/awesome-decomp-games',
  'no7z/awesome-rebuilt-games', 'libretro/libretro-database', 'libretro/RetroArch',
  'webrcade/webrcade', 'copy/v86', 'caiiiycuk/js-dos', 'snuri00/psp-web-recomp',
  'OpenVGDB/OpenVGDB', 'RobLoach/libretro-database-gametdb', 'XProger/OpenLara',
  'libretro/libretro-fceumm', 'libretro/nestopia', 'libretro/snes9x', 'libretro/gambatte-libretro',
  'libretro/libretro-mgba', 'libretro/melonDS', 'libretro/desmume', 'libretro/mupen64plus-libretro-nx',
  'libretro/pcsx_rearmed', 'libretro/beetle-saturn-libretro', 'libretro/FBNeo', 'libretro/mame',
  'libretro/stella2014-libretro', 'libretro/prosystem-libretro', 'libretro/libretro-handy',
  'libretro/virtualjaguar-libretro', 'libretro/Genesis-Plus-GX', 'libretro/picodrive',
  'libretro/beetle-pce-fast-libretro', 'hrydgard/ppsspp', 'dolphin-emu/dolphin', 'citra-emu/citra',
  'PCSX2/pcsx2', 'RPCS3/rpcs3', 'xemu-project/xemu', 'xenia-project/xenia'
];

const searchQueries = [
  'ps2 emulator wasm in:name,description',
  'playstation 2 browser emulator in:name,description',
  'dreamcast wasm emulator in:name,description',
  'gamecube wasm emulator in:name,description',
  'ps3 wasm emulator in:name,description',
  'xbox wasm emulator in:name,description',
  'psp browser emulator in:name,description',
  'sega saturn emulator wasm in:name,description'
];

async function gh(path) {
  try {
    const response = await fetch(`https://api.github.com${path}`, { headers, signal: AbortSignal.timeout(30_000) });
    let data = null;
    try { data = await response.json(); } catch { data = null; }
    return { ok: response.ok, status: response.status, data };
  } catch (error) {
    return { ok: false, status: null, error: error.message, data: null };
  }
}

async function checkRepo(fullName) {
  const result = await gh(`/repos/${fullName}`);
  if (!result.ok || !result.data || !result.data.full_name) {
    return { full_name: fullName, exists: false, status: result.status, error: result.error || result.data?.message || 'not found' };
  }
  const repo = result.data;
  return {
    full_name: repo.full_name,
    exists: true,
    status: result.status,
    html_url: repo.html_url,
    description: repo.description || null,
    archived: repo.archived ?? false,
    fork: repo.fork ?? false,
    default_branch: repo.default_branch || null,
    license: repo.license?.spdx_id || null,
    license_name: repo.license?.name || null,
    stargazers_count: repo.stargazers_count ?? 0,
    forks_count: repo.forks_count ?? 0,
    open_issues_count: repo.open_issues_count ?? 0,
    created_at: repo.created_at || null,
    pushed_at: repo.pushed_at || null,
    language: repo.language || null,
    size_kb: repo.size ?? 0
  };
}

const repoResults = [];
const concurrency = 4;
let nextRepo = 0;
async function repoWorker() {
  while (nextRepo < repoCandidates.length) {
    const current = repoCandidates[nextRepo];
    nextRepo += 1;
    const result = await checkRepo(current);
    repoResults.push(result);
    console.log(`${result.exists ? 'FOUND' : 'MISSING'} ${result.full_name}${result.exists ? ` license=${result.license ?? 'none'} archived=${result.archived} pushed=${result.pushed_at}` : ` status=${result.status}`}`);
  }
}
await Promise.all(Array.from({ length: concurrency }, () => repoWorker()));

const searchResults = [];
for (const query of searchQueries) {
  const result = await gh(`/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=5`);
  if (!result.ok || !result.data) {
    searchResults.push({ query, ok: false, status: result.status, error: result.error || result.data?.message || 'search failed', items: [] });
    console.log(`SEARCH_FAIL ${query} status=${result.status}`);
  } else {
    const items = (result.data.items || []).map((item) => ({
      full_name: item.full_name,
      html_url: item.html_url,
      description: item.description || null,
      license: item.license?.spdx_id || null,
      stargazers_count: item.stargazers_count ?? 0,
      archived: item.archived ?? false,
      pushed_at: item.pushed_at || null
    }));
    searchResults.push({ query, ok: true, status: result.status, total_count: result.data.total_count ?? 0, items });
    console.log(`SEARCH_OK ${query} total=${result.data.total_count ?? 0} top=${items[0]?.full_name ?? 'none'}`);
  }
  await new Promise((resolve) => setTimeout(resolve, 2200));
}

const summary = {
  repos_checked: repoResults.length,
  repos_found: repoResults.filter((repo) => repo.exists).length,
  repos_missing: repoResults.filter((repo) => !repo.exists).length,
  repos_with_license: repoResults.filter((repo) => repo.exists && repo.license).length,
  repos_without_license: repoResults.filter((repo) => repo.exists && !repo.license).length,
  search_queries: searchResults.length,
  search_queries_ok: searchResults.filter((search) => search.ok).length,
  search_results: searchResults.reduce((sum, search) => sum + (search.items?.length || 0), 0),
  token_used: Boolean(token)
};

await writeJson('validation/source-verification.json', {
  schema_version: '1.0.0',
  checked_at: nowISO(),
  method: 'GitHub REST API /repos/{owner}/{repo} and /search/repositories; existence, archived flag, license SPDX and last push date are recorded as returned.',
  summary,
  repository_results: repoResults.sort((a, b) => a.full_name.localeCompare(b.full_name)),
  search_results: searchResults
});

console.log(JSON.stringify(summary, null, 2));
