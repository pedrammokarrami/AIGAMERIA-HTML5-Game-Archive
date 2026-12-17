import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const VAULT_REL = 'source-vault';
export const VAULT_ROOT = path.join(ROOT, VAULT_REL);
export const CATALOG_REL = 'source-vault/source-catalog.json';
export const CONFIG_REL = 'source-vault/config.json';
export const DISCOVERY_REL = 'source-vault/discovery-results.json';
export const ATTEMPTS_REL = 'source-vault/source-manifests/import-attempts.json';
export const BUILD_RESULTS_REL = 'source-vault/source-manifests/build-results.json';
export const MANIFEST_REL = 'SOURCE-IMPORT-MANIFEST.json';
export const METADATA_FILE = 'AIGAMERIA-SOURCE.json';

export async function readJson(relativePath, fallback = undefined) {
  try {
    return JSON.parse(await fs.readFile(path.join(ROOT, relativePath), 'utf8'));
  } catch (error) {
    if (fallback !== undefined) return fallback;
    throw error;
  }
}

export async function writeJson(relativePath, value) {
  const target = path.join(ROOT, relativePath);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

export async function writeText(relativePath, value) {
  const target = path.join(ROOT, relativePath);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, value, 'utf8');
}

export function todayUTC() {
  return new Date().toISOString().slice(0, 10);
}

export function nowISO() {
  return new Date().toISOString();
}

export function shortSha(sha) {
  return sha ? String(sha).slice(0, 12) : 'UNKNOWN';
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value >= 100 || unit === 0 ? value.toFixed(0) : value.toFixed(2)} ${units[unit]}`;
}

export function parseArgs(argv = process.argv.slice(2)) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) {
      args._.push(token);
      continue;
    }
    const eq = token.indexOf('=');
    if (eq !== -1) {
      args[token.slice(2, eq)] = token.slice(eq + 1);
      continue;
    }
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      args[key] = next;
      i += 1;
    } else {
      args[key] = true;
    }
  }
  return args;
}

export function splitRepo(repo) {
  const value = String(repo || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
  const parts = value.split('/').filter(Boolean);
  if (parts.length < 2) throw new Error(`Invalid GitHub repository: ${repo}`);
  return { owner: parts[0], name: parts[1], fullName: `${parts[0]}/${parts[1]}` };
}

export function normalizeRepo(repo) {
  const { owner, name, fullName } = splitRepo(repo);
  return {
    owner,
    name,
    fullName,
    key: fullName.toLowerCase(),
    slug: `${owner}__${name}`.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-'),
  };
}

export function safeComponent(value) {
  const cleaned = String(value || '').trim().replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+$/, '_');
  return cleaned || 'unknown';
}

export function projectId(candidate) {
  const id = candidate.id || normalizeRepo(candidate.repo).slug;
  return String(id).toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
}

export function localRelDir(candidate) {
  const { owner, name } = splitRepo(candidate.repo);
  const bucket = safeComponent(candidate.bucket || 'other').toLowerCase();
  const subdir = candidate.subdir ? safeComponent(candidate.subdir).toLowerCase() : '';
  const leaf = `${safeComponent(owner)}__${safeComponent(name)}`;
  return path.posix.join(VAULT_REL, bucket, subdir, leaf);
}

export function metadataRelPath(candidate) {
  return path.posix.join(localRelDir(candidate), METADATA_FILE);
}

export function storageRelPath(candidate) {
  const { owner, name } = splitRepo(candidate.repo);
  return path.posix.join(VAULT_REL, '.manifests', `${safeComponent(owner)}__${safeComponent(name)}.json`);
}

export async function ghApi(apiPath, options = {}) {
  const {
    method = 'GET',
    accept = 'application/vnd.github+json',
    retries = 3,
    allow404 = true,
    body = undefined,
  } = options;
  const url = /^https?:\/\//i.test(apiPath) ? apiPath : `https://api.github.com${apiPath.startsWith('/') ? '' : '/'}${apiPath}`;
  const headers = {
    Accept: accept,
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'AIGAMERIA-source-vault/1.0',
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    let response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (error) {
      if (attempt >= retries) {
        return { ok: false, status: 0, data: null, error: `network_error: ${error.message}` };
      }
      await sleep(1500 * (attempt + 1));
      continue;
    }

    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text ? { message: text.slice(0, 500) } : null;
    }

    if (response.ok) {
      return { ok: true, status: response.status, data, headers: response.headers, error: null };
    }

    const rateLimited = response.status === 403 || response.status === 429;
    const remaining = response.headers.get('x-ratelimit-remaining');
    if (rateLimited && (attempt < retries) && (remaining === '0' || response.status === 429)) {
      const retryAfter = Number(response.headers.get('retry-after')) || 0;
      const reset = Number(response.headers.get('x-ratelimit-reset')) || 0;
      const waitMs = retryAfter > 0
        ? Math.min(retryAfter * 1000, 60000)
        : reset > 0
          ? Math.min(Math.max(reset * 1000 - Date.now(), 1000), 60000)
          : Math.min(1500 * (attempt + 1), 15000);
      await sleep(waitMs);
      continue;
    }

    if (response.status === 404 && allow404) {
      return { ok: false, status: 404, data, headers: response.headers, error: 'not_found' };
    }
    if (attempt < retries && response.status >= 500) {
      await sleep(1500 * (attempt + 1));
      continue;
    }
    return { ok: false, status: response.status, data, headers: response.headers, error: data?.message || `http_${response.status}` };
  }

  return { ok: false, status: 0, data: null, error: 'unreachable' };
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runCommand(command, args = [], options = {}) {
  const {
    cwd = ROOT,
    env = process.env,
    timeoutMs = 600000,
    maxBuffer = 200000,
  } = options;
  const startedAt = Date.now();
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let settled = false;
    let child;
    try {
      child = spawn(command, args, {
        cwd,
        env,
        detached: process.platform !== 'win32',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (error) {
      resolve({ exitCode: 127, stdout, stderr: String(error?.message || error), durationMs: 0, timedOut: false, spawnError: String(error?.message || error) });
      return;
    }

    const append = (buffer, chunk) => {
      const next = buffer + chunk.toString('utf8');
      return next.length > maxBuffer ? next.slice(-maxBuffer) : next;
    };
    child.stdout.on('data', (chunk) => { stdout = append(stdout, chunk); });
    child.stderr.on('data', (chunk) => { stderr = append(stderr, chunk); });
    child.on('error', (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ exitCode: 127, stdout, stderr: `${stderr}${error.message}`, durationMs: Date.now() - startedAt, timedOut: false, spawnError: error.message });
    });
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        if (process.platform !== 'win32' && child.pid) process.kill(-child.pid, 'SIGKILL');
        else child.kill('SIGKILL');
      } catch {
        try { child.kill('SIGKILL'); } catch { /* ignore */ }
      }
    }, timeoutMs);
    child.on('close', (code, signal) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        exitCode: code === null ? (timedOut ? 124 : 128) : code,
        signal: signal || null,
        stdout,
        stderr,
        durationMs: Date.now() - startedAt,
        timedOut,
      });
    });
  });
}

export async function runShell(command, options = {}) {
  return runCommand('bash', ['-c', command], options);
}

export async function pathExists(target) {
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}

export async function ensureDir(target) {
  await fs.mkdir(target, { recursive: true });
}

export async function removePath(target) {
  if (!target) return;
  try {
    await fs.rm(target, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
    return;
  } catch (firstError) {
    try {
      await runCommand('chmod', ['-R', 'u+w', target], { cwd: ROOT, timeoutMs: 120000 });
    } catch { /* ignore */ }
    try {
      await fs.rm(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
      return;
    } catch { /* fall through to rm -rf */ }
    const fallback = await runCommand('rm', ['-rf', '--', target], { cwd: ROOT, timeoutMs: 300000 });
    if (fallback.exitCode !== 0) throw firstError;
  }
}

export async function removeGitMetadata(rootDir) {
  async function walk(dir) {
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.name === '.git') {
        await removePath(full);
        continue;
      }
      if (entry.isDirectory()) await walk(full);
    }
  }
  await walk(rootDir);
}

export const GENERATED_DIR_NAMES = new Set([
  'node_modules', '__pycache__', '.pytest_cache', '.mypy_cache', '.ruff_cache', '.gradle',
  '.idea', '.vs', '.cache', '.next', '.nuxt', '.parcel-cache', 'test-results',
  'playwright-report', 'blob-report', 'coverage', '.nyc_output', 'DerivedData',
  'Pods', '.dart_tool', '.pub-cache', '.terraform', 'bower_components', 'jspm_packages',
  '.venv', 'venv', 'env', '.tox',
]);

export const BLOCKED_EXTENSIONS = new Set([
  '.rom', '.iso', '.chd', '.cso', '.nsp', '.xci', '.nca', '.nro', '.wad', '.nds', '.3ds',
  '.cia', '.gba', '.gb', '.gbc', '.z64', '.n64', '.v64', '.nes', '.sfc', '.smc',
  '.gen', '.32x', '.cdi', '.gdi', '.cue', '.dol', '.pkg', '.vpk', '.apk', '.ipa', '.exe',
  '.dll', '.dylib', '.so', '.a', '.lib', '.obj', '.o', '.lo', '.pyc', '.pyo', '.class',
  '.jar', '.war', '.ear', '.wasm', '.min.js', '.min.css', '.map', '.vsix', '.nupkg',
  '.deb', '.rpm', '.msi', '.dmg', '.tar', '.tgz', '.zip', '.7z', '.rar', '.gz', '.bz2',
  '.xz', '.zst', '.lz4', '.keys', '.nand', '.nand.bin', '.dump', '.romfs', '.exefs',
  '.kip', '.kip1', '.xbe', '.xex', '.gcm', '.rvz', '.wbfs', '.wia', '.gcz', '.m3u',
]);

export const BLOCKED_FILENAMES = new Set([
  '.env', 'prod.keys', 'title.keys', 'console.keys', 'common.keys', 'id_rsa', 'id_dsa', 'id_ecdsa',
  'id_ed25519', 'known_hosts',
]);

export function isBlockedFile(relPath, name, size) {
  const lower = name.toLowerCase();
  if (BLOCKED_FILENAMES.has(lower)) return 'credential_or_key_file';
  const codeLike = /\.(c|h|cc|cpp|cxx|hpp|hh|cs|rs|go|js|mjs|cjs|ts|tsx|jsx|py|java|kt|kts|lua|gd|swift|m|mm|s|asm|inc|inl|sh|bash|zsh|ps1|bat|cmd|html|htm|css|scss|sass|less|vue|svelte|json|md|txt|cmake|mk|gradle|toml|ya?ml|xml|plist|pem|ini|cfg|properties|glsl|vert|frag|geom|comp|hlsl|wgsl|metal|wat|wast|dart|zig|nim|v|php|rb|pl|pm|r|jl|groovy)$/i.test(lower);
  if (!codeLike && /(^|[._-])(bios|firmware|nand|emmc|boot0|boot1|sysnand|prod\.keys|title\.keys)([._-]|$)/i.test(lower)) return 'bios_or_firmware_name';
  if (lower.endsWith('.key') && /(prod|title|console|common|switch|ps3|ps4|xbox)/i.test(lower)) return 'encryption_key_file';
  for (const ext of BLOCKED_EXTENSIONS) {
    if (lower.endsWith(ext)) return `blocked_asset_extension:${ext}`;
  }
  if (lower.endsWith('.bin')) {
    if (size > 512 * 1024) return 'binary_blob_over_512kb';
    if (/(bios|firmware|rom|scph|nand|boot|key|fuse|flash|dump)/i.test(lower)) return 'bios_or_rom_binary';
  }
  if (lower.endsWith('.img') || lower.endsWith('.raw')) {
    if (size > 1024 * 1024) return 'disk_image_blob';
  }
  if (size > 20 * 1024 * 1024) return 'file_over_20mb';
  return null;
}

export async function applyExclusions(rootDir, config = {}) {
  const maxFileBytes = config.maxFileBytes || 20 * 1024 * 1024;
  const removedFiles = [];
  const removedGeneratedDirs = [];
  let removedBytes = 0;

  async function countAndRemove(target) {
    let bytes = 0;
    let files = 0;
    async function count(dir) {
      let entries;
      try { entries = await fs.readdir(dir, { withFileTypes: true }); } catch { return; }
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) await count(full);
        else if (entry.isFile()) {
          try {
            const stat = await fs.stat(full);
            bytes += stat.size;
            files += 1;
          } catch { /* ignore */ }
        }
      }
    }
    await count(target);
    await removePath(target);
    return { bytes, files };
  }

  async function walk(dir, relDir = '') {
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (GENERATED_DIR_NAMES.has(entry.name)) {
          const removed = await countAndRemove(full);
          removedGeneratedDirs.push({ path: rel, files: removed.files, bytes: removed.bytes });
          removedBytes += removed.bytes;
          continue;
        }
        await walk(full, rel);
        continue;
      }
      if (entry.isFile() || entry.isSymbolicLink()) {
        let size = 0;
        let stat = null;
        try { stat = await fs.lstat(full); size = stat.isFile() ? stat.size : 0; } catch { /* ignore */ }
        const reason = isBlockedFile(rel, entry.name, size);
        if (reason || size > maxFileBytes) {
          const finalReason = reason || 'file_over_configured_limit';
          try { await fs.unlink(full); } catch { /* ignore */ }
          removedFiles.push({ path: rel, bytes: size, reason: finalReason });
          removedBytes += size;
        }
      }
    }
  }

  await walk(rootDir);
  removedFiles.sort((a, b) => b.bytes - a.bytes);
  return {
    removed_files_count: removedFiles.length,
    removed_generated_dirs_count: removedGeneratedDirs.length,
    removed_bytes: removedBytes,
    removed_files_examples: removedFiles.slice(0, 40),
    removed_generated_dirs_examples: removedGeneratedDirs.slice(0, 20),
  };
}

export const CODE_EXTENSIONS = new Set([
  '.c', '.h', '.cc', '.cpp', '.cxx', '.hpp', '.hh', '.cs', '.rs', '.go', '.js', '.mjs',
  '.cjs', '.ts', '.tsx', '.jsx', '.py', '.java', '.kt', '.kts', '.lua', '.gd', '.swift',
  '.m', '.mm', '.s', '.asm', '.sh', '.bash', '.zsh', '.ps1', '.bat', '.cmd', '.vb', '.vbs',
  '.glsl', '.vert', '.frag', '.geom', '.comp', '.hlsl', '.wgsl', '.metal', '.wat', '.wast',
  '.dart', '.scala', '.clj', '.ex', '.exs', '.erl', '.hrl', '.fs', '.fsx', '.ml', '.mli',
  '.nim', '.zig', '.v', '.sv', '.php', '.rb', '.pl', '.pm', '.r', '.jl', '.groovy', '.gradle',
  '.html', '.htm', '.css', '.scss', '.sass', '.less', '.vue', '.svelte', '.elm', '.purs',
]);

export const SPECIAL_SOURCE_NAMES = new Set([
  'Makefile', 'GNUmakefile', 'CMakeLists.txt', 'meson.build', 'build.gradle', 'build.gradle.kts',
  'Cargo.toml', 'go.mod', 'package.json', 'pyproject.toml', 'setup.py', 'setup.cfg', 'Podfile',
  'Package.swift', 'project.godot', 'dockerfile', 'Dockerfile',
]);

export function isSourceFile(relPath) {
  const name = path.basename(relPath);
  if (SPECIAL_SOURCE_NAMES.has(name)) return true;
  const ext = path.extname(name).toLowerCase();
  if (CODE_EXTENSIONS.has(ext)) return true;
  if (/\.(cmake|mk|ninja|bazel|bzl)$/i.test(name)) return true;
  return false;
}

export function isTextCandidate(relPath) {
  if (isSourceFile(relPath)) return true;
  return /\.(json|ya?ml|toml|ini|cfg|conf|xml|plist|gradle|properties|txt|sh|bash|ps1|bat|cmd|vbs|sol|txt)$/i.test(relPath);
}

export async function analyzeTree(rootDir) {
  const result = {
    file_count: 0,
    directory_count: 0,
    total_bytes: 0,
    source_file_count: 0,
    source_bytes: 0,
    license_files: [],
    readme_files: [],
    build_files: [],
    test_markers: [],
    example_markers: [],
    docs_markers: [],
    ci_markers: [],
    gitmodules_present: false,
    declared_submodules: [],
    lfs_pointer_files: [],
    extension_histogram: {},
    top_level_entries: [],
  };

  try {
    result.top_level_entries = (await fs.readdir(rootDir)).sort().slice(0, 200);
  } catch { /* ignore */ }

  const testRegex = /(^|\/)(tests?|spec|specs|__tests__)(\/|$)|\.(test|spec)\.[^/]+$/i;
  const exampleRegex = /(^|\/)(examples?|samples?|demos?)(\/|$)/i;
  const docsRegex = /(^|\/)(docs?|documentation|manual)(\/|$)|\.(md|rst|adoc)$/i;
  const ciRegex = /^\.github\/workflows\//i;

  async function walk(dir, relDir = '') {
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isSymbolicLink()) {
        // Count symlink text without following it; never traverse outside the snapshot.
        result.file_count += 1;
        try {
          const target = await fs.readlink(full);
          result.total_bytes += Buffer.byteLength(target);
        } catch { /* ignore */ }
        continue;
      }
      if (entry.isDirectory()) {
        result.directory_count += 1;
        await walk(full, rel);
        continue;
      }
      if (!entry.isFile()) continue;
      let stat;
      try { stat = await fs.stat(full); } catch { continue; }
      result.file_count += 1;
      result.total_bytes += stat.size;
      const lower = entry.name.toLowerCase();

      if (/^(licen[cs]e|copying|notice|unlicense|patents)(\.|$)/i.test(lower)) {
        if (result.license_files.length < 20) result.license_files.push(rel);
      }
      if (/^readme(\.[a-z0-9]+)?$/i.test(lower)) {
        if (result.readme_files.length < 10) result.readme_files.push(rel);
      }
      if (/^(makefile|gnumakefile|cmakelists\.txt|meson\.build|build\.gradle|build\.gradle\.kts|cargo\.toml|go\.mod|package\.json|pyproject\.toml|setup\.py|setup\.cfg|podfile|package\.swift|project\.godot|.*\.sln|.*\.csproj|.*\.vcxproj)$/i.test(entry.name)) {
        if (result.build_files.length < 25) result.build_files.push(rel);
      }
      if (testRegex.test(rel)) {
        if (result.test_markers.length < 10) result.test_markers.push(rel);
      }
      if (exampleRegex.test(rel)) {
        if (result.example_markers.length < 10) result.example_markers.push(rel);
      }
      if (docsRegex.test(rel) || /(^|\/)(docs?|documentation)(\/|$)/i.test(rel)) {
        if (result.docs_markers.length < 10) result.docs_markers.push(rel);
      }
      if (ciRegex.test(rel)) {
        if (result.ci_markers.length < 10) result.ci_markers.push(rel);
      }
      if (rel === '.gitmodules') {
        result.gitmodules_present = true;
        try {
          const text = await fs.readFile(full, 'utf8');
          const matches = [...text.matchAll(/^\s*path\s*=\s*(.+?)\s*$/gm)];
          result.declared_submodules = matches.map((m) => m[1].trim()).filter(Boolean);
        } catch { /* ignore */ }
      }
      if (stat.size > 0 && stat.size <= 4096) {
        try {
          const fd = await fs.open(full, 'r');
          try {
            const buffer = Buffer.alloc(Math.min(stat.size, 256));
            const { bytesRead } = await fd.read(buffer, 0, buffer.length, 0);
            const head = buffer.subarray(0, bytesRead).toString('utf8');
            if (head.startsWith('version https://git-lfs.github.com/spec/v1')) {
              if (result.lfs_pointer_files.length < 50) result.lfs_pointer_files.push(rel);
            }
          } finally {
            await fd.close();
          }
        } catch { /* ignore */ }
      }
      const ext = path.extname(lower) || '(no extension)';
      result.extension_histogram[ext] = (result.extension_histogram[ext] || 0) + 1;
      if (isSourceFile(rel)) {
        result.source_file_count += 1;
        result.source_bytes += stat.size;
      }
    }
  }

  await walk(rootDir);
  result.license_files.sort();
  result.readme_files.sort();
  result.build_files.sort();
  result.lfs_pointer_count = result.lfs_pointer_files.length;
  return result;
}

export async function computeTreeHash(rootDir) {
  const files = [];
  async function walk(dir, relDir = '') {
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await walk(full, rel);
      else if (entry.isFile() || entry.isSymbolicLink()) files.push(rel);
    }
  }
  await walk(rootDir);
  files.sort();

  const hash = createHash('sha256');
  for (const rel of files) {
    if (rel === METADATA_FILE) continue;
    const full = path.join(rootDir, rel);
    hash.update(rel);
    hash.update('\0');
    const stat = await fs.lstat(full);
    if (stat.isSymbolicLink()) {
      const target = await fs.readlink(full);
      hash.update('symlink:');
      hash.update(target);
    } else {
      await new Promise((resolve, reject) => {
        const stream = createReadStream(full);
        stream.on('data', (chunk) => hash.update(chunk));
        stream.on('end', resolve);
        stream.on('error', reject);
      });
    }
    hash.update('\0');
  }
  return hash.digest('hex');
}

export const AI_CAPABILITIES = [
  { id: 'frame_capture', label: 'Frame capture', patterns: ['glReadPixels', 'readPixels', 'av_frame', 'grabFrame', 'captureFrame', 'frame_capture', 'video_capture', 'retro_get_frame'] },
  { id: 'screenshot_api', label: 'Screenshot APIs', patterns: ['screenshot', 'saveScreenshot', 'takeScreenshot', 'screencap'] },
  { id: 'video_output_access', label: 'Video output access', patterns: ['avi_write', 'av_write_frame', 'libavformat', 'ffmpeg', 'video_output'] },
  { id: 'input_injection', label: 'Input injection', patterns: ['injectInput', 'input_inject', 'sendInput', 'SendInput', 'SDL_PushEvent', 'retro_set_controller_port_device', 'simulate_input'] },
  { id: 'controller_api', label: 'Controller APIs', patterns: ['SDL_GameController', 'SDL_Joystick', 'retro_joypad', 'gamepad', 'GameController'] },
  { id: 'keyboard_mouse_api', label: 'Keyboard/mouse APIs', patterns: ['SDL_KEYDOWN', 'SDL_MOUSEBUTTONDOWN', 'keyboard', 'mouse'] },
  { id: 'memory_inspection', label: 'Memory inspection', patterns: ['ReadProcessMemory', 'read_memory', 'readMemory', 'memory_watch', 'scanmem', 'cheat_search'] },
  { id: 'game_state_access', label: 'Game state access', patterns: ['getGameState', 'game_state', 'GetGameState', 'retro_serialize', 'serialize_state', 'savestate'] },
  { id: 'save_state_support', label: 'Save-state support', patterns: ['save_state', 'load_state', 'savestate', 'SaveState', 'statesave', 'state_size'] },
  { id: 'replay_support', label: 'Replay support', patterns: ['replay', 'tas_movie', 'input_movie', 'record_input', 'movie'] },
  { id: 'scripting', label: 'Scripting interfaces', patterns: ['luaL_newstate', 'LuaScript', 'scripting', 'ScriptEngine', 'PythonEngine'] },
  { id: 'debugging_api', label: 'Debugging APIs', patterns: ['debugger', 'breakpoint', 'DebugInterface', 'debug_api', 'gdbstub', 'GDBStub'] },
  { id: 'multiplayer_interface', label: 'Multiplayer interfaces', patterns: ['netplay', 'NetPlay', 'multiplayer', 'multi_player', 'rollback', 'coop'] },
  { id: 'wasm_support', label: 'WebAssembly support', patterns: ['EMSCRIPTEN', 'emscripten', '__wasm__', 'WebAssembly', 'wasm32'] },
  { id: 'android_support', label: 'Android support', patterns: ['AndroidManifest', 'JNI_OnLoad', 'android'] },
  { id: 'windows_support', label: 'Windows support', patterns: ['_WIN32', 'WIN32', 'windows.h', 'WinMain', 'MSVC'] },
  { id: 'linux_support', label: 'Linux support', patterns: ['__linux__', 'wayland', 'X11', 'pthread', 'linux'] },
  { id: 'macos_support', label: 'macOS support', patterns: ['__APPLE__', 'macOS', 'darwin', 'Cocoa', 'Info.plist'] },
  { id: 'ios_support', label: 'iOS support', patterns: ['TARGET_OS_IPHONE', 'UIKit', 'Xcode', 'ios'] },
  { id: 'plugin_architecture', label: 'Plugin architecture', patterns: ['LoadLibrary', 'dlopen', 'dlsym', 'extension_api', 'plugin'] },
  { id: 'headless_mode', label: 'Headless mode', patterns: ['headless', '--headless', 'no_window', 'NO_WINDOW', 'batch_mode'] },
  { id: 'automation_support', label: 'Automation support', patterns: ['automation', 'auto_play', 'autoplay', 'scripted input', 'bot'] },
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function scanAiCapabilities(rootDir) {
  const capabilities = Object.fromEntries(AI_CAPABILITIES.map((cap) => [cap.id, {
    label: cap.label,
    present: false,
    evidence: [],
  }]));
  const compiledCapabilities = AI_CAPABILITIES.map((cap) => ({
    id: cap.id,
    patterns: cap.patterns.map((pattern) => ({ pattern, regex: new RegExp(escapeRegex(pattern), 'i') })),
  }));
  const evidenceLimit = 2;

  let scannedFiles = 0;
  let scannedBytes = 0;
  let truncated = false;
  const maxFiles = 20000;
  const maxBytes = 80 * 1024 * 1024;
  const perFileBytes = 160 * 1024;

  async function walk(dir, relDir = '') {
    if (truncated) return;
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (truncated) return;
      const full = path.join(dir, entry.name);
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        await walk(full, rel);
        continue;
      }
      if (!entry.isFile()) continue;
      if (!isSourceFile(rel)) continue;
      if (scannedFiles >= maxFiles || scannedBytes >= maxBytes) {
        truncated = true;
        return;
      }
      let stat;
      try { stat = await fs.stat(full); } catch { continue; }
      let text = '';
      try {
        const fd = await fs.open(full, 'r');
        try {
          const length = Math.min(stat.size, perFileBytes);
          const buffer = Buffer.alloc(length);
          const { bytesRead } = await fd.read(buffer, 0, length, 0);
          text = buffer.subarray(0, bytesRead).toString('utf8');
        } finally {
          await fd.close();
        }
      } catch {
        continue;
      }
      scannedFiles += 1;
      scannedBytes += Math.min(stat.size, perFileBytes);
      if (!text) continue;

      for (const capability of compiledCapabilities) {
        const record = capabilities[capability.id];
        if (record.evidence.length >= evidenceLimit) continue;
        let matchedPattern = null;
        let matchedRegex = null;
        for (const candidatePattern of capability.patterns) {
          if (candidatePattern.regex.test(text)) {
            matchedPattern = candidatePattern.pattern;
            matchedRegex = candidatePattern.regex;
            break;
          }
        }
        if (!matchedPattern) continue;
        record.present = true;
        const lines = text.split(/\r?\n/);
        let lineNumber = 1;
        let lineText = '';
        for (let i = 0; i < lines.length; i += 1) {
          if (matchedRegex.test(lines[i])) {
            lineNumber = i + 1;
            lineText = lines[i].trim().slice(0, 220);
            break;
          }
        }
        record.evidence.push({ path: rel, line: lineNumber, pattern: matchedPattern, excerpt: lineText });
      }
    }
  }

  await walk(rootDir);
  const presentIds = Object.entries(capabilities).filter(([, value]) => value.present).map(([id]) => id);
  const score = Math.round((presentIds.length / AI_CAPABILITIES.length) * 100);
  return {
    score,
    present_count: presentIds.length,
    total_capabilities_checked: AI_CAPABILITIES.length,
    present_capabilities: presentIds,
    capabilities,
    verification_method: 'source_keyword_scan',
    runtime_verified: false,
    scanned_files: scannedFiles,
    scanned_bytes: scannedBytes,
    scan_truncated: truncated,
    note: 'Capabilities are inferred only from literal API/keyword evidence in imported source files. They are not runtime-verified and do not prove functional availability.',
  };
}

const SUSPICIOUS_PATTERNS = [
  { id: 'crypto_miner_xmrig', regex: /\bxmrig\b/i, severity: 'high' },
  { id: 'crypto_miner_stratum', regex: /stratum\+tcp:\/\//i, severity: 'high' },
  { id: 'crypto_miner_cryptonight', regex: /\bcryptonight\b/i, severity: 'high' },
  { id: 'crypto_miner_minerd', regex: /\bminerd\b/i, severity: 'high' },
  { id: 'powershell_encoded_command', regex: /powershell(?:\.exe)?\s+-(?:enc|encodedcommand)\b/i, severity: 'high' },
  { id: 'powershell_webclient_iex', regex: /Invoke-Expression\s*\(\s*(?:New-Object|IWR|Invoke-WebRequest)/i, severity: 'high' },
  { id: 'base64_eval_loader', regex: /eval\s*\(\s*(?:atob|Buffer\.from\s*\([^)]*base64)/i, severity: 'high' },
  { id: 'base64_pipe_shell', regex: /base64\s+(?:-d|--decode)\s*\|\s*(?:bash|sh)\b/i, severity: 'high' },
  { id: 'download_pipe_shell', regex: /\b(?:curl|wget)\b[^\n|]{0,200}\|\s*(?:bash|sh)\b/i, severity: 'medium' },
];

export async function scanSuspicious(rootDir) {
  const findings = [];
  let scannedFiles = 0;
  let scannedBytes = 0;
  let truncated = false;
  const maxFiles = 8000;
  const maxBytes = 40 * 1024 * 1024;
  const perFileBytes = 120 * 1024;

  async function walk(dir, relDir = '') {
    if (truncated) return;
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (truncated) return;
      const full = path.join(dir, entry.name);
      const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        await walk(full, rel);
        continue;
      }
      if (!entry.isFile() || !isTextCandidate(rel)) continue;
      if (scannedFiles >= maxFiles || scannedBytes >= maxBytes) {
        truncated = true;
        return;
      }
      let stat;
      try { stat = await fs.stat(full); } catch { continue; }
      let text = '';
      try {
        const fd = await fs.open(full, 'r');
        try {
          const length = Math.min(stat.size, perFileBytes);
          const buffer = Buffer.alloc(length);
          const { bytesRead } = await fd.read(buffer, 0, length, 0);
          text = buffer.subarray(0, bytesRead).toString('utf8');
        } finally {
          await fd.close();
        }
      } catch {
        continue;
      }
      scannedFiles += 1;
      scannedBytes += Math.min(stat.size, perFileBytes);
      if (!text) continue;
      for (const pattern of SUSPICIOUS_PATTERNS) {
        if (patternsLimitReached(findings, pattern.id)) continue;
        if (!pattern.regex.test(text)) continue;
        const lines = text.split(/\r?\n/);
        let lineNumber = 1;
        let lineText = '';
        for (let i = 0; i < lines.length; i += 1) {
          if (pattern.regex.test(lines[i])) {
            lineNumber = i + 1;
            lineText = lines[i].trim().slice(0, 240);
            break;
          }
        }
        findings.push({ id: pattern.id, severity: pattern.severity, path: rel, line: lineNumber, excerpt: lineText });
      }
    }
  }

  await walk(rootDir);
  const high = findings.filter((finding) => finding.severity === 'high');
  const medium = findings.filter((finding) => finding.severity === 'medium');
  return {
    heuristic: true,
    finding_count: findings.length,
    high_count: high.length,
    medium_count: medium.length,
    high_findings: high.slice(0, 30),
    medium_findings: medium.slice(0, 30),
    scanned_files: scannedFiles,
    scanned_bytes: scannedBytes,
    scan_truncated: truncated,
  };
}

function patternsLimitReached(findings, id) {
  return findings.filter((finding) => finding.id === id).length >= 3;
}

export function markdownEscape(value) {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

export function linkToLocalDir(relDir, label = relDir) {
  const encoded = relDir.split('/').map((segment) => encodeURIComponent(segment)).join('/');
  return `[${markdownEscape(label)}](${encoded}/)`;
}

export function linkToPath(relPath, label = relPath) {
  const encoded = relPath.split('/').map((segment) => encodeURIComponent(segment)).join('/');
  return `[${markdownEscape(label)}](${encoded})`;
}

export function groupBy(items, keyFn) {
  const groups = new Map();
  for (const item of items) {
    const key = keyFn(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return groups;
}

export function toolOutputTail(result, maxChars = 3000) {
  const combined = `${result?.stdout || ''}${result?.stderr ? `\n${result.stderr}` : ''}`;
  return combined.length > maxChars ? combined.slice(-maxChars) : combined;
}
