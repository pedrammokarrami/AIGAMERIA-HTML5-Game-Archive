import test from 'node:test';
import assert from 'node:assert/strict';
import { isTargetPort, probeUrlFor, nextPortAfterProbe, REPROBE_REPORT } from '../scripts/reprobe-rules.mjs';

const basePort = {
  name: 'Source page',
  source_url: 'https://example.org/game',
  launch_url: null,
  license: 'UNVERIFIED',
  legal_status: 'UNVERIFIED',
  verification_status: 'UNAVAILABLE',
  last_verified: null,
  known_issues: [],
  test_report: null,
  notes: ['Imported from INXANITY Games']
};

test('targets are UNAVAILABLE and BROKEN ports only', () => {
  assert.equal(isTargetPort({ verification_status: 'UNAVAILABLE' }), true);
  assert.equal(isTargetPort({ verification_status: 'BROKEN' }), true);
  assert.equal(isTargetPort({ verification_status: 'PLAYABLE' }), false);
  assert.equal(isTargetPort({ verification_status: 'UNVERIFIED' }), false);
  assert.equal(isTargetPort(null), false);
});

test('probe URL prefers launch_url and never invents one', () => {
  assert.deepEqual(probeUrlFor({ launch_url: 'https://a.test/', source_url: 'https://b.test/' }), {
    url: 'https://a.test/',
    kind: 'launch_url'
  });
  assert.deepEqual(probeUrlFor(basePort), { url: 'https://example.org/game', kind: 'source_url' });
  assert.deepEqual(probeUrlFor({ launch_url: null, source_url: '' }), { url: null, kind: 'none' });
});

test('HTTP 200 on UNAVAILABLE stays UNAVAILABLE and never becomes PLAYABLE', () => {
  const result = nextPortAfterProbe(basePort, {
    ok: true,
    http_status: 200,
    probe_url: 'https://example.org/game',
    final_url: 'https://example.org/game'
  }, '2026-12-22');
  assert.equal(result.port.verification_status, 'UNAVAILABLE');
  assert.equal(result.port.launch_url, null);
  assert.equal(result.port.last_verified, '2026-12-22');
  assert.equal(result.port.test_report, REPROBE_REPORT);
  assert.equal(result.port.license, 'UNVERIFIED');
  assert.deepEqual(result.port.notes, ['Imported from INXANITY Games']);
  assert.match(result.port.known_issues[0], /HTTP 200/);
  assert.equal(result.outcome.runtime_verification, 'not_run_http_only');
  assert.equal(result.outcome.status_after, 'UNAVAILABLE');
});

test('BROKEN whose URL answers again becomes UNVERIFIED, not PLAYABLE', () => {
  const broken = { ...basePort, launch_url: 'https://example.org/game', verification_status: 'BROKEN' };
  const result = nextPortAfterProbe(broken, {
    ok: true,
    http_status: 200,
    probe_url: 'https://example.org/game',
    final_url: 'https://example.org/game/'
  }, '2026-12-22');
  assert.equal(result.port.verification_status, 'UNVERIFIED');
  assert.equal(result.port.last_verified, '2026-12-22');
  assert.equal(result.outcome.status_after, 'UNVERIFIED');
  assert.notEqual(result.outcome.status_after, 'PLAYABLE');
  assert.match(result.port.known_issues[0], /final URL https:\/\/example\.org\/game\//);
});

test('BROKEN whose URL still fails stays BROKEN with its last_verified and HTTP status', () => {
  const broken = { ...basePort, launch_url: 'https://example.org/game', verification_status: 'BROKEN' };
  const result = nextPortAfterProbe(broken, {
    ok: false,
    http_status: 404,
    probe_url: 'https://example.org/game',
    final_url: 'https://example.org/game',
    error: 'HTTP 404'
  }, '2026-12-22');
  assert.equal(result.port.verification_status, 'BROKEN');
  assert.equal(result.port.last_verified, '2026-12-22');
  assert.match(result.port.known_issues[0], /HTTP 404/);
});
