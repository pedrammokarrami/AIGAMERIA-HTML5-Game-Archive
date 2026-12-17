import { readJson, writeJson, todayUTC } from './lib.mjs';

const date = todayUTC();
let verification = null;
try {
  verification = await readJson('validation/source-verification.json');
} catch {
  console.log('No validation/source-verification.json; license merge skipped.');
  process.exit(0);
}

const repoMap = new Map();
for (const repo of verification.repository_results || []) {
  if (repo?.full_name) repoMap.set(repo.full_name.toLowerCase(), repo);
}

function repoFullName(url) {
  if (typeof url !== 'string') return null;
  const match = url.match(/^https:\/\/github\.com\/([^/]+\/[^/#?]+)/i);
  return match ? match[1].toLowerCase() : null;
}

const [emulatorsData, coresData] = await Promise.all([readJson('catalog/emulators.json'), readJson('catalog/cores.json')]);
let updatedEmulators = 0;
let updatedCores = 0;
let clearEmulators = 0;
let clearCores = 0;

function apply(entry) {
  const fullName = repoFullName(entry.repository);
  if (!fullName || !repoMap.has(fullName)) return false;
  const repo = repoMap.get(fullName);
  if (!repo.exists) return false;
  if (repo.license) {
    entry.license = repo.license;
    entry.license_status = 'CLEAR';
    entry.license_evidence = `GitHub API research on ${date} reported ${repo.license} for ${repo.full_name}.`;
  } else {
    entry.license_status = 'UNCLEAR';
    entry.license_evidence = `GitHub API research on ${date} reported no detected license for ${repo.full_name}.`;
    if (entry.license === 'UNVERIFIED') entry.license = null;
  }
  return true;
}

for (const emulator of emulatorsData.emulators) {
  if (apply(emulator)) updatedEmulators += 1;
  if (emulator.license_status === 'CLEAR') clearEmulators += 1;
}
for (const core of coresData.cores) {
  if (apply(core)) updatedCores += 1;
  if (core.license_status === 'CLEAR') clearCores += 1;
}

await writeJson('catalog/emulators.json', emulatorsData);
await writeJson('catalog/cores.json', coresData);

console.log(JSON.stringify({ emulators_updated: updatedEmulators, cores_updated: updatedCores, emulators_clear_license: clearEmulators, cores_clear_license: clearCores }, null, 2));
