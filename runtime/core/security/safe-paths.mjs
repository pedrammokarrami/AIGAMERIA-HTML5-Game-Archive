import path from 'node:path';

export class RuntimeSecurityError extends Error {
  constructor(code, message, statusCode = 400) {
    super(message);
    this.name = 'RuntimeSecurityError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export const SAFE_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
export const SAFE_SEGMENT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;

export function assertSafeId(value, label = 'id') {
  if (typeof value !== 'string' || !SAFE_ID_PATTERN.test(value) || value === '.' || value === '..') {
    throw new RuntimeSecurityError('INVALID_ID', `${label} must match ${SAFE_ID_PATTERN} and be 1-64 safe characters.`);
  }
  return value;
}

export function assertSafeRelativePath(value, label = 'path') {
  if (typeof value !== 'string' || value.length === 0 || value.length > 256) {
    throw new RuntimeSecurityError('INVALID_PATH', `${label} must be a non-empty relative path under 256 characters.`);
  }
  if (value.includes('\0') || value.includes('\\') || path.isAbsolute(value)) {
    throw new RuntimeSecurityError('UNSAFE_PATH', `${label} must be a safe relative POSIX path.`);
  }
  const segments = value.split('/');
  if (segments.some((segment) => !segment || segment === '.' || segment === '..' || !SAFE_SEGMENT_PATTERN.test(segment))) {
    throw new RuntimeSecurityError('UNSAFE_PATH', `${label} contains an unsafe or unsupported path segment.`);
  }
  return value;
}

export function resolveInside(baseDirectory, ...relativeParts) {
  const base = path.resolve(baseDirectory);
  const target = path.resolve(base, ...relativeParts);
  if (target !== base && !target.startsWith(`${base}${path.sep}`)) {
    throw new RuntimeSecurityError('PATH_ESCAPE', 'Resolved path escapes the configured safe directory.');
  }
  return target;
}

export function isInside(baseDirectory, target) {
  const base = path.resolve(baseDirectory);
  const resolved = path.resolve(target);
  return resolved === base || resolved.startsWith(`${base}${path.sep}`);
}

export function sanitizeJsonValue(value, depth = 0) {
  if (depth > 8) throw new RuntimeSecurityError('INPUT_TOO_DEEP', 'JSON input is nested too deeply.');
  if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return value;
  if (Array.isArray(value)) {
    if (value.length > 1000) throw new RuntimeSecurityError('INPUT_TOO_LARGE', 'JSON array is too large.');
    return value.map((item) => sanitizeJsonValue(item, depth + 1));
  }
  if (typeof value === 'object') {
    const result = Object.create(null);
    const keys = Object.keys(value);
    if (keys.length > 200) throw new RuntimeSecurityError('INPUT_TOO_LARGE', 'JSON object has too many keys.');
    for (const key of keys) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        throw new RuntimeSecurityError('UNSAFE_JSON_KEY', `JSON key "${key}" is not allowed.`);
      }
      result[key] = sanitizeJsonValue(value[key], depth + 1);
    }
    return result;
  }
  throw new RuntimeSecurityError('INVALID_JSON_VALUE', 'Unsupported JSON value type.');
}

export function assertAllowedKeys(object, allowedKeys, label = 'request') {
  if (!object || typeof object !== 'object' || Array.isArray(object)) {
    throw new RuntimeSecurityError('INVALID_BODY', `${label} must be a JSON object.`);
  }
  const allowed = new Set(allowedKeys);
  for (const key of Object.keys(object)) {
    if (!allowed.has(key)) {
      throw new RuntimeSecurityError('UNKNOWN_FIELD', `Unknown field "${key}" in ${label}.`);
    }
  }
  return object;
}

export function optionalString(value, label, { maxLength = 128, pattern = null, required = false } = {}) {
  if (value === undefined || value === null) {
    if (required) throw new RuntimeSecurityError('MISSING_FIELD', `${label} is required.`);
    return null;
  }
  if (typeof value !== 'string' || value.length === 0 || value.length > maxLength) {
    throw new RuntimeSecurityError('INVALID_FIELD', `${label} must be a 1-${maxLength} character string.`);
  }
  if (value.includes('\0') || (pattern && !pattern.test(value))) {
    throw new RuntimeSecurityError('INVALID_FIELD', `${label} has an invalid format.`);
  }
  return value;
}
