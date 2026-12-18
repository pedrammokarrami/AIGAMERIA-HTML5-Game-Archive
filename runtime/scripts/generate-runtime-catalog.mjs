import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { investigateProjectLicense, restrictionsForClassification } from '../core/license-policy.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MANIFEST_PATH = path.join(ROOT, 'SOURCE-IMPORT-MANIFEST.json');
const POLICY_PATH = path.join(ROOT, 'runtime/config/platform-strategies.json');
const VERIFICATION_PATH = path.join(ROOT, 'runtime/evidence/verification-results.json');
const RUNTIME_CATALOG_PATH = path.join(ROOT, 'runtime/catalog/runtime-catalog.json');
const API_ROOT = path.join(ROOT, 'api/v1/runtime');

function nowISO() { return new Date().toISOString(); }
function sha256Short(value) { return String(value || 'UNKNOWN').slice(0, 12); }
function unique(values) { return [...new Set(values.filter(Boolean))]; }
function normalizeTitle(value) { return String(value || '').trim(); }

async function readJsonIfExists(target, fallback = null) {
  try { return JSON.parse(await fs.readFile(target, 'utf8')); } catch { return fallback; }
}

async function writeJson(target, value) {
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function platformEvidenceFromMetadata(metadata) {
  const capabilities = metadata?.ai_integration?.capabilities || {};
  const evidence = {};
  const mapping = {
    windows_support: 'windows',
    linux_support: 'linux',
    macos_support: 'macos',
    android_support: 'android',
    ios_support: 'ios',
    wasm_support: 'browser_wasm',
  };
  for (const [capabilityId, platform] of Object.entries(mapping)) {
    const capability = capabilities[capabilityId];
    evidence[platform] = {
      source_keyword_present: Boolean(capability?.present),
      evidence_level: capability?.present ? 'RELEVANT_SOURCE_KEYWORD_ONLY' : 'NOT_DETECTED',
      files: (capability?.evidence || []).slice(0, 2).map((item) => ({ path: item.path, line: item.line, excerpt: item.excerpt })),
      runtime_verified: false,
      note: 'Platform support is not runtime-verified from source keyword evidence.',
    };
  }
  return evidence;
}

function buildSystemNames(buildFiles) {
  const names = [];
  for (const file of buildFiles || []) {
    const base = path.basename(String(file));
    if (/^Makefile|GNUmakefile|\.mk$/i.test(base)) names.push('Make');
    else if (/^CMakeLists\.txt$/i.test(base)) names.push('CMake');
    else if (/^meson\.build$/i.test(base)) names.push('Meson');
    else if (/^build\.gradle/i.test(base)) names.push('Gradle');
    else if (/^Cargo\.toml$/i.test(base)) names.push('Cargo');
    else if (/^go\.mod$/i.test(base)) names.push('Go modules');
    else if (/^package\.json$/i.test(base)) names.push('npm');
    else if (/^(pyproject\.toml|setup\.py|setup\.cfg)$/i.test(base)) names.push('Python packaging');
    else if (/^project\.godot$/i.test(base)) names.push('Godot');
    else if (/\.(sln|csproj|vcxproj)$/i.test(base)) names.push('MSBuild/.NET');
    else if (/^Podfile$/i.test(base)) names.push('CocoaPods');
    else if (/^Package\.swift$/i.test(base)) names.push('Swift package');
  }
  return unique(names);
}

function dependencyManifestFiles(buildFiles) {
  return (buildFiles || []).filter((file) => /(^|\/)(package\.json|package-lock\.json|yarn\.lock|pnpm-lock\.yaml|Cargo\.toml|Cargo\.lock|go\.mod|go\.sum|pyproject\.toml|requirements[^/]*\.txt|setup\.py|setup\.cfg|build\.gradle(?:\.kts)?|pom\.xml|Gemfile|Package\.swift|Podfile|CMakeLists\.txt|meson\.build)$/i.test(file));
}

function firmwareRequirementFor(record, metadata, notes) {
  const text = `${notes} ${(record.known_limitations || []).join(' ')} ${metadata?.catalog_notes || ''}`;
  if (/(requires?|user[- ]supplied|user-provided|must provide|must supply|not imported)[^.]{0,120}(BIOS|firmware|system files|keys|TOS|HDD|disc)/i.test(text)
      || /(BIOS|firmware|system files|TOS)[^.]{0,120}(required|user[- ]supplied|user[- ]provided|must)/i.test(text)) {
    return {
      requirement: 'USER_SUPPLIED',
      evidence_text: text.match(/[^.]{0,160}(?:BIOS|firmware|system files|keys|TOS|HDD|disc)[^.]{0,160}/i)?.[0]?.trim() || 'catalog notes mention user-supplied firmware/system files',
      bundled: false,
    };
  }
  return {
    requirement: 'NOT_DOCUMENTED_IN_CATALOG',
    evidence_text: 'No explicit BIOS/firmware requirement was recorded in the source catalog metadata. Verify upstream before claiming no firmware is needed.',
    bundled: false,
  };
}

function libretroCoreDetails(record) {
  if (record.kind !== 'libretro_core') return null;
  return {
    core_type: 'libretro_core',
    host_adapter: 'libretro-native-host',
    artifact_filename: record.id === 'libretro-libretro-fceumm' ? 'fceumm_libretro.so' : null,
    artifact_filename_status: record.id === 'libretro-libretro-fceumm' ? 'VERIFIED_BY_CI_BUILD_OUTPUT' : 'UNKNOWN_UNTIL_BUILT',
    source_build_system: 'libretro Makefile (make -f Makefile.libretro platform=unix)',
    note: 'The native host adapter can load a compiled libretro core; the core artifact must be built or installed first.',
  };
}

async function main() {
  const manifest = await readJsonIfExists(MANIFEST_PATH, null);
  if (!manifest || !Array.isArray(manifest.projects)) throw new Error('SOURCE-IMPORT-MANIFEST.json is required to generate the runtime catalog.');
  const platformStrategies = await readJsonIfExists(POLICY_PATH, null);
  if (!platformStrategies) throw new Error('runtime/config/platform-strategies.json is required.');
  const verificationResults = await readJsonIfExists(VERIFICATION_PATH, null);
  const importedRecords = manifest.projects.filter((project) => project.imported === true);
  if (importedRecords.length === 0) throw new Error('No imported projects found in SOURCE-IMPORT-MANIFEST.json.');

  const verification = verificationResults?.runtime_verification || null;
  const runtimeEntries = [];
  const licenseAudit = [];

  for (const record of importedRecords) {
    const localDirectoryRelative = record.local_directory;
    const localDirectory = path.join(ROOT, localDirectoryRelative);
    const metadataPath = path.join(localDirectory, 'AIGAMERIA-SOURCE.json');
    const metadata = await readJsonIfExists(metadataPath, null);
    const licenseFiles = metadata?.license?.license_files || record.source?.license_files || record.license?.license_files || [];
    const licenseInvestigation = await investigateProjectLicense({
      spdx: record.license?.spdx_identifier || record.license?.identifier || 'UNVERIFIED',
      localDirectory,
      licenseFiles,
    });
    const licenseAuditRecord = {
      project_id: record.id,
      title: record.title,
      repository: record.repo,
      upstream_url: record.upstream_url,
      local_directory: localDirectoryRelative,
      upstream_spdx_identifier: record.license?.spdx_identifier || record.license?.identifier || 'UNVERIFIED',
      upstream_spdx_status: record.license?.status || 'UNVERIFIED',
      ...licenseInvestigation,
      policy: restrictionsForClassification(licenseInvestigation.classification, licenseInvestigation.detected_spdx || licenseInvestigation.upstream_spdx),
    };
    licenseAudit.push(licenseAuditRecord);

    const artifactFilename = record.id === 'libretro-libretro-fceumm' ? 'fceumm_libretro.so' : null;
    const isLibretroCore = record.kind === 'libretro_core';
    const isRuntimeVerified = Boolean(
      verification &&
      verification.runtime_id === record.id &&
      verification.source_commit_sha === record.upstream_commit_sha &&
      verification.result === 'PASS',
    );
    const verifiedExtensions = isRuntimeVerified && verification.valid_extensions
      ? String(verification.valid_extensions).split('|').map((value) => {
        const trimmed = value.trim().toLowerCase();
        if (!trimmed) return null;
        return trimmed.startsWith('.') ? trimmed : `.${trimmed}`;
      }).filter(Boolean)
      : [];
    const operations = isLibretroCore
      ? (
        isRuntimeVerified && verification.operations
          ? Object.entries(verification.operations).filter(([, value]) => value === true).map(([key]) => key)
          : ['initialize', 'configure', 'loadGame', 'start', 'pause', 'resume', 'stop', 'getStatus', 'getCapabilities', 'shutdown']
      )
      : [];
    const conditionalOperations = isLibretroCore && !isRuntimeVerified ? ['reset', 'saveState', 'loadState'] : [];
    const platformEvidence = platformEvidenceFromMetadata(metadata);
    const buildFiles = record.source?.build_files || [];
    const buildScripts = buildSystemNames(buildFiles);
    const dependencies = dependencyManifestFiles(buildFiles);
    const firmwareRequirement = firmwareRequirementFor(record, metadata, record.catalog_notes || '');
    const adapter = isLibretroCore
      ? {
          id: 'libretro-native-host',
          kind: 'libretro_core',
          implemented: true,
          browser_implemented: false,
          status: isRuntimeVerified ? 'IMPLEMENTED_RUNTIME_VERIFIED' : 'IMPLEMENTED_RUNTIME_NOT_TESTED',
          operations,
          conditional_operations: conditionalOperations,
          host_binary_requirement: 'Native libretro host compiled on the server; verified on Linux x64 only.',
          artifact_filename: artifactFilename,
          artifact_filename_status: artifactFilename ? 'VERIFIED_BY_CI_BUILD_OUTPUT' : 'UNKNOWN_UNTIL_BUILT',
          input_supported: isRuntimeVerified ? Boolean(verification.input_supported) : true,
          input_support_evidence: isRuntimeVerified ? 'Runtime input command accepted in adapter lifecycle test' : 'libretro joypad/keyboard callback path exists in host; core input not runtime-tested for this project',
          verified_game_file_extensions: verifiedExtensions,
          browser_adapter_note: 'A native libretro host is not a browser runtime. No browser adapter is implemented for this core in the vertical slice.',
        }
      : {
          id: null,
          kind: isLibretroCore ? 'libretro_core' : 'planned_adapter',
          implemented: false,
          browser_implemented: false,
          status: 'NOT_IMPLEMENTED',
          operations: [],
          conditional_operations: [],
          input_supported: false,
          verified_game_file_extensions: [],
          planned_adapter: record.bucket === 'pc-compatibility' ? 'pc-compatibility-layer-adapter'
            : record.bucket === 'ai-gaming' ? 'ai-gaming-evidence-adapter'
              : record.bucket === 'game-ports' ? 'game-port-process-adapter'
                : record.bucket === 'game-engines' ? 'game-engine-process-adapter'
                  : record.bucket === 'modding' ? 'modding-tool-adapter'
                    : 'standalone-emulator-process-adapter',
          note: 'No executable runtime adapter is implemented for this project in the vertical slice; source metadata is preserved for future adapters.',
        };

    const buildStatus = record.build_status || (record.health_status === 'BUILD_VERIFIED' ? 'PASSED' : 'NOT_PROBED');
    const runtimeVerifiedPlatforms = isRuntimeVerified ? [verification.platform || 'linux-x64'] : [];
    const verificationRecord = {
      source_verified: Boolean(record.imported),
      build_status: buildStatus,
      build_verified: buildStatus === 'PASSED' || record.health_status === 'BUILD_VERIFIED',
      runtime_verified: isRuntimeVerified,
      runtime_verified_platforms: runtimeVerifiedPlatforms,
      functionally_verified: Boolean(isRuntimeVerified && verification.functionally_verified),
      levels: {
        SOURCE_VERIFIED: Boolean(record.imported),
        BUILD_VERIFIED: buildStatus === 'PASSED' || record.health_status === 'BUILD_VERIFIED',
        RUNTIME_VERIFIED: isRuntimeVerified,
        FUNCTIONALLY_VERIFIED: Boolean(isRuntimeVerified && verification.functionally_verified),
      },
      verification_evidence: isRuntimeVerified ? 'runtime/evidence/verification-results.json' : null,
      build_log: record.build_probe_result?.log_path || metadata?.build_result?.log_path || null,
    };

    const entry = {
      runtime_id: record.id,
      display_name: record.title,
      source_project_id: record.id,
      source_repository: record.repo,
      upstream_url: record.upstream_url,
      source_classification: {
        bucket: record.bucket,
        subcategory: record.subdir,
        kind: record.kind,
        maturity: record.maturity,
        lifecycle: record.upstream_archived ? 'ARCHIVED_UPSTREAM' : 'ACTIVE_OR_UNKNOWN',
      },
      supported_systems: record.platforms || [],
      supported_operating_systems: {
        runtime_verified: runtimeVerifiedPlatforms,
        source_keyword_evidence_only: Object.entries(platformEvidence).filter(([, value]) => value.source_keyword_present).map(([key]) => key),
        source_evidence: platformEvidence,
      },
      cpu_architectures: runtimeVerifiedPlatforms.includes('linux-x64') ? ['x86_64'] : ['UNKNOWN_UNTIL_TESTED'],
      gpu_requirements: isRuntimeVerified && /software/i.test(JSON.stringify(verification.video_path || 'software'))
        ? { acceleration_required: false, path: 'software video callback', evidence: 'runtime/evidence/verification-results.json' }
        : { acceleration_required: false, path: 'UNKNOWN_OR_SOFTWARE_CALLBACK_ONLY', evidence: 'Not benchmarked or GPU-tested for this project' },
      architecture: {
        source_language: metadata?.upstream_language || record.upstream_language || 'UNKNOWN',
        build_systems: buildScripts,
        host_adapter_architecture: isLibretroCore ? 'Native child process with libretro core loaded via dlopen' : 'NOT_INTEGRATED',
        runtime_architecture: isLibretroCore ? 'libretro API host process, isolated per session' : 'NOT_INTEGRATED',
      },
      build: {
        status: buildStatus,
        verified: buildStatus === 'PASSED' || record.health_status === 'BUILD_VERIFIED',
        build_files: buildFiles,
        build_systems: buildScripts,
        dependency_manifests: dependencies,
        dependencies_status: dependencies.length > 0 ? 'MANIFESTS_PRESENT_CONTENT_NOT_AUDITED' : 'NO_DEPENDENCY_MANIFEST_DETECTED',
        log: record.build_probe_result?.log_path || metadata?.build_result?.log_path || null,
        source_note: 'Build statuses come from the source-vault manifest and build-probe logs; this is not a claim about every platform.',
      },
      license: {
        identifier: record.license?.spdx_identifier && record.license.spdx_identifier !== 'NOASSERTION'
          ? record.license.spdx_identifier
          : (record.license?.identifier || 'UNVERIFIED'),
        upstream_status: record.license?.status || 'UNVERIFIED',
        classification: licenseInvestigation.classification,
        classification_source: licenseInvestigation.classification_source,
        detected_license_text: licenseInvestigation.detected_spdx || null,
        restrictions: licenseInvestigation.restrictions,
        investigation: licenseInvestigation,
      },
      requirements: {
        firmware_requirement: firmwareRequirement.requirement,
        firmware_evidence: firmwareRequirement.evidence_text,
        firmware_bundled: false,
        game_files: 'USER_SUPPLIED_AT_LAUNCH',
        game_files_bundled: false,
        dependency_manifests: dependencies,
        runtime_dependencies_status: dependencies.length > 0 ? 'DECLARED_IN_UPSTREAM_MANIFESTS_NOT_INSTALLED_BY_THIS_SLICE' : 'NOT_DOCUMENTED',
      },
      adapter,
      execution_mode: isLibretroCore ? 'native-libretro-core-host' : 'not-integrated-source-reference',
      performance: isRuntimeVerified
        ? {
            status: 'MEASURED',
            frames_executed: verification.frames_executed,
            duration_ms: verification.duration_ms,
            measured_fps: verification.measured_fps,
            video_frames: verification.video_frames,
            audio_frames: verification.audio_frames,
            scope: verification.test_rom_description || 'Generated homebrew test ROM; not a game benchmark',
            evidence: 'runtime/evidence/verification-results.json',
          }
        : { status: 'NOT_BENCHMARKED', evidence: null },
      verification: verificationRecord,
      health_status: record.health_status || 'UNKNOWN',
      known_limitations: unique([
        ...(record.known_limitations || []),
        ...(isLibretroCore ? [
          adapter.browser_adapter_note,
          ...(artifactFilename ? [] : ['Core artifact filename is not verified until the project is built.']),
          ...(isRuntimeVerified ? [] : ['Runtime execution is not verified for this core on this platform.']),
        ] : ['No executable runtime adapter is implemented in this vertical slice.']),
      ]),
      security: {
        suspicious_code_scan: {
          high_count: metadata?.suspicious_code_scan?.high_count ?? 0,
          medium_count: metadata?.suspicious_code_scan?.medium_count ?? 0,
          note: 'Heuristic source scan from source-vault metadata; not a malware audit.',
        },
        process_isolation: isLibretroCore ? {
          mode: 'separate child process + per-session temporary workspace + minimal environment',
          resource_limits: { cpu_seconds: 60, address_space_bytes: 1073741824, core_dumps: 0 },
          note: 'prlimit is applied when available; no arbitrary shell command is constructed from user input.',
        } : null,
        game_file_policy: 'User-supplied game files only. Host validates relative path under the game files directory and caps file size at 64 MiB.',
        license_risk: licenseInvestigation.classification === 'REVIEW_REQUIRED' ? 'LICENSE_REVIEW_REQUIRED' : 'RECORDED_RESTRICTIONS',
      },
      ai_capabilities_present: metadata?.ai_integration?.present_capabilities || [],
      ai_integration_score: metadata?.ai_integration?.score ?? null,
      ai_evidence_status: (metadata?.ai_integration?.present_capabilities || []).length > 0 ? 'SOURCE_KEYWORD_ONLY' : 'NO_CAPABILITY_EVIDENCE',
      evidence: {
        source_manifest: 'SOURCE-IMPORT-MANIFEST.json',
        project_metadata: `${localDirectoryRelative}/AIGAMERIA-SOURCE.json`,
        runtime_evidence: isRuntimeVerified ? 'runtime/evidence/verification-results.json' : null,
        build_log: record.build_probe_result?.log_path || metadata?.build_result?.log_path || null,
        license_files: licenseFiles,
        upstream_commit_url: record.upstream_commit_sha ? `https://github.com/${record.repo}/commit/${record.upstream_commit_sha}` : null,
        tested_platform: runtimeVerifiedPlatforms[0] || null,
      },
      source: {
        local_directory: localDirectoryRelative,
        upstream_default_branch: metadata?.upstream_default_branch || null,
        upstream_commit_sha: record.upstream_commit_sha || 'UNKNOWN',
        import_date: record.import_date || null,
        source_completeness_status: record.source_completeness_status || 'UNKNOWN',
        upstream_archived: Boolean(record.upstream_archived),
        upstream_pushed_at: record.upstream_pushed_at || metadata?.upstream_pushed_at || null,
      },
    };
    runtimeEntries.push(entry);
  }

  const counts = {
    imported_source_projects: importedRecords.length,
    runtime_entries: runtimeEntries.length,
    adapter_implemented: runtimeEntries.filter((entry) => entry.adapter.implemented).length,
    build_verified: runtimeEntries.filter((entry) => entry.verification.build_verified).length,
    runtime_verified: runtimeEntries.filter((entry) => entry.verification.runtime_verified).length,
    functionally_verified: runtimeEntries.filter((entry) => entry.verification.functionally_verified).length,
    license_classifications: {},
    source_manifest_imported_count: importedRecords.length,
    source_manifest_generated_at: manifest.generated_at,
  };
  for (const entry of runtimeEntries) {
    const key = entry.license.classification;
    counts.license_classifications[key] = (counts.license_classifications[key] || 0) + 1;
  }

  const catalog = {
    schema_version: '1.0.0',
    generated_at: nowISO(),
    generated_for: 'AIGAMERIA Universal Gaming Runtime',
    source_manifest: {
      path: 'SOURCE-IMPORT-MANIFEST.json',
      generated_at: manifest.generated_at,
      imported_count: importedRecords.length,
      sha256_not_computed: true,
    },
    policy: {
      catalog_is_generated_from_actual_metadata: true,
      no_hardcoded_runtime_availability: true,
      runtime_verification_source: 'runtime/evidence/verification-results.json',
      source_evidence_is_not_runtime_verification: true,
      browser_absence_is_honest: true,
    },
    counts,
    runtimes: runtimeEntries,
  };
  await writeJson(RUNTIME_CATALOG_PATH, catalog);

  const catalogPublic = { ...catalog };
  await writeJson(path.join(API_ROOT, 'catalog.json'), catalogPublic);
  await writeJson(path.join(API_ROOT, 'compatibility.json'), {
    schema_version: '1.0.0',
    generated_at: catalog.generated_at,
    source_manifest: catalog.source_manifest,
    counts,
    runtimes: runtimeEntries.map((entry) => ({
      runtime_id: entry.runtime_id,
      display_name: entry.display_name,
      supported_systems: entry.supported_systems,
      build_status: entry.verification.build_status,
      runtime_verified_platforms: entry.verification.runtime_verified_platforms,
      functionally_verified: entry.verification.functionally_verified,
      adapter_status: entry.adapter.status,
      adapter_implemented: entry.adapter.implemented,
      browser_adapter_implemented: entry.adapter.browser_implemented,
      license_identifier: entry.license.identifier,
      license_classification: entry.license.classification,
      limitations: entry.known_limitations.slice(0, 8),
    })),
  });
  await writeJson(path.join(API_ROOT, 'platforms.json'), {
    schema_version: '1.0.0',
    generated_at: catalog.generated_at,
    platform_strategies: platformStrategies,
    catalog_runtime_count: runtimeEntries.length,
    runtime_verified_entries: runtimeEntries.filter((entry) => entry.verification.runtime_verified).map((entry) => ({
      runtime_id: entry.runtime_id,
      platforms: entry.verification.runtime_verified_platforms,
    })),
    limitations_note: 'Platform detection is implemented; runtime execution is verified only where logs exist. Browser and iOS JIT capabilities are not assumed.',
  });
  await writeJson(path.join(API_ROOT, 'index.json'), {
    schema_version: '1.0.0',
    generated_at: catalog.generated_at,
    read_only_static_endpoints: {
      catalog: '/api/v1/runtime/catalog',
      platforms: '/api/v1/runtime/platforms',
      compatibility: '/api/v1/runtime/compatibility',
      license_audit: '/api/v1/runtime/licenses',
    },
    dynamic_api_endpoints: {
      health: '/api/v1/runtime/health',
      catalog: '/api/v1/runtime/catalog',
      platforms: '/api/v1/runtime/platforms',
      compatibility: '/api/v1/runtime/compatibility',
      resolve: '/api/v1/runtime/resolve',
      install: '/api/v1/runtime/install',
      launch: '/api/v1/runtime/launch',
      pause: '/api/v1/runtime/pause',
      resume: '/api/v1/runtime/resume',
      stop: '/api/v1/runtime/stop',
      save_state: '/api/v1/runtime/save-state',
      load_state: '/api/v1/runtime/load-state',
      status: '/api/v1/runtime/status',
    },
    authentication: 'Bearer token required for dynamic endpoints except health; static JSON files are public source metadata.',
    counts,
  });
  await writeJson(path.join(API_ROOT, 'licenses.json'), {
    schema_version: '1.0.0',
    generated_at: catalog.generated_at,
    policy_note: 'License policy is an engineering audit, not legal advice. Missing or unclear metadata stays UNVERIFIED unless a license file inspection identifies the text; human review is still recorded.',
    counts: counts.license_classifications,
    projects: licenseAudit,
  });

  await writeJson(path.join(ROOT, 'runtime/evidence/catalog-generation.json'), {
    schema_version: '1.0.0',
    generated_at: catalog.generated_at,
    source_manifest: catalog.source_manifest,
    counts,
    verification_merged: Boolean(verification),
    verification_runtime_id: verification?.runtime_id || null,
    output: {
      runtime_catalog: 'runtime/catalog/runtime-catalog.json',
      static_api_root: 'api/v1/runtime/',
    },
  });
  console.log(JSON.stringify({
    ok: true,
    source_manifest_imported: importedRecords.length,
    runtime_entries: runtimeEntries.length,
    adapter_implemented: counts.adapter_implemented,
    build_verified: counts.build_verified,
    runtime_verified: counts.runtime_verified,
    functionally_verified: counts.functionally_verified,
    license_classifications: counts.license_classifications,
    runtime_catalog: 'runtime/catalog/runtime-catalog.json',
  }));
}

main().catch((error) => {
  console.error('[runtime-catalog] build failed:', error);
  process.exit(1);
});
