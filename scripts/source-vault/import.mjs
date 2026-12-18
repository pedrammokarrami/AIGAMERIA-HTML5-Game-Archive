import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ROOT, VAULT_ROOT, CATALOG_REL, CONFIG_REL, ATTEMPTS_REL, METADATA_FILE,
  readJson, writeJson, todayUTC, nowISO, parseArgs, splitRepo, normalizeRepo,
  projectId, localRelDir, metadataRelPath, ghApi, runCommand, runShell,
  pathExists, ensureDir, removePath, removeGitMetadata, applyExclusions,
  analyzeTree, computeTreeHash, scanSuspicious, scanAiCapabilities, shortSha,
  sleep,
} from './lib.mjs';

const args = parseArgs();
const only = args.repo || args.only || args._[0] || null;
const dryRun = Boolean(args['dry-run']);

function attemptRecord(candidate, result, extra = {}) {
  return {
    id: projectId(candidate),
    title: candidate.title,
    repo: candidate.repo,
    bucket: candidate.bucket,
    subdir: candidate.subdir || '',
    kind: candidate.kind || 'unknown',
    platforms: candidate.platforms || [],
    maturity: candidate.maturity || 'unknown',
    result,
    ...extra,
  };
}

async function getRepoMetadata(owner, name) {
  const response = await ghApi(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`);
  if (!response.ok) return { ok: false, status: response.status, error: response.error, data: response.data };
  return { ok: true, status: response.status, data: response.data };
}

async function getBranchCommit(owner, name, branch) {
  if (!branch) return null;
  const response = await ghApi(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/branches/${encodeURIComponent(branch)}`);
  if (response.ok && response.data?.commit?.sha) return response.data.commit.sha;
  return null;
}

async function downloadTarball(owner, name, sha, destination, tarPath) {
  const url = `https://codeload.github.com/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/tar.gz/${sha}`;
  const headers = { 'User-Agent': 'AIGAMERIA-source-vault/1.0' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(url, { headers, redirect: 'follow' });
  if (!response.ok) return { ok: false, error: `tarball_http_${response.status}` };
  const buffer = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(tarPath, buffer);
  await ensureDir(destination);
  const extracted = await runCommand('tar', ['-xzf', tarPath, '--strip-components=1', '-C', destination], { cwd: ROOT, timeoutMs: 300000 });
  if (extracted.exitCode !== 0) {
    return { ok: false, error: `tarball_extract_failed: ${(extracted.stderr || extracted.stdout).slice(-500)}` };
  }
  return { ok: true, bytes: buffer.length };
}

async function importCandidate(candidate, config, existingMetadata, existingDir, existingBytes, totalBytes) {
  const { owner, name } = splitRepo(candidate.repo);
  const id = projectId(candidate);
  const relDir = localRelDir(candidate);

  const repoMeta = await getRepoMetadata(owner, name);
  if (!repoMeta.ok) {
    if (repoMeta.status === 404) {
      return { result: attemptRecord(candidate, 'MISSING_UPSTREAM_REPOSITORY', { reason: 'GitHub API returned 404 for the upstream repository.' }) };
    }
    return { result: attemptRecord(candidate, 'IMPORT_FAILED', { reason: `GitHub metadata request failed: ${repoMeta.error}` }) };
  }

  const data = repoMeta.data;
  const canonicalFullName = data.full_name || `${owner}/${name}`;
  const canonicalOwner = data.owner?.login || owner;
  const canonicalName = data.name || name;
  const branch = data.default_branch || 'main';
  const upstream = {
    repository_owner: canonicalOwner,
    repository_name: canonicalName,
    repository_full_name: canonicalFullName,
    original_url: `https://github.com/${canonicalFullName}`,
    default_branch: branch,
    description: data.description || null,
    stars: data.stargazers_count ?? null,
    forks: data.forks_count ?? null,
    pushed_at: data.pushed_at || null,
    archived: Boolean(data.archived),
    disabled: Boolean(data.disabled),
    size_kb: data.size ?? null,
    language: data.language || null,
    license_api: data.license || null,
  };

  if (data.disabled) {
    return { result: attemptRecord(candidate, 'MISSING_UPSTREAM_REPOSITORY', { reason: 'Upstream repository is disabled.', upstream }) };
  }

  const headSha = await getBranchCommit(canonicalOwner, canonicalName, branch);
  let commitSha = headSha;
  if (!commitSha) {
    commitSha = await new Promise(async (resolve) => {
      const fetched = await ghApi(`/repos/${encodeURIComponent(canonicalOwner)}/${encodeURIComponent(canonicalName)}/commits?per_page=1`);
      resolve(fetched.ok && Array.isArray(fetched.data) && fetched.data[0]?.sha ? fetched.data[0].sha : null);
    });
  }

  if (candidate.import === false) {
    return {
      result: attemptRecord(candidate, 'DEFERRED_POLICY', {
        reason: candidate.defer_reason || 'Catalog policy marks this candidate as a research reference only.',
        upstream,
        upstream_commit_sha: commitSha,
      }),
    };
  }

  if (candidate.defer_import) {
    return {
      result: attemptRecord(candidate, 'DEFERRED_POLICY', {
        reason: candidate.defer_reason || 'Catalog policy defers this candidate.',
        upstream,
        upstream_commit_sha: commitSha,
      }),
    };
  }

  const apiLimit = candidate.allow_api_size_over_guard ? Number.POSITIVE_INFINITY : config.maxRepoApiSizeKb;
  if (data.size && data.size > apiLimit) {
    return {
      result: attemptRecord(candidate, 'DEFERRED_SIZE_LIMIT', {
        reason: `Upstream GitHub repository size ${data.size} KB exceeds maxRepoApiSizeKb=${config.maxRepoApiSizeKb}.`,
        upstream,
        upstream_commit_sha: commitSha,
      }),
    };
  }

  const metadataAbs = path.join(ROOT, metadataRelPath(candidate));
  const dirAbs = path.join(ROOT, relDir);
  const existingOnDisk = await pathExists(dirAbs);
  if (existingOnDisk) {
    // Repair any stray .git metadata left by older snapshots/submodule operations.
    await removeGitMetadata(dirAbs);
  }
  const policyTag = config.source_policy_reimport_tag || null;
  const requiredReimportTags = [...new Set([
    ...(candidate.force_reimport_tags || []),
    ...(policyTag ? [policyTag] : []),
  ])];
  const appliedReimportTags = existingMetadata?.policy_reimport_tags || [];
  const needsForcedReimport = requiredReimportTags.some((tag) => !appliedReimportTags.includes(tag));

  if (!needsForcedReimport && existingMetadata && existingOnDisk && commitSha && existingMetadata.upstream_commit_sha === commitSha) {
    return {
      result: attemptRecord(candidate, 'UNCHANGED', {
        reason: 'Local snapshot already records the current upstream default-branch commit.',
        upstream_commit_sha: commitSha,
        local_directory: relDir,
      }),
      importDate: existingMetadata.import_date,
    };
  }

  if (!needsForcedReimport && existingOnDisk && existingMetadata) {
    const currentHash = await computeTreeHash(dirAbs);
    if (!existingMetadata.local_content_hash) {
      return {
        result: attemptRecord(candidate, 'LOCAL_HASH_UNAVAILABLE_SKIP_UPDATE', {
          reason: 'Existing snapshot has no content hash; refusing to overwrite it automatically.',
          upstream_commit_sha: commitSha,
          local_directory: relDir,
        }),
      };
    }
    if (currentHash !== existingMetadata.local_content_hash) {
      return {
        result: attemptRecord(candidate, 'LOCAL_MODIFICATIONS_PRESENT_SKIP_UPDATE', {
          reason: 'Local content hash differs from the hash recorded at import time; update skipped to preserve local modifications.',
          upstream_commit_sha: commitSha,
          local_directory: relDir,
          expected_hash: existingMetadata.local_content_hash,
          actual_hash: currentHash,
        }),
      };
    }
  }

  const maxTotalBytes = config.maxTotalSourceBytes || 4000000000;
  if (!existingOnDisk && totalBytes >= maxTotalBytes) {
    return {
      result: attemptRecord(candidate, 'DEFERRED_TOTAL_BUDGET', {
        reason: `Source budget is already full at ${totalBytes} bytes (maxTotalSourceBytes=${maxTotalBytes}); candidate was not cloned.`,
        upstream_commit_sha: commitSha,
        upstream,
      }),
    };
  }
  if (!existingOnDisk && (maxTotalBytes - totalBytes) < 1024 * 1024) {
    return {
      result: attemptRecord(candidate, 'DEFERRED_TOTAL_BUDGET', {
        reason: `Less than 1 MB remains in the source budget (already ${totalBytes} of ${maxTotalBytes} bytes).`,
        upstream_commit_sha: commitSha,
        upstream,
      }),
    };
  }

  const stagingRoot = path.join(VAULT_ROOT, '.staging');
  const stagingDir = path.join(stagingRoot, `${id}-${Date.now()}`);
  const tarPath = path.join(stagingRoot, `${id}-${Date.now()}.tar.gz`);
  await ensureDir(stagingRoot);
  await removePath(stagingDir);

  const cloneEnv = {
    ...process.env,
    GIT_TERMINAL_PROMPT: '0',
    GIT_LFS_SKIP_SMUDGE: '1',
    GIT_ASKPASS: 'true',
  };
  const cloneTimeoutMs = (config.gitCloneTimeoutMinutes || 15) * 60 * 1000;
  let cloneResult = await runCommand(
    'git',
    ['clone', '--depth', '1', '--single-branch', '--no-tags', '--branch', branch, `https://github.com/${canonicalFullName}.git`, stagingDir],
    { cwd: ROOT, env: cloneEnv, timeoutMs: cloneTimeoutMs, maxBuffer: 120000 },
  );
  let usedTarballFallback = false;
  let fallbackDetail = null;
  let cloneError = '';

  if (cloneResult.exitCode !== 0) {
    cloneError = (cloneResult.stderr || cloneResult.stdout || `exit ${cloneResult.exitCode}`).slice(-1200);
    await removePath(stagingDir);
    if (commitSha) {
      const fallback = await downloadTarball(canonicalOwner, canonicalName, commitSha, stagingDir, tarPath);
      await removePath(tarPath);
      if (fallback.ok) {
        usedTarballFallback = true;
        fallbackDetail = { bytes_downloaded: fallback.bytes, reason: 'git_clone_failed' };
      } else {
        await removePath(stagingDir);
        return {
          result: attemptRecord(candidate, 'IMPORT_FAILED', {
            reason: `git clone failed (${cloneError}); tarball fallback failed (${fallback.error}).`,
            upstream_commit_sha: commitSha,
            upstream,
          }),
        };
      }
    } else {
      return {
        result: attemptRecord(candidate, 'IMPORT_FAILED', { reason: `git clone failed: ${cloneError}`, upstream }),
      };
    }
  }

  let actualSha = commitSha;
  let submoduleUpdate = null;
  let declaredSubmodules = [];

  try {
    if (!usedTarballFallback) {
      const rev = await runCommand('git', ['rev-parse', 'HEAD'], { cwd: stagingDir, timeoutMs: 30000 });
      if (rev.exitCode === 0 && rev.stdout.trim()) actualSha = rev.stdout.trim();
      const gitmodulesPath = path.join(stagingDir, '.gitmodules');
      if (await pathExists(gitmodulesPath)) {
        if (candidate.fetch_submodules === false) {
          submoduleUpdate = { attempted: false, exit_code: null, reason: 'fetch_submodules=false in catalog', output_tail: '' };
        } else {
          const sub = await runCommand(
            'git',
            ['submodule', 'update', '--init', '--recursive', '--depth', '1'],
            { cwd: stagingDir, env: cloneEnv, timeoutMs: (config.submoduleTimeoutMinutes || 10) * 60 * 1000, maxBuffer: 120000 },
          );
          submoduleUpdate = {
            attempted: true,
            exit_code: sub.exitCode,
            timed_out: sub.timedOut,
            duration_ms: sub.durationMs,
            output_tail: `${sub.stdout || ''}${sub.stderr ? `\n${sub.stderr}` : ''}`.slice(-2500),
          };
        }
      } else {
        submoduleUpdate = { attempted: false, exit_code: null, reason: 'no .gitmodules file', output_tail: '' };
      }
    } else {
      submoduleUpdate = { attempted: false, exit_code: null, reason: 'tarball fallback cannot fetch submodules', output_tail: '' };
    }

    await removeGitMetadata(stagingDir);
    const exclusions = await applyExclusions(stagingDir, config);
    const tree = await analyzeTree(stagingDir);
    declaredSubmodules = tree.declared_submodules;

    if (tree.source_file_count === 0) {
      await removePath(stagingDir);
      return {
        result: attemptRecord(candidate, 'REJECTED_NO_IMPLEMENTATION_CODE', {
          reason: 'No recognized implementation source files were found after cloning and exclusions.',
          upstream_commit_sha: actualSha,
          upstream,
          file_count: tree.file_count,
          excluded_files: exclusions.removed_files_count,
        }),
      };
    }

    const suspicious = await scanSuspicious(stagingDir);
    if (suspicious.high_count > 0) {
      await removePath(stagingDir);
      return {
        result: attemptRecord(candidate, 'SUSPICIOUS_DO_NOT_IMPORT', {
          reason: `High-confidence suspicious source patterns found (${suspicious.high_count}); snapshot was not imported.`,
          upstream_commit_sha: actualSha,
          upstream,
          suspicious_high_findings: suspicious.high_findings,
          suspicious_medium_findings: suspicious.medium_findings,
        }),
      };
    }

    const aiIntegration = await scanAiCapabilities(stagingDir);
    const localHash = await computeTreeHash(stagingDir);
    const missingSubmodules = [];
    for (const subPath of declaredSubmodules) {
      const cleaned = subPath.replace(/^\.\//, '');
      if (!(await pathExists(path.join(stagingDir, cleaned)))) missingSubmodules.push(subPath);
    }

    let sourceCompletenessStatus = 'COMPLETE_SOURCE_SNAPSHOT';
    const completenessNotes = [];
    const submoduleFailed = Boolean(submoduleUpdate?.attempted && (submoduleUpdate.exit_code !== 0 || submoduleUpdate.timed_out));
    if (missingSubmodules.length > 0 || submoduleFailed) {
      sourceCompletenessStatus = 'SOURCE_SNAPSHOT_SUBMODULES_INCOMPLETE';
      if (submoduleFailed) completenessNotes.push(`git submodule update failed with exit ${submoduleUpdate.exit_code}.`);
      if (missingSubmodules.length > 0) completenessNotes.push(`Missing submodule paths: ${missingSubmodules.join(', ')}`);
    } else if (tree.lfs_pointer_count > 0) {
      sourceCompletenessStatus = 'SOURCE_COMPLETE_WITH_LFS_POINTERS';
      completenessNotes.push(`${tree.lfs_pointer_count} Git LFS pointer files remain as pointers (binary LFS payloads were intentionally not downloaded).`);
    } else if (exclusions.removed_files_count > 0 || exclusions.removed_generated_dirs_count > 0) {
      sourceCompletenessStatus = 'SOURCE_COMPLETE_WITH_NONSOURCE_EXCLUSIONS';
      completenessNotes.push(`${exclusions.removed_files_count} files and ${exclusions.removed_generated_dirs_count} generated directories were excluded by policy.`);
    }
    if (usedTarballFallback) {
      completenessNotes.push('Imported from GitHub tarball fallback because git clone failed; git history is absent and submodules are not fetched.');
    }

    const spdx = data.license?.spdx_id || null;
    const licenseIdentifier = spdx && spdx !== 'NOASSERTION' ? spdx : 'UNVERIFIED';
    const licenseStatus = licenseIdentifier === 'UNVERIFIED' ? 'UNVERIFIED' : 'DETECTED';
    const license = {
      identifier: licenseIdentifier,
      spdx_identifier: spdx,
      name: data.license?.name || 'UNKNOWN',
      status: licenseStatus,
      license_files_present: tree.license_files.length > 0,
      license_files: tree.license_files,
      upstream_license_api: data.license || null,
      note: 'Upstream license files and copyright headers are preserved verbatim. License presence is not a commercial redistribution audit.',
    };

    const limitations = [];
    if (data.archived) limitations.push('Upstream repository is archived; maintenance may have stopped.');
    if (licenseStatus === 'UNVERIFIED') limitations.push('License identifier is UNVERIFIED upstream; review before redistribution.');
    if (sourceCompletenessStatus === 'SOURCE_SNAPSHOT_SUBMODULES_INCOMPLETE') limitations.push('One or more upstream submodules are missing from this snapshot.');
    if (tree.lfs_pointer_count > 0) limitations.push(`${tree.lfs_pointer_count} Git LFS files are stored as pointers only.`);
    if (exclusions.removed_files_count > 0) limitations.push(`${exclusions.removed_files_count} non-source/asset files were excluded by the AIGAMERIA asset policy.`);
    if (usedTarballFallback) limitations.push('Git clone failed; this snapshot came from the GitHub tarball fallback.');
    if (!candidate.build_probe) limitations.push('No automated build probe is configured; build status is NOT_PROBED unless separately verified.');
    if (suspicious.medium_count > 0) limitations.push(`${suspicious.medium_count} medium-confidence download-pipe-shell patterns were found by the heuristic scanner; review before executing upstream scripts.`);
    const notes = String(candidate.notes || '');
    if (/requires?/i.test(notes)) limitations.push('Upstream or catalog notes mention user-supplied game/system files; none are included.');

    let healthStatus;
    if (data.archived) healthStatus = 'ARCHIVED_BUT_USABLE';
    else if (candidate.maturity === 'experimental' || candidate.maturity === 'research') healthStatus = 'EXPERIMENTAL';
    else if (tree.build_files.length > 0) healthStatus = 'HEALTHY_VERIFIED';
    else healthStatus = 'SOURCE_ONLY';

    const buildStatus = candidate.build_probe ? 'NOT_TESTED' : 'NOT_PROBED';
    const sanitizedTree = {
      file_count: tree.file_count,
      directory_count: tree.directory_count,
      total_bytes: tree.total_bytes,
      source_file_count: tree.source_file_count,
      source_bytes: tree.source_bytes,
      license_files: tree.license_files,
      readme_files: tree.readme_files,
      build_files: tree.build_files,
      test_markers: tree.test_markers,
      example_markers: tree.example_markers,
      docs_markers: tree.docs_markers,
      ci_markers: tree.ci_markers,
      gitmodules_present: tree.gitmodules_present,
      declared_submodules: tree.declared_submodules,
      lfs_pointer_files: tree.lfs_pointer_files,
      extension_histogram: tree.extension_histogram,
      top_level_entries: tree.top_level_entries,
    };

    const usedBytes = totalBytes - existingBytes;
    if (tree.file_count > (config.maxFilesPerRepo || 120000)) {
      await removePath(stagingDir);
      return {
        result: attemptRecord(candidate, 'DEFERRED_SINGLE_REPO_LIMIT', {
          reason: `Snapshot has ${tree.file_count} files, above maxFilesPerRepo=${config.maxFilesPerRepo}.`,
          upstream_commit_sha: actualSha,
          upstream,
        }),
      };
    }
    if (tree.total_bytes > (config.maxSingleRepoBytes || 230000000)) {
      await removePath(stagingDir);
      return {
        result: attemptRecord(candidate, 'DEFERRED_SINGLE_REPO_LIMIT', {
          reason: `Snapshot is ${tree.total_bytes} bytes, above maxSingleRepoBytes=${config.maxSingleRepoBytes}.`,
          upstream_commit_sha: actualSha,
          upstream,
        }),
      };
    }
    if (usedBytes + tree.total_bytes > (config.maxTotalSourceBytes || 900000000)) {
      await removePath(stagingDir);
      return {
        result: attemptRecord(candidate, 'DEFERRED_TOTAL_BUDGET', {
          reason: `Adding ${tree.total_bytes} bytes would exceed maxTotalSourceBytes=${config.maxTotalSourceBytes} (already ${usedBytes}).`,
          upstream_commit_sha: actualSha,
          upstream,
        }),
      };
    }

    const metadata = {
      schema_version: '1.0.0',
      aigameria_source_vault: true,
      id,
      title: candidate.title || `${canonicalOwner}/${canonicalName}`,
      category: candidate.bucket,
      subcategory: candidate.subdir || '',
      kind: candidate.kind || 'unknown',
      platforms: candidate.platforms || [],
      execution_targets: candidate.execution_targets || [],
      maturity: candidate.maturity || 'unknown',
      original_url: `https://github.com/${canonicalFullName}`,
      repository_owner: canonicalOwner,
      repository_name: canonicalName,
      repository_full_name: canonicalFullName,
      original_repository_input: candidate.repo,
      upstream_default_branch: branch,
      upstream_commit_sha: actualSha || 'UNKNOWN',
      upstream_commit_url: actualSha ? `https://github.com/${canonicalFullName}/commit/${actualSha}` : null,
      upstream_version: `${branch}@${shortSha(actualSha)}`,
      upstream_description: data.description || null,
      upstream_stars: data.stargazers_count ?? null,
      upstream_forks: data.forks_count ?? null,
      upstream_pushed_at: data.pushed_at || null,
      upstream_size_kb: data.size ?? null,
      upstream_language: data.language || null,
      upstream_archived: Boolean(data.archived),
      import_date: todayUTC(),
      imported_at: nowISO(),
      local_directory: relDir,
      source_completeness_status: sourceCompletenessStatus,
      source_completeness_notes: completenessNotes,
      build_status: buildStatus,
      build_probe_configured: Boolean(candidate.build_probe),
      health_status: healthStatus,
      license,
      known_limitations: limitations,
      catalog_notes: candidate.notes || '',
      storage_policy: {
        max_file_bytes: config.maxFileBytes,
        max_single_repo_bytes: config.maxSingleRepoBytes,
        max_total_source_bytes: config.maxTotalSourceBytes,
        max_repo_api_size_kb: config.maxRepoApiSizeKb,
      },
      source: sanitizedTree,
      exclusions,
      submodules: {
        declared: declaredSubmodules,
        missing: missingSubmodules,
        update: submoduleUpdate,
        tarball_fallback: usedTarballFallback,
        tarball_fallback_detail: fallbackDetail,
      },
      ai_integration: aiIntegration,
      suspicious_code_scan: suspicious,
      local_content_hash: localHash,
      policy_reimport_tags: [...new Set([...(existingMetadata?.policy_reimport_tags || []), ...requiredReimportTags])],
      git_history_included: false,
      upstream_history_note: 'Shallow snapshot; full upstream git history is not stored. Exact commit SHA is recorded above.',
      aigameria_specific_files: [METADATA_FILE],
    };

    await ensureDir(path.dirname(dirAbs));
    if (existingOnDisk) await removePath(dirAbs);
    await fs.rename(stagingDir, dirAbs);
    await fs.writeFile(path.join(dirAbs, METADATA_FILE), `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');

    return {
      result: attemptRecord(candidate, existingOnDisk ? 'UPDATED' : 'IMPORTED', {
        reason: existingOnDisk ? 'Updated to the current upstream commit.' : 'Imported upstream snapshot.',
        upstream_commit_sha: actualSha,
        local_directory: relDir,
        bytes: tree.total_bytes,
        files: tree.file_count,
        source_files: tree.source_file_count,
        health_status: healthStatus,
        source_completeness_status: sourceCompletenessStatus,
        license: licenseIdentifier,
        ai_integration_score: aiIntegration.score,
        used_tarball_fallback: usedTarballFallback,
      }),
      bytes: tree.total_bytes,
      existingBytes,
      importDate: todayUTC(),
    };
  } catch (error) {
    await removePath(stagingDir);
    return {
      result: attemptRecord(candidate, 'IMPORT_FAILED', {
        reason: `Import exception: ${error?.message || error}`,
        upstream_commit_sha: actualSha,
        upstream,
      }),
    };
  } finally {
    await removePath(stagingDir);
    await removePath(tarPath);
  }
}

async function main() {
  const config = await readJson(CONFIG_REL);
  const catalog = await readJson(CATALOG_REL);
  const candidates = Array.isArray(catalog.projects) ? catalog.projects : [];
  if (!candidates.length) throw new Error('source-vault/source-catalog.json has no projects.');

  await ensureDir(path.join(VAULT_ROOT, '.staging'));
  await fs.writeFile(path.join(VAULT_ROOT, '.staging', '.keep'), '');

  let totalBytes = 0;
  const existingByRepo = new Map();
  const countedExistingRepos = new Set();
  for (const candidate of candidates) {
    const relDir = localRelDir(candidate);
    const repoKey = normalizeRepo(candidate.repo).key;
    const metadata = await readJson(metadataRelPath(candidate), null);
    if (!countedExistingRepos.has(repoKey) && metadata?.local_directory && metadata?.source?.total_bytes) {
      existingByRepo.set(repoKey, { metadata, bytes: metadata.source.total_bytes || 0, relDir });
      totalBytes += metadata.source.total_bytes || 0;
      countedExistingRepos.add(repoKey);
    } else if (!countedExistingRepos.has(repoKey) && await pathExists(path.join(ROOT, relDir))) {
      // Directory exists without metadata; treat its recorded bytes as zero and allow repair import.
      existingByRepo.set(repoKey, { metadata: null, bytes: 0, relDir });
      countedExistingRepos.add(repoKey);
    }
    if (!existingByRepo.has(repoKey)) {
      existingByRepo.set(repoKey, { metadata, bytes: metadata?.source?.total_bytes || 0, relDir });
    }
  }

  const attempts = [];
  const seenRepos = new Set();
  const seenCommits = new Map();
  const filtered = only
    ? candidates.filter((candidate) => {
      try {
        return normalizeRepo(candidate.repo).key === normalizeRepo(only).key;
      } catch {
        return candidate.id === only || String(candidate.repo).toLowerCase() === String(only).toLowerCase();
      }
    })
    : candidates;

  if (only && filtered.length === 0) {
    throw new Error(`No catalog candidate matched --repo ${only}`);
  }

  const canonicalByRepoKey = new Map();
  const invalidCandidates = [];
  for (const candidate of candidates) {
    try {
      const key = normalizeRepo(candidate.repo).key;
      if (!canonicalByRepoKey.has(key)) canonicalByRepoKey.set(key, candidate);
    } catch {
      invalidCandidates.push(candidate);
    }
  }

  let ordered = filtered;
  if (!only) {
    const groups = new Map();
    const duplicateCandidates = [];
    for (const candidate of candidates) {
      let key;
      try { key = normalizeRepo(candidate.repo).key; } catch { continue; }
      if (canonicalByRepoKey.get(key) !== candidate) {
        duplicateCandidates.push(candidate);
        continue;
      }
      const bucket = candidate.bucket || 'other';
      if (!groups.has(bucket)) groups.set(bucket, []);
      groups.get(bucket).push(candidate);
    }
    const bucketOrder = [...new Set([
      ...(config.roundRobinImportOrder || [
        'pc-compatibility', 'game-ports', 'game-engines', 'ai-gaming', 'modding',
        'emulators', 'multi-system', 'emulator-cores',
      ]),
      ...groups.keys(),
    ])];
    ordered = [...invalidCandidates];
    let added = true;
    while (added) {
      added = false;
      for (const bucket of bucketOrder) {
        const group = groups.get(bucket);
        if (group && group.length) {
          ordered.push(group.shift());
          added = true;
        }
      }
    }
    ordered.push(...duplicateCandidates);
  }

  for (const candidate of ordered) {
    let repoKey;
    try {
      repoKey = normalizeRepo(candidate.repo).key;
    } catch (error) {
      attempts.push(attemptRecord(candidate, 'IMPORT_FAILED', { reason: `Invalid repository reference: ${error.message}` }));
      continue;
    }

    if (seenRepos.has(repoKey)) {
      attempts.push(attemptRecord(candidate, 'DUPLICATE', { reason: `Duplicate upstream repository ${candidate.repo}; only the first catalog entry is imported.` }));
      continue;
    }
    seenRepos.add(repoKey);

    const existing = existingByRepo.get(repoKey) || { metadata: null, bytes: 0, relDir: localRelDir(candidate) };
    if (dryRun) {
      attempts.push(attemptRecord(candidate, 'DRY_RUN', { reason: 'No filesystem writes or clone operations performed.' }));
      continue;
    }

    const outcome = await importCandidate(candidate, config, existing.metadata, existing.relDir, existing.bytes, totalBytes);
    attempts.push(outcome.result);

    if (outcome.bytes !== undefined) {
      totalBytes = totalBytes - existing.bytes + outcome.bytes;
      existingByRepo.set(repoKey, {
        metadata: { source: { total_bytes: outcome.bytes } },
        bytes: outcome.bytes,
        relDir: localRelDir(candidate),
      });
    }

    if (outcome.result.upstream_commit_sha && outcome.result.upstream_commit_sha !== 'UNKNOWN') {
      const prior = seenCommits.get(outcome.result.upstream_commit_sha);
      if (prior && prior !== repoKey && outcome.result.result === 'IMPORTED') {
        // The repository has already been committed; record the duplicate for audit.
        outcome.result.duplicate_commit_of = prior;
      } else {
        seenCommits.set(outcome.result.upstream_commit_sha, repoKey);
      }
    }

    const applied = attempts[attempts.length - 1];
    console.log(`[${applied.result}] ${applied.id} ${applied.repo}${applied.reason ? ` — ${applied.reason}` : ''}`);
    await sleep(80);
  }

  const summary = {
    schema_version: '1.0.0',
    generated_at: nowISO(),
    import_date: todayUTC(),
    filter: only || null,
    config: {
      max_repo_api_size_kb: config.maxRepoApiSizeKb,
      max_single_repo_bytes: config.maxSingleRepoBytes,
      max_total_source_bytes: config.maxTotalSourceBytes,
      max_files_per_repo: config.maxFilesPerRepo,
    },
    total_bytes_after_run: totalBytes,
    attempts,
  };

  await writeJson(ATTEMPTS_REL, summary);
  const counts = attempts.reduce((accumulator, item) => {
    accumulator[item.result] = (accumulator[item.result] || 0) + 1;
    return accumulator;
  }, {});
  console.log(`Source vault import summary: ${JSON.stringify(counts)}; total source bytes=${totalBytes}`);
  await removePath(path.join(VAULT_ROOT, '.staging'));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
