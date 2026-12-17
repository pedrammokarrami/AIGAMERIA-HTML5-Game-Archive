import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {
  ROOT, CATALOG_REL, CONFIG_REL, BUILD_RESULTS_REL, METADATA_FILE,
  readJson, writeJson, writeText, nowISO, parseArgs, projectId, localRelDir,
  metadataRelPath, pathExists, ensureDir, removePath, runCommand, runShell,
  toolOutputTail, shortSha,
} from './lib.mjs';

const args = parseArgs();
const only = args.repo || args.only || args._[0] || null;
const MAX_LOG_STAGE_CHARS = 30000;

async function collectToolVersions() {
  const probes = [
    ['node', ['node', '--version']],
    ['python3', ['python3', '--version']],
    ['cmake', ['cmake', '--version']],
    ['make', ['make', '--version']],
    ['git', ['git', '--version']],
    ['gcc', ['gcc', '--version']],
    ['bash', ['bash', '--version']],
  ];
  const versions = {};
  for (const [name, command] of probes) {
    const result = await runCommand(command[0], command.slice(1), { cwd: ROOT, timeoutMs: 30000, maxBuffer: 4000 });
    const combined = `${result.stdout || ''}${result.stderr || ''}`.trim();
    versions[name] = result.exitCode === 0 ? combined.split(/\r?\n/)[0] : `UNAVAILABLE (exit ${result.exitCode})`;
  }
  return versions;
}

async function runProbe(candidate, config, toolVersions) {
  const id = projectId(candidate);
  const relDir = localRelDir(candidate);
  const projectAbs = path.join(ROOT, relDir);
  const metadataAbs = path.join(ROOT, metadataRelPath(candidate));
  const metadata = await readJson(metadataRelPath(candidate), null);
  if (!metadata) {
    return { skipped: true, reason: 'No imported metadata; project was not imported.' };
  }
  if (!(await pathExists(projectAbs))) {
    return { skipped: true, reason: 'Local project directory is missing.' };
  }
  const probe = candidate.build_probe;
  if (!probe || !Array.isArray(probe.stages) || probe.stages.length === 0) {
    return { skipped: true, reason: 'No build probe stages configured.' };
  }

  const startedAt = nowISO();
  const started = Date.now();
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'aigameria-build-'));
  const projectCopy = path.join(tempRoot, 'project');
  const logLines = [];
  const stages = [];
  const timeoutMinutes = probe.timeout_minutes || config.build_policy?.timeout_minutes_per_stage || 12;
  const stageTimeoutMs = Math.max(120000, Math.floor((timeoutMinutes * 60000) / probe.stages.length));
  let status = 'PASSED';
  let completionNote = '';
  let stageEnv = { ...process.env };
  let envSummary = 'system environment';

  const log = (line) => {
    logLines.push(line);
  };

  try {
    await fs.cp(projectAbs, projectCopy, { recursive: true, dereference: false });
    await removePath(path.join(projectCopy, METADATA_FILE));

    log(`# AIGAMERIA build probe`);
    log(`project: ${candidate.repo}`);
    log(`kind: ${probe.kind || 'shell'}`);
    log(`commit: ${metadata.upstream_commit_sha || 'UNKNOWN'}`);
    log(`started_at: ${startedAt}`);
    log(`timeout_minutes: ${timeoutMinutes} (per-stage budget ${stageTimeoutMs} ms)`);
    log(`workdir: ${projectCopy}`);
    log('');

    if (probe.kind === 'python') {
      const venvPath = path.join(tempRoot, 'venv');
      const venvCreate = await runCommand('python3', ['-m', 'venv', venvPath], {
        cwd: tempRoot,
        timeoutMs: 180000,
        maxBuffer: 20000,
      });
      log(`$ python3 -m venv ${venvPath}`);
      log(`exit=${venvCreate.exitCode} timed_out=${venvCreate.timedOut} duration_ms=${venvCreate.durationMs}`);
      if (venvCreate.stdout) log(venvCreate.stdout.slice(-MAX_LOG_STAGE_CHARS));
      if (venvCreate.stderr) log(venvCreate.stderr.slice(-MAX_LOG_STAGE_CHARS));
      log('');
      if (venvCreate.exitCode !== 0) {
        stages.push({
          name: 'prepare-venv',
          command: 'python3 -m venv venv',
          exit_code: venvCreate.exitCode,
          timed_out: venvCreate.timedOut,
          duration_ms: venvCreate.durationMs,
          output_tail: toolOutputTail(venvCreate, 3000),
        });
        status = 'FAILED';
        completionNote = 'Failed to create Python virtual environment.';
      } else {
        stageEnv = {
          ...process.env,
          VIRTUAL_ENV: venvPath,
          PATH: `${path.join(venvPath, 'bin')}${path.delimiter}${process.env.PATH || ''}`,
        };
        envSummary = `Python virtual environment: ${venvPath}`;
      }
    }

    if (status === 'PASSED') {
      for (let i = 0; i < probe.stages.length; i += 1) {
        const stage = probe.stages[i];
        const stageStarted = Date.now();
        const result = await runShell(stage.command, {
          cwd: projectCopy,
          env: stageEnv,
          timeoutMs: stageTimeoutMs,
          maxBuffer: 200000,
        });
        const durationMs = Date.now() - stageStarted;
        log(`## stage: ${stage.name || `stage-${i + 1}`}`);
        log(`$ ${stage.command}`);
        log(`exit=${result.exitCode} timed_out=${result.timedOut} duration_ms=${durationMs}`);
        if (result.stdout) log(result.stdout.slice(-MAX_LOG_STAGE_CHARS));
        if (result.stderr) log(result.stderr.slice(-MAX_LOG_STAGE_CHARS));
        log('');

        stages.push({
          name: stage.name || `stage-${i + 1}`,
          command: stage.command,
          exit_code: result.exitCode,
          timed_out: result.timedOut,
          duration_ms: durationMs,
          output_tail: toolOutputTail(result, 4000),
        });

        if (result.exitCode !== 0) {
          status = i > 0 ? 'PARTIAL' : 'FAILED';
          completionNote = result.timedOut
            ? `Stage "${stage.name || i + 1}" timed out after ${stageTimeoutMs} ms.`
            : `Stage "${stage.name || i + 1}" failed with exit code ${result.exitCode}.`;
          break;
        }
      }
    }
  } catch (error) {
    status = 'FAILED';
    completionNote = `Build probe exception: ${error?.message || error}`;
    log(`EXCEPTION: ${error?.stack || error}`);
  } finally {
    await removePath(tempRoot);
  }

  const finishedAt = nowISO();
  const durationMs = Date.now() - started;
  const logPath = `source-vault/source-manifests/build-logs/${id}.log`;
  log(`finished_at: ${finishedAt}`);
  log(`status: ${status}`);
  log(`note: ${completionNote || 'All configured stages completed successfully.'}`);
  await writeText(logPath, `${logLines.join('\n')}\n`);

  const result = {
    id,
    repo: candidate.repo,
    title: candidate.title,
    category: candidate.bucket,
    subcategory: candidate.subdir || '',
    kind: candidate.kind,
    commit_sha: metadata.upstream_commit_sha || 'UNKNOWN',
    commit_short: shortSha(metadata.upstream_commit_sha),
    local_directory: relDir,
    status,
    probe_kind: probe.kind || 'shell',
    language: probe.language || 'unknown',
    timeout_minutes: timeoutMinutes,
    environment: envSummary,
    started_at: startedAt,
    finished_at: finishedAt,
    duration_ms: durationMs,
    stages,
    log_path: logPath,
    failure_or_note: completionNote || 'All configured stages completed successfully.',
    tool_versions: toolVersions,
  };

  // Keep per-project metadata in sync with the latest local build probe.
  try {
    metadata.build_status = status;
    metadata.build_result = {
      status,
      probe_kind: result.probe_kind,
      commit_sha: result.commit_sha,
      finished_at: result.finished_at,
      duration_ms: result.duration_ms,
      log_path: logPath,
      failure_or_note: result.failure_or_note,
      stages: stages.map((stage) => ({
        name: stage.name,
        exit_code: stage.exit_code,
        timed_out: stage.timed_out,
        duration_ms: stage.duration_ms,
      })),
    };
    if (status === 'PASSED') metadata.health_status = 'BUILD_VERIFIED';
    else if (status === 'PARTIAL' && !['ARCHIVED_BUT_USABLE', 'EXPERIMENTAL'].includes(metadata.health_status)) metadata.health_status = 'PARTIALLY_BUILDABLE';
    await fs.writeFile(metadataAbs, `${JSON.stringify(metadata, null, 2)}\n`, 'utf8');
  } catch (error) {
    console.error(`Could not update metadata for ${id}: ${error.message}`);
  }

  return { skipped: false, result };
}

async function main() {
  const config = await readJson(CONFIG_REL);
  const catalog = await readJson(CATALOG_REL);
  const candidates = (catalog.projects || []).filter((candidate) => candidate.build_probe);
  const toolVersions = await collectToolVersions();

  const probes = [];
  let attempted = 0;
  let passed = 0;
  let partial = 0;
  let failed = 0;

  for (const candidate of candidates) {
    if (only) {
      const matches = String(candidate.repo).toLowerCase() === String(only).toLowerCase()
        || projectId(candidate) === String(only).toLowerCase();
      if (!matches) continue;
    }
    const outcome = await runProbe(candidate, config, toolVersions);
    if (outcome.skipped) {
      probes.push({
        id: projectId(candidate),
        repo: candidate.repo,
        title: candidate.title,
        category: candidate.bucket,
        subcategory: candidate.subdir || '',
        kind: candidate.kind,
        status: 'SKIPPED',
        note: outcome.reason,
        log_path: null,
      });
      console.log(`[build:skipped] ${candidate.repo} — ${outcome.reason}`);
      continue;
    }
    attempted += 1;
    if (outcome.result.status === 'PASSED') passed += 1;
    else if (outcome.result.status === 'PARTIAL') partial += 1;
    else failed += 1;
    probes.push(outcome.result);
    console.log(`[build:${outcome.result.status}] ${candidate.repo} — ${outcome.result.failure_or_note}`);
  }

  const output = {
    schema_version: '1.0.0',
    generated_at: nowISO(),
    policy: {
      lightweight_probes_only: true,
      heavy_native_builds_recorded_as_not_run: true,
      timeout_minutes_per_probe: config.build_policy?.timeout_minutes_per_stage || 12,
      note: 'Build probes run on temporary copies of imported snapshots. Generated artifacts are never committed. Logs are stored under source-vault/source-manifests/build-logs/.',
    },
    tool_versions: toolVersions,
    attempted,
    passed,
    partial,
    failed,
    skipped: probes.filter((item) => item.status === 'SKIPPED').length,
    probes,
  };
  await writeJson(BUILD_RESULTS_REL, output);
  console.log(`Build probe summary: attempted=${attempted}, passed=${passed}, partial=${partial}, failed=${failed}, skipped=${output.skipped}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
