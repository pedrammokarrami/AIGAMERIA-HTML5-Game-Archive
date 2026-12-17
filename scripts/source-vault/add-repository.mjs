import {
  CATALOG_REL, readJson, writeJson, todayUTC, parseArgs, normalizeRepo, projectId,
} from './lib.mjs';

function listArg(value) {
  if (!value) return [];
  return String(value).split(',').map((item) => item.trim()).filter(Boolean);
}

async function main() {
  const args = parseArgs();
  const repo = args.repo || args._[0];
  if (!repo) {
    console.error('Usage: node scripts/source-vault/add-repository.mjs --repo owner/name --bucket emulators --subdir nintendo --kind standalone_emulator --title "Name" [--platforms "A, B"] [--targets "Native, libretro"] [--maturity stable] [--notes "..."]');
    process.exitCode = 2;
    return;
  }
  const normalized = normalizeRepo(repo);
  const catalog = await readJson(CATALOG_REL);
  catalog.projects = Array.isArray(catalog.projects) ? catalog.projects : [];

  const duplicate = catalog.projects.find((candidate) => {
    try { return normalizeRepo(candidate.repo).key === normalized.key; } catch { return false; }
  });
  if (duplicate) {
    console.error(`Candidate already exists in catalog: ${duplicate.id} (${duplicate.repo})`);
    process.exitCode = 1;
    return;
  }

  const candidate = {
    id: projectId({ id: args.id || normalized.slug, repo: normalized.fullName }),
    title: args.title || normalized.fullName,
    repo: normalized.fullName,
    bucket: args.bucket || 'other',
    subdir: args.subdir || '',
    kind: args.kind || 'unknown',
    platforms: listArg(args.platforms),
    execution_targets: listArg(args.targets),
    maturity: args.maturity || 'unknown',
    notes: args.notes || 'Added through add-repository.mjs; verify technical health and user-file requirements before relying on it.',
  };
  if (args.defer) {
    candidate.defer_import = true;
    candidate.defer_reason = args.reason || 'Deferred by curation policy.';
  }
  if (args['no-import']) candidate.import = false;

  catalog.projects.push(candidate);
  catalog.generated = todayUTC();
  await writeJson(CATALOG_REL, catalog);
  console.log(`Added candidate ${candidate.id} (${candidate.repo}) under source-vault/${candidate.bucket}/${candidate.subdir || ''}.`);
  console.log('Run the import workflow or: node scripts/source-vault/import.mjs --update');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
