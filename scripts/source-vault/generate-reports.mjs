import fs from 'node:fs/promises';
import path from 'node:path';
import {
  ROOT, CATALOG_REL, CONFIG_REL, DISCOVERY_REL, ATTEMPTS_REL, BUILD_RESULTS_REL,
  MANIFEST_REL, VAULT_REL, readJson, writeJson, writeText, nowISO, todayUTC,
  projectId, localRelDir, metadataRelPath, normalizeRepo, pathExists,
  markdownEscape, linkToLocalDir, linkToPath, formatBytes, groupBy,
} from './lib.mjs';

const DOCS = {
  index: 'SOURCE-VAULT-INDEX.md',
  emulators: 'ALL-EMULATORS.md',
  cores: 'ALL-EMULATOR-CORES.md',
  ports: 'ALL-GAME-PORTS.md',
  engines: 'ALL-GAME-ENGINES.md',
  modding: 'ALL-MODDING-PROJECTS.md',
  ai: 'AI-GAMING-TOOLS.md',
  health: 'SOURCE-HEALTH-REPORT.md',
  build: 'BUILD-COMPATIBILITY-MATRIX.md',
  update: 'SOURCE-UPDATE-GUIDE.md',
  discovered: 'DISCOVERED-PROJECTS.md',
};

function mdTable(headers, rows) {
  if (!rows.length) return '_None._\n';
  const header = `| ${headers.map(markdownEscape).join(' | ')} |`;
  const divider = `| ${headers.map(() => '---').join(' | ')} |`;
  const body = rows.map((row) => `| ${row.map((cell) => (cell === null || cell === undefined ? '' : markdownEscape(cell))).join(' | ')} |`).join('\n');
  return `${header}\n${divider}\n${body}\n`;
}

function codeCell(value) {
  return `\`${markdownEscape(value).replace(/`/g, '')}\``;
}

function truncate(value, max = 180) {
  const text = String(value ?? '');
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function repoUrl(repo) {
  return `https://github.com/${repo}`;
}

function repoLink(record) {
  return `[${markdownEscape(record.repo)}](${repoUrl(record.repo)})`;
}

function localSource(record) {
  return record.imported ? linkToLocalDir(record.local_directory, 'source') : '—';
}

function effectiveBuild(record) {
  return record.build_status || 'NOT_PROBED';
}

function licenseLabel(record) {
  const value = record.license?.identifier || record.license_identifier || 'UNVERIFIED';
  return value === 'UNVERIFIED' ? 'UNVERIFIED' : value;
}

function projectTable(records, options = {}) {
  const showNotes = Boolean(options.showNotes);
  const headers = ['Project', 'Local source', 'Upstream', 'Platforms', 'License', 'Health', 'Build', 'AI score'];
  if (showNotes) headers.push('Notes / BYO');
  const rows = records.map((record) => {
    const row = [
      `**${record.title}**`,
      localSource(record),
      repoLink(record),
      (record.platforms || []).join(', ') || 'UNKNOWN',
      licenseLabel(record),
      record.health_status || record.availability_status || 'UNKNOWN',
      effectiveBuild(record),
      record.ai_integration ? `${record.ai_integration.score}/100` : '—',
    ];
    if (showNotes) {
      const notes = record.catalog_notes || (record.known_limitations || []).join('; ') || record.availability_reason || '';
      row.push(truncate(notes, 170));
    }
    return row;
  });
  return mdTable(headers, rows);
}

function notImportedTable(records) {
  return mdTable(
    ['Project', 'Upstream', 'Availability', 'Reason'],
    records.map((record) => [
      `**${record.title}**`,
      repoLink(record),
      record.availability_status || 'NOT_ATTEMPTED',
      truncate(record.availability_reason || '', 220),
    ]),
  );
}

function groupTable(records, bucket, subdirs, options = {}) {
  const imported = records.filter((record) => record.imported && record.bucket === bucket);
  const notImported = records.filter((record) => !record.imported && record.bucket === bucket);
  const parts = [];
  const knownSubdirs = subdirs && subdirs.length ? subdirs : [];
  const allSubdirs = [...new Set([...knownSubdirs, ...imported.map((record) => record.subdir || 'other')])];
  for (const subdir of allSubdirs) {
    const group = imported.filter((record) => (record.subdir || 'other') === subdir);
    if (!group.length) continue;
    const localBucket = subdir ? `${VAULT_REL}/${bucket}/${subdir}` : `${VAULT_REL}/${bucket}`;
    const exists = options.existingDirs?.has(localBucket);
    parts.push(`### ${subdir || 'root'}`);
    parts.push(exists ? `Local directory: ${linkToLocalDir(localBucket, localBucket)}` : `Local directory: \`${localBucket}\``);
    parts.push('');
    parts.push(projectTable(group.sort((a, b) => a.title.localeCompare(b.title)), options));
  }
  const otherGroups = imported.filter((record) => !allSubdirs.includes(record.subdir || 'other'));
  if (otherGroups.length) {
    parts.push('### other');
    parts.push(projectTable(otherGroups, options));
  }
  if (notImported.length) {
    parts.push('### Catalog candidates not imported');
    parts.push('');
    parts.push(notImportedTable(notImported));
  }
  return parts.join('\n');
}

function countBy(items, keyFn) {
  const map = {};
  for (const item of items) {
    const key = keyFn(item) ?? 'UNKNOWN';
    map[key] = (map[key] || 0) + 1;
  }
  return map;
}

function objectTable(title, object, headers = ['Key', 'Count']) {
  const rows = Object.entries(object).sort((a, b) => b[1] - a[1]).map(([key, value]) => [key, String(value)]);
  return `### ${title}\n\n${mdTable(headers, rows)}`;
}

async function main() {
  const config = await readJson(CONFIG_REL);
  const catalog = await readJson(CATALOG_REL);
  const discovery = await readJson(DISCOVERY_REL, {});
  const attemptsFile = await readJson(ATTEMPTS_REL, { attempts: [] });
  const buildResults = await readJson(BUILD_RESULTS_REL, { probes: [], tool_versions: {}, attempted: 0, passed: 0, partial: 0, failed: 0, skipped: 0 });
  const integrity = await readJson('source-vault/source-manifests/integrity-report.json', null);
  const candidates = catalog.projects || [];
  const attemptsById = new Map((attemptsFile.attempts || []).map((attempt) => [attempt.id, attempt]));
  const buildById = new Map((buildResults.probes || []).map((probe) => [probe.id, probe]));

  const records = [];
  for (const candidate of candidates) {
    const id = projectId(candidate);
    const metadata = await readJson(metadataRelPath(candidate), null);
    const attempt = attemptsById.get(id) || null;
    const repo = candidate.repo;
    const platforms = candidate.platforms || [];
    const base = {
      id,
      repo,
      title: candidate.title || metadata?.title || repo,
      bucket: candidate.bucket,
      subdir: candidate.subdir || '',
      kind: candidate.kind || 'unknown',
      platforms,
      execution_targets: candidate.execution_targets || [],
      maturity: candidate.maturity || 'unknown',
      catalog_notes: candidate.notes || '',
      metadata: null,
      imported: false,
      local_directory: null,
      upstream_url: `https://github.com/${repo}`,
      upstream_commit_sha: attempt?.upstream_commit_sha || null,
      import_date: null,
      license: { identifier: 'UNVERIFIED' },
      health_status: null,
      build_status: 'NOT_PROBED',
      source_completeness_status: null,
      known_limitations: [],
      source: null,
      ai_integration: null,
      availability_status: attempt?.result || 'NOT_ATTEMPTED',
      availability_reason: attempt?.reason || 'No import attempt was recorded.',
      build_probe_result: null,
    };

    if (metadata && await pathExists(path.join(ROOT, metadata.local_directory || localRelDir(candidate)))) {
      const buildProbe = buildById.get(id);
      const buildMatches = buildProbe && buildProbe.commit_sha === metadata.upstream_commit_sha && buildProbe.status && buildProbe.status !== 'SKIPPED';
      const buildStatus = buildMatches ? buildProbe.status : (metadata.build_status || 'NOT_PROBED');
      let health = metadata.health_status || 'SOURCE_ONLY';
      if (buildMatches && buildProbe.status === 'PASSED') health = 'BUILD_VERIFIED';
      records.push({
        ...base,
        imported: true,
        metadata,
        title: metadata.title || base.title,
        repo: metadata.repository_full_name || repo,
        local_directory: metadata.local_directory,
        upstream_url: metadata.original_url,
        repository_owner: metadata.repository_owner,
        repository_name: metadata.repository_name,
        upstream_commit_sha: metadata.upstream_commit_sha,
        upstream_version: metadata.upstream_version,
        upstream_default_branch: metadata.upstream_default_branch,
        upstream_archived: metadata.upstream_archived,
        upstream_stars: metadata.upstream_stars,
        upstream_language: metadata.upstream_language,
        import_date: metadata.import_date,
        license: metadata.license,
        health_status: health,
        build_status: buildStatus,
        source_completeness_status: metadata.source_completeness_status,
        known_limitations: metadata.known_limitations || [],
        source: {
          file_count: metadata.source?.file_count ?? 0,
          total_bytes: metadata.source?.total_bytes ?? 0,
          source_file_count: metadata.source?.source_file_count ?? 0,
          build_files: metadata.source?.build_files || [],
          license_files: metadata.source?.license_files || [],
          readme_files: metadata.source?.readme_files || [],
        },
        ai_integration: metadata.ai_integration ? {
          score: metadata.ai_integration.score,
          present_count: metadata.ai_integration.present_count,
          present_capabilities: metadata.ai_integration.present_capabilities,
          verification_method: metadata.ai_integration.verification_method,
          runtime_verified: metadata.ai_integration.runtime_verified,
        } : null,
        availability_status: attempt?.result && !['UNCHANGED', 'IMPORTED', 'UPDATED'].includes(attempt.result) ? attempt.result : 'IMPORTED',
        availability_reason: attempt?.reason || 'Imported source snapshot.',
        build_probe_result: buildMatches ? {
          status: buildProbe.status,
          finished_at: buildProbe.finished_at,
          duration_ms: buildProbe.duration_ms,
          log_path: buildProbe.log_path,
          failure_or_note: buildProbe.failure_or_note,
          stages: (buildProbe.stages || []).map((stage) => ({ name: stage.name, exit_code: stage.exit_code, timed_out: stage.timed_out, duration_ms: stage.duration_ms })),
        } : null,
      });
    } else {
      const upstream = attempt?.upstream || {};
      const licenseId = upstream.license_api?.spdx_id && upstream.license_api.spdx_id !== 'NOASSERTION' ? upstream.license_api.spdx_id : 'UNVERIFIED';
      records.push({
        ...base,
        upstream_url: upstream.original_url || base.upstream_url,
        repository_owner: upstream.repository_owner || null,
        repository_name: upstream.repository_name || null,
        upstream_commit_sha: attempt?.upstream_commit_sha || null,
        license: { identifier: licenseId },
      });
    }
  }

  const imported = records.filter((record) => record.imported);
  const notImported = records.filter((record) => !record.imported);
  const catalogKeys = new Set(candidates.map((candidate) => normalizeRepo(candidate.repo).key));
  const extraDiscovered = (discovery?.discovered_not_in_catalog || []).filter((item) => !catalogKeys.has(String(item.full_name || '').toLowerCase()));
  const discoveredTotal = catalogKeys.size + extraDiscovered.length;

  const bucketCounts = countBy(imported, (record) => record.bucket);
  const healthCounts = countBy(imported, (record) => record.health_status);
  const buildCounts = countBy(imported, (record) => record.build_status);
  const licenseCounts = countBy(imported, (record) => licenseLabel(record));
  const completenessCounts = countBy(imported, (record) => record.source_completeness_status || 'UNKNOWN');
  const platformCounts = countBy(imported.flatMap((record) => (record.platforms || []).length ? record.platforms : ['UNKNOWN']), (value) => value);
  const notImportedCounts = countBy(notImported, (record) => record.availability_status);
  const totalSourceBytes = imported.reduce((sum, record) => sum + (record.source?.total_bytes || 0), 0);
  const totalSourceFiles = imported.reduce((sum, record) => sum + (record.source?.file_count || 0), 0);
  const totalSourceFilesCode = imported.reduce((sum, record) => sum + (record.source?.source_file_count || 0), 0);
  const excludedFiles = imported.reduce((sum, record) => sum + (record.metadata?.exclusions?.removed_files_count || 0), 0);
  const excludedBytes = imported.reduce((sum, record) => sum + (record.metadata?.exclusions?.removed_bytes || 0), 0);
  const unverifiedLicenses = imported.filter((record) => licenseLabel(record) === 'UNVERIFIED');
  const localModified = imported.filter((record) => record.availability_status === 'LOCAL_MODIFICATIONS_PRESENT_SKIP_UPDATE');
  const mediumSuspicious = imported.filter((record) => (record.metadata?.suspicious_code_scan?.medium_count || 0) > 0);
  const highSuspiciousAttempts = notImported.filter((record) => record.availability_status === 'SUSPICIOUS_DO_NOT_IMPORT');

  const buildProbes = (buildResults.probes || []).filter((probe) => probe.status !== 'SKIPPED');
  const buildSkipped = (buildResults.probes || []).filter((probe) => probe.status === 'SKIPPED');
  const buildVerified = buildProbes.filter((probe) => probe.status === 'PASSED').length;
  const buildPartial = buildProbes.filter((probe) => probe.status === 'PARTIAL').length;
  const buildFailed = buildProbes.filter((probe) => probe.status === 'FAILED').length;
  const buildNotTested = Math.max(0, imported.length - buildProbes.length);

  const totals = {
    discovered_projects_total: discoveredTotal,
    catalog_candidates: candidates.length,
    catalog_unique_repositories: catalogKeys.size,
    discovery_extra_unique_repositories: extraDiscovered.length,
    imported_source_repositories: imported.length,
    not_imported_catalog_candidates: notImported.length,
    imported_emulators: bucketCounts.emulators || 0,
    imported_multi_system_projects: bucketCounts['multi-system'] || 0,
    imported_emulator_cores: bucketCounts['emulator-cores'] || 0,
    imported_pc_compatibility_projects: bucketCounts['pc-compatibility'] || 0,
    imported_game_ports: bucketCounts['game-ports'] || 0,
    imported_game_engines: bucketCounts['game-engines'] || 0,
    imported_modding_projects: bucketCounts.modding || 0,
    imported_ai_gaming_tools: bucketCounts['ai-gaming'] || 0,
    build_verified_projects: buildVerified,
    partially_buildable_projects: buildPartial,
    not_buildable_projects: buildFailed,
    build_probes_skipped: buildSkipped.length,
    build_not_tested_projects: buildNotTested,
    source_bytes_total: totalSourceBytes,
    source_bytes_total_human: formatBytes(totalSourceBytes),
    source_files_total: totalSourceFiles,
    source_code_files_total: totalSourceFilesCode,
    excluded_files_total: excludedFiles,
    excluded_bytes_total: excludedBytes,
    license_unverified_imported: unverifiedLicenses.length,
    catalog_candidates_by_availability: notImportedCounts,
    imported_by_bucket: bucketCounts,
    imported_by_health: healthCounts,
    imported_by_build_status: buildCounts,
    imported_by_license: licenseCounts,
    imported_by_completeness: completenessCounts,
  };

  const manifest = {
    schema_version: '1.0.0',
    generated_at: nowISO(),
    generated_for: 'AIGAMERIA Universal Gaming Source Vault',
    repository: process.env.GITHUB_REPOSITORY || 'pedrammokarrami/AIGAMERIA-HTML5-Game-Archive',
    branch: process.env.GITHUB_REF_NAME || 'feature/source-vault-universal-gaming',
    manifest_relpath: MANIFEST_REL,
    policy: {
      import_method: config.import_method,
      license_policy: config.license_policy,
      asset_policy: config.asset_policy,
      local_modification_policy: config.local_modification_policy,
      max_repo_api_size_kb: config.maxRepoApiSizeKb,
      max_single_repo_bytes: config.maxSingleRepoBytes,
      max_total_source_bytes: config.maxTotalSourceBytes,
      max_file_bytes: config.maxFileBytes,
      git_history_included: false,
    },
    discovery: {
      method: discovery?.discovery_method || 'GitHub search API + curated catalog',
      query_count: discovery?.query_count || 0,
      error_count: discovery?.error_count || 0,
      total_unique_discovered_count: discoveredTotal,
      catalog_unique_count: catalogKeys.size,
      extra_unique_not_in_catalog: extraDiscovered.length,
    },
    totals,
    build_results: {
      attempted: buildResults.attempted ?? buildProbes.length,
      passed: buildResults.passed ?? buildVerified,
      partial: buildResults.partial ?? buildPartial,
      failed: buildResults.failed ?? buildFailed,
      skipped: buildResults.skipped ?? buildSkipped.length,
      tool_versions: buildResults.tool_versions || {},
    },
    projects: records.map(({ metadata, ...record }) => record),
  };
  await writeJson(MANIFEST_REL, manifest);
  await writeJson('source-vault/source-manifests/import-summary.json', {
    schema_version: '1.0.0',
    generated_at: manifest.generated_at,
    totals,
    build_results: manifest.build_results,
    not_imported_by_result: notImportedCounts,
    discovery: manifest.discovery,
  });

  // Detect existing bucket/subdir directories for links.
  const existingDirs = new Set();
  const possibleDirs = [];
  for (const record of imported) {
    possibleDirs.push(`${VAULT_REL}/${record.bucket}`);
    if (record.subdir) possibleDirs.push(`${VAULT_REL}/${record.bucket}/${record.subdir}`);
  }
  for (const rel of new Set(possibleDirs)) {
    if (await pathExists(path.join(ROOT, rel))) existingDirs.add(rel);
  }
  let bucketDirs = [];
  try {
    bucketDirs = (await fs.readdir(path.join(ROOT, VAULT_REL), { withFileTypes: true }))
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.') && !['source-manifests', 'build-scripts', 'documentation'].includes(entry.name))
      .map((entry) => entry.name)
      .sort();
  } catch { /* ignore */ }

  const generated = `Generated ${manifest.generated_at}. Import date ${todayUTC()}.`;

  // SOURCE-VAULT-INDEX.md
  const indexParts = [];
  indexParts.push('# AIGAMERIA Universal Gaming Source Vault — Index');
  indexParts.push('');
  indexParts.push(generated);
  indexParts.push('');
  indexParts.push('This index links to locally stored upstream source snapshots. A link to a project directory is a real directory in this repository, not an external URL. Upstream links are provenance references only.');
  indexParts.push('');
  indexParts.push('## Summary');
  indexParts.push('');
  indexParts.push(mdTable(['Metric', 'Value'], [
    ['Discovered projects (catalog + GitHub discovery)', String(totals.discovered_projects_total)],
    ['Catalog candidates', String(totals.catalog_candidates)],
    ['Imported source repositories', String(totals.imported_source_repositories)],
    ['Imported emulator cores', String(totals.imported_emulator_cores)],
    ['Imported game ports', String(totals.imported_game_ports)],
    ['Imported game engines', String(totals.imported_game_engines)],
    ['Imported modding projects', String(totals.imported_modding_projects)],
    ['Imported AI Gaming tools', String(totals.imported_ai_gaming_tools)],
    ['Build verified / partial / not buildable', `${totals.build_verified_projects} / ${totals.partially_buildable_projects} / ${totals.not_buildable_projects}`],
    ['Source storage (uncompressed)', `${formatBytes(totals.source_bytes_total)} (${totals.source_bytes_total} bytes)`],
    ['Imported source files / code files', `${totals.source_files_total} / ${totals.source_code_files_total}`],
    ['Catalog candidates not imported', String(totals.not_imported_catalog_candidates)],
  ]));
  indexParts.push('');
  indexParts.push('## Required reports');
  indexParts.push('');
  indexParts.push(`- [${DOCS.emulators}](${DOCS.emulators}) — console/standalone emulators, browser-WASM experiments, platform gaps.`);
  indexParts.push(`- [${DOCS.cores}](${DOCS.cores}) — libretro cores, libretro API, frontends and multi-system frameworks.`);
  indexParts.push(`- [${DOCS.ports}](${DOCS.ports}) — PC compatibility layers, source ports, Android/browser ports.`);
  indexParts.push(`- [${DOCS.engines}](${DOCS.engines}) — game engines, reimplementations, reverse-engineered projects and browser multiplayer.`);
  indexParts.push(`- [${DOCS.modding}](${DOCS.modding}) — mod loaders, patching frameworks, modifications and tools.`);
  indexParts.push(`- [${DOCS.ai}](${DOCS.ai}) — AI Gaming tools, observation/input/state interfaces and RL environments.`);
  indexParts.push(`- [${DOCS.health}](${DOCS.health}) — source health, missing repositories, licenses, storage and suspicious-code review.`);
  indexParts.push(`- [${DOCS.build}](${DOCS.build}) — build probes, commands, exit codes and exact failure logs.`);
  indexParts.push(`- [${DOCS.update}](${DOCS.update}) — reproducible import, update, verify and report workflow.`);
  indexParts.push(`- [${DOCS.discovered}](${DOCS.discovered}) — GitHub discovery queries and candidates not yet curated.`);
  indexParts.push(`- [${MANIFEST_REL}](${MANIFEST_REL}) — machine-readable manifest for all candidates and imported projects.`);
  indexParts.push('');
  indexParts.push('## Local vault structure');
  indexParts.push('');
  indexParts.push(mdTable(['Bucket', 'Local directory', 'Imported', 'Not imported'], bucketDirs.map((bucket) => [
    bucket,
    linkToLocalDir(`${VAULT_REL}/${bucket}`, `${VAULT_REL}/${bucket}`),
    String(imported.filter((record) => record.bucket === bucket).length),
    String(notImported.filter((record) => record.bucket === bucket).length),
  ])));
  indexParts.push('');
  indexParts.push('## All imported source snapshots');
  indexParts.push('');
  for (const bucket of ['emulators', 'multi-system', 'emulator-cores', 'pc-compatibility', 'game-ports', 'game-engines', 'modding', 'ai-gaming']) {
    const group = imported.filter((record) => record.bucket === bucket);
    if (!group.length) continue;
    indexParts.push(`### ${bucket}`);
    indexParts.push('');
    indexParts.push(projectTable(group.sort((a, b) => (a.subdir || '').localeCompare(b.subdir || '') || a.title.localeCompare(b.title))));
  }
  indexParts.push('');
  indexParts.push('## Status and evidence rules');
  indexParts.push('');
  indexParts.push('- `BUILD_VERIFIED`: a local build probe compiled/installed and its final stage exited 0.');
  indexParts.push('- `PARTIALLY_BUILDABLE`: an earlier build stage passed and a later stage failed or timed out.');
  indexParts.push('- `HEALTHY_VERIFIED`: source tree and metadata were verified; no build probe was configured or run.');
  indexParts.push('- `SOURCE_ONLY`: real implementation source exists but no build files/instructions were detected or it is intentionally source-only.');
  indexParts.push('- `ARCHIVED_BUT_USABLE`: upstream is archived but the imported source is intact.');
  indexParts.push('- `EXPERIMENTAL`: browser/WASM/research project with no verified playable claim.');
  indexParts.push('- `UNVERIFIED` license means the upstream license metadata was missing or unclear; it is not a rejection.');
  indexParts.push('- AI scores are source-keyword evidence only (`runtime_verified=false`), never invented from repository descriptions.');
  indexParts.push('- No commercial ROMs, BIOS/firmware dumps, keys, game images or prebuilt binaries are intentionally stored. See the per-project `AIGAMERIA-SOURCE.json` exclusions and limitations.');
  indexParts.push('');
  await writeText(DOCS.index, `${indexParts.join('\n')}\n`);

  // ALL-EMULATORS.md
  const emulatorParts = [];
  emulatorParts.push('# All Imported Console Emulators');
  emulatorParts.push('');
  emulatorParts.push(generated);
  emulatorParts.push('');
  emulatorParts.push('Includes standalone emulators and browser/WebAssembly emulator experiments imported under `source-vault/emulators/`. Multi-system frontends, libretro cores and controller libraries are listed in [ALL-EMULATOR-CORES.md](ALL-EMULATOR-CORES.md). Browser/WASM entries are research snapshots, not verified playable browser claims.');
  emulatorParts.push('');
  emulatorParts.push('## Platform coverage and honest gaps');
  emulatorParts.push('');
  emulatorParts.push(mdTable(['Platform', 'Status', 'Note'], (config.platform_gaps || []).map((gap) => [gap.platform, gap.status, gap.note])));
  emulatorParts.push('');
  emulatorParts.push('## Standalone and browser emulator snapshots');
  emulatorParts.push('');
  emulatorParts.push(groupTable(records, 'emulators', ['nintendo', 'sony', 'sega', 'xbox', 'atari', 'arcade', 'browser-wasm', 'dos', 'other'], { showNotes: true, existingDirs }));
  emulatorParts.push('');
  emulatorParts.push('## Never-claimed platforms');
  emulatorParts.push('');
  emulatorParts.push('- PlayStation 5: no open-source full emulator is imported.');
  emulatorParts.push('- Xbox One / Xbox Series: no open-source emulator is known in this vault.');
  emulatorParts.push('- Nintendo Switch: source candidates are not imported because maintenance/legal clearance is unresolved; no browser route is claimed.');
  emulatorParts.push('- Browser execution for GameCube/Wii/Wii U/Switch is not claimed unless a verified runtime and execution test exist.');
  emulatorParts.push('');
  await writeText(DOCS.emulators, `${emulatorParts.join('\n')}\n`);

  // ALL-EMULATOR-CORES.md
  const coreParts = [];
  coreParts.push('# All Imported Emulator Cores and Multi-System Frameworks');
  coreParts.push('');
  coreParts.push(generated);
  coreParts.push('');
  coreParts.push('This file is deliberately not frontend-only: actual libretro cores and the libretro API support library are imported under `source-vault/emulator-cores/`, separately from RetroArch, EmulatorJS, webЯcade, WebRetro and Nostalgist frontends.');
  coreParts.push('');
  coreParts.push('## Libretro cores and API libraries');
  coreParts.push('');
  coreParts.push(groupTable(records, 'emulator-cores', ['libretro'], { existingDirs }));
  coreParts.push('');
  coreParts.push('## Multi-system frontends, frameworks, controllers and TAS tooling');
  coreParts.push('');
  coreParts.push(groupTable(records, 'multi-system', ['frontends', 'frameworks', 'controllers', 'emulators'], { showNotes: true, existingDirs }));
  coreParts.push('');
  coreParts.push('## Notes');
  coreParts.push('');
  coreParts.push('- A frontend is not an emulator core. EmulatorJS/webЯcade/WebRetro/Nostalgist still need real libretro cores for actual execution.');
  coreParts.push('- Build probe results are recorded only where a lightweight build was feasible; unavailable build toolchains are recorded as not tested, not as playable claims.');
  coreParts.push('- User-provided BIOS/disc/ROM files are required by many cores and are never included.');
  coreParts.push('');
  await writeText(DOCS.cores, `${coreParts.join('\n')}\n`);

  // ALL-GAME-PORTS.md
  const portParts = [];
  portParts.push('# All Imported Game Ports and PC Compatibility Projects');
  portParts.push('');
  portParts.push(generated);
  portParts.push('');
  portParts.push('Includes PC compatibility/execution layers (Wine, Proton, DXVK, VKD3D-Proton, box64, FEX) and source ports for PC, Android and browsers. Most game ports require the user to supply original game files; none are redistributed here.');
  portParts.push('');
  portParts.push('## PC game compatibility and execution layers');
  portParts.push('');
  portParts.push(groupTable(records, 'pc-compatibility', ['wine', 'proton', 'dxvk', 'box64', 'fex', 'other'], { showNotes: true, existingDirs }));
  portParts.push('');
  portParts.push('## Game source ports and mobile/browser ports');
  portParts.push('');
  portParts.push(groupTable(records, 'game-ports', ['pc-ports', 'android-ports', 'browser-ports', 'console-ports', 'other'], { showNotes: true, existingDirs }));
  portParts.push('');
  portParts.push('## BYO game-file rule');
  portParts.push('');
  portParts.push('Projects such as OpenMW, OpenLara, OpenXcom, VCMI, fheroes2, DevilutionX, OpenRW, Shipwright, re3/reVC, p5r-android and psp-web-recomp need original game files. The source vault stores only source code and documentation; it does not provide commercial games, ROMs, ISOs, BIOS/firmware or keys.');
  portParts.push('');
  await writeText(DOCS.ports, `${portParts.join('\n')}\n`);

  // ALL-GAME-ENGINES.md
  const engineParts = [];
  engineParts.push('# All Imported Game Engines, Reimplementations and Reverse-Engineered Projects');
  engineParts.push('');
  engineParts.push(generated);
  engineParts.push('');
  engineParts.push('These snapshots provide engines, engine reimplementations, decompilation references and browser multiplayer frameworks. Decompilation references require user-supplied ROMs for matching builds.');
  engineParts.push('');
  engineParts.push(groupTable(records, 'game-engines', ['open-source-engines', 'reimplementations', 'reverse-engineered-engines', 'browser-multiplayer'], { showNotes: true, existingDirs }));
  engineParts.push('');
  engineParts.push('## Notes');
  engineParts.push('');
  engineParts.push('- OpenMW, OpenRCT2, OpenRA, Daggerfall Unity and CorsixTH are reimplementations of commercial game engines; original game data remains copyrighted and is not included.');
  engineParts.push('- zeldaret/oot and n64decomp/sm64 are reverse-engineering references; they are not ROM distributions.');
  engineParts.push('- Browser multiplayer entries are networking frameworks, not emulators.');
  engineParts.push('');
  await writeText(DOCS.engines, `${engineParts.join('\n')}\n`);

  // ALL-MODDING-PROJECTS.md
  const moddingParts = [];
  moddingParts.push('# All Imported Modding and Modified Game Projects');
  moddingParts.push('');
  moddingParts.push(generated);
  moddingParts.push('');
  moddingParts.push('This collection contains source-code modding infrastructure, runtime patchers, community modifications, mod managers and game-specific tooling. It does not contain copyrighted original game assets or decompiled proprietary content.');
  moddingParts.push('');
  moddingParts.push(groupTable(records, 'modding', ['mod-loaders', 'mod-frameworks', 'game-modifications', 'patches', 'tools'], { showNotes: true, existingDirs }));
  moddingParts.push('');
  moddingParts.push('## Notes');
  moddingParts.push('');
  moddingParts.push('- Mod loaders and patching frameworks (BepInEx, MelonLoader, MonoMod, Harmony, Fabric/Forge/NeoForge, tModLoader) are general infrastructure usable in future AI Gaming adapters.');
  moddingParts.push('- Game modifications such as Sodium, Iris, VulkanMod and TES3MP are open-source mod source projects; their original games and assets are not included.');
  moddingParts.push('- Mod managers and save editors (Vortex, Mod Organizer 2, LOOT, Playnite, Lutris, Heroic, Checkpoint, PKHeX, pkNX) are developer/community tooling. Save editors operate on user-owned save files.');
  moddingParts.push('');
  await writeText(DOCS.modding, `${moddingParts.join('\n')}\n`);

  // AI-GAMING-TOOLS.md
  const aiParts = [];
  aiParts.push('# AI Gaming Tools and Runtime Adapters');
  aiParts.push('');
  aiParts.push(generated);
  aiParts.push('');
  aiParts.push('AI Gaming compatibility metadata is derived only from literal API/keyword evidence in imported source files. No capability score is invented from repository descriptions, and no score is runtime-verified. The full per-project evidence is in `AIGAMERIA-SOURCE.json` inside each local source directory.');
  aiParts.push('');
  aiParts.push('## Method');
  aiParts.push('');
  aiParts.push('- 22 capability checks are scanned in code/build files only: frame capture, screenshot APIs, video output access, input injection, controller APIs, keyboard/mouse APIs, memory inspection, game-state access, save-state support, replay support, scripting, debugging APIs, multiplayer interfaces, WebAssembly support, Android support, Windows support, Linux support, macOS support, iOS support, plugin architecture, headless mode and automation support.');
  aiParts.push('- `AI_INTEGRATION_SCORE` = round(100 × verified present capabilities / 22). It is a discovery/ranking aid, not proof of runtime function.');
  aiParts.push('- `runtime_verified` is false for every project in this vault unless a separate explicit runtime test says otherwise.');
  aiParts.push('');
  aiParts.push('## AI Gaming category');
  aiParts.push('');
  aiParts.push(groupTable(records, 'ai-gaming', ['game-observation', 'input-automation', 'game-state', 'reinforcement-learning', 'computer-vision', 'testing', 'runtime-adapters'], { showNotes: true, existingDirs }));
  aiParts.push('');
  const highScoring = imported
    .filter((record) => record.bucket !== 'ai-gaming' && record.ai_integration && record.ai_integration.score >= 32)
    .sort((a, b) => b.ai_integration.score - a.ai_integration.score)
    .slice(0, 30);
  aiParts.push('## High-scoring AI integration signals in other categories');
  aiParts.push('');
  if (!highScoring.length) {
    aiParts.push('_No non-AI project reached the 32/100 threshold._\n');
  } else {
    aiParts.push(projectTable(highScoring));
  }
  aiParts.push('');
  aiParts.push('## Detailed capability evidence');
  aiParts.push('');
  const aiImported = imported.filter((record) => record.bucket === 'ai-gaming').sort((a, b) => a.title.localeCompare(b.title));
  const evidenceRows = [];
  for (const record of aiImported) {
    const metadata = record.metadata;
    const caps = metadata?.ai_integration?.capabilities || {};
    const present = Object.entries(caps).filter(([, value]) => value.present);
    for (const [capId, value] of present) {
      for (const evidence of (value.evidence || []).slice(0, 2)) {
        evidenceRows.push([
          record.title,
          value.label || capId,
          evidence.path,
          String(evidence.line),
          evidence.pattern,
          truncate(evidence.excerpt, 180),
        ]);
      }
    }
  }
  aiParts.push(mdTable(['Project', 'Capability', 'Evidence file', 'Line', 'Matched keyword', 'Source excerpt'], evidenceRows.slice(0, 400)));
  aiParts.push('');
  await writeText(DOCS.ai, `${aiParts.join('\n')}\n`);

  // SOURCE-HEALTH-REPORT.md
  const healthParts = [];
  healthParts.push('# Source Health, Integrity and License Report');
  healthParts.push('');
  healthParts.push(generated);
  healthParts.push('');
  healthParts.push('## Totals');
  healthParts.push('');
  healthParts.push(mdTable(['Metric', 'Value'], [
    ['Total discovered projects', String(totals.discovered_projects_total)],
    ['Total imported source repositories', String(totals.imported_source_repositories)],
    ['Total imported emulator cores', String(totals.imported_emulator_cores)],
    ['Total imported game ports', String(totals.imported_game_ports)],
    ['Total imported game engines', String(totals.imported_game_engines)],
    ['Total imported modding projects', String(totals.imported_modding_projects)],
    ['Total imported AI Gaming tools', String(totals.imported_ai_gaming_tools)],
    ['Build-verified projects', String(totals.build_verified_projects)],
    ['Partially buildable projects', String(totals.partially_buildable_projects)],
    ['Projects not buildable (failed probes)', String(totals.not_buildable_projects)],
    ['Build probes skipped', String(totals.build_probes_skipped)],
    ['Imported projects not build-tested', String(totals.build_not_tested_projects)],
    ['Extracted source storage', `${formatBytes(totals.source_bytes_total)} (${totals.source_bytes_total} bytes)`],
    ['Source files / code files', `${totals.source_files_total} / ${totals.source_code_files_total}`],
    ['Excluded asset/generated files', `${totals.excluded_files_total} files (${formatBytes(totals.excluded_bytes_total)})`],
    ['License UNVERIFIED (imported)', String(totals.license_unverified_imported)],
    ['Catalog candidates not imported', String(totals.not_imported_catalog_candidates)],
  ]));
  healthParts.push('');
  healthParts.push(objectTable('Imported by bucket', bucketCounts));
  healthParts.push('');
  healthParts.push(objectTable('Imported by health status', healthCounts));
  healthParts.push('');
  healthParts.push(objectTable('Imported by build status', buildCounts));
  healthParts.push('');
  healthParts.push(objectTable('Imported by source completeness', completenessCounts));
  healthParts.push('');
  healthParts.push(objectTable('Imported by license identifier', licenseCounts));
  healthParts.push('');
  healthParts.push('## Catalog candidates not imported');
  healthParts.push('');
  healthParts.push('Missing, deferred, duplicate and failed candidates are recorded honestly. A missing repository is never represented as imported, and a deferred repository is never represented as unavailable in the upstream world.');
  healthParts.push('');
  healthParts.push(mdTable(['Result', 'Count'], Object.entries(notImportedCounts).sort((a, b) => b[1] - a[1]).map(([key, value]) => [key, String(value)])));
  healthParts.push('');
  if (notImported.length) {
    healthParts.push(notImportedTable(notImported.sort((a, b) => String(a.availability_status).localeCompare(String(b.availability_status)) || a.title.localeCompare(b.title))));
  } else {
    healthParts.push('_Every catalog candidate was imported._\n');
  }
  healthParts.push('');
  healthParts.push('## License review');
  healthParts.push('');
  healthParts.push('License review is not a selection gate. Upstream LICENSE/NOTICE files and copyright headers are preserved. Missing or unclear upstream license metadata is marked `UNVERIFIED`; it does not mean the project is rejected or that every snapshot is commercially reusable.');
  healthParts.push('');
  if (unverifiedLicenses.length) {
    healthParts.push(`Imported projects with UNVERIFIED license metadata (${unverifiedLicenses.length}):`);
    healthParts.push('');
    healthParts.push(mdTable(['Project', 'Local source', 'Upstream license field', 'License files present'], unverifiedLicenses.map((record) => [
      `**${record.title}**`,
      localSource(record),
      record.license?.name || 'UNKNOWN',
      (record.license?.license_files || []).join(', ') || 'none detected',
    ])));
  } else {
    healthParts.push('All imported projects have a detected SPDX license identifier.\n');
  }
  healthParts.push('');
  healthParts.push('## Suspicious-code and asset review');
  healthParts.push('');
  healthParts.push(`- High-confidence suspicious candidates not imported: ${highSuspiciousAttempts.length}.`);
  healthParts.push(`- Imported projects with medium-confidence download-pipe-shell findings: ${mediumSuspicious.length}. These are heuristic findings, not malware verdicts.`);
  healthParts.push(`- Excluded non-source/asset files across imported snapshots: ${totals.excluded_files_total} files (${formatBytes(totals.excluded_bytes_total)}).`);
  healthParts.push('- ROM/ISO/BIOS/firmware/key/prebuilt-binary exclusions are heuristic. Any remaining user-supplied game files are not stored in this repository.');
  healthParts.push('');
  if (highSuspiciousAttempts.length) {
    healthParts.push('### High-confidence suspicious candidates (not imported)');
    healthParts.push('');
    healthParts.push(notImportedTable(highSuspiciousAttempts));
    healthParts.push('');
  }
  if (mediumSuspicious.length) {
    healthParts.push('### Medium-confidence findings in imported projects');
    healthParts.push('');
    healthParts.push(mdTable(['Project', 'Count', 'Example path', 'Excerpt'], mediumSuspicious.map((record) => {
      const findings = record.metadata?.suspicious_code_scan?.medium_findings || [];
      const first = findings[0];
      return [
        `**${record.title}**`,
        String(record.metadata?.suspicious_code_scan?.medium_count || 0),
        first ? `${first.path}:${first.line}` : '—',
        first ? truncate(first.excerpt, 200) : '—',
      ];
    })));
  }
  healthParts.push('');
  healthParts.push('## Integrity');
  healthParts.push('');
  if (integrity) {
    healthParts.push(`- Integrity report: [integrity-report.json](source-vault/source-manifests/integrity-report.json) (${integrity.totals?.issues ?? 0} issue(s), ${integrity.totals?.modified_locally ?? 0} locally modified project(s)).`);
    healthParts.push('- Each imported project records a `local_content_hash`. Updates refuse to overwrite a snapshot whose hash no longer matches.');
  } else {
    healthParts.push('- Run `npm run vault:verify` to generate `source-vault/source-manifests/integrity-report.json`.');
  }
  healthParts.push('');
  healthParts.push('## Storage and build limitations');
  healthParts.push('');
  healthParts.push(`- Extracted source storage: ${formatBytes(totals.source_bytes_total)}. Git storage on GitHub includes compressed objects and is reported separately in the final PR summary.`);
  healthParts.push(`- The full MAME repository is deferred by the size guard; arcade coverage uses FBNeo and MAME 2003-Plus libretro cores.`);
  healthParts.push(`- Heavy native emulator builds (for example Dolphin, PCSX2, RPCS3, RetroArch, Cemu and forks) are source-only in the default workflow, not falsely marked build-verified.`);
  healthParts.push(`- Build logs: [source-vault/source-manifests/build-logs/](source-vault/source-manifests/build-logs/). Build matrix: [${DOCS.build}](${DOCS.build}).`);
  healthParts.push('');
  healthParts.push('## Known limitations aggregated by project');
  healthParts.push('');
  const limitationRows = [];
  for (const record of imported) {
    for (const limitation of record.known_limitations || []) {
      limitationRows.push([`**${record.title}**`, limitation]);
    }
  }
  healthParts.push(mdTable(['Project', 'Known limitation'], limitationRows.slice(0, 300)));
  healthParts.push('');
  await writeText(DOCS.health, `${healthParts.join('\n')}\n`);

  // BUILD-COMPATIBILITY-MATRIX.md
  const buildParts = [];
  buildParts.push('# Build Compatibility Matrix');
  buildParts.push('');
  buildParts.push(generated);
  buildParts.push('');
  buildParts.push('Lightweight build probes run on temporary copies of imported snapshots. No generated echo of binaries or build artifacts is committed. A failed probe means this runner/toolchain could not build the snapshot; it does not prove the source is unusable on a properly provisioned machine.');
  buildParts.push('');
  buildParts.push('## Tool versions on the probe runner');
  buildParts.push('');
  buildParts.push(mdTable(['Tool', 'Version'], Object.entries(buildResults.tool_versions || {}).map(([tool, version]) => [tool, String(version)])));
  buildParts.push('');
  buildParts.push('## Summary');
  buildParts.push('');
  buildParts.push(mdTable(['Metric', 'Count'], [
    ['Probes attempted', String(buildProbes.length)],
    ['BUILD_VERIFIED (passed)', String(buildVerified)],
    ['Partially buildable', String(buildPartial)],
    ['Not buildable (failed)', String(buildFailed)],
    ['Configured probes skipped (not imported)', String(buildSkipped.length)],
    ['Imported projects without a build probe', String(buildNotTested)],
  ]));
  buildParts.push('');
  buildParts.push('## Probes');
  buildParts.push('');
  buildParts.push(mdTable(
    ['Project', 'Local source', 'Probe', 'Status', 'Stages', 'Duration', 'Log', 'Failure / note'],
    buildProbes.map((probe) => {
      const record = imported.find((item) => item.id === probe.id);
      return [
        `**${probe.title || probe.repo}**`,
        record ? localSource(record) : '—',
        `${probe.probe_kind || 'shell'} (${probe.language || 'unknown'})`,
        probe.status,
        (probe.stages || []).map((stage) => `${stage.name}:${stage.exit_code}${stage.timed_out ? ' (timeout)' : ''}`).join('<br>') || '—',
        `${Math.round((probe.duration_ms || 0) / 1000)}s`,
        probe.log_path ? linkToPath(probe.log_path, probe.log_path.split('/').pop()) : '—',
        truncate(probe.failure_or_note || '', 180),
      ];
    }),
  ));
  buildParts.push('');
  const failedProbes = buildProbes.filter((probe) => probe.status !== 'PASSED');
  if (failedProbes.length) {
    buildParts.push('## Exact failure excerpts');
    buildParts.push('');
    for (const probe of failedProbes) {
      const failingStage = [...(probe.stages || [])].reverse().find((stage) => stage.exit_code !== 0) || (probe.stages || [])[(probe.stages || []).length - 1];
      buildParts.push(`### ${probe.title || probe.repo} — ${probe.status}`);
      buildParts.push('');
      buildParts.push(`- Repository: ${repoLink({ repo: probe.repo })}`);
      buildParts.push(`- Commit: \`${probe.commit_sha || 'UNKNOWN'}\``);
      buildParts.push(`- Log: ${probe.log_path ? linkToPath(probe.log_path, probe.log_path) : 'none'}`);
      buildParts.push(`- Note: ${probe.failure_or_note || 'build stage failed'}`);
      if (failingStage) {
        buildParts.push(`- Failing stage: \`${failingStage.name}\` — command ${codeCell(failingStage.command)} — exit ${failingStage.exit_code}${failingStage.timed_out ? ' (timed out)' : ''}`);
      }
      const stageLogs = (probe.stages || []).map((stage) => `## ${stage.name} (exit ${stage.exit_code})\n$ ${stage.command}\n${truncate(stage.output_tail || '', 1600)}`).join('\n\n');
      buildParts.push('');
      buildParts.push('```text');
      buildParts.push(stageLogs || 'No stage output captured.');
      buildParts.push('```');
      buildParts.push('');
    }
  }
  if (buildSkipped.length) {
    buildParts.push('## Configured probes skipped');
    buildParts.push('');
    buildParts.push(mdTable(['Repository', 'Reason'], buildSkipped.map((probe) => [`[${probe.repo}](${repoUrl(probe.repo)})`, probe.note || 'skipped'])));
    buildParts.push('');
  }
  buildParts.push('## Not build-tested');
  buildParts.push('');
  buildParts.push(`${buildNotTested} imported snapshots have no configured lightweight build probe. Their per-project build status is \`NOT_PROBED\` unless otherwise recorded. Heavy native emulator builds are intentionally outside the default workflow.`);
  buildParts.push('');
  await writeText(DOCS.build, `${buildParts.join('\n')}\n`);

  // SOURCE-UPDATE-GUIDE.md
  const guideParts = [];
  guideParts.push('# Source Vault Update Guide');
  guideParts.push('');
  guideParts.push('This vault is reproducible. Upstream source is stored as shallow snapshots (with submodules fetched where possible), not as submodule pointers. Each project keeps its upstream commit SHA and provenance in `AIGAMERIA-SOURCE.json` and in the root manifest.');
  guideParts.push('');
  guideParts.push('## Commands');
  guideParts.push('');
  guideParts.push('```bash');
  guideParts.push('npm run vault:discover   # search GitHub for discovery candidates (best-effort; does not import)');
  guideParts.push('npm run vault:import     # import new candidates and update unmodified snapshots');
  guideParts.push('npm run vault:verify     # check local hashes, metadata and forbidden files');
  guideParts.push('npm run vault:build      # run lightweight build probes on temporary copies');
  guideParts.push('npm run vault:reports    # regenerate SOURCE-IMPORT-MANIFEST.json and all root reports');
  guideParts.push('npm run vault:all        # import + build + reports');
  guideParts.push('```');
  guideParts.push('');
  guideParts.push('Import one repository without changing the catalog:');
  guideParts.push('');
  guideParts.push('```bash');
  guideParts.push('node scripts/source-vault/import.mjs --update --repo owner/name');
  guideParts.push('```');
  guideParts.push('');
  guideParts.push('Add a new curated candidate:');
  guideParts.push('');
  guideParts.push('```bash');
  guideParts.push('node scripts/source-vault/add-repository.mjs --repo owner/name --bucket emulators --subdir nintendo --kind standalone_emulator --title "Project Name" --platforms "NES, Famicom" --notes "What it does. What user files it needs."');
  guideParts.push('```');
  guideParts.push('');
  guideParts.push('## Import policy');
  guideParts.push('');
  guideParts.push(`- Upstream repository size guard: ${config.maxRepoApiSizeKb} KB (GitHub API size).`);
  guideParts.push(`- Single snapshot limit: ${formatBytes(config.maxSingleRepoBytes)}; total source budget: ${formatBytes(config.maxTotalSourceBytes)}.`);
  guideParts.push(`- Files larger than ${formatBytes(config.maxFileBytes)} are excluded by policy.`);
  guideParts.push('- Commercial ROMs, ISOs, BIOS/firmware dumps, keys, prebuilt binaries, archives and generated dependency/cache directories are excluded; exclusions are recorded per project.');
  guideParts.push('- Git history is not copied; exact commit provenance is recorded instead. This keeps the vault usable and bounded.');
  guideParts.push('- Submodules are fetched initially where technically possible. Missing submodules, LFS pointers and tarball fallbacks are recorded in `source_completeness_status` and `known_limitations`.');
  guideParts.push('- License review is not a selection gate. LICENSE/NOTICE files are preserved verbatim. Missing/unclear SPDX information is `UNVERIFIED`.');
  guideParts.push('- Existing snapshots are never overwritten automatically if their local content hash changed. The updater records `LOCAL_MODIFICATIONS_PRESENT_SKIP_UPDATE` instead.');
  guideParts.push('');
  guideParts.push('## How updates work');
  guideParts.push('');
  guideParts.push('1. `discover.mjs` queries GitHub search and writes `source-vault/discovery-results.json`. Search results are candidates only, not auto-imports.');
  guideParts.push('2. `import.mjs` resolves each catalog repository through the GitHub API; missing repositories and deferred candidates are recorded honestly.');
  guideParts.push('3. If the recorded commit SHA equals the current default-branch SHA and the directory exists, the snapshot is left unchanged.');
  guideParts.push('4. If the SHA changed, the local content hash is checked. A mismatch stops the update. Otherwise the new commit is cloned to a temporary staging directory, exclusions and metadata are rebuilt, and the old snapshot is replaced.');
  guideParts.push('5. `verify-integrity.mjs` recomputes hashes and checks that no forbidden asset/generated files or `.git` metadata are present.');
  guideParts.push('6. `build-probes.mjs` copies selected snapshots to temporary directories, runs configured lightweight build probes, records exact commands/exit codes/logs and updates per-project build status.');
  guideParts.push('7. `generate-reports.mjs` rewrites the root manifest and reports from local metadata + build results + discovery results. Counts are generated, not hand-written.');
  guideParts.push('');
  guideParts.push('## GitHub Actions');
  guideParts.push('');
  guideParts.push('- Workflow: `.github/workflows/source-vault.yml`. It triggers on pushes to `feature/source-vault-*` when the catalog/config/scripts/workflow change.');
  guideParts.push('- Job 1 runs discovery, import, integrity verification and report generation, then commits snapshots with `[skip ci]`.');
  guideParts.push('- Job 2 runs lightweight build probes on the fresh commit, regenerates reports and commits the build results.');
  guideParts.push('- Existing catalog CI is skipped on `[source-vault]` infrastructure commits; source-vault commits use `[skip ci]` to avoid recursive runs.');
  guideParts.push('');
  guideParts.push('## Separation and legal notes');
  guideParts.push('');
  guideParts.push('- Upstream files are untouched. AIGAMERIA-specific metadata lives only in `AIGAMERIA-SOURCE.json` inside each snapshot and in `source-manifests/`.');
  guideParts.push('- No commercial ROMs/BIOS/firmware/game assets are intentionally stored. Follow each project\'s BYO instructions for user-owned game files.');
  guideParts.push('- This is a private development/research source vault, not a claim that every imported project is commercially redistributable. Review licenses and notices before redistribution.');
  guideParts.push('- Never claim a browser-playable route from source presence alone. AIGAMERIA playability claims still require real execution evidence.');
  guideParts.push('');
  guideParts.push('## Current counts');
  guideParts.push('');
  guideParts.push(mdTable(['Metric', 'Value'], [
    ['Imported source repositories', String(totals.imported_source_repositories)],
    ['Build-verified', String(totals.build_verified_projects)],
    ['Partially buildable', String(totals.partially_buildable_projects)],
    ['Not buildable', String(totals.not_buildable_projects)],
    ['Extracted source storage', formatBytes(totals.source_bytes_total)],
    ['Manifest', `[${MANIFEST_REL}](${MANIFEST_REL})`],
  ]));
  guideParts.push('');
  await writeText(DOCS.update, `${guideParts.join('\n')}\n`);

  // DISCOVERED-PROJECTS.md
  const discoveryParts = [];
  discoveryParts.push('# Discovered Gaming Source Projects');
  discoveryParts.push('');
  discoveryParts.push(generated);
  discoveryParts.push('');
  discoveryParts.push('This is the discovery research log, not the imported-source index. Search results are candidates for future curation; they are not imported automatically and are not counted as imported.');
  discoveryParts.push('');
  discoveryParts.push(mdTable(['Metric', 'Value'], [
    ['Catalog unique repositories', String(catalogKeys.size)],
    ['Extra unique search candidates (not in catalog)', String(extraDiscovered.length)],
    ['Total unique discovered projects', String(discoveredTotal)],
    ['Search queries run', String(discovery?.query_count || 0)],
    ['Search errors', String(discovery?.error_count || 0)],
  ]));
  discoveryParts.push('');
  discoveryParts.push('## Search queries');
  discoveryParts.push('');
  discoveryParts.push(mdTable(['Category', 'Query', 'Status', 'Total upstream matches', 'Top results'], (discovery?.queries || []).map((query) => [
    query.category,
    query.query,
    query.ok ? 'OK' : `ERROR: ${query.error}`,
    query.total_count === null || query.total_count === undefined ? '—' : String(query.total_count),
    (query.items || []).map((item) => `[${item.full_name}](${item.html_url})${item.license && item.license !== 'UNVERIFIED' ? ` (${item.license})` : ' (UNVERIFIED license)'}`).join('<br>') || '—',
  ])));
  discoveryParts.push('');
  discoveryParts.push('## Extra discovery candidates not yet in the curated catalog');
  discoveryParts.push('');
  discoveryParts.push(mdTable(
    ['Repository', 'Stars', 'License', 'Archived', 'Language', 'Description'],
    extraDiscovered.slice(0, 250).sort((a, b) => (b.stars || 0) - (a.stars || 0)).map((item) => [
      `[${item.full_name}](${item.html_url})`,
      String(item.stars ?? '—'),
      item.license || 'UNVERIFIED',
      item.archived ? 'yes' : 'no',
      item.language || '—',
      truncate(item.description || '', 170),
    ]),
  ));
  discoveryParts.push('');
  discoveryParts.push('Search results are noisy by nature. Curate promising candidates into `source-vault/source-catalog.json` (or use `add-repository.mjs`), then run the import workflow.');
  discoveryParts.push('');
  await writeText(DOCS.discovered, `${discoveryParts.join('\n')}\n`);

  // Helper READMEs for structure.
  await writeText('source-vault/source-manifests/README.md', [
    '# Source manifests',
    '',
    'Generated by `scripts/source-vault/`. Do not hand-edit generated counts.',
    '',
    '- `import-attempts.json` — per-candidate import outcome (imported, missing, deferred, duplicate, failed).',
    '- `build-results.json` — lightweight build probe results and tool versions.',
    '- `build-logs/<id>.log` — exact build probe commands and output (including failures).',
    '- `integrity-report.json` — local content hash and forbidden-file verification.',
    '- `import-summary.json` — compact generated totals.',
    '- The root [`SOURCE-IMPORT-MANIFEST.json`](../../SOURCE-IMPORT-MANIFEST.json) is the authoritative machine-readable manifest.',
    '',
  ].join('\n'));
  await writeText('source-vault/documentation/README.md', [
    '# Source vault documentation',
    '',
    'The required reports live at the repository root:',
    '',
    `- [SOURCE-VAULT-INDEX.md](../../${DOCS.index})`,
    `- [ALL-EMULATORS.md](../../${DOCS.emulators})`,
    `- [ALL-EMULATOR-CORES.md](../../${DOCS.cores})`,
    `- [ALL-GAME-PORTS.md](../../${DOCS.ports})`,
    `- [ALL-GAME-ENGINES.md](../../${DOCS.engines})`,
    `- [ALL-MODDING-PROJECTS.md](../../${DOCS.modding})`,
    `- [AI-GAMING-TOOLS.md](../../${DOCS.ai})`,
    `- [SOURCE-HEALTH-REPORT.md](../../${DOCS.health})`,
    `- [BUILD-COMPATIBILITY-MATRIX.md](../../${DOCS.build})`,
    `- [SOURCE-UPDATE-GUIDE.md](../../${DOCS.update})`,
    `- [DISCOVERED-PROJECTS.md](../../${DOCS.discovered})`,
    '',
  ].join('\n'));
  await writeText('source-vault/build-scripts/README.md', [
    '# Source vault build scripts',
    '',
    'The reproducible import, discovery, build-probe, integrity and report scripts live in [`scripts/source-vault/`](../../scripts/source-vault/).',
    '',
    'They are not copies of upstream build scripts; each imported project keeps its own upstream build files intact.',
    '',
  ].join('\n'));
  await writeText('source-vault/emulator-cores/standalone-cores/README.md', [
    '# Standalone cores',
    '',
    'Standalone emulator cores are stored under their platform directories in `source-vault/emulators/`. Libretro cores and the libretro API support library are stored in `source-vault/emulator-cores/libretro/`.',
    '',
  ].join('\n'));

  console.log(`Generated ${DOCS.index} and reports: imported=${imported.length}, discovered=${discoveredTotal}, build_verified=${buildVerified}, total_bytes=${totalSourceBytes}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
