import { timingSafeEqual } from 'node:crypto';

export const AUTH_SCOPES = Object.freeze({
  READ: 'runtime:read',
  WRITE: 'runtime:write',
});

function safeEqual(left, right) {
  const a = Buffer.from(String(left || ''), 'utf8');
  const b = Buffer.from(String(right || ''), 'utf8');
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function createRuntimeAuth({ adminToken, readToken } = {}) {
  const tokens = [];
  if (adminToken) tokens.push({ actor: 'admin', token: adminToken, scopes: new Set([AUTH_SCOPES.READ, AUTH_SCOPES.WRITE]) });
  if (readToken) tokens.push({ actor: 'reader', token: readToken, scopes: new Set([AUTH_SCOPES.READ]) });
  if (tokens.length === 0) {
    throw new Error('Runtime API requires AIGAMERIA_RUNTIME_TOKEN (or an explicit test read token).');
  }

  return {
    configured: true,
    requiresAuth: true,
    authenticate(headerValue) {
      if (typeof headerValue !== 'string') return { ok: false, code: 'MISSING_AUTHORIZATION', statusCode: 401 };
      const match = /^Bearer ([A-Za-z0-9._~+/=-]{8,256})$/.exec(headerValue.trim());
      if (!match) return { ok: false, code: 'INVALID_AUTHORIZATION', statusCode: 401 };
      const supplied = match[1];
      for (const entry of tokens) {
        if (safeEqual(entry.token, supplied)) {
          return { ok: true, actor: entry.actor, scopes: [...entry.scopes] };
        }
      }
      return { ok: false, code: 'INVALID_TOKEN', statusCode: 401 };
    },
    authorize(identity, requiredScope) {
      if (!identity?.ok) return false;
      if (requiredScope === AUTH_SCOPES.READ) return identity.scopes.includes(AUTH_SCOPES.READ);
      return identity.scopes.includes(requiredScope);
    },
  };
}

export function createRateLimiter({ windowMs = 60000, maxRequests = 120 } = {}) {
  const buckets = new Map();
  return {
    check(key) {
      const now = Date.now();
      const current = buckets.get(key);
      if (!current || now - current.startedAt >= windowMs) {
        buckets.set(key, { startedAt: now, count: 1 });
        return { allowed: true, remaining: maxRequests - 1, resetAt: now + windowMs };
      }
      if (current.count >= maxRequests) {
        return { allowed: false, remaining: 0, resetAt: current.startedAt + windowMs };
      }
      current.count += 1;
      return { allowed: true, remaining: maxRequests - current.count, resetAt: current.startedAt + windowMs };
    },
  };
}
