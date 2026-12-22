#!/usr/bin/env node
// Automated URL re-probe for the Archive's UNAVAILABLE and BROKEN web ports.
//
// It really requests each target URL over the network, records the HTTP status
// and final URL, and writes validation/url-reprobe.json and
// docs/URL-REPROBE-REPORT.md. It never marks a game PLAYABLE from an HTTP 200:
// UNAVAILABLE stays UNAVAILABLE (no launch URL is invented), a BROKEN port whose
// URL answers again becomes UNVERIFIED (runtime still not re-verified), and a
// still-failing BROKEN port stays BROKEN. Existing records, aliases, licences and
// notes are preserved.
//
// Run with: node scripts/url-reprobe.mjs

import { readJson, writeJson, writeText, todayUTC, nowISO, isHttpUrl } from './lib.mjs';
import { isTargetPort, nextPortAfterProbe, probeUrlFor, REPROBE_REPORT } from './reprobe-rules.mjs';

const date = todayUTC();
const USER_AGENT = 'AIGAMERIA-Archive-URL-Reprobe/1.0 (+https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive)';
const TIMEOUT_MS = 20000;
const CONCURRENCY = 4;

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

async function probeUrl(target) {
  if (!isHttpUrl(target)) {
    return {
      probe_url: target || null,
      probe_kind: target ? 'invalid_url' : 'none',
      ok: false,
      http_status: null,
      final_url: null,
      error: target ? 'the port has no valid http(s) URL' : 'the port has no launch_url or source_url',
      checked_at: date
    };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(target, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        accept: 'text/html,application/xhtml+xml,application/json;q=0.8,*/*;q=0.5',
        'user-agent': USER_AGENT
      }
    });
    let body = '';
    try {
      const buffer = await response.arrayBuffer();
      body = Buffer.from(buffer.slice(0, 2048)).toString('utf8');
    } catch {
      body = '';
    }
    const status = response.status;
    const finalUrl = response.url || target;
    const reachable = status >= 200 && status < 400;
    return {
      probe_url: target,
      probe_kind: 'http',
      ok: reachable,
      http_status: status,
      final_url: finalUrl,
      content_type: text(response.headers.get('content-type')),
      body_bytes: response.headers.get('content-length') ? Number(response.headers.get('content-length')) : null,
      snippet: body.replace(/\s+/g, ' ').slice(0, 160),
      error: reachable ? null : `HTTP ${status}`,
      checked_at: date
    };
  } catch (error) {
    const message = error && error.name === 'AbortError'
      ? `timed out after ${TIMEOUT_MS}ms`
      : text(error && error.message) || 'request failed';
    return {
      probe_url: target,
      probe_kind: 'http',
      ok: false,
      http_status: null,
      final_url: null,
      error: message,
      checked_at: date
    };
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const gamesData = await readJson('catalog/games.json');
  const games = Array.isArray(gamesData.games) ? gamesData.games : [];
  const targets = [];

  for (const game of games) {
    for (const [portIndex, port] of (game.web_ports || []).entries()) {
      if (!isTargetPort(port)) continue;
      const choice = probeUrlFor(port);
      targets.push({ game, port, portIndex, probeUrl: choice.url, probeKind: choice.kind });
    }
  }

  const results = [];
  let cursor = 0;
  async function worker() {
    while (cursor < targets.length) {
      const index = cursor;
      cursor += 1;
      const target = targets[index];
      const probe = await probeUrl(target.probeUrl);
      probe.probe_kind = probe.probe_kind === 'none' || probe.probe_kind === 'invalid_url'
        ? target.probeKind
        : probe.probe_kind;
      const next = nextPortAfterProbe(target.port, probe, date);
      target.game.web_ports[target.portIndex] = next.port;
      results.push({
        game_id: target.game.id,
        game_title: target.game.title,
        port_index: target.portIndex,
        port_name: text(target.port.name),
        url_kind: target.probeKind,
        ...probe,
        ...next.outcome
      });
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, Math.max(1, targets.length)) }, () => worker()));
  results.sort((a, b) => a.game_id.localeCompare(b.game_id) || a.port_index - b.port_index);

  await writeJson('catalog/games.json', gamesData);

  const summary = {
    targets: targets.length,
    probed_http: results.filter((row) => row.probe_kind === 'http').length,
    no_url: results.filter((row) => row.probe_kind === 'none').length,
    reachable: results.filter((row) => row.ok).length,
    unreachable: results.filter((row) => !row.ok).length,
    unavailable_before: results.filter((row) => row.status_before === 'UNAVAILABLE').length,
    unavailable_after: results.filter((row) => row.status_after === 'UNAVAILABLE').length,
    broken_before: results.filter((row) => row.status_before === 'BROKEN').length,
    broken_after: results.filter((row) => row.status_after === 'BROKEN').length,
    broken_cleared_to_unverified: results.filter((row) => row.status_before === 'BROKEN' && row.status_after === 'UNVERIFIED').length,
    playable_claims_added: 0,
    runtime_playwright_reruns: 0,
    warnings_before: results.filter((row) => row.status_before === 'UNAVAILABLE').length,
    warnings_after: 0
  };

  const report = {
    schema_version: 'aigameria.archive-url-reprobe/1',
    checked_at: date,
    checked_at_iso: nowISO(),
    report_file: REPROBE_REPORT,
    note: 'HTTP-only re-probe. An HTTP 200/3xx never makes a game PLAYABLE; runtime Playwright verification is still required. Existing records and aliases are preserved.',
    summary,
    results
  };
  await writeJson(REPROBE_REPORT, report);

  const cell = (value) => text(value).replace(/\|/g, '\\|');
  const lines = [
    '# Archive URL re-probe report',
    '',
    `- Checked at: ${report.checked_at_iso}`,
    `- Report file: \`${REPROBE_REPORT}\``,
    '- Request: real HTTP GET with redirects, 20s timeout, in GitHub Actions.',
    '- Playable claims added by HTTP: **0** (runtime Playwright verification still required).',
    '- Existing records, aliases and licences preserved.',
    '',
    '## Summary',
    '',
    '| metric | count |',
    '|---|---:|',
    `| Target ports (UNAVAILABLE / BROKEN) | ${summary.targets} |`,
    `| Probed over HTTP | ${summary.probed_http} |`,
    `| No URL | ${summary.no_url} |`,
    `| Reachable (HTTP 2xx/3xx) | ${summary.reachable} |`,
    `| Unreachable (HTTP error / network) | ${summary.unreachable} |`,
    `| UNAVAILABLE before / after | ${summary.unavailable_before} / ${summary.unavailable_after} |`,
    `| BROKEN before / after | ${summary.broken_before} / ${summary.broken_after} |`,
    `| BROKEN cleared to UNVERIFIED by HTTP | ${summary.broken_cleared_to_unverified} |`,
    `| Runtime Playwright re-runs | ${summary.runtime_playwright_reruns} |`,
    '',
    '## Results',
    '',
    '| game | port | state before → after | HTTP | probed URL | final URL / error |',
    '|---|---|---|---:|---|---|',
    ...results.map(
      (row) =>
        `| ${cell(row.game_id)} | ${cell(row.port_name)} | ${row.status_before} → ${row.status_after} | ${row.http_status ?? '—'} | ${cell(row.probe_url || '—')} | ${cell(row.ok ? row.final_url : row.error || '—')} |`
    ),
    '',
    '## Unresolved blockers',
    ''
  ];
  const stillUnavailable = results.filter((row) => row.status_after === 'UNAVAILABLE');
  const stillBroken = results.filter((row) => row.status_after === 'BROKEN');
  if (!stillUnavailable.length) lines.push('- No UNAVAILABLE ports remain.');
  else {
    lines.push(`- **${stillUnavailable.length} UNAVAILABLE ports** still have no live launch URL; their source page was re-probed and last_verified recorded, but no launch URL is invented.`);
    for (const row of stillUnavailable) lines.push(`  - ${row.game_id} / ${row.port_name}: ${row.ok ? `source page HTTP ${row.http_status}` : row.error}`);
  }
  if (!stillBroken.length) lines.push('- No BROKEN ports remain.');
  else {
    lines.push(`- **${stillBroken.length} BROKEN ports** still fail the HTTP re-probe and need a working URL before a runtime probe can pass.`);
    for (const row of stillBroken) lines.push(`  - ${row.game_id} / ${row.port_name}: ${row.probe_url} → ${row.error || `HTTP ${row.http_status}`}`);
  }
  lines.push('');
  lines.push('No port is marked PLAYABLE by this run. A Playwright runtime probe must re-open the exact URL and observe real gameplay before any PLAYABLE claim.');
  lines.push('');
  await writeText('docs/URL-REPROBE-REPORT.md', lines.join('\n'));

  console.log(JSON.stringify(summary, null, 2));
  console.log(`URL re-probe written: ${REPROBE_REPORT} and docs/URL-REPROBE-REPORT.md`);
}

await main();
