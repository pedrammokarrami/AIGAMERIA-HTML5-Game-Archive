import fs from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const EVIDENCE_DIR = path.join(ROOT, 'runtime/evidence');
const LOG_DIR = path.join(EVIDENCE_DIR, 'logs');
const HOST_PATH = process.env.AIGAMERIA_RUNTIME_HOST_PATH || path.join(ROOT, 'runtime/.build/libretro-host');
const CORE_PATH = process.env.AIGAMERIA_RUNTIME_CORE_PATH || path.join(ROOT, 'runtime/.build/cores/fceumm_libretro.so');
const CORE_SOURCE_DIR = path.join(ROOT, 'source-vault/emulator-cores/libretro/libretro__libretro-fceumm');
const BUILD_DIR = path.join(ROOT, 'runtime/.build');

function nowISO() { return new Date().toISOString(); }
function sha256(buffer) { return createHash('sha256').update(buffer).digest('hex'); }

async function runStep({ name, command, args, cwd = ROOT, env, timeoutMs = 600000, critical = true, steps, envForDisplay = null }) {
  const logPath = path.join(LOG_DIR, `${name}.log`);
  const relativeLog = path.relative(ROOT, logPath).split(path.sep).join('/');
  const stream = createWriteStream(logPath, { flags: 'w' });
  const startedAt = nowISO();
  const started = Date.now();
  stream.write(`$ ${command} ${args.map((item) => (/[\s"|]/.test(item) ? JSON.stringify(item) : item)).join(' ')}\n`);
  stream.write(`cwd: ${path.relative(ROOT, cwd) || '.'}\n`);
  stream.write(`timeout_ms: ${timeoutMs}\n\n`);
  const result = await new Promise((resolve) => {
    let child;
    try {
      child = spawn(command, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (error) {
      resolve({ exitCode: 127, timedOut: false, error: error.message, durationMs: 0 });
      return;
    }
    let timedOut = false;
    let settled = false;
    child.stdout.on('data', (chunk) => stream.write(chunk));
    child.stderr.on('data', (chunk) => stream.write(chunk));
    const timer = setTimeout(() => {
      timedOut = true;
      try { child.kill('SIGKILL'); } catch { /* ignore */ }
    }, timeoutMs);
    child.on('error', (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      stream.write(`\n[spawn error] ${error.message}\n`);
      resolve({ exitCode: 127, timedOut: false, error: error.message, durationMs: Date.now() - started });
    });
    child.on('close', (code, signal) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      stream.write(`\n[exit] code=${code} signal=${signal || 'none'} timed_out=${timedOut}\n`);
      resolve({ exitCode: code === null ? (timedOut ? 124 : 128) : code, signal, timedOut, durationMs: Date.now() - started });
    });
  });
  await new Promise((resolve) => stream.end(resolve));
  const finishedAt = nowISO();
  const step = {
    name,
    command: `${command} ${args.map((item) => (/[\s"|]/.test(item) ? JSON.stringify(item) : item)).join(' ')}`,
    cwd: path.relative(ROOT, cwd) || '.',
    env_display: envForDisplay,
    critical,
    exit_code: result.exitCode,
    signal: result.signal || null,
    timed_out: Boolean(result.timedOut),
    passed: result.exitCode === 0 && !result.timedOut,
    duration_ms: result.durationMs,
    started_at: startedAt,
    finished_at: finishedAt,
    log: relativeLog,
    spawn_error: result.error || null,
  };
  steps.push(step);
  console.log(`[${step.passed ? 'PASS' : 'FAIL'}] ${name} exit=${step.exit_code} duration_ms=${step.duration_ms} log=${relativeLog}`);
  return step;
}

async function main() {
  await fs.mkdir(LOG_DIR, { recursive: true });
  await fs.mkdir(BUILD_DIR, { recursive: true });
  await fs.mkdir(path.dirname(HOST_PATH), { recursive: true });
  await fs.mkdir(path.dirname(CORE_PATH), { recursive: true });

  const env = {
    ...process.env,
    AIGAMERIA_RUNTIME_HOST_PATH: HOST_PATH,
    AIGAMERIA_RUNTIME_CORE_PATH: CORE_PATH,
    AIGAMERIA_RUNTIME_CATALOG_PATH: path.join(ROOT, 'runtime/catalog/runtime-catalog.json'),
    AIGAMERIA_RUNTIME_SKIP_EXISTING_TESTS: process.env.AIGAMERIA_RUNTIME_SKIP_EXISTING_TESTS || '0',
  };

  const steps = [];
  const buildHost = await runStep({
    name: 'build-libretro-host',
    command: 'gcc',
    args: ['-O2', '-Wall', '-Wextra', '-std=c11', '-o', HOST_PATH, path.join(ROOT, 'runtime/native/libretro-host.c'), '-ldl'],
    env,
    timeoutMs: 120000,
    critical: true,
    steps,
  });

  const buildCore = await runStep({
    name: 'build-fceumm-core',
    command: 'make',
    args: ['-C', CORE_SOURCE_DIR, '-f', 'Makefile.libretro', '-j2', 'platform=unix'],
    env,
    timeoutMs: 900000,
    critical: true,
    steps,
  });

  let coreCopy = {
    artifact_ready: false,
    source: path.join(CORE_SOURCE_DIR, 'fceumm_libretro.so'),
    destination: CORE_PATH,
    sha256: null,
    bytes: null,
    error: null,
  };
  if (buildCore.passed && buildHost.passed) {
    try {
      const builtCore = path.join(CORE_SOURCE_DIR, 'fceumm_libretro.so');
      const bytes = await fs.readFile(builtCore);
      await fs.mkdir(path.dirname(CORE_PATH), { recursive: true });
      await fs.writeFile(CORE_PATH, bytes);
      coreCopy = {
        artifact_ready: true,
        source: path.relative(ROOT, builtCore).split(path.sep).join('/'),
        destination: path.relative(ROOT, CORE_PATH).split(path.sep).join('/'),
        sha256: sha256(bytes),
        bytes: bytes.length,
        error: null,
      };
      await runStep({
        name: 'verify-core-artifact',
        command: process.execPath,
        args: ['-e', 'const fs=require("node:fs");const c=require("node:crypto");const p=process.argv[1];const b=fs.readFileSync(p);if(b.length<1000)process.exit(2);console.log(JSON.stringify({bytes:b.length,sha256:c.createHash("sha256").update(b).digest("hex")}));', CORE_PATH],
        env,
        timeoutMs: 60000,
        critical: true,
        steps,
      });
    } catch (error) {
      coreCopy.error = error.message;
    }
  } else {
    coreCopy.error = 'host or core build failed; core artifact was not copied';
  }

  await runStep({
    name: 'unit-platform-security',
    command: process.execPath,
    args: ['--test', 'runtime/test/platform-detector.test.mjs', 'runtime/test/security.test.mjs'],
    env,
    timeoutMs: 180000,
    critical: true,
    steps,
  });

  await runStep({
    name: 'generate-catalog-pre-adapter',
    command: process.execPath,
    args: ['runtime/scripts/generate-runtime-catalog.mjs'],
    env,
    timeoutMs: 180000,
    critical: true,
    steps,
  });

  await runStep({
    name: 'adapter-lifecycle',
    command: process.execPath,
    args: ['--test', 'runtime/test/adapter-lifecycle.test.mjs'],
    env,
    timeoutMs: 300000,
    critical: true,
    steps,
  });

  await runStep({
    name: 'generate-catalog-with-verification',
    command: process.execPath,
    args: ['runtime/scripts/generate-runtime-catalog.mjs'],
    env,
    timeoutMs: 180000,
    critical: true,
    steps,
  });

  await runStep({
    name: 'catalog-license-tests',
    command: process.execPath,
    args: ['--test', 'runtime/test/license-policy.test.mjs', 'runtime/test/catalog.test.mjs'],
    env,
    timeoutMs: 240000,
    critical: true,
    steps,
  });

  await runStep({
    name: 'resolver-tests',
    command: process.execPath,
    args: ['--test', 'runtime/test/resolver.test.mjs'],
    env,
    timeoutMs: 180000,
    critical: true,
    steps,
  });

  await runStep({
    name: 'api-tests',
    command: process.execPath,
    args: ['--test', 'runtime/test/api.test.mjs'],
    env,
    timeoutMs: 360000,
    critical: true,
    steps,
  });

  await runStep({
    name: 'browser-platform-test',
    command: 'npx',
    args: ['playwright', 'test', 'runtime/test/browser-platform.spec.mjs', '--config=runtime/test/playwright.runtime.config.mjs'],
    env,
    timeoutMs: 300000,
    critical: true,
    steps,
  });

  await runStep({
    name: 'existing-validate',
    command: 'npm',
    args: ['run', 'validate'],
    env,
    timeoutMs: 600000,
    critical: true,
    steps,
  });

  if (process.env.AIGAMERIA_RUNTIME_SKIP_EXISTING_TESTS !== '1') {
    await runStep({
      name: 'existing-playwright-tests',
      command: 'npm',
      args: ['test'],
      env,
      timeoutMs: 1500000,
      critical: true,
      steps,
    });
  } else {
    steps.push({
      name: 'existing-playwright-tests',
      command: 'npm test',
      critical: true,
      skipped: true,
      passed: null,
      note: 'Skipped by AIGAMERIA_RUNTIME_SKIP_EXISTING_TESTS=1; not claimed as passed.',
      log: null,
    });
  }

  const report = {
    schema_version: '1.0.0',
    generated_at: nowISO(),
    test_command: 'node runtime/scripts/run-runtime-verification.mjs',
    environment: {
      platform: process.platform,
      arch: process.arch,
      node: process.version,
      github_run_id: process.env.GITHUB_RUN_ID || null,
      github_sha: process.env.GITHUB_SHA || null,
      host_path: 'runtime/.build/libretro-host',
      core_path: 'runtime/.build/cores/fceumm_libretro.so',
    },
    core_build: { host: buildHost, core: buildCore, artifact: coreCopy },
    steps,
    summary: {
      total: steps.length,
      passed: steps.filter((step) => step.passed === true).length,
      failed: steps.filter((step) => step.passed === false).length,
      skipped: steps.filter((step) => step.skipped === true).length,
      critical_failed: steps.filter((step) => step.critical && step.passed === false).length,
    },
  };

  report.generated_at = nowISO();
  report.summary = {
    total: steps.length,
    passed: steps.filter((step) => step.passed === true).length,
    failed: steps.filter((step) => step.passed === false).length,
    skipped: steps.filter((step) => step.skipped === true).length,
    critical_failed: steps.filter((step) => step.critical && step.passed === false).length,
  };
  await fs.writeFile(path.join(EVIDENCE_DIR, 'verification-run.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  await runStep({
    name: 'generate-runtime-docs',
    command: process.execPath,
    args: ['runtime/scripts/generate-runtime-docs.mjs'],
    env,
    timeoutMs: 240000,
    critical: true,
    steps,
  });
  report.generated_at = nowISO();
  report.summary = {
    total: steps.length,
    passed: steps.filter((step) => step.passed === true).length,
    failed: steps.filter((step) => step.passed === false).length,
    skipped: steps.filter((step) => step.skipped === true).length,
    critical_failed: steps.filter((step) => step.critical && step.passed === false).length,
  };
  await fs.writeFile(path.join(EVIDENCE_DIR, 'verification-run.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  console.log(JSON.stringify({ verified: report.summary.critical_failed === 0, summary: report.summary, record: 'runtime/evidence/verification-run.json' }));
  if (report.summary.critical_failed > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error('[runtime-verify] fatal:', error);
  process.exit(1);
});
