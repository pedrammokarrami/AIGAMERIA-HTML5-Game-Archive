import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { loadRuntimeCatalog } from '../runtime-registry.mjs';
import { resolveRuntime } from '../compatibility-resolver.mjs';
import { RuntimeLifecycleManager } from '../lifecycle-manager.mjs';
import { createRuntimeAuth, createRateLimiter, AUTH_SCOPES } from '../security/auth.mjs';
import {
  RuntimeSecurityError, sanitizeJsonValue, assertAllowedKeys, optionalString,
  assertSafeId, assertSafeRelativePath,
} from '../security/safe-paths.mjs';
import { normalizeEnvironmentForResolver } from '../platform-detector.mjs';

export const ROUTES = Object.freeze({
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
  reset: '/api/v1/runtime/reset',
  saveState: '/api/v1/runtime/save-state',
  loadState: '/api/v1/runtime/load-state',
  status: '/api/v1/runtime/status',
});

const MAX_BODY_BYTES = 64 * 1024;
const ROUTE_METHODS = new Map([
  [ROUTES.health, 'GET'],
  [ROUTES.catalog, 'GET'],
  [ROUTES.platforms, 'GET'],
  [ROUTES.compatibility, 'GET'],
  [ROUTES.resolve, 'POST'],
  [ROUTES.install, 'POST'],
  [ROUTES.launch, 'POST'],
  [ROUTES.pause, 'POST'],
  [ROUTES.resume, 'POST'],
  [ROUTES.stop, 'POST'],
  [ROUTES.reset, 'POST'],
  [ROUTES.saveState, 'POST'],
  [ROUTES.loadState, 'POST'],
  [ROUTES.status, 'GET'],
]);

function jsonResponse(response, statusCode, payload, requestId) {
  const body = `${JSON.stringify(payload)}\n`;
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Request-Id': requestId,
  });
  response.end(body);
}

function errorPayload(code, message, requestId, details = null) {
  return {
    ok: false,
    error: { code, message, ...(details ? { details } : {}) },
    request_id: requestId,
  };
}

function parseQuery(url) {
  const result = Object.create(null);
  for (const [key, value] of url.searchParams.entries()) {
    if (Object.prototype.hasOwnProperty.call(result, key)) {
      throw new RuntimeSecurityError('DUPLICATE_QUERY_PARAMETER', `Query parameter "${key}" was supplied more than once.`);
    }
    if (key.length > 64 || value.length > 256) throw new RuntimeSecurityError('QUERY_TOO_LARGE', 'Query parameter is too long.');
    result[key] = value;
  }
  return result;
}

async function readJsonBody(request) {
  const contentType = String(request.headers['content-type'] || '').toLowerCase();
  if (!contentType.startsWith('application/json')) {
    throw new RuntimeSecurityError('UNSUPPORTED_MEDIA_TYPE', 'Content-Type must be application/json.', 415);
  }
  const declaredLength = Number(request.headers['content-length'] || 0);
  if (declaredLength > MAX_BODY_BYTES) throw new RuntimeSecurityError('BODY_TOO_LARGE', 'Request body exceeds 64 KiB.', 413);
  const chunks = [];
  let total = 0;
  for await (const chunk of request) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      const error = new RuntimeSecurityError('BODY_TOO_LARGE', 'Request body exceeds 64 KiB.', 413);
      request.destroy();
      throw error;
    }
    chunks.push(chunk);
  }
  if (total === 0) return Object.create(null);
  let parsed;
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new RuntimeSecurityError('INVALID_JSON', 'Request body is not valid JSON.');
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new RuntimeSecurityError('INVALID_BODY', 'Request body must be a JSON object.');
  }
  return sanitizeJsonValue(parsed);
}

function validateBoolean(value, label) {
  if (value === undefined) return undefined;
  if (typeof value !== 'boolean') throw new RuntimeSecurityError('INVALID_FIELD', `${label} must be a boolean.`);
  return value;
}

function normalizeRequestBodyEnvironment(value) {
  if (value === undefined || value === null) return null;
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new RuntimeSecurityError('INVALID_ENVIRONMENT', 'environment must be an object.');
  }
  if (value.os && typeof value.os === 'object') {
    const normalized = normalizeEnvironmentForResolver(value);
    if (!normalized) throw new RuntimeSecurityError('INVALID_ENVIRONMENT', 'environment could not be normalized.');
    return normalized;
  }
  assertAllowedKeys(value, ['os', 'arch', 'browser', 'wasm', 'shared_array_buffer', 'webgl', 'webgpu', 'touch', 'gamepad', 'source'], 'environment');
  const os = optionalString(value.os, 'environment.os', { maxLength: 32, pattern: /^[a-z0-9_-]+$/i, required: true });
  const arch = optionalString(value.arch, 'environment.arch', { maxLength: 32, pattern: /^[a-z0-9_-]+$/i, required: true });
  return {
    os: os.toLowerCase(),
    arch: arch.toLowerCase(),
    browser: Boolean(validateBoolean(value.browser, 'environment.browser')),
    wasm: Boolean(value.wasm),
    shared_array_buffer: Boolean(value.shared_array_buffer),
    webgl: Boolean(value.webgl),
    webgpu: Boolean(value.webgpu),
    touch: Boolean(value.touch),
    gamepad: Boolean(value.gamepad),
    source: 'explicit_api_environment',
  };
}

function normalizeRequirements(value) {
  if (value === undefined) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new RuntimeSecurityError('INVALID_REQUIREMENTS', 'requirements must be an object.');
  assertAllowedKeys(value, ['has_firmware', 'require_runtime_verified', 'require_gamepad', 'require_keyboard', 'require_touch', 'require_webgpu', 'prefer_license_class'], 'requirements');
  const result = {};
  for (const key of ['has_firmware', 'require_runtime_verified', 'require_gamepad', 'require_keyboard', 'require_touch', 'require_webgpu']) {
    if (value[key] !== undefined) result[key] = validateBoolean(value[key], `requirements.${key}`);
  }
  if (value.prefer_license_class !== undefined) {
    result.prefer_license_class = optionalString(value.prefer_license_class, 'requirements.prefer_license_class', { maxLength: 40, pattern: /^[A-Z_]+$/ });
  }
  return result;
}

function normalizeInputProfileBody(value) {
  if (value === undefined || value === null) return undefined;
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new RuntimeSecurityError('INVALID_INPUT_PROFILE', 'input_profile must be an object.');
  assertAllowedKeys(value, ['name', 'keyboard', 'gamepad', 'touch'], 'input_profile');
  for (const section of ['keyboard', 'gamepad', 'touch']) {
    if (value[section] !== undefined) {
      if (!value[section] || typeof value[section] !== 'object' || Array.isArray(value[section])) {
        throw new RuntimeSecurityError('INVALID_INPUT_PROFILE', `input_profile.${section} must be an object.`);
      }
      if (Object.keys(value[section]).length > 64) throw new RuntimeSecurityError('INPUT_PROFILE_TOO_LARGE', 'Input profile has too many bindings.');
    }
  }
  return value;
}

function filterCatalogEntries(runtimes, query) {
  const system = query.system ? optionalString(query.system, 'system', { maxLength: 80 }) : null;
  const adapterStatus = query.adapter_status ? optionalString(query.adapter_status, 'adapter_status', { maxLength: 60, pattern: /^[A-Z_]+$/ }) : null;
  const licenseClass = query.license_class ? optionalString(query.license_class, 'license_class', { maxLength: 40, pattern: /^[A-Z_]+$/ }) : null;
  return runtimes.filter((entry) => {
    if (system && !entry.supported_systems.some((platform) => String(platform).toLowerCase().includes(system.toLowerCase()))) return false;
    if (adapterStatus && entry.adapter.status !== adapterStatus) return false;
    if (licenseClass && entry.license.classification !== licenseClass) return false;
    return true;
  });
}

function compatibilitySummary(catalog) {
  return {
    schema_version: '1.0.0',
    generated_at: catalog.generated_at,
    source_manifest: catalog.source_manifest,
    counts: catalog.counts,
    runtimes: catalog.runtimes.map((runtime) => ({
      runtime_id: runtime.runtime_id,
      display_name: runtime.display_name,
      supported_systems: runtime.supported_systems,
      build_status: runtime.verification?.build_status || 'NOT_PROBED',
      runtime_verified_platforms: runtime.verification?.runtime_verified_platforms || [],
      build_verified: runtime.verification?.build_status === 'PASSED',
      runtime_verified: (runtime.verification?.runtime_verified_platforms || []).length > 0,
      functionally_verified: Boolean(runtime.verification?.functionally_verified),
      adapter_status: runtime.adapter.status,
      adapter_implemented: Boolean(runtime.adapter.implemented),
      browser_adapter_implemented: Boolean(runtime.adapter.browser_implemented),
      license_identifier: runtime.license.identifier,
      license_classification: runtime.license.classification,
      limitations: runtime.known_limitations || [],
      evidence: runtime.evidence || {},
    })),
  };
}

export function createRuntimeServer({ catalog, manager, auth, platformStrategies = null, rateLimiter = null, corsOrigin = null, logger = console } = {}) {
  if (!catalog || !Array.isArray(catalog.runtimes)) throw new Error('createRuntimeServer requires generated catalog.');
  if (!manager) throw new Error('createRuntimeServer requires a RuntimeLifecycleManager.');
  if (!auth) throw new Error('createRuntimeServer requires auth.');
  const limiter = rateLimiter || createRateLimiter();
  const audit = (action, actor, result, detail = {}) => manager.audit(action, actor, result, detail).catch(() => {});

  const server = http.createServer(async (request, response) => {
    const requestId = randomUUID();
    const started = Date.now();
    const url = new URL(request.url || '/', 'http://127.0.0.1');
    let actor = 'anonymous';
    let route = url.pathname;
    try {
      if (corsOrigin) {
        response.setHeader('Access-Control-Allow-Origin', corsOrigin);
        response.setHeader('Vary', 'Origin');
      }
      const requiredMethod = ROUTE_METHODS.get(route);
      if (!requiredMethod) {
        jsonResponse(response, 404, errorPayload('ROUTE_NOT_FOUND', 'Runtime API route was not found.', requestId), requestId);
        return;
      }
      if (request.method !== requiredMethod) {
        response.setHeader('Allow', requiredMethod);
        jsonResponse(response, 405, errorPayload('METHOD_NOT_ALLOWED', `Use ${requiredMethod} for this route.`, requestId), requestId);
        return;
      }

      const identity = auth.authenticate(request.headers.authorization);
      if (route !== ROUTES.health) {
        if (!identity.ok) {
          await audit(`${request.method} ${route}`, actor, 'unauthorized', { request_id: requestId, code: identity.code });
          jsonResponse(response, identity.statusCode || 401, errorPayload(identity.code, 'A valid bearer token is required.', requestId), requestId);
          return;
        }
        actor = identity.actor;
        const requiredScope = requiredMethod === 'GET' || route === ROUTES.resolve ? AUTH_SCOPES.READ : AUTH_SCOPES.WRITE;
        if (!auth.authorize(identity, requiredScope)) {
          await audit(`${request.method} ${route}`, actor, 'forbidden', { request_id: requestId, required_scope: requiredScope });
          jsonResponse(response, 403, errorPayload('INSUFFICIENT_SCOPE', `Token lacks ${requiredScope} scope.`, requestId), requestId);
          return;
        }
      }
      const rate = limiter.check(actor);
      if (!rate.allowed) {
        response.setHeader('Retry-After', String(Math.max(1, Math.ceil((rate.resetAt - Date.now()) / 1000))));
        await audit(`${request.method} ${route}`, actor, 'rate_limited', { request_id: requestId });
        jsonResponse(response, 429, errorPayload('RATE_LIMITED', 'Runtime API rate limit exceeded.', requestId), requestId);
        return;
      }

      const query = parseQuery(url);
      if (route === ROUTES.health) {
        const health = await manager.health();
        jsonResponse(response, 200, { ok: true, request_id: requestId, ...health }, requestId);
      } else if (route === ROUTES.catalog) {
        const filtered = filterCatalogEntries(catalog.runtimes, query);
        jsonResponse(response, 200, {
          ok: true,
          request_id: requestId,
          schema_version: catalog.schema_version,
          generated_at: catalog.generated_at,
          source_manifest: catalog.source_manifest,
          counts: { ...catalog.counts, returned: filtered.length },
          runtimes: filtered,
        }, requestId);
      } else if (route === ROUTES.platforms) {
        jsonResponse(response, 200, {
          ok: true,
          request_id: requestId,
          schema_version: '1.0.0',
          generated_at: catalog.generated_at,
          platform_strategies: platformStrategies,
          catalog_runtime_count: catalog.runtimes.length,
          note: 'Platform strategies are honest capability statements. Only Linux x64 has a runtime-verified native adapter in this vertical slice.',
        }, requestId);
      } else if (route === ROUTES.compatibility) {
        jsonResponse(response, 200, { ok: true, request_id: requestId, ...compatibilitySummary(catalog) }, requestId);
      } else if (route === ROUTES.resolve) {
        const body = await readJsonBody(request);
        assertAllowedKeys(body, ['system', 'environment', 'requirements'], 'resolve request');
        const environment = normalizeRequestBodyEnvironment(body.environment);
        if (!environment) throw new RuntimeSecurityError('MISSING_ENVIRONMENT', 'environment is required.');
        const resolution = resolveRuntime({
          catalog,
          request: { system: body.system, environment, requirements: normalizeRequirements(body.requirements) },
        });
        jsonResponse(response, 200, { ok: true, request_id: requestId, ...resolution }, requestId);
      } else if (route === ROUTES.install) {
        const body = await readJsonBody(request);
        assertAllowedKeys(body, ['runtime_id'], 'install request');
        const runtimeId = assertSafeId(optionalString(body.runtime_id, 'runtime_id', { required: true }), 'runtime_id');
        const result = await manager.install(runtimeId, actor);
        jsonResponse(response, 200, { ok: true, request_id: requestId, install: result }, requestId);
      } else if (route === ROUTES.launch) {
        const body = await readJsonBody(request);
        assertAllowedKeys(body, ['runtime_id', 'user_id', 'game_id', 'game_file', 'input_profile', 'client_environment'], 'launch request');
        const runtimeId = assertSafeId(optionalString(body.runtime_id, 'runtime_id', { required: true }), 'runtime_id');
        const userId = assertSafeId(optionalString(body.user_id, 'user_id', { required: true }), 'user_id');
        const gameId = assertSafeId(optionalString(body.game_id, 'game_id', { required: true }), 'game_id');
        const gameFile = assertSafeRelativePath(optionalString(body.game_file, 'game_file', { required: true }), 'game_file');
        const inputProfile = normalizeInputProfileBody(body.input_profile);
        const clientEnvironment = normalizeRequestBodyEnvironment(body.client_environment);
        const session = await manager.createSession({ runtimeId, userId, gameId, gameFile, inputProfile, clientEnvironment, actor });
        jsonResponse(response, 201, { ok: true, request_id: requestId, session }, requestId);
      } else if (route === ROUTES.pause) {
        const body = await readJsonBody(request);
        assertAllowedKeys(body, ['session_id'], 'pause request');
        const sessionId = assertSafeId(optionalString(body.session_id, 'session_id', { required: true }), 'session_id');
        jsonResponse(response, 200, { ok: true, request_id: requestId, ...(await manager.pause(sessionId, actor)) }, requestId);
      } else if (route === ROUTES.resume) {
        const body = await readJsonBody(request);
        assertAllowedKeys(body, ['session_id'], 'resume request');
        const sessionId = assertSafeId(optionalString(body.session_id, 'session_id', { required: true }), 'session_id');
        jsonResponse(response, 200, { ok: true, request_id: requestId, ...(await manager.resume(sessionId, actor)) }, requestId);
      } else if (route === ROUTES.stop) {
        const body = await readJsonBody(request);
        assertAllowedKeys(body, ['session_id'], 'stop request');
        const sessionId = assertSafeId(optionalString(body.session_id, 'session_id', { required: true }), 'session_id');
        jsonResponse(response, 200, { ok: true, request_id: requestId, ...(await manager.stop(sessionId, actor)) }, requestId);
      } else if (route === ROUTES.reset) {
        const body = await readJsonBody(request);
        assertAllowedKeys(body, ['session_id'], 'reset request');
        const sessionId = assertSafeId(optionalString(body.session_id, 'session_id', { required: true }), 'session_id');
        jsonResponse(response, 200, { ok: true, request_id: requestId, ...(await manager.reset(sessionId, actor)) }, requestId);
      } else if (route === ROUTES.saveState) {
        const body = await readJsonBody(request);
        assertAllowedKeys(body, ['session_id', 'slot'], 'save-state request');
        const sessionId = assertSafeId(optionalString(body.session_id, 'session_id', { required: true }), 'session_id');
        const slot = optionalString(body.slot, 'slot', { maxLength: 32, pattern: /^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/ }) || 'slot-1';
        jsonResponse(response, 201, { ok: true, request_id: requestId, ...(await manager.saveState(sessionId, { slot, actor })) }, requestId);
      } else if (route === ROUTES.loadState) {
        const body = await readJsonBody(request);
        assertAllowedKeys(body, ['session_id', 'slot'], 'load-state request');
        const sessionId = assertSafeId(optionalString(body.session_id, 'session_id', { required: true }), 'session_id');
        const slot = optionalString(body.slot, 'slot', { maxLength: 32, pattern: /^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/ }) || 'slot-1';
        jsonResponse(response, 200, { ok: true, request_id: requestId, ...(await manager.loadState(sessionId, { slot, actor })) }, requestId);
      } else if (route === ROUTES.status) {
        const sessionId = query.session_id ? assertSafeId(optionalString(query.session_id, 'session_id', { required: true }), 'session_id') : null;
        jsonResponse(response, 200, { ok: true, request_id: requestId, ...(await manager.status(sessionId)) }, requestId);
      }
    } catch (error) {
      const statusCode = Number(error.statusCode) || (error.name === 'CompatibilityResolverError' ? 400 : (error.code === 'INVALID_BODY' || error.code === 'UNKNOWN_FIELD' ? 400 : 500));
      const code = error.code || 'INTERNAL_ERROR';
      const message = statusCode >= 500 && code === 'INTERNAL_ERROR' ? 'Unexpected runtime API error.' : error.message;
      logger.error?.(`[runtime-api] ${requestId} ${code}: ${error.message}`);
      await audit(`${request.method} ${route}`, actor, 'error', { request_id: requestId, code, status: statusCode });
      if (!response.headersSent) jsonResponse(response, statusCode, errorPayload(code, message, requestId), requestId);
    } finally {
      await audit(`${request.method} ${route}`, actor, 'request_complete', {
        request_id: requestId,
        method: request.method,
        route,
        duration_ms: Date.now() - started,
      });
    }
  });

  server.timeout = 120000;
  server.headersTimeout = 30000;
  server.requestTimeout = 120000;
  return {
    server,
    compatibilitySummary: () => compatibilitySummary(catalog),
  };
}

async function startFromEnvironment() {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
  const catalogPath = process.env.AIGAMERIA_RUNTIME_CATALOG_PATH || path.join(root, 'runtime/catalog/runtime-catalog.json');
  const platformPath = process.env.AIGAMERIA_PLATFORM_STRATEGIES_PATH || path.join(root, 'runtime/config/platform-strategies.json');
  const dataDir = process.env.AIGAMERIA_RUNTIME_DATA_DIR || path.join(root, 'runtime/state');
  const gamesDir = process.env.AIGAMERIA_RUNTIME_GAMES_DIR || path.join(root, 'runtime/data/games');
  const hostPath = process.env.AIGAMERIA_RUNTIME_HOST_PATH || path.join(root, 'runtime/.build/libretro-host');
  const corePath = process.env.AIGAMERIA_RUNTIME_CORE_PATH || path.join(root, 'runtime/.build/cores/fceumm_libretro.so');
  const registry = await loadRuntimeCatalog(catalogPath);
  const platformStrategies = JSON.parse(await fs.readFile(platformPath, 'utf8'));
  const manager = new RuntimeLifecycleManager({
    catalog: registry.catalog,
    dataDir,
    gamesDir,
    hostPath,
    coreArtifactPath: corePath,
    maxSessions: Number(process.env.AIGAMERIA_RUNTIME_MAX_SESSIONS || 2),
  });
  const auth = createRuntimeAuth({
    adminToken: process.env.AIGAMERIA_RUNTIME_TOKEN,
    readToken: process.env.AIGAMERIA_RUNTIME_READ_TOKEN,
  });
  await manager.init();
  const port = Number(process.env.PORT || process.env.AIGAMERIA_RUNTIME_PORT || 8787);
  const host = process.env.AIGAMERIA_RUNTIME_HOST || '127.0.0.1';
  const { server } = createRuntimeServer({ catalog: registry.catalog, manager, auth, platformStrategies, corsOrigin: process.env.AIGAMERIA_RUNTIME_CORS_ORIGIN || null });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolve);
  });
  const address = server.address();
  console.log(JSON.stringify({
    service: 'aigameria-universal-runtime-api',
    started: true,
    host: address.address,
    port: address.port,
    runtime_count: registry.count,
    auth_required: true,
    health_endpoint: ROUTES.health,
  }));
  const shutdown = async (signal) => {
    console.log(JSON.stringify({ service: 'aigameria-universal-runtime-api', shutdown: signal }));
    await new Promise((resolve) => server.close(resolve));
    await manager.shutdownAll('server');
    process.exit(0);
  };
  process.on('SIGTERM', () => { shutdown('SIGTERM').catch(() => process.exit(1)); });
  process.on('SIGINT', () => { shutdown('SIGINT').catch(() => process.exit(1)); });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  startFromEnvironment().catch((error) => {
    console.error('[runtime-api] failed to start:', error);
    process.exit(1);
  });
}
