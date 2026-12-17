import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ROOT, CATALOG_REL, CONFIG_REL, METADATA_FILE, readJson, writeJson, nowISO,
  projectId, localRelDir, metadataRelPath, normalizeRepo, pathExists,
  computeTreeHash, analyzeTree, isBlockedFile, GENERATED_DIR_NAMES,
} from './lib.mjs';

async function inspectForbidden(rootDir) {
  const forbidden = [];
  async function walk(dir, relDir = '') {
    let entries;
    try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.name === '.git') {
        forbidden.push({ path: rel, reason: 'git_metadata' });
        continue;
      }
      if (entry.isDirectory()) {
        if (GENERATED_DIR_NAMES.has(entry.name)) {
          forbidden.push({ path: rel, reason: 'generated_dependency_or_cache_directory' });
          continue;
        }
        await walk(full, rel);
        continue;
      }
      if (entry.isFile() && rel !== METADATA_FILE) {
        let size = 0;
        try { size = (await fs.lstat(full)).size; } catch { /* ignore */ }
        const reason = isBlockedFile(rel, entry.name, size);
        if (reason) forbidden.push({ path: rel, reason });
      }
    }
  }
  await walk(rootDir);
  return forbidden;
}

async function main() {
  const config = await readJson(CONFIG_REL);
  const catalog = await readJson(CATALOG_REL);
  const candidates = catalog.projects || [];

  const projects = [];
  const issues = [];
  const seenRepos = new Map();
  const seenCommits = new Map();
  let importedCount = 0;
  let modifiedCount = 0;
  let totalBytes = 0;
  let totalFiles = 0;

  for (const candidate of candidates) {
    const id = projectId(candidate);
    const relDir = localRelDir(candidate);
    const metadata = await readJson(metadataRelPath(candidate), null);
    const dirAbs = path.join(ROOT, relDir);

    if (!metadata) continue;
    if (!(await pathExists(dirAbs))) {
      issues.push({ id, repo: candidate.repo, issue: 'metadata_exists_but_directory_missing', local_directory: relDir });
      projects.push({ id, repo: candidate.repo, local_directory: relDir, status: 'MISSING_DIRECTORY' });
      continue;
    }

    importedCount += 1;
    const checks = { metadata_present: true, directory_present: true, hash_match: null, required_fields: true, forbidden_files: [] };
    const missingFields = [];
    for (const field of ['original_url', 'repository_owner', 'repository_name', 'upstream_commit_sha', 'import_date', 'local_directory', 'health_status']) {
      if (!metadata[field]) missingFields.push(field);
    }
    if (!metadata.license?.identifier) missingFields.push('license.identifier');
    if (missingFields.length) {
      checks.required_fields = false;
      issues.push({ id, repo: candidate.repo, issue: 'missing_metadata_fields', fields: missingFields });
    }

    let currentHash = null;
    try {
      currentHash = await computeTreeHash(dirAbs);
      checks.hash_match = currentHash === metadata.local_content_hash;
      if (!checks.hash_match) {
        modifiedCount += 1;
        issues.push({
          id,
          repo: candidate.repo,
          issue: 'local_content_hash_mismatch',
          expected: metadata.local_content_hash,
          actual: currentHash,
          note: 'Local modifications are allowed; updates will refuse to overwrite them automatically.',
        });
      }
    } catch (error) {
      checks.hash_match = false;
      issues.push({ id, repo: candidate.repo, issue: 'hash_computation_failed', error: error.message });
    }

    const tree = await analyzeTree(dirAbs);
    checks.forbidden_files = await inspectForbidden(dirAbs);
    if (checks.forbidden_files.length) {
      issues.push({
        id,
        repo: candidate.repo,
        issue: 'forbidden_generated_or_asset_files_present',
        examples: checks.forbidden_files.slice(0, 20),
      });
    }
    if (tree.source_file_count === 0) {
      issues.push({ id, repo: candidate.repo, issue: 'no_source_files_present' });
    }

    const repoKey = normalizeRepo(candidate.repo).key;
    if (seenRepos.has(repoKey)) {
      issues.push({ id, repo: candidate.repo, issue: 'duplicate_catalog_repository', first_id: seenRepos.get(repoKey) });
    } else {
      seenRepos.set(repoKey, id);
    }
    if (metadata.upstream_commit_sha && metadata.upstream_commit_sha !== 'UNKNOWN') {
      if (seenCommits.has(metadata.upstream_commit_sha) && seenCommits.get(metadata.upstream_commit_sha) !== repoKey) {
        issues.push({
          id,
          repo: candidate.repo,
          issue: 'duplicate_upstream_commit',
          other_repo: seenCommits.get(metadata.upstream_commit_sha),
          commit: metadata.upstream_commit_sha,
        });
      } else {
        seenCommits.set(metadata.upstream_commit_sha, repoKey);
      }
    }

    totalBytes += tree.total_bytes;
    totalFiles += tree.file_count;
    projects.push({
      id,
      repo: candidate.repo,
      local_directory: relDir,
      upstream_commit_sha: metadata.upstream_commit_sha,
      health_status: metadata.health_status,
      build_status: metadata.build_status,
      bytes: tree.total_bytes,
      files: tree.file_count,
      source_files: tree.source_file_count,
      checks,
      status: checks.hash_match ? 'VERIFIED' : 'MODIFIED_LOCALLY',
    });
  }

  const report = {
    schema_version: '1.0.0',
    generated_at: nowISO(),
    policy_config: {
      max_repo_api_size_kb: config.maxRepoApiSizeKb,
      max_single_repo_bytes: config.maxSingleRepoBytes,
      max_total_source_bytes: config.maxTotalSourceBytes,
      max_file_bytes: config.maxFileBytes,
    },
    totals: {
      imported_projects: importedCount,
      modified_locally: modifiedCount,
      total_bytes: totalBytes,
      total_files: totalFiles,
      issues: issues.length,
    },
    issues,
    projects,
  };
  await writeJson('source-vault/source-manifests/integrity-report.json', report);
  console.log(`Integrity verification: imported=${importedCount}, modified_locally=${modifiedCount}, issues=${issues.length}, files=${totalFiles}, bytes=${totalBytes}`);
  if (issues.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
