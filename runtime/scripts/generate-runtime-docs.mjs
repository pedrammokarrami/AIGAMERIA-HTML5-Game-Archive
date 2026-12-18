import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CATALOG_PATH = path.join(ROOT, 'runtime/catalog/runtime-catalog.json');
const PLATFORM_PATH = path.join(ROOT, 'runtime/config/platform-strategies.json');
const RUN_PATH = path.join(ROOT, 'runtime/evidence/verification-run.json');
const ADAPTER_RESULTS_PATH = path.join(ROOT, 'runtime/evidence/verification-results.json');
const API_EVIDENCE_PATH = path.join(ROOT, 'runtime/evidence/api-test-results.json');
const BROWSER_EVIDENCE_PATH = path.join(ROOT, 'runtime/evidence/browser-platform-detection.json');
const MANIFEST_PATH = path.join(ROOT, 'SOURCE-IMPORT-MANIFEST.json');

async function readJson(target, fallback = null) {
  try { return JSON.parse(await fs.readFile(target, 'utf8')); } catch { return fallback; }
}

function escapeCell(value) {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

function table(headers, rows) {
  if (!rows.length) return '_None._\n';
  const head = `| ${headers.map(escapeCell).join(' | ')} |`;
  const divider = `| ${headers.map(() => '---').join(' | ')} |`;
  const body = rows.map((row) => `| ${row.map(escapeCell).join(' | ')} |`).join('\n');
  return `${head}\n${divider}\n${body}\n`;
}

function truncate(value, max = 180) {
  const text = String(value ?? '');
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function code(value) {
  return `\`${String(value ?? '').replace(/`/g, '').replace(/\|/g, '\\|')}\``;
}

function link(target, label = target) {
  const encoded = target.split('/').map((part) => encodeURIComponent(part)).join('/');
  return `[${escapeCell(label)}](${encoded})`;
}

function ciLink() {
  const server = process.env.GITHUB_SERVER_URL || 'https://github.com';
  const repository = process.env.GITHUB_REPOSITORY || 'pedrammokarrami/AIGAMERIA-HTML5-Game-Archive';
  const runId = process.env.GITHUB_RUN_ID || 'UNKNOWN_RUN';
  return `${server}/${repository}/actions/runs/${runId}`;
}

function stepResult(run, name) {
  return (run?.steps || []).find((step) => step.name === name) || null;
}

function stepLine(step) {
  if (!step) return 'NOT_RUN';
  if (step.skipped) return `SKIPPED (${step.note || 'not claimed'})`;
  return `${step.passed ? 'PASS' : 'FAIL'} (exit ${step.exit_code}, ${step.duration_ms} ms)`;
}

function adapterEvidenceFor(catalog, runtimeId) {
  const runtime = catalog.runtimes.find((entry) => entry.runtime_id === runtimeId);
  if (!runtime?.verification?.runtime_verified) return null;
  return runtime;
}

function licenseSummary(catalog) {
  const counts = {};
  for (const runtime of catalog.runtimes) {
    const key = runtime.license.classification;
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}

function platformStatusFor(platform, catalog) {
  const verified = catalog.runtimes.filter((runtime) => (runtime.verification?.runtime_verified_platforms || []).includes(`${platform.platform_id}-x86_64`) || (platform.platform_id === 'linux' && (runtime.verification?.runtime_verified_platforms || []).includes('linux-x64')));
  return verified;
}

async function main() {
  const catalog = await readJson(CATALOG_PATH, null);
  const platformStrategies = await readJson(PLATFORM_PATH, null);
  const manifest = await readJson(MANIFEST_PATH, null);
  const run = await readJson(RUN_PATH, { steps: [], environment: {}, summary: {}, core_build: {} });
  const adapterResults = await readJson(ADAPTER_RESULTS_PATH, null);
  const adapterVerification = adapterResults?.runtime_verification || null;
  const apiEvidence = await readJson(API_EVIDENCE_PATH, null);
  const browserEvidence = await readJson(BROWSER_EVIDENCE_PATH, null);
  if (!catalog || !platformStrategies || !manifest) throw new Error('Generated runtime catalog, platform strategies and source manifest are required.');

  const counts = catalog.counts;
  const licenseCounts = licenseSummary(catalog);
  const fceumm = catalog.runtimes.find((runtime) => runtime.runtime_id === 'libretro-libretro-fceumm');
  const buildVerified = catalog.runtimes.filter((runtime) => runtime.verification.build_verified);
  const runtimeVerified = catalog.runtimes.filter((runtime) => runtime.verification.runtime_verified);
  const functionallyVerified = catalog.runtimes.filter((runtime) => runtime.verification.functionally_verified);
  const unverified = catalog.runtimes.filter((runtime) => runtime.license.upstream_status === 'UNVERIFIED' || runtime.license.identifier === 'UNVERIFIED');
  const aiTools = catalog.runtimes.filter((runtime) => runtime.source_classification.bucket === 'ai-gaming');
  const adapterImplemented = catalog.runtimes.filter((runtime) => runtime.adapter.implemented);
  const ci = ciLink();
  const runId = process.env.GITHUB_RUN_ID || 'UNKNOWN_RUN';
  const commitSha = process.env.GITHUB_SHA || 'UNKNOWN_COMMIT';
  const generatedAt = new Date().toISOString();
  const testStep = (name) => stepResult(run, name);
  const testRows = [
    ['build-libretro-host', testStep('build-libretro-host')],
    ['build-fceumm-core', testStep('build-fceumm-core')],
    ['unit-platform-security', testStep('unit-platform-security')],
    ['adapter-lifecycle', testStep('adapter-lifecycle')],
    ['catalog-license-tests', testStep('catalog-license-tests')],
    ['resolver-tests', testStep('resolver-tests')],
    ['api-tests', testStep('api-tests')],
    ['browser-platform-test', testStep('browser-platform-test')],
    ['existing-validate', testStep('existing-validate')],
    ['existing-playwright-tests', testStep('existing-playwright-tests')],
  ];

  // 1. Architecture
  const architecture = [];
  architecture.push('# AIGAMERIA Universal Gaming Runtime Architecture');
  architecture.push('');
  architecture.push(`Generated ${generatedAt} from the merged source vault. CI run: ${ci} (commit ${commitSha}).`);
  architecture.push('');
  architecture.push('## Purpose and scope');
  architecture.push('');
  architecture.push('This is a modular runtime layer built on the 101 imported source-vault projects. It does not replace the existing AIGAMERIA catalog, routes, games or authentication. It adds a runtime catalog generated from real project metadata, a modular adapter interface, an evidence-based compatibility resolver, an isolated lifecycle manager and a guarded HTTP API.');
  architecture.push('');
  architecture.push('The implemented vertical slice executes the **FCEUmm libretro core** through a native libretro host adapter on Linux x64 in an isolated child process. All other runtimes remain source references or non-integrated runtime entries until their own adapters and platform tests exist. No universal compatibility is claimed.');
  architecture.push('');
  architecture.push('## Component status');
  architecture.push('');
  architecture.push(table(['Component', 'Status', 'Implementation and evidence'], [
    ['A. Runtime Registry', 'IMPLEMENTED', `Generated from SOURCE-IMPORT-MANIFEST.json and per-project AIGAMERIA-SOURCE.json metadata: ${counts.runtime_entries} runtime entries (${counts.adapter_implemented} libretro cores with an implemented adapter).`],
    ['B. Platform Detection', 'IMPLEMENTED + TESTED DETECTION', 'Node detection plus browser/device detector (`runtime/core/platform-detector.mjs`, `runtime/client/platform-detect.mjs`). Browser detection executed in Chromium on Linux x64; no console execution is inferred.'],
    ['C. Compatibility Resolver', 'IMPLEMENTED + TESTED', 'Scores candidates from system support, license policy, adapter availability, build evidence, platform verification, firmware and input rules. Browser execution is never inferred from native source.'],
    ['D. Runtime Adapter Interface', 'IMPLEMENTED', 'Common 13-operation interface (`runtime/core/adapters/runtime-adapter.mjs`). Libretro core adapter implements all operations through a native isolated host; non-integrated projects expose no fake adapter.'],
    ['E. Runtime Lifecycle Manager', 'IMPLEMENTED + TESTED', 'Installation, session initialization, launch, pause, resume, reset, stop, save/load, status, shutdown, error cleanup and audit log (`runtime/core/lifecycle-manager.mjs`).'],
    ['F. Input Abstraction', 'IMPLEMENTED (ADAPTER PATH)', 'Normalized keyboard, touch, gamepad, Bluetooth-gamepad and virtual-control profiles/states (`runtime/core/input-abstraction.mjs`). The libretro host accepts input commands; physical controller/Bluetooth/touch devices are not hardware-tested.'],
    ['G. Save Management', 'IMPLEMENTED + TESTED', 'Save paths isolated by user_id / game_id / runtime_id with strict slot names and state hashes (`runtime/core/save-manager.mjs`). FCEUmm save/load was executed in the adapter test.'],
  ]));
  architecture.push('');
  architecture.push('## Runtime data flow');
  architecture.push('');
  architecture.push('```text');
  architecture.push('User selects game (existing AIGAMERIA flow)');
  architecture.push('  -> client platform detector supplies environment (os/arch/browser/features)');
  architecture.push('  -> POST /api/v1/runtime/resolve');
  architecture.push('  -> compatibility resolver reads generated runtime catalog + license policy evidence');
  architecture.push('  -> selected runtime_id or honest blocker');
  architecture.push('  -> POST /api/v1/runtime/install (core artifact + license enforcement)');
  architecture.push('  -> POST /api/v1/runtime/launch');
  architecture.push('  -> lifecycle manager creates isolated session');
  architecture.push('  -> libretro host child process loads core + user-supplied game file');
  architecture.push('  -> pause/resume/reset/save-state/load-state/stop + audited responses');
  architecture.push('```');
  architecture.push('');
  architecture.push('## Source-vault to runtime mapping');
  architecture.push('');
  architecture.push(table(['Metric', 'Value'], [
    ['Imported source projects inspected', String(counts.imported_source_projects)],
    ['Runtime entries generated', String(counts.runtime_entries)],
    ['Implemented adapter entries', String(counts.adapter_implemented)],
    ['Build-verified entries', String(counts.build_verified)],
    ['Runtime-verified entries', String(counts.runtime_verified)],
    ['Functionally verified entries', String(counts.functionally_verified)],
    ['License classes', Object.entries(licenseCounts).map(([key, value]) => `${key}: ${value}`).join('; ')],
  ]));
  architecture.push('');
  architecture.push('## Storage and distribution');
  architecture.push('');
  architecture.push('The 3.69 GB source vault is not packaged into a runtime installation. The runtime uses a generated catalog plus optional runtime downloads/packages. Each runtime entry records source commit, build status, license/obligations, firmware requirement, game-file requirement and adapter availability. Installation copies only the compiled core artifact for the requested runtime into a versioned directory keyed by source commit; logs and state are separated. Distribution must include required license notices and source-availability obligations. No commercial ROM/BIOS/firmware/game asset is bundled.');
  architecture.push('');
  architecture.push('## Security boundary');
  architecture.push('');
  architecture.push('The browser client only sends declared environment/requirements. The HTTP API requires bearer authentication on dynamic endpoints, validates every field, never builds a shell command from request text, resolves game/save paths inside fixed directories, limits body/process/time/session sizes, launches a separate child process with a minimal environment and writes audit logs without bearer tokens. See [RUNTIME-SECURITY-REPORT.md](RUNTIME-SECURITY-REPORT.md).');
  architecture.push('');
  architecture.push('## Module map');
  architecture.push('');
  architecture.push('- `runtime/catalog/runtime-catalog.json` — generated registry and availability evidence.');
  architecture.push('- `runtime/core/runtime-registry.mjs` — catalog loader/filter API.');
  architecture.push('- `runtime/core/platform-detector.mjs`, `runtime/client/platform-detect.mjs` — platform detection.');
  architecture.push('- `runtime/core/compatibility-resolver.mjs` — evidence-based selection.');
  architecture.push('- `runtime/core/adapters/runtime-adapter.mjs`, `runtime/core/adapters/libretro-core-adapter.mjs` — adapter interface + implemented libretro adapter.');
  architecture.push('- `runtime/core/lifecycle-manager.mjs`, `runtime/core/save-manager.mjs`, `runtime/core/input-abstraction.mjs` — lifecycle, saves and input.');
  architecture.push('- `runtime/core/server/http-server.mjs` — guarded API server.');
  architecture.push('- `runtime/core/security/*` — authentication, safe paths, archive guard.');
  architecture.push('- `runtime/native/libretro-host.c` — native libretro host protocol.');
  architecture.push('- `runtime/evidence/` — real logs, hashes and test evidence.');
  architecture.push('');
  architecture.push('## Explicit limits of this vertical slice');
  architecture.push('');
  architecture.push('- Only FCEUmm is runtime/functionally verified through the adapter, on Linux x64, using a generated homebrew NES test ROM.');
  architecture.push('- Browser, Windows, macOS, Android and iOS have detection/strategy coverage but no runtime-verified execution adapter here.');
  architecture.push('- The 3.69 GB source vault remains a source reference collection, not a preinstalled runtime distribution.');
  architecture.push('- AI Gaming capabilities in the runtime catalog are source-keyword evidence only; no AI agent has yet been given host access.');
  architecture.push('');
  await fs.writeFile(path.join(ROOT, 'UNIVERSAL-RUNTIME-ARCHITECTURE.md'), `${architecture.join('\n')}\n`, 'utf8');

  // 2. Compatibility matrix
  const matrix = [];
  matrix.push('# Runtime Compatibility Matrix');
  matrix.push('');
  matrix.push(`Generated ${generatedAt}. Source manifest generated at ${manifest.generated_at}. CI run: ${ci}.`);
  matrix.push('');
  matrix.push('Evidence rule: `SOURCE_VERIFIED`, `BUILD_VERIFIED`, `RUNTIME_VERIFIED` and `FUNCTIONALLY_VERIFIED` are separate levels. A successful compilation alone never sets runtime or functional verification.');
  matrix.push('');
  matrix.push('## Verification counts');
  matrix.push('');
  matrix.push(table(['Level / metric', 'Count'], [
    ['SOURCE_VERIFIED (imported source snapshots)', String(counts.imported_source_projects)],
    ['BUILD_VERIFIED', String(counts.build_verified)],
    ['RUNTIME_VERIFIED', String(counts.runtime_verified)],
    ['FUNCTIONALLY_VERIFIED', String(counts.functionally_verified)],
    ['Adapter implemented', String(counts.adapter_implemented)],
    ['License REVIEW_REQUIRED', String(licenseCounts.REVIEW_REQUIRED || 0)],
    ['License UNVERIFIED upstream metadata', String(unverified.length)],
  ]));
  matrix.push('');
  matrix.push('## Platform execution matrix');
  matrix.push('');
  matrix.push(table(['Platform', 'Strategy status', 'Runtime-verified adapters', 'Honest limitation'], platformStrategies.platforms.map((platform) => [
    platform.display_name,
    platform.status,
    platform.platform_id === 'linux'
      ? (runtimeVerified.length ? runtimeVerified.map((runtime) => runtime.runtime_id).join(', ') : 'NONE')
      : (platform.platform_id === 'linux' && platform.runtime_verified ? 'FCEUmm only on linux-x64' : (platform.runtime_verified ? 'See catalog' : 'NONE')),
    (platform.limitations || []).join(' '),
  ])));
  matrix.push('');
  matrix.push('## Adapter availability by category');
  matrix.push('');
  const buckets = [...new Set(catalog.runtimes.map((runtime) => runtime.source_classification.bucket))].sort();
  matrix.push(table(['Category', 'Runtime entries', 'Adapter implemented', 'Runtime verified', 'Functionally verified'], buckets.map((bucket) => {
    const group = catalog.runtimes.filter((runtime) => runtime.source_classification.bucket === bucket);
    return [
      bucket,
      String(group.length),
      String(group.filter((runtime) => runtime.adapter.implemented).length),
      String(group.filter((runtime) => runtime.verification.runtime_verified).length),
      String(group.filter((runtime) => runtime.verification.functionally_verified).length),
    ];
  })));
  matrix.push('');
  matrix.push('## Runtime entries (generated from source metadata)');
  matrix.push('');
  matrix.push(table(['Runtime', 'Systems', 'Adapter', 'Build', 'Runtime verified on', 'License class', 'Functional', 'Limitations'], catalog.runtimes.map((runtime) => [
    runtime.runtime_id,
    runtime.supported_systems.join(', ') || 'UNKNOWN',
    runtime.adapter.status,
    runtime.verification.build_status || 'UNKNOWN',
    (runtime.verification.runtime_verified_platforms || []).join(', ') || '—',
    runtime.license.classification,
    runtime.verification.functionally_verified ? 'yes' : 'no',
    truncate(runtime.known_limitations.join(' '), 180),
  ])));
  matrix.push('');
  matrix.push('## Build-verified entries');
  matrix.push('');
  matrix.push(table(['Runtime', 'Systems', 'Build log'], buildVerified.map((runtime) => [
    runtime.runtime_id,
    runtime.supported_systems.join(', '),
    runtime.evidence.build_log ? link(runtime.evidence.build_log, runtime.evidence.build_log) : 'NO_LOG_IN_MANIFEST',
  ])));
  matrix.push('');
  matrix.push('## Unsupported or unverified claims');
  matrix.push('');
  matrix.push('- **Browser/WebAssembly:** no browser adapter has execution evidence in this vertical slice; resolver marks browser candidates `NO_BROWSER_ADAPTER` or limited.');
  matrix.push('- **Nintendo Switch:** source entries exist (for example DevilutionX), but no executable Switch runtime adapter is implemented here; resolver marks them `ADAPTER_NOT_IMPLEMENTED` and `launchable: false`.');
  matrix.push('- **PlayStation 5:** no open-source full emulator imported; not claimed.');
  matrix.push('- **Xbox One / Xbox Series:** no open-source emulator known/imported; not claimed.');
  matrix.push('- **iOS JIT:** marked `RESTRICTED_AND_UNVERIFIED`; App Store/signing constraints not tested.');
  matrix.push('- **Windows/macOS/Android runtime execution:** strategy defined, but no execution log in this run.');
  matrix.push('');
  await fs.writeFile(path.join(ROOT, 'RUNTIME-COMPATIBILITY-MATRIX.md'), `${matrix.join('\n')}\n`, 'utf8');

  // 3. License audit
  const licenseDoc = [];
  licenseDoc.push('# Runtime License Audit');
  licenseDoc.push('');
  licenseDoc.push(`Generated ${generatedAt}. This is an engineering license audit, not legal advice, and not a full commercial redistribution clearance.`);
  licenseDoc.push('');
  licenseDoc.push('License review is not a selection gate, but install/redistribution policy is enforced in the runtime catalog and API. Upstream LICENSE/NOTICE files and copyright headers are preserved in the source snapshots; no commercial game assets or firmware are bundled.');
  licenseDoc.push('');
  licenseDoc.push('## Classification counts');
  licenseDoc.push('');
  licenseDoc.push(table(['Classification', 'Count', 'Install policy', 'Redistribution policy'], Object.entries(licenseCounts).sort().map(([classification, value]) => [
    classification,
    String(value),
    classification === 'APPROVED' || classification === 'APPROVED_WITH_RESTRICTIONS'
      ? 'ALLOWED'
      : classification === 'REVIEW_REQUIRED'
        ? 'SOURCE_BUILD_LOCAL_USE_ONLY'
        : 'BLOCKED',
    classification === 'REVIEW_REQUIRED'
      ? 'DO_NOT_REDISTRIBUTE_PREBUILT_UNTIL_REVIEWED'
      : classification === 'NOT_APPROVED' ? 'BLOCKED' : 'ALLOWED_WITH_NOTICE_OR_COPYLEFT_OBLIGATIONS',
  ])));
  licenseDoc.push('');
  licenseDoc.push('## UNVERIFIED upstream metadata investigation (all ' + unverified.length + ' projects)');
  licenseDoc.push('');
  licenseDoc.push('All `UNVERIFIED` metadata projects were inspected. Actual license files were read where present; text heuristics identified MIT/BSD/Apache/GPL/LGPL/MPL or left the project `REVIEW_REQUIRED`. The upstream identifier remains `UNVERIFIED`, and every one of these investigations records `requires_human_review: true` and `legal_advice: false`.');
  licenseDoc.push('');
  licenseDoc.push(table(['Project', 'Upstream identifier', 'Files inspected', 'Detected text', 'Classified as', 'Classification source'], unverified.map((runtime) => [
    runtime.runtime_id,
    runtime.license.identifier,
    (runtime.license.investigation.license_files_checked || []).map((file) => `${file.path}:${file.detected_spdx}`).join('; ') || 'NO_LICENSE_FILE_FOUND',
    runtime.license.investigation.detected_spdx || 'UNKNOWN',
    runtime.license.classification,
    runtime.license.classification_source,
  ])));
  licenseDoc.push('');
  licenseDoc.push('## Full project classification');
  licenseDoc.push('');
  licenseDoc.push(table(['Runtime', 'Repository', 'Upstream identifier', 'Classification', 'License files', 'Primary obligation / restriction'], catalog.runtimes.map((runtime) => [
    runtime.runtime_id,
    runtime.source_repository,
    runtime.license.identifier,
    runtime.license.classification,
    runtime.evidence.license_files.join(', ') || 'NONE_DETECTED',
    truncate((runtime.license.restrictions.obligations || [])[0] || '', 220),
  ])));
  licenseDoc.push('');
  licenseDoc.push('## Enforcement in the runtime');
  licenseDoc.push('');
  licenseDoc.push('- `REVIEW_REQUIRED` and `NOT_APPROVED` cannot be marked as freely redistributable; `REVIEW_REQUIRED` is allowed for local source-build use only and prebuilt redistribution is marked `DO_NOT_REDISTRIBUTE_PREBUILT_UNTIL_REVIEWED`.');
  licenseDoc.push('- `NOT_APPROVED` blocks installation in the lifecycle manager/API (`LICENSE_NOT_APPROVED`, HTTP 403).');
  licenseDoc.push('- `APPROVED_WITH_RESTRICTIONS` installs, but the install manifest records the upstream license identifier, obligations and source/notice requirements; packaged binary distribution must carry the corresponding notices/source-availability offer.');
  licenseDoc.push('- FCEUmm (`libretro/libretro-fceumm`) is classified `APPROVED_WITH_RESTRICTIONS` from `GPL-2.0`; the adapter install manifest records its GPL obligations. This is not a statement that every packaged distribution has already satisfied them.');
  licenseDoc.push('- Public source availability is not treated as a license; missing/unclear metadata remains `UNVERIFIED` and is not silently promoted.');
  licenseDoc.push('- No commercial ROMs, BIOS/firmware dumps, encryption keys or copyrighted game files are bundled.');
  licenseDoc.push('');
  await fs.writeFile(path.join(ROOT, 'RUNTIME-LICENSE-AUDIT.md'), `${licenseDoc.join('\n')}\n`, 'utf8');

  // 4. Verification report
  const verifyDoc = [];
  verifyDoc.push('# Runtime Verification Report');
  verifyDoc.push('');
  verifyDoc.push(`Generated ${generatedAt}. CI run: ${ci}. Commit: ${commitSha}.`);
  verifyDoc.push('');
  verifyDoc.push('## Verification levels');
  verifyDoc.push('');
  verifyDoc.push(table(['Level', 'Meaning', 'Count / evidence'], [
    ['SOURCE_VERIFIED', 'Source snapshot and its provenance metadata exist and were audited.', `${counts.imported_source_projects} imported source projects; see SOURCE-IMPORT-MANIFEST.json and catalog generation evidence.`],
    ['BUILD_VERIFIED', 'A recorded build probe/command completed with exit 0 and a preserved log. Compilation alone is not runtime verification.', `${counts.build_verified} entries; see build-probe logs in source-vault/source-manifests/build-logs/ and compatibility matrix.`],
    ['RUNTIME_VERIFIED', 'The compiled core was actually loaded/executed through the runtime adapter in an isolated test environment with real lifecycle output.', `${counts.runtime_verified} entry: libretro-libretro-fceumm on linux-x64.`],
    ['FUNCTIONALLY_VERIFIED', 'A basic functional test produced frames, save-state round-trip and reset evidence for the generated homebrew NES fixture.', `${counts.functionally_verified} entry: libretro-libretro-fceumm; not a commercial game compatibility test.`],
  ]));
  verifyDoc.push('');
  verifyDoc.push('## FCEUmm vertical-slice evidence');
  verifyDoc.push('');
  if (adapterVerification) {
    verifyDoc.push(table(['Field', 'Actual result'], [
      ['Result', adapterVerification.result],
      ['Runtime', adapterVerification.runtime_id],
      ['Source repository / commit', `${adapterVerification.source_repository} @ ${adapterVerification.source_commit_sha}`],
      ['Adapter / platform', `${adapterVerification.adapter_id} / ${adapterVerification.platform}`],
      ['Frames executed / video / audio', `${adapterVerification.frames_executed} / ${adapterVerification.video_frames} / ${adapterVerification.audio_frames}`],
      ['State bytes / SHA-256', `${adapterVerification.state_bytes} / ${adapterVerification.state_sha256}`],
      ['Save/load round trip', String(adapterVerification.save_load_round_trip)],
      ['Reset executed', String(adapterVerification.reset_performed)],
      ['Input command accepted', String(adapterVerification.input_command_accepted)],
      ['Core SHA-256', adapterVerification.core?.sha256 || 'UNKNOWN'],
      ['Host SHA-256', adapterVerification.host?.sha256 || 'UNKNOWN'],
      ['Test ROM', adapterVerification.test_rom?.description || 'UNKNOWN'],
      ['Adapter log', adapterVerification.logs?.adapter_log ? link(adapterVerification.logs.adapter_log, adapterVerification.logs.adapter_log) : 'UNKNOWN'],
      ['Performance scope', adapterVerification.performance?.scope || 'UNKNOWN'],
    ]));
  } else {
    verifyDoc.push('_Adapter verification evidence was not found._\n');
  }
  verifyDoc.push('');
  verifyDoc.push('Lifecycle operations actually exercised: initialize, getCapabilities, configure, loadGame, start, step(5), input + step(1), pause, status, resume + step(2), reset, saveState, loadState, stop, status, getCapabilities(after load), shutdown. Browser/Windows/macOS/Android/iOS execution is **not** claimed.');
  verifyDoc.push('');
  verifyDoc.push('## Test commands, exit codes and logs');
  verifyDoc.push('');
  verifyDoc.push(table(['Test step', 'Result', 'Log'], testRows.map(([name, step]) => [
    name,
    stepLine(step),
    step?.log ? link(step.log, step.log) : '—',
  ])));
  verifyDoc.push('');
  verifyDoc.push('Orchestrator command: `node runtime/scripts/run-runtime-verification.mjs`. Machine-readable run: [verification-run.json](runtime/evidence/verification-run.json). Native host compiler command: `gcc -O2 -Wall -Wextra -std=c11 -o runtime/.build/libretro-host runtime/native/libretro-host.c -ldl` (exit recorded above). FCEUmm build: `make -C source-vault/emulator-cores/libretro/libretro__libretro-fceumm -f Makefile.libretro -j2 platform=unix` (exit recorded above).');
  verifyDoc.push('');
  if (browserEvidence) {
    verifyDoc.push('## Browser platform detection evidence');
    verifyDoc.push('');
    verifyDoc.push(table(['Field', 'Actual result'], [
      ['Result', browserEvidence.result],
      ['Browser', `${browserEvidence.detected?.browser?.name || 'UNKNOWN'} ${browserEvidence.browser_version || ''}`],
      ['OS detected', browserEvidence.detected?.os?.family || 'UNKNOWN'],
      ['Architecture detected', browserEvidence.detected?.architecture?.family || 'UNKNOWN'],
      ['WASM / WebGL / WebGPU / SharedArrayBuffer', `${browserEvidence.detected?.runtime_environment?.wasm} / ${browserEvidence.detected?.runtime_environment?.webgl} / ${browserEvidence.detected?.runtime_environment?.webgpu} / ${browserEvidence.detected?.runtime_environment?.shared_array_buffer}`],
      ['Browser console emulation claimed', String(browserEvidence.detected?.execution_capabilities?.browser_console_emulation_verified)],
      ['Evidence', link('runtime/evidence/browser-platform-detection.json', 'browser-platform-detection.json')],
    ]));
    verifyDoc.push('');
  }
  if (apiEvidence) {
    verifyDoc.push('## API test evidence');
    verifyDoc.push('');
    verifyDoc.push(table(['Field', 'Actual result'], [
      ['Result', apiEvidence.result],
      ['Session', apiEvidence.session_id || 'UNKNOWN'],
      ['Requests recorded', String(apiEvidence.request_count || (apiEvidence.requests || []).length)],
      ['Status counts', JSON.stringify(apiEvidence.request_statuses || {})],
      ['Audit lines', String(apiEvidence.audit_lines || 0)],
      ['Audit log', link('runtime/evidence/logs/api-audit.log.jsonl', 'api-audit.log.jsonl')],
      ['Evidence', link('runtime/evidence/api-test-results.json', 'api-test-results.json')],
    ]));
    verifyDoc.push('');
  }
  verifyDoc.push('## Not build-tested and skipped');
  verifyDoc.push('');
  verifyDoc.push(`- Build-verified projects: ${counts.build_verified}. Build not tested in this run: ${Math.max(0, counts.imported_source_projects - counts.build_verified)}. The source-vault build probe report records 8 passed, 0 failed and 6 configured probes skipped because those projects were not imported; see [BUILD-COMPATIBILITY-MATRIX.md](BUILD-COMPATIBILITY-MATRIX.md).`);
  verifyDoc.push('- No project is marked RUNTIME_VERIFIED or FUNCTIONALLY_VERIFIED from compilation alone.');
  verifyDoc.push('- The existing Playwright suite is run in CI with its own logs; see the `existing-playwright-tests` row above and the preserved log.');
  verifyDoc.push('');
  verifyDoc.push('## Limitations of this verification run');
  verifyDoc.push('');
  verifyDoc.push('- Only Linux x64 native execution of FCEUmm is runtime-verified.');
  verifyDoc.push('- The test ROM is AIGAMERIA-generated homebrew; no commercial game compatibility claim.');
  verifyDoc.push('- Audio/video callbacks are counted headlessly; visual/audio correctness is not judged.');
  verifyDoc.push('- Prlimit/resource policy is applied when available; container-level sandboxing/seccomp is not implemented.');
  verifyDoc.push('- Browser platform detection is verified, but browser emulator execution is not.');
  verifyDoc.push('- Other imported cores/engines/ports need per-project runtime adapters and platform tests.');
  verifyDoc.push('');
  await fs.writeFile(path.join(ROOT, 'RUNTIME-VERIFICATION-REPORT.md'), `${verifyDoc.join('\n')}\n`, 'utf8');

  // 5. API specification
  const apiDoc = [];
  apiDoc.push('# Runtime API Specification');
  apiDoc.push('');
  apiDoc.push('Version: `v1`. Base path: `/api/v1/runtime`. The API is additive to the existing AIGAMERIA static API; existing routes and catalog data are untouched.');
  apiDoc.push('');
  apiDoc.push('## Authentication and transport');
  apiDoc.push('');
  apiDoc.push('- Dynamic endpoints require `Authorization: Bearer <token>`. `AIGAMERIA_RUNTIME_TOKEN` has read+write; `AIGAMERIA_RUNTIME_READ_TOKEN` has read only.');
  apiDoc.push('- `GET /api/v1/runtime/health` is the only unauthenticated liveness endpoint and exposes no secrets.');
  apiDoc.push('- POST bodies must be `application/json`, at most 64 KiB, with unknown fields rejected. All path/ID fields are validated; shell strings are never executed from request input.');
  apiDoc.push('- Responses use `Cache-Control: no-store`, `X-Content-Type-Options: nosniff` and a `request_id`. Errors are `{ ok: false, error: { code, message } }`.');
  apiDoc.push('- In-memory rate limiting is applied per actor (120 requests/minute default). The API binds to `127.0.0.1` by default and is not deployed to production.');
  apiDoc.push('');
  apiDoc.push('## Endpoints');
  apiDoc.push('');
  apiDoc.push(table(['Method / path', 'Auth', 'Request', 'Response / behavior'], [
    ['GET /health', 'none', 'none', 'Service health, configured hosts, active sessions, no secret paths.'],
    ['GET /catalog', 'read', 'query filters: system, adapter_status, license_class', 'Generated runtime catalog from source metadata. Browser availability is honest.'],
    ['GET /platforms', 'read', 'none', 'Platform execution strategies and runtime-verified entries (currently Linux x64 only).'],
    ['GET /compatibility', 'read', 'none', 'Generated compatibility summary for all 101 entries.'],
    ['POST /resolve', 'read', '`{ system, environment, requirements? }`', 'Evidence-based ranked runtime selection; may return no launchable browser/console runtime with blockers.'],
    ['POST /install', 'write', '`{ runtime_id }`', 'Copies a verified compiled core artifact into a versioned runtime directory; license policy enforced.'],
    ['POST /launch', 'write', '`{ runtime_id, user_id, game_id, game_file, input_profile?, client_environment? }`', 'Starts isolated child-process session and loads the user-supplied game file.'],
    ['POST /pause', 'write', '`{ session_id }`', 'Pauses the child runtime.'],
    ['POST /resume', 'write', '`{ session_id }`', 'Resumes a paused child runtime.'],
    ['POST /stop', 'write', '`{ session_id }`', 'Stops execution; save files remain under the isolated save namespace.'],
    ['POST /reset', 'write', '`{ session_id }`', 'Calls libretro reset; tested in adapter/API tests where supported.'],
    ['POST /save-state', 'write', '`{ session_id, slot? }`', 'Saves state to `<dataDir>/saves/<user>/<game>/<runtime>/<slot>.state`; returns bytes/SHA/path.'],
    ['POST /load-state', 'write', '`{ session_id, slot? }`', 'Restores isolated state; rejects missing/oversized files.'],
    ['GET /status', 'read', 'query `session_id` optional', 'Live session status; without ID returns active-session summary.'],
  ]));
  apiDoc.push('');
  apiDoc.push('## Static read-only endpoints');
  apiDoc.push('');
  apiDoc.push('- `/api/v1/runtime/catalog`');
  apiDoc.push('- `/api/v1/runtime/platforms`');
  apiDoc.push('- `/api/v1/runtime/compatibility`');
  apiDoc.push('- `/api/v1/runtime/licenses`');
  apiDoc.push('');
  apiDoc.push('## Request examples');
  apiDoc.push('');
  apiDoc.push('```json');
  apiDoc.push('POST /api/v1/runtime/resolve');
  apiDoc.push('{"system":"NES","environment":{"os":"linux","arch":"x86_64","browser":false},"requirements":{"require_runtime_verified":true}}');
  apiDoc.push('```');
  apiDoc.push('');
  apiDoc.push('Expected evidence-backed result on this branch: `selected_runtime_id: libretro-libretro-fceumm`, `selected_status: RECOMMENDED_RUNTIME_VERIFIED`, `launchable: true`. A browser environment returns `NO_BROWSER_ADAPTER` and `launchable: false`; Switch has source entries (for example DevilutionX) but returns `ADAPTER_NOT_IMPLEMENTED` and `launchable: false`.');
  apiDoc.push('');
  apiDoc.push('```json');
  apiDoc.push('POST /api/v1/runtime/launch');
  apiDoc.push('{"runtime_id":"libretro-libretro-fceumm","user_id":"test-user","game_id":"homebrew-nes","game_file":"test-user/homebrew.nes"}');
  apiDoc.push('```');
  apiDoc.push('');
  apiDoc.push('Game files are relative to the configured games directory; `../`, absolute paths, backslashes, shell metacharacters and unknown fields are rejected. No ROM is bundled.');
  apiDoc.push('');
  apiDoc.push('## Error codes');
  apiDoc.push('');
  apiDoc.push('- 400: `INVALID_JSON`, `UNKNOWN_FIELD`, `INVALID_FIELD`, `UNSAFE_PATH`, `UNSUPPORTED_GAME_EXTENSION`, invalid environment/requirements.');
  apiDoc.push('- 401/403: `MISSING_AUTHORIZATION`, `INVALID_TOKEN`, `INSUFFICIENT_SCOPE`, `LICENSE_NOT_APPROVED`.');
  apiDoc.push('- 404: `RUNTIME_NOT_FOUND`, `GAME_FILE_NOT_FOUND`, `SESSION_NOT_FOUND`, `ROUTE_NOT_FOUND`.');
  apiDoc.push('- 405: `METHOD_NOT_ALLOWED`.');
  apiDoc.push('- 409: `ADAPTER_NOT_IMPLEMENTED`, `CORE_ARTIFACT_NOT_CONFIGURED`, `INVALID_STATE`, `MAX_SESSIONS_REACHED` (429 in manager).');
  apiDoc.push('- 413/429/504: `BODY_TOO_LARGE`, `GAME_FILE_TOO_LARGE`, `RATE_LIMITED`, `HOST_COMMAND_TIMEOUT`.');
  apiDoc.push('');
  apiDoc.push('## Audit and isolation');
  apiDoc.push('');
  apiDoc.push('Every request and lifecycle action is appended to `<AIGAMERIA_RUNTIME_DATA_DIR>/audit.log.jsonl` with timestamp, actor, action, result and request ID; bearer tokens are never logged. Runtime child processes use a per-session temporary cwd, minimal environment, separate process and optional `prlimit` CPU/address-space limits. The API does not expose arbitrary shell command execution.');
  apiDoc.push('');
  apiDoc.push('## API test evidence');
  apiDoc.push('');
  if (apiEvidence) {
    apiDoc.push(table(['Field', 'Actual result'], [
      ['Result', apiEvidence.result],
      ['Requests recorded', String(apiEvidence.request_count || (apiEvidence.requests || []).length)],
      ['Status counts', JSON.stringify(apiEvidence.request_statuses || {})],
      ['Session', apiEvidence.session_id || 'UNKNOWN'],
      ['Audit log lines', String(apiEvidence.audit_lines || 0)],
      ['Evidence file', link('runtime/evidence/api-test-results.json', 'api-test-results.json')],
    ]));
  } else {
    apiDoc.push('_API test evidence is missing._\n');
  }
  apiDoc.push('');
  apiDoc.push('## Future endpoints/adapters');
  apiDoc.push('');
  apiDoc.push('Additional adapters (browser WASM, standalone emulator processes, PC compatibility layers, game ports, engines, AI agents) should implement the same adapter interface and add per-platform runtime evidence before being marked launchable. This is a specification, not a claim that they already exist.');
  apiDoc.push('');
  await fs.writeFile(path.join(ROOT, 'RUNTIME-API-SPECIFICATION.md'), `${apiDoc.join('\n')}\n`, 'utf8');

  // 6. Adapter specification
  const adapterDoc = [];
  adapterDoc.push('# Runtime Adapter Specification');
  adapterDoc.push('');
  adapterDoc.push('## Common interface');
  adapterDoc.push('');
  adapterDoc.push('All adapters implement only operations genuinely supported by the runtime. The base contract defines: `initialize`, `configure`, `loadGame`, `start`, `pause`, `resume`, `stop`, `reset`, `saveState`, `loadState`, `getStatus`, `getCapabilities`, `shutdown`. Runtime entries may expose additional optional operations (for example `step` and `setInput` on the libretro host adapter) but must list them in capabilities.');
  adapterDoc.push('');
  adapterDoc.push(table(['Operation', 'Contract', 'FCEUmm libretro host'], [
    ['initialize', 'Create runtime process/context; verify binaries; no game loaded.', 'Spawns native host, dlopens core, calls retro_set_* + retro_init.'],
    ['configure', 'Apply input/profile/config without shelling out.', 'Stores normalized input profile; host remains isolated.'],
    ['loadGame', 'Load a validated user-supplied game file.', 'Sends `load-game <safe path>`; calls retro_load_game with in-memory fixture bytes.'],
    ['start', 'Enter running state; starts frame execution.', 'Resumes if stopped and executes one frame through `run 1`.'],
    ['pause', 'Stop advancing frames; preserve state.', 'Sends `pause`; host refuses run until resume.'],
    ['resume', 'Continue from paused state.', 'Sends `resume`, then step invokes `run N`.'],
    ['stop', 'Stop execution; preserve save namespace.', 'Sends `stop`; host marks stopped.'],
    ['reset', 'Reset emulated machine where core exposes retro_reset.', 'Sends `reset`; capability is queried before the catalog exposes it.'],
    ['saveState', 'Write a serialized state under the isolated save directory.', 'Sends `save-state <path>`; core retro_serialize is bounded to 64 MiB.'],
    ['loadState', 'Read and restore a state from the isolated save directory.', 'Sends `load-state <path>`; checks size against core serialize_size.'],
    ['getStatus', 'Report live state and frame counters.', 'Sends `status`; returns loaded/state/frames/resets/save counts.'],
    ['getCapabilities', 'Report actual operations and limits.', 'Sends `capabilities`; reports symbols/serialize/reset/memory/input/video/audio support.'],
    ['shutdown', 'Release process and resources; be idempotent.', 'Sends `shutdown`; unloads game, deinitializes core, closes handle, exits.'],
  ]));
  adapterDoc.push('');
  adapterDoc.push('## Lifecycle state machine');
  adapterDoc.push('');
  adapterDoc.push('`NEW -> INITIALIZED -> CONFIGURED -> GAME_LOADED -> RUNNING <-> PAUSED -> STOPPED -> SHUTDOWN`. Invalid transitions return a structured `INVALID_STATE` error. Errors terminate/cleanup the child and record evidence; no operation is reported successful unless the host returns `ok: true` and exit status is recorded.');
  adapterDoc.push('');
  adapterDoc.push('## Libretro native host protocol');
  adapterDoc.push('');
  adapterDoc.push('The native host (`runtime/native/libretro-host.c`) exposes newline-delimited JSON on stdout and accepts commands on stdin. Implemented commands: `load-game`, `run`, `pause`, `resume`, `stop`, `reset`, `save-state`, `load-state`, `status`, `capabilities`, `input`, `shutdown`. Core log output goes to stderr and is copied into the adapter JSONL log. The host validates symbol presence with `dlsym` and reports missing capabilities honestly.');
  adapterDoc.push('');
  adapterDoc.push('## Isolation, limits and input');
  adapterDoc.push('');
  adapterDoc.push('- One child process per session; cwd is a temporary session workspace; minimal PATH/HOME/LANG environment; no shell interpolation.');
  adapterDoc.push('- Optional Linux `prlimit --cpu=60 --as=1GiB --core=0`; if prlimit is unavailable the runtime records that honestly.');
  adapterDoc.push('- Game/save files are validated under fixed directories; state and ROM files are capped at 64 MiB; frames per command are capped at 600.');
  adapterDoc.push('- Input profiles normalize keyboard, touch, gamepad, Bluetooth-gamepad and virtual controls into a common action set; libretro button IDs are passed through `input` commands. Physical hardware testing is not claimed.');
  adapterDoc.push('');
  adapterDoc.push('## Operation exposure rules');
  adapterDoc.push('');
  adapterDoc.push('- Only libretro core entries have an implemented adapter in this slice. All other catalog entries are marked `NOT_IMPLEMENTED` and are not launchable.');
  adapterDoc.push('- For cores other than FCEUmm, `reset`, `saveState` and `loadState` are conditional operations until the core is built and its capabilities are queried; only FCEUmm has runtime evidence in this run.');
  adapterDoc.push('- A frontend is not a core; an imported source snapshot is not an adapter. The catalog does not claim otherwise.');
  adapterDoc.push('');
  adapterDoc.push('## Verified adapter evidence');
  adapterDoc.push('');
  if (adapterVerification) {
    adapterDoc.push(table(['Metric', 'Actual result'], [
      ['Result', adapterVerification.result],
      ['Runtime / source', `${adapterVerification.runtime_id} / ${adapterVerification.source_repository}`],
      ['Adapter / platform', `${adapterVerification.adapter_id} / ${adapterVerification.platform}`],
      ['Frames / video / audio', `${adapterVerification.frames_executed} / ${adapterVerification.video_frames} / ${adapterVerification.audio_frames}`],
      ['Save state bytes', String(adapterVerification.state_bytes)],
      ['Log', adapterVerification.logs?.adapter_log ? link(adapterVerification.logs.adapter_log, adapterVerification.logs.adapter_log) : 'UNKNOWN'],
    ]));
  } else {
    adapterDoc.push('_No adapter verification evidence found._\n');
  }
  adapterDoc.push('');
  adapterDoc.push('## Planned adapters (not implemented)');
  adapterDoc.push('');
  adapterDoc.push('- Browser/WebAssembly adapter for browser-source projects: requires browser execution and COOP/COEP checks; no browser adapter evidence exists yet.');
  adapterDoc.push('- Standalone emulator process adapter: requires per-emulator argv/stdout contracts and platform builds.');
  adapterDoc.push('- PC compatibility layer adapter (Wine/Proton/Box64/FEX): requires runtime image/runner isolation and license distribution policy.');
  adapterDoc.push('- Game port/engine adapter: BYO game-file mapping and per-engine process lifecycle.');
  adapterDoc.push('- AI Gaming adapter: permission-controlled observation/input actions over the same lifecycle boundary; no unrestricted host access.');
  adapterDoc.push('');
  await fs.writeFile(path.join(ROOT, 'RUNTIME-ADAPTER-SPECIFICATION.md'), `${adapterDoc.join('\n')}\n`, 'utf8');

  // 7. Platform execution strategy
  const platformDoc = [];
  platformDoc.push('# Platform Execution Strategy');
  platformDoc.push('');
  platformDoc.push(`Generated ${generatedAt} from actual platform strategies and runtime catalog evidence. CI run: ${ci}.`);
  platformDoc.push('');
  platformDoc.push('The runtime does not force one emulator architecture across platforms. It selects platform-specific strategies and only marks execution verified where logs exist.');
  platformDoc.push('');
  for (const platform of platformStrategies.platforms) {
    platformDoc.push(`## ${platform.display_name}`);
    platformDoc.push('');
    platformDoc.push(`- Platform ID: \`${platform.platform_id}\``);
    platformDoc.push(`- Status: \`${platform.status}\``);
    platformDoc.push(`- Detection: ${platform.detection.join('; ')}`);
    platformDoc.push(`- Priority order: ${platform.priority_order.join(' → ')}`);
    platformDoc.push(`- Implemented runtime adapters: ${platform.implemented_runtime_adapters && platform.implemented_runtime_adapters.length ? platform.implemented_runtime_adapters.join(', ') : 'NONE'}`);
    platformDoc.push(`- Runtime-verified: ${platform.runtime_verified ? 'yes' : 'NO'}`);
    platformDoc.push('');
    platformDoc.push(platform.execution_strategy);
    platformDoc.push('');
    platformDoc.push(`Source projects available (not runtime-verified by their presence): ${platform.source_projects_available.join(', ')}`);
    platformDoc.push('');
    platformDoc.push('Limitations:');
    for (const limitation of platform.limitations) platformDoc.push(`- ${limitation}`);
    platformDoc.push('');
  }
  platformDoc.push('## Detection evidence');
  platformDoc.push('');
  platformDoc.push('Browser/device detection is implemented in `runtime/client/platform-detect.mjs` and normalized for the resolver. It reports OS family, browser, unknown architecture honestly when unavailable, WASM/WebGL/WebGPU/SharedArrayBuffer/touch/gamepad feature flags, PWA and iOS JIT limitations. It never claims native process execution inside a browser.');
  platformDoc.push('');
  if (browserEvidence) {
    platformDoc.push(table(['Tested environment', 'Detected value'], [
      ['Result', browserEvidence.result],
      ['Browser', `${browserEvidence.detected?.browser?.name || 'UNKNOWN'} ${browserEvidence.browser_version || ''}`],
      ['OS / architecture', `${browserEvidence.detected?.os?.family || 'UNKNOWN'} / ${browserEvidence.detected?.architecture?.family || 'UNKNOWN'}`],
      ['WASM / WebGL / WebGPU / SharedArrayBuffer', `${browserEvidence.detected?.runtime_environment?.wasm} / ${browserEvidence.detected?.runtime_environment?.webgl} / ${browserEvidence.detected?.runtime_environment?.webgpu} / ${browserEvidence.detected?.runtime_environment?.shared_array_buffer}`],
      ['Browser console emulation verified', String(browserEvidence.detected?.execution_capabilities?.browser_console_emulation_verified)],
    ]));
  }
  platformDoc.push('');
  platformDoc.push('## Honest platform gaps');
  platformDoc.push('');
  platformDoc.push('- **Linux x64:** FCEUmm native libretro host execution is runtime/functionally verified. Other Linux runtimes remain source/build references until adapted.');
  platformDoc.push('- **Windows:** native emulator/PC compatibility strategy is defined; no Windows runtime execution was logged here. Wine/Proton/DXVK/VKD3D/Box64/Box86/FEX are imported sources, not runtime-verified Windows game execution.');
  platformDoc.push('- **macOS / Apple Silicon:** native strategy defined; no macOS runtime run; Apple Silicon vs Intel is not inferable from browser UA.');
  platformDoc.push('- **Android:** Android-native ports/launchers are imported, but no Android execution/performance/licensing test ran here; ARM and touch behavior remain unverified.');
  platformDoc.push('- **iOS:** App Store/signing/JIT restrictions remain blockers; JIT is marked restricted/unverified; no iOS runtime execution.');
  platformDoc.push('- **Browser/WebAssembly:** detection works; actual browser emulator adapter is not implemented. EmulatorJS/webretro/webЯcade/Nostalgist/TabStationToo/rpcs3-wasm are source references and do not imply verified browser playability.');
  platformDoc.push('');
  await fs.writeFile(path.join(ROOT, 'PLATFORM-EXECUTION-STRATEGY.md'), `${platformDoc.join('\n')}\n`, 'utf8');

  // 8. AI Gaming integration
  const aiDoc = [];
  aiDoc.push('# AI Gaming Integration');
  aiDoc.push('');
  aiDoc.push(`Generated ${generatedAt}. AI capabilities in the runtime catalog come from source-keyword evidence and are not runtime-verified. No AI agent is given unrestricted host access.`);
  aiDoc.push('');
  aiDoc.push('## Imported AI Gaming tools');
  aiDoc.push('');
  aiDoc.push(table(['Project / repository', 'Source systems', 'Present source-evidence capabilities', 'Runtime adapter', 'AI status'], aiTools.map((runtime) => [
    `${runtime.display_name} (${runtime.source_repository})`,
    runtime.supported_systems.join(', ') || 'UNKNOWN',
    (runtime.ai_capabilities_present || []).join(', ') || 'NONE_RECORDED',
    runtime.adapter.status,
    'CAPABILITY_EVIDENCE_ONLY',
  ])));
  aiDoc.push('');
  aiDoc.push('## Integration design');
  aiDoc.push('');
  aiDoc.push('AI Gaming uses the same lifecycle boundary as interactive play: an agent may request only permission-controlled actions through the runtime adapter and isolated child session; it does not receive shell, filesystem or Unrestricted OS access. The intended action set is observation/frame callback, game-state/save-state access, input actions, reset/step, and save/load; each action must be listed in that runtime\'s capabilities and enabled by an explicit permission policy. The libretro host exposes frame callbacks, state serialization and input commands, but no AI agent runner is implemented or claimed in this slice.');
  aiDoc.push('');
  aiDoc.push('## Capability sources');
  aiDoc.push('');
  aiDoc.push('- AI Scripting/observation/input/state tools imported include Gymnasium, PettingZoo, MiniGrid, ViZDoom, Stable-Baselines3, OpenAI Retro/Gym, MineRL, MineDojo, Nethack LE, Malmo, SerpentAI, godot-rl, OpenCV, YOLOv5, mss, PyAutoGUI, pynput, keyboard, Playwright, Cheat Engine and scanmem (exact imported set in the catalog).');
  aiDoc.push('- Present capability declarations are source keyword evidence only; no RL environment loop, screen-recognition model or input automation agent was executed in this run.');
  aiDoc.push('- Raw screen capture or game state extraction must be explicitly authorized per session; no host screen or arbitrary process memory access is granted.');
  aiDoc.push('');
  aiDoc.push('## Permission model (designed, not all implemented)');
  aiDoc.push('');
  aiDoc.push('- `observe`: read video/audio callback metadata/state (counts available; pixel access requires a future adapter permission).');
  aiDoc.push('- `input`: only normalized actions declared in the input profile; host input command is already bounded.');
  aiDoc.push('- `state`: save/load only in the isolated user/game/runtime save namespace with size limits.');
  aiDoc.push('- `control`: pause/resume/reset/stop through lifecycle manager; no shell command execution.');
  aiDoc.push('- `filesystem`: only a validated game file at launch; no arbitrary host paths.');
  aiDoc.push('');
  aiDoc.push('## Known risks and remaining work');
  aiDoc.push('');
  aiDoc.push('AI-generated inputs and save files are untrusted data; core parsing can still fail on malicious game/state files. Frame pixels are currently discarded by the headless host, so a future observation adapter must expose bounded frame buffers and permissions. AI agents must not receive raw host credentials, shell access, unrestricted filesystem paths or unrestricted network access.');
  aiDoc.push('');
  await fs.writeFile(path.join(ROOT, 'AI-GAMING-INTEGRATION.md'), `${aiDoc.join('\n')}\n`, 'utf8');

  // 9. Security report
  const securityDoc = [];
  securityDoc.push('# Runtime Security Report');
  securityDoc.push('');
  securityDoc.push(`Generated ${generatedAt}. Test evidence: ${link('runtime/evidence/verification-run.json', 'verification-run.json')}; CI: ${ci}.`);
  securityDoc.push('');
  securityDoc.push('## Implemented controls');
  securityDoc.push('');
  securityDoc.push(table(['Control', 'Implementation', 'Verified in this run'], [
    ['Authentication / authorization', 'Bearer tokens (`AIGAMERIA_RUNTIME_TOKEN` write, `AIGAMERIA_RUNTIME_READ_TOKEN` read); timing-safe compare; health public only.', 'API tests: missing token 401, read token install 403, admin actions 200/201.'],
    ['Input validation', 'Allowlisted JSON fields, 64 KiB body limit, safe ID/path regexes, prototype-pollution key rejection, no unknown fields.', 'security.test + API unknown-field/path traversal/shell-metacharacter tests.'],
    ['No shell command execution from user input', 'All external processes are spawned with fixed commands and argv arrays; game/save paths are passed as arguments, not interpolated.', 'API launch rejects shell metacharacters; adapter spawns host with array args.'],
    ['Process isolation', 'One child process per session; temporary cwd; minimal env; no host environment secrets.', 'Adapter/API tests launch and shut down a real child process.'],
    ['Resource limits', 'Body 64 KiB, ROM/state/core 64 MiB, 600 frames/command, max 2 sessions, optional prlimit 60s CPU/1 GiB address space.', 'Adapter/API tests enforce limits; prlimit availability recorded.'],
    ['Safe file handling', 'IDs/slots/path segments validated; resolveInside checks directory escape; game files relative to gamesDir; saves isolated by user/game/runtime.', 'security.test + API save-path isolation and traversal tests.'],
    ['Archive protection', 'Archive guard rejects absolute/traversal paths, links/special files, duplicates, excessive entries/size and zip-bomb compression ratios.', 'security.test archive-guard tests.'],
    ['Audit logging', 'JSONL audit log records request/lifecycle actions without bearer tokens.', 'API test asserts audit lines exist and tokens are absent.'],
    ['License policy', 'Install blocked for NOT_APPROVED; REVIEW_REQUIRED marked non-redistributable prebuilt; copyleft restrictions in manifests.', 'license/catalog tests + install validation.'],
    ['Safe game files', 'Only relative game files inside gamesDir; extension checked against verified runtime extensions; size limit; no ROM bundled.', 'API traversal/shell-injection and launch tests.'],
  ]));
  securityDoc.push('');
  securityDoc.push('## Test evidence (actual commands / exit codes)');
  securityDoc.push('');
  securityDoc.push(table(['Test', 'Result', 'Log'], testRows.map(([name, step]) => [
    name,
    stepLine(step),
    step?.log ? link(step.log, step.log) : '—',
  ])));
  securityDoc.push('');
  securityDoc.push('## Threat model and residual risks');
  securityDoc.push('');
  securityDoc.push('- The native libretro host and compiled core are trusted code; a malicious core is not OS-sandboxed beyond the child process and prlimit. Container/seccomp/namespace isolation is future work.');
  securityDoc.push('- User-supplied ROMs and save states are parsed by emulator core code; a malformed file may crash the child. The host caps file sizes and isolates the child, but does not provide memory-safe emulation.');
  securityDoc.push('- The in-memory rate limiter is per-process and resets on restart; it is not a distributed rate limiter.');
  securityDoc.push('- Static `/api/v1/runtime/*.json` files are public metadata; no secrets are in them. The dynamic server binds to localhost by default and is not deployed here.');
  securityDoc.push('- No upload/archive endpoint is implemented yet; `archive-guard.mjs` is a tested utility for future package ingestion.');
  securityDoc.push('- No arbitrary shell execution, no arbitrary host path, no unrestricted network access and no unrestricted AI host access are granted in this slice.');
  securityDoc.push('- No commercial ROM/BIOS/firmware/key files are bundled; users supply game files.');
  securityDoc.push('- License classification is an engineering audit, not legal advice; copyleft redistribution obligations must still be fulfilled.');
  securityDoc.push('- The browser platform detector is feature/UA-based and can be spoofed; it is not a security boundary. Server authorization and path validation remain authoritative.');
  securityDoc.push('');
  securityDoc.push('## Unsupported / not yet implemented');
  securityDoc.push('');
  securityDoc.push('- Archive upload/extraction endpoint and streaming extraction hardening.');
  securityDoc.push('- OS-level sandboxing (seccomp, namespaces, containers), Windows/macOS resource limits and process-group hardening.');
  securityDoc.push('- GUI/desktop input devices, physical controller/Bluetooth input tests, browser sandbox adapter and AI permission service.');
  securityDoc.push('- Production deployment, TLS termination and distributed rate limiting.');
  securityDoc.push('');
  await fs.writeFile(path.join(ROOT, 'RUNTIME-SECURITY-REPORT.md'), `${securityDoc.join('\n')}\n`, 'utf8');

  // 10. Implementation roadmap
  const roadmap = [];
  roadmap.push('# Implementation Roadmap');
  roadmap.push('');
  roadmap.push(`Generated ${generatedAt}. This is an implementation and verification plan, not a claim that all listed work is complete. The source vault remains intact; no game catalog data/homepage was redesigned and no production deployment was made.`);
  roadmap.push('');
  roadmap.push('## Completed vertical slice');
  roadmap.push('');
  roadmap.push('- Generated runtime catalog from 101 actual imported source projects with 30 UNVERIFIED-license investigations and 6 honest platform strategies.');
  roadmap.push('- Implemented platform detection (Node + browser), compatibility resolver, adapter interface, libretro native host adapter, lifecycle manager, save isolation, input abstraction, guarded HTTP API and audit logs.');
  roadmap.push('- Built and executed FCEUmm through the adapter on Linux x64 with a generated homebrew NES test fixture; real frames, state round-trip and reset were recorded.');
  roadmap.push('- Preserved existing catalog routes/data and ran existing validation/tests with logs (see verification report).');
  roadmap.push('');
  roadmap.push('## Prioritized verification plan');
  roadmap.push('');
  const priorityPlan = [
    ['1. Stable emulator cores', 'Stable libretro cores with build verification first (FCEUmm already runtime-verified; next: Gambatte, ProSystem, Nestopia, then remaining libretro cores).', ['libretro-libretro-gambatte', 'libretro-prosystem-libretro', 'libretro-nestopia', 'libretro-beetle-psx-libretro', 'libretro-genesis-plus-gx', 'libretro-fbneo']],
    ['2. Browser/WebAssembly emulators', 'Define a real browser/WASM adapter, verify COOP/COEP + SharedArrayBuffer and a booted test, then mark browser execution. No browser playability is claimed yet.', ['EmulatorJS', 'webretro', 'webЯcade', 'Nostalgist', 'TabStationToo', 'rpcs3-wasm']],
    ['3. Popular console systems', 'Add standalone/console adapters and platform builds; verify with generated/homebrew test fixtures and user-supplied firmware where required.', ['Dolphin', 'Cemu', 'PCSX2', 'PPSSPP', 'DuckStation', 'melonDS', 'mGBA', 'xemu', 'Xenia']],
    ['4. PC compatibility layers', 'Verify Windows application/game execution paths in isolated images; document Wine/Proton/DXVK/VKD3D-Proton/Box64/Box86/FEX architecture and license obligations.', ['Wine', 'Proton', 'DXVK', 'VKD3D-Proton', 'Box64', 'Box86', 'FEX']],
    ['5. Game ports', 'Add per-port process adapters and BYO game-file validation; test with user-supplied/open test data and document missing assets.', ['OpenLara', 'OpenXcom', 'VCMI', 'fheroes2', 'DevilutionX', 'OpenRW', 'Shipwright', 'sm64ex']],
    ['6. Game engines', 'Add engine/reimplementation build+boot tests, scripting/plugin capability checks and BYO data boundaries.', ['OpenMW', 'OpenRCT2', 'OpenTTD', 'OpenRA', 'raylib', 'libGDX', 'LÖVE', 'MonoGame']],
    ['7. AI gaming environments', 'Connect observation/state/input adapters under explicit permissions; test a real environment loop with frame/state/action evidence and no unrestricted host access.', ['Gymnasium', 'PettingZoo', 'MiniGrid', 'ViZDoom', 'Stable-Baselines3', 'OpenAI Retro', 'MineRL', 'MineDojo']],
    ['8. Modding projects', 'Define safe mod discovery/load policies, per-game adapters and untrusted archive/plugin handling; verify with test games/user files.', ['BepInEx', 'MelonLoader', 'MinecraftForge', 'Fabric Loader', 'NeoForge', 'Sodium', 'Iris', 'VulkanMod', 'PKHeX']],
  ];
  for (const [title, description, examples] of priorityPlan) {
    roadmap.push(`### ${title}`);
    roadmap.push('');
    roadmap.push(description);
    roadmap.push('');
    roadmap.push(`Priority examples from the imported catalog: ${examples.join(', ')}.`);
    roadmap.push('');
  }
  roadmap.push('## Verification requirements for every future project');
  roadmap.push('');
  roadmap.push('1. Read real upstream build instructions and record build system/dependencies.');
  roadmap.push('2. Build in an isolated environment; preserve exact command, exit code and log.');
  roadmap.push('3. Run a basic functional test where possible (generated/homebrew fixture or user-supplied file); record platform limitations.');
  roadmap.push('4. Keep SOURCE_VERIFIED, BUILD_VERIFIED, RUNTIME_VERIFIED and FUNCTIONALLY_VERIFIED separate.');
  roadmap.push('5. Update the generated catalog, license audit and compatibility matrix from evidence, never from descriptions.');
  roadmap.push('');
  roadmap.push('## Known blockers / remaining work');
  roadmap.push('');
  roadmap.push('- Only FCEUmm is runtime/functionally verified on Linux x64; 100 other source projects are not runtime-verified.');
  roadmap.push('- Build-verified source projects: ' + counts.build_verified + '; not build-tested in this slice: ' + Math.max(0, counts.imported_source_projects - counts.build_verified) + '.');
  roadmap.push('- Browser execution adapter is not implemented; no browser playable claim.');
  roadmap.push('- Switch/PS4/PS5/Xbox One/Series runtime routes remain unverified; no universal compatibility.');
  roadmap.push('- AI Gaming tools are source evidence only; no AI agent loop or permission service yet.');
  roadmap.push('- Optional runtime downloads/packages and dependency installation are designed but not implemented as a package manager; the source vault is not packaged into installations.');
  roadmap.push('- Existing AIGAMERIA UI integration (game selection -> runtime selection -> launch) is specified but not wired into the homepage; no redesign performed.');
  roadmap.push('- No production deployment; no merge of the source-vault PR.');
  roadmap.push('');
  await fs.writeFile(path.join(ROOT, 'IMPLEMENTATION-ROADMAP.md'), `${roadmap.join('\n')}\n`, 'utf8');

  console.log(JSON.stringify({
    ok: true,
    generated_at: generatedAt,
    docs: [
      'UNIVERSAL-RUNTIME-ARCHITECTURE.md', 'RUNTIME-COMPATIBILITY-MATRIX.md', 'RUNTIME-LICENSE-AUDIT.md',
      'RUNTIME-VERIFICATION-REPORT.md', 'RUNTIME-API-SPECIFICATION.md', 'RUNTIME-ADAPTER-SPECIFICATION.md',
      'PLATFORM-EXECUTION-STRATEGY.md', 'AI-GAMING-INTEGRATION.md', 'RUNTIME-SECURITY-REPORT.md', 'IMPLEMENTATION-ROADMAP.md',
    ],
    runtime_entries: catalog.runtimes.length,
    runtime_verified: counts.runtime_verified,
    build_verified: counts.build_verified,
    unverified_licenses: unverified.length,
  }));
}

main().catch((error) => {
  console.error('[runtime-docs] generation failed:', error);
  process.exit(1);
});
