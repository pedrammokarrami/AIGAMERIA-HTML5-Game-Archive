export class CompatibilityResolverError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'CompatibilityResolverError';
    this.code = code;
  }
}

const SYSTEM_ALIAS_GROUPS = {
  NES: ['nes', 'famicom', 'nintendo entertainment system'],
  SNES: ['snes', 'super nintendo', 'super famicom', 'super nes'],
  'Nintendo 64': ['nintendo 64', 'n64'],
  'Game Boy': ['game boy', 'gb', 'gameboy'],
  'Game Boy Color': ['game boy color', 'gbc', 'gameboy color'],
  'Game Boy Advance': ['game boy advance', 'gba', 'gameboy advance'],
  'Nintendo DS': ['nintendo ds', 'nds', 'ds'],
  'Nintendo 3DS': ['nintendo 3ds', '3ds'],
  GameCube: ['gamecube', 'gc', 'ngc'],
  Wii: ['wii'],
  'Wii U': ['wii u', 'wiiu'],
  'Nintendo Switch': ['nintendo switch', 'switch'],
  'Sega Master System': ['sega master system', 'master system', 'sms'],
  'Sega Genesis / Mega Drive': ['sega genesis', 'genesis', 'mega drive', 'megadrive', 'sega mega drive'],
  'Sega CD': ['sega cd', 'sega mega cd', 'mega cd'],
  'Sega 32X': ['sega 32x', '32x'],
  'Sega Saturn': ['sega saturn', 'saturn'],
  'Sega Dreamcast': ['sega dreamcast', 'dreamcast', 'dc'],
  'PlayStation 1': ['playstation 1', 'playstation', 'ps1', 'psx'],
  'PlayStation 2': ['playstation 2', 'ps2'],
  'PlayStation 3': ['playstation 3', 'ps3'],
  'PlayStation 4': ['playstation 4', 'ps4'],
  'PlayStation Portable': ['playstation portable', 'psp'],
  'PlayStation Vita': ['playstation vita', 'ps vita', 'psvita', 'vita'],
  Xbox: ['xbox', 'original xbox', 'xbox classic'],
  'Xbox 360': ['xbox 360', 'x360'],
  'Xbox One': ['xbox one'],
  'Xbox Series': ['xbox series', 'xbox series x', 'xbox series s'],
  'Neo Geo': ['neo geo', 'neogeo', 'neo geo pocket', 'neo geo pocket color'],
  Arcade: ['arcade', 'mame'],
  'PC Engine': ['pc engine', 'turbografx-16', 'turbografx 16', 'supergrafx', 'pce'],
  DOS: ['dos'],
  'Atari 2600': ['atari 2600', 'atari2600'],
  'Atari 7800': ['atari 7800', 'atari7800'],
  'Atari Lynx': ['atari lynx', 'lynx'],
  'Atari Jaguar': ['atari jaguar', 'jaguar'],
  'Atari 8-bit': ['atari 8-bit', 'atari 800', 'atari800'],
};

function normalizeText(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function systemAliasesFor(value) {
  const normalized = normalizeText(value);
  for (const [canonical, aliases] of Object.entries(SYSTEM_ALIAS_GROUPS)) {
    if (normalizeText(canonical) === normalized || aliases.includes(normalized)) return new Set(aliases);
  }
  return new Set([normalized]);
}

export function systemMatches(requestedSystem, runtimePlatforms) {
  const requested = normalizeText(requestedSystem);
  if (!requested) return false;
  const aliases = systemAliasesFor(requested);
  for (const platform of runtimePlatforms || []) {
    const normalized = normalizeText(platform);
    if (aliases.has(normalized)) return true;
    if (normalized === requested) return true;
  }
  return false;
}

function licenseScore(classification) {
  if (classification === 'APPROVED') return 15;
  if (classification === 'APPROVED_WITH_RESTRICTIONS') return 12;
  if (classification === 'REVIEW_REQUIRED') return 4;
  return 0;
}

function validateResolutionRequest(request) {
  if (!request || typeof request !== 'object' || Array.isArray(request)) throw new CompatibilityResolverError('INVALID_REQUEST', 'Resolution request must be an object.');
  if (typeof request.system !== 'string' || request.system.trim().length === 0 || request.system.length > 64) {
    throw new CompatibilityResolverError('INVALID_SYSTEM', 'system must be a non-empty string of at most 64 characters.');
  }
  if (!request.environment || typeof request.environment !== 'object') throw new CompatibilityResolverError('INVALID_ENVIRONMENT', 'environment is required.');
  const os = normalizeText(request.environment.os);
  const arch = normalizeText(request.environment.arch);
  if (!['windows', 'linux', 'macos', 'android', 'ios', 'chromeos', 'unknown'].includes(os)) {
    throw new CompatibilityResolverError('INVALID_ENVIRONMENT_OS', 'environment.os is not a supported detection value.');
  }
  if (!['x86_64', 'x86', 'arm64', 'arm32', 'unknown'].includes(arch)) {
    throw new CompatibilityResolverError('INVALID_ENVIRONMENT_ARCH', 'environment.arch is not a supported detection value.');
  }
  const requirements = request.requirements || {};
  if (typeof requirements !== 'object' || Array.isArray(requirements)) throw new CompatibilityResolverError('INVALID_REQUIREMENTS', 'requirements must be an object.');
  const allowed = new Set(['has_firmware', 'require_runtime_verified', 'require_gamepad', 'require_keyboard', 'require_touch', 'require_webgpu', 'prefer_license_class']);
  for (const key of Object.keys(requirements)) {
    if (!allowed.has(key)) throw new CompatibilityResolverError('INVALID_REQUIREMENT_FIELD', `Unknown requirement field: ${key}`);
  }
  return { system: request.system.trim(), environment: { ...request.environment, os, arch }, requirements };
}

export function resolveRuntime({ catalog, request }) {
  const { system, environment, requirements } = validateResolutionRequest(request);
  if (!catalog || !Array.isArray(catalog.runtimes)) throw new CompatibilityResolverError('INVALID_CATALOG', 'A generated runtime catalog is required.');
  const browser = Boolean(environment.browser);
  const archKey = environment.arch === 'x86_64' ? 'x64' : environment.arch === 'x86' ? 'x86' : environment.arch;
  const envKey = `${environment.os}-${archKey}`;
  const candidates = [];
  let systemMatching = 0;

  for (const runtime of catalog.runtimes) {
    const matches = systemMatches(system, runtime.supported_systems);
    if (!matches) continue;
    systemMatching += 1;
    const blockers = [];
    const warnings = [];
    const scoreBreakdown = {};
    const licenseClass = runtime.license?.classification || 'REVIEW_REQUIRED';
    const adapter = runtime.adapter || { implemented: false, status: 'NOT_IMPLEMENTED' };
    const buildStatus = runtime.verification?.build_status || runtime.health?.build_status || 'NOT_PROBED';
    const testedPlatforms = runtime.verification?.runtime_verified_platforms || [];
    const platformTested = testedPlatforms.includes(envKey);
    const adapterWorksHere = Boolean(adapter.implemented) && (!browser || Boolean(adapter.browser_implemented));
    const firmwareRequirement = runtime.requirements?.firmware_requirement || 'NOT_DOCUMENTED';
    const firmwareSatisfied = firmwareRequirement !== 'USER_SUPPLIED' || requirements.has_firmware === true;
    const inputSupported = Boolean(adapter.input_supported || runtime.capabilities?.input_supported);

    scoreBreakdown.system_match = 30;
    scoreBreakdown.license = licenseScore(licenseClass);
    scoreBreakdown.adapter = adapterWorksHere ? 20 : 0;
    scoreBreakdown.build_verified = buildStatus === 'PASSED' ? 10 : 0;
    scoreBreakdown.runtime_verified_platform = platformTested ? 15 : 0;
    scoreBreakdown.maturity = ['stable', 'BUILD_VERIFIED', 'HEALTHY_VERIFIED'].includes(runtime.maturity) || ['BUILD_VERIFIED', 'HEALTHY_VERIFIED'].includes(runtime.health_status) ? 5 : 1;
    scoreBreakdown.performance = runtime.performance?.status === 'MEASURED' ? 3 : 0;
    scoreBreakdown.input = inputSupported ? 2 : 0;

    if (licenseClass === 'NOT_APPROVED') blockers.push('LICENSE_NOT_APPROVED');
    if (licenseClass === 'REVIEW_REQUIRED') blockers.push('LICENSE_REVIEW_REQUIRED');
    if (!adapter.implemented) blockers.push('ADAPTER_NOT_IMPLEMENTED');
    if (browser && adapter.implemented && !adapter.browser_implemented) blockers.push('NO_BROWSER_ADAPTER_IMPLEMENTED');
    if (!firmwareSatisfied) blockers.push('USER_FIRMWARE_REQUIRED');
    if (adapter.implemented && buildStatus !== 'PASSED') blockers.push('CORE_BUILD_NOT_VERIFIED');
    if (adapterWorksHere && !browser && !platformTested) warnings.push('PLATFORM_NOT_RUNTIME_TESTED');
    if (requirements.require_runtime_verified && !platformTested) blockers.push('REQUIRED_PLATFORM_NOT_RUNTIME_TESTED');
    if (requirements.require_gamepad && !inputSupported) blockers.push('GAMEPAD_INPUT_NOT_VERIFIED');
    if (requirements.require_keyboard && !inputSupported) blockers.push('KEYBOARD_INPUT_NOT_VERIFIED');
    if (requirements.require_touch && !inputSupported) blockers.push('TOUCH_INPUT_NOT_VERIFIED');
    if (requirements.require_touch && browser && !environment.touch) warnings.push('CLIENT_TOUCH_NOT_DETECTED');
    if (requirements.require_webgpu && !environment.webgpu) blockers.push('WEBGPU_NOT_DETECTED');
    if (preferLicenseScore(requirements.prefer_license_class, licenseClass)) warnings.push(`LICENSE_CLASS_${licenseClass}`);

    const score = Math.max(0, Math.min(100, Object.values(scoreBreakdown).reduce((sum, value) => sum + value, 0)));
    let status;
    if (!adapter.implemented) status = 'ADAPTER_NOT_IMPLEMENTED';
    else if (browser && !adapter.browser_implemented) status = 'NO_BROWSER_ADAPTER';
    else if (!firmwareSatisfied) status = 'FIRMWARE_REQUIRED';
    else if (licenseClass === 'NOT_APPROVED' || licenseClass === 'REVIEW_REQUIRED') status = 'LICENSE_REVIEW_REQUIRED';
    else if (buildStatus !== 'PASSED') status = 'CORE_BUILD_NOT_VERIFIED';
    else if (blockers.includes('REQUIRED_PLATFORM_NOT_RUNTIME_TESTED')) status = 'PLATFORM_NOT_RUNTIME_TESTED';
    else if (platformTested && adapterWorksHere) status = 'RECOMMENDED_RUNTIME_VERIFIED';
    else if (adapterWorksHere && !browser) status = 'AVAILABLE_PLATFORM_UNTESTED';
    else status = 'ADAPTER_NOT_IMPLEMENTED';

    candidates.push({
      runtime_id: runtime.runtime_id,
      display_name: runtime.display_name,
      supported_systems: runtime.supported_systems,
      supported_platforms_source_evidence: runtime.platform_evidence || {},
      tested_operating_systems: runtime.verification?.runtime_verified_platforms || [],
      build_status: buildStatus,
      health_status: runtime.health_status,
      license: {
        identifier: runtime.license?.identifier || 'UNVERIFIED',
        classification: licenseClass,
        restrictions: runtime.license?.restrictions || null,
      },
      adapter: {
        id: adapter.id || null,
        implemented: Boolean(adapter.implemented),
        browser_implemented: Boolean(adapter.browser_implemented),
        operations: adapter.operations || [],
        input_supported: inputSupported,
        status: adapter.status || (adapter.implemented ? 'IMPLEMENTED' : 'NOT_IMPLEMENTED'),
      },
      requirements: runtime.requirements || {},
      performance: runtime.performance || { status: 'NOT_BENCHMARKED' },
      score,
      score_breakdown: scoreBreakdown,
      status,
      launchable: status === 'RECOMMENDED_RUNTIME_VERIFIED' || status === 'AVAILABLE_PLATFORM_UNTESTED',
      runtime_verified_here: platformTested && adapterWorksHere,
      blockers: [...new Set(blockers)],
      warnings: [...new Set(warnings)],
      evidence: runtime.evidence || {},
      known_limitations: runtime.known_limitations || [],
    });
  }

  candidates.sort((a, b) => b.score - a.score || (a.status === 'RECOMMENDED_RUNTIME_VERIFIED' ? -1 : 1) - (b.status === 'RECOMMENDED_RUNTIME_VERIFIED' ? -1 : 1) || a.runtime_id.localeCompare(b.runtime_id));
  const selected = candidates.find((candidate) => candidate.status === 'RECOMMENDED_RUNTIME_VERIFIED')
    || candidates.find((candidate) => candidate.launchable)
    || candidates[0]
    || null;
  const recommendationStatus = selected
    ? selected.status
    : systemMatching === 0
      ? 'NO_COMPATIBLE_RUNTIME_IN_SOURCE_VAULT'
      : 'NO_LAUNCHABLE_RUNTIME';
  const environmentUnsupported = systemMatching === 0
    ? 'NO_SOURCE_RUNTIME_FOR_SYSTEM'
    : browser && !candidates.some((candidate) => candidate.adapter.browser_implemented)
      ? 'NO_VERIFIED_BROWSER_ADAPTER'
      : null;

  return {
    schema_version: '1.0.0',
    resolved_at: new Date().toISOString(),
    request: { system, environment: { os: environment.os, arch: environment.arch, browser }, requirements },
    evidence_basis: {
      catalog_generated_at: catalog.generated_at || null,
      catalog_source_manifest: catalog.source_manifest || null,
      policy: 'Only runtimes with an implemented adapter and verified platform evidence are marked RECOMMENDED_RUNTIME_VERIFIED. Browser execution is never inferred from native source availability.',
    },
    system_matching_runtime_count: systemMatching,
    selected_runtime_id: selected?.runtime_id || null,
    selected_status: recommendationStatus,
    launchable: Boolean(selected?.launchable),
    environment_support: environmentUnsupported ? `LIMITED:${environmentUnsupported}` : 'SUPPORTED_BY_CATALOG_CANDIDATES',
    blockers_for_selected: selected?.blockers || [],
    warnings_for_selected: selected?.warnings || [],
    candidates: candidates.slice(0, 12),
    all_candidate_count: candidates.length,
  };
}

function preferLicenseScore(preferred, actual) {
  if (!preferred) return false;
  const order = { APPROVED: 0, APPROVED_WITH_RESTRICTIONS: 1, REVIEW_REQUIRED: 2, NOT_APPROVED: 3 };
  if (!(preferred in order) || !(actual in order)) return false;
  return order[actual] > order[preferred];
}
