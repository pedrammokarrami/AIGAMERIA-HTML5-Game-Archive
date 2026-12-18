import test from 'node:test';
import assert from 'node:assert/strict';
import { validateArchiveEntries, validateArchiveExtractionPlan } from '../core/security/archive-guard.mjs';
import { assertSafeId, assertSafeRelativePath, resolveInside, sanitizeJsonValue, isInside } from '../core/security/safe-paths.mjs';
import { createRuntimeAuth, createRateLimiter, AUTH_SCOPES } from '../core/security/auth.mjs';

test('archive guard rejects traversal, absolute paths, symlinks and duplicate members', () => {
  assert.equal(validateArchiveEntries([
    { name: 'docs/readme.txt', type: 'file', size: 10 },
    { name: 'src', type: 'directory' },
    { name: 'src/main.c', type: 'file', size: 20 },
  ]).safe, true);

  assert.throws(() => validateArchiveEntries([{ name: '../evil', type: 'file', size: 1 }]), /parent|unsafe/i);
  assert.throws(() => validateArchiveEntries([{ name: '/etc/passwd', type: 'file', size: 1 }]), /unsafe|relative/i);
  assert.throws(() => validateArchiveEntries([{ name: 'a/../../b', type: 'file', size: 1 }]), /unsafe|parent/i);
  assert.throws(() => validateArchiveEntries([{ name: 'link', type: 'symlink', size: 10 }]), /link\/special/i);
  assert.throws(() => validateArchiveEntries([
    { name: 'a.txt', type: 'file', size: 1 },
    { name: 'a.txt', type: 'file', size: 1 },
  ]), /duplicate/i);
  assert.throws(() => validateArchiveEntries([
    { name: 'a.txt', type: 'file', size: 10 },
    { name: 'b.txt', type: 'file', size: 10 },
  ], { compressedBytes: 1, maxCompressionRatio: 5 }), /compression ratio/i);
  const plan = validateArchiveExtractionPlan([{ name: 'a/b.txt', type: 'file', size: 10 }], '/tmp/runtime-sandbox');
  assert.equal(plan.plan[0].path, '/tmp/runtime-sandbox/a/b.txt');
});

test('safe path helpers reject traversal and prototype-polluting JSON keys', () => {
  assert.equal(assertSafeId('runtime-user_1', 'user_id'), 'runtime-user_1');
  assert.throws(() => assertSafeId('../bad', 'user_id'), /must match|safe characters|invalid/i);
  assert.equal(assertSafeRelativePath('folder/rom.nes', 'game_file'), 'folder/rom.nes');
  assert.throws(() => assertSafeRelativePath('/etc/passwd', 'game_file'), /unsafe|safe relative/i);
  assert.throws(() => assertSafeRelativePath('a/../../passwd', 'game_file'), /unsafe|safe relative/i);
  assert.equal(isInside('/tmp/base', '/tmp/base/save/state.bin'), true);
  assert.equal(isInside('/tmp/base', '/tmp/base-evil/state.bin'), false);
  assert.equal(resolveInside('/tmp/base', 'user', 'game'), '/tmp/base/user/game');
  assert.throws(() => resolveInside('/tmp/base', '..', 'escape'), /escapes/i);
  assert.throws(() => sanitizeJsonValue(JSON.parse('{"__proto__":{"polluted":true}}')), /not allowed/i);
  assert.throws(() => sanitizeJsonValue({ constructor: { x: 1 } }), /not allowed/i);
});

test('bearer auth enforces read/write scopes and rate limiting', () => {
  const auth = createRuntimeAuth({ adminToken: 'admin-token-1234567890', readToken: 'read-token-1234567890' });
  const read = auth.authenticate('Bearer read-token-1234567890');
  assert.equal(read.ok, true);
  assert.equal(auth.authorize(read, AUTH_SCOPES.READ), true);
  assert.equal(auth.authorize(read, AUTH_SCOPES.WRITE), false);
  const admin = auth.authenticate('Bearer admin-token-1234567890');
  assert.equal(admin.ok, true);
  assert.equal(auth.authorize(admin, AUTH_SCOPES.WRITE), true);
  assert.equal(auth.authenticate('Bearer wrong-token-1234567890').ok, false);
  assert.equal(auth.authenticate('Basic abcdefgh').ok, false);
  const limiter = createRateLimiter({ windowMs: 1000, maxRequests: 2 });
  assert.equal(limiter.check('admin').allowed, true);
  assert.equal(limiter.check('admin').allowed, true);
  assert.equal(limiter.check('admin').allowed, false);
});
