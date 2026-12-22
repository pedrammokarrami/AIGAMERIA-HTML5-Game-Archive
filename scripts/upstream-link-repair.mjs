#!/usr/bin/env node
// Verify and apply a renamed upstream repository/homepage for an Archive web
// port, then classify every remaining UNAVAILABLE port from its real source page.
// It never invents a URL and never marks a game PLAYABLE from HTTP 200 alone.

import { readJson, writeJson, writeText, todayUTC, nowISO, isHttpUrl } from './lib.mjs';

const date = todayUTC();
const USER_AGENT = 'AIGAMERIA-Archive-Upstream-Repair/1.0 (+https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive)';
const TIMEOUT_MS = 20000;

const REPLACEMENTS = [
  {
    game_id: 'darkwood',
    old_url: 'https://prismarinecomplexity.github.io/Darkwood-Port/',
    repository: 'prismarinecomplexity/Darkwood-Web-Port',
    reason: 'The same author renamed the public repository from Darkwood-Port to Darkwood-Web-Port; GitHub API reports the new homepage.'
  }
];

function text(value) {
  return value === null || value === undefined ? '' : String(value).trim();
}

async function fetchChecked(url, accept) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        accept: accept || 'text/html,application/xhtml+xml,application/json;q=0.8,*/*;q=0.5',
        'user-agent': USER_AGENT
      }
    });
    const contentType = text(response.headers.get('content-type'));
    let body = '';
    try {
      const buffer = await response.arrayBuffer();
      body = Buffer.from(buffer.slice(0, 20000)).toString('utf8');
    } catch {
      body = '';
    }
    return {
      ok: response.status >= 200 && response.status < 300,
      http_status: response.status,
      final_url: response.url || url,
      content_type: contentType,
      body,
      error: null
    };
  } catch (error) {
    return {
      ok: false,
      http_status: null,
      final_url: null,
      content_type: '',
      body: '',
      error: error && error.name === 'AbortError'
        ? `timed out after ${TIMEOUT_MS}ms`
        : text(error && error.message) || 'request failed'
    };
  } finally {
    clearTimeout(timer);
  }
}

function pageTitle(html) {
  const match = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html || '');
  return match ? text(match[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').slice(0, 120) : '';
}

function sourcePageState(body) {
  const plain = text(body).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const patterns = [
    /\btaken down\b/i,
    /\boffline\b/i,
    /\bhas not come back\b/i,
    /\bno longer (?:available|online|works?)\b/i,
    /\bgame files were removed\b/i,
    /\bremoved the link\b/i,
    /\bcurrently no\b/i,
    /\bsite (?:went|is) offline\b/i
  ];
  const matched = patterns.filter((re) => re.test(plain)).map((re) => re.source.replace(/\\b/g, ''));
  const playHrefs = Array.from(String(body || '').matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi))
    .filter((match) => /\b(play|open|start)\b/i.test(text(match[2].replace(/<[^>]+>/g, ' '))))
    .map((match) => match[1])
    .filter((href) => /^https?:\/\//i.test(href));
  return {
    taken_down: matched.length > 0,
    matched_phrases: matched,
    play_links_found: [...new Set(playHrefs)].slice(0, 8)
  };
}

async function verifyReplacement(spec) {
  const repo = await fetchChecked(`https://api.github.com/repos/${spec.repository}`, 'application/vnd.github+json');
  if (!repo.ok) {
    return { ...spec, verified: false, error: `GitHub API HTTP ${repo.http_status || repo.error}` };
  }
  let metadata = null;
  try {
    metadata = JSON.parse(repo.body);
  } catch {
    return { ...spec, verified: false, error: 'GitHub API answer was not JSON' };
  }
  const homepage = text(metadata && metadata.homepage);
  const repoUrl = text(metadata && metadata.html_url);
  if (!isHttpUrl(homepage)) {
    return { ...spec, verified: false, error: 'GitHub API reports no http(s) homepage' };
  }
  if (repoUrl !== `https://github.com/${spec.repository}`) {
    return { ...spec, verified: false, error: `GitHub API returned HTML URL ${repoUrl}` };
  }
  const page = await fetchChecked(homepage);
  if (!page.ok) {
    return { ...spec, verified: false, error: `homepage answered HTTP ${page.http_status || page.error}`, homepage };
  }
  return {
    ...spec,
    verified: true,
    error: null,
    homepage,
    repo_url: repoUrl,
    default_branch: text(metadata.default_branch),
    has_pages: Boolean(metadata.has_pages),
    license: metadata.license && metadata.license.spdx_id ? text(metadata.license.spdx_id) : null,
    archived: Boolean(metadata.archived),
    description: text(metadata.description),
    page_title: pageTitle(page.body),
    http_status: page.http_status,
    final_url: page.final_url,
    body_bytes: Buffer.byteLength(page.body || '', 'utf8')
  };
}

async function main() {
  const gamesData = await readJson('catalog/games.json');
  const games = Array.isArray(gamesData.games) ? gamesData.games : [];
  const repairs = [];

  for (const spec of REPLACEMENTS) {
    const verification = await verifyReplacement(spec);
    const game = games.find((one) => one.id === spec.game_id);
    const changes = [];
    if (verification.verified && game) {
      for (const port of game.web_ports || []) {
        const current = text(port.launch_url) || text(port.source_url);
        if (current !== spec.old_url && port.source_repository === `https://github.com/${spec.repository}`) {
          continue;
        }
        if (port.source_repository === `https://github.com/${spec.repository}` && port.launch_url === verification.homepage) {
          continue;
        }
        const before = {
          name: port.name || null,
          source_url: port.source_url || null,
          source_repository: port.source_repository || null,
          launch_url: port.launch_url || null,
          verification_status: port.verification_status || null,
          known_issues: Array.isArray(port.known_issues) ? [...port.known_issues] : []
        };
        if (current !== spec.old_url) {
          // Only repair a port that still points at the old URL (or had no URL).
          if (current) continue;
        }
        port.name = 'prismarine (Darkwood-Web-Port)';
        port.source_url = verification.homepage;
        port.source_repository = verification.repo_url;
        port.launch_url = verification.homepage;
        port.launch_method = 'external';
        port.verification_status = 'UNVERIFIED';
        port.last_verified = date;
        port.test_report = 'validation/upstream-link-repair.json';
        port.known_issues = [
          `Upstream repository and GitHub Pages moved from Darkwood-Port to Darkwood-Web-Port; GitHub API homepage and HTTP ${verification.http_status} verified on ${date}; runtime Playwright verification is still required before any PLAYABLE claim.`
        ];
        const notes = Array.isArray(port.notes) ? port.notes : [];
        const note = `Upstream rename verified on ${date}: https://github.com/${spec.repository} → ${verification.homepage}.`;
        if (!notes.includes(note)) notes.push(note);
        port.notes = notes;
        changes.push({ before, after: {
          name: port.name,
          source_url: port.source_url,
          source_repository: port.source_repository,
          launch_url: port.launch_url,
          verification_status: port.verification_status,
          known_issues: port.known_issues
        } });
      }
      const gameNotes = Array.isArray(game.notes) ? game.notes : [];
      const gameNote = `Upstream port repository renamed to ${spec.repository}; verified through GitHub API and its real homepage on ${date}.`;
      if (!gameNotes.includes(gameNote)) gameNotes.push(gameNote);
      game.notes = gameNotes;
    }
    repairs.push({
      ...verification,
      game_id: spec.game_id,
      applied: changes.length > 0,
      changed_ports: changes.length,
      changes
    });
  }

  const availability = [];
  for (const game of games) {
    for (const [portIndex, port] of (game.web_ports || []).entries()) {
      if (port.verification_status !== 'UNAVAILABLE') continue;
      const source = text(port.source_url);
      let sourcePage = { http_status: null, final_url: null, title: '', taken_down: false, matched_phrases: [], play_links_found: [], error: 'no http(s) source_url' };
      if (isHttpUrl(source)) {
        const probe = await fetchChecked(source);
        const state = sourcePageState(probe.body);
        sourcePage = {
          http_status: probe.http_status,
          final_url: probe.final_url,
          title: pageTitle(probe.body),
          taken_down: state.taken_down,
          matched_phrases: state.matched_phrases,
          play_links_found: state.play_links_found,
          error: probe.ok ? null : probe.error || `HTTP ${probe.http_status}`
        };
      }
      availability.push({
        game_id: game.id,
        game_title: game.title,
        port_index: portIndex,
        port_name: text(port.name),
        source_url: source || null,
        source_repository: port.source_repository || null,
        launch_url: port.launch_url || null,
        license: text(port.license),
        legal_status: text(port.legal_status),
        source_page: sourcePage,
        launch_url_invented: false,
        status_after: 'UNAVAILABLE'
      });
    }
  }

  await writeJson('catalog/games.json', gamesData);
  const report = {
    schema_version: 'aigameria.archive-upstream-repair/1',
    checked_at: date,
    checked_at_iso: nowISO(),
    report_file: 'validation/upstream-link-repair.json',
    note: 'Only verified upstream renames are applied. HTTP 200 never makes a game PLAYABLE. Remaining UNAVAILABLE ports keep status UNAVAILABLE and their source pages are classified from the real HTTP answer.',
    summary: {
      replacements_checked: repairs.length,
      replacements_verified: repairs.filter((one) => one.verified).length,
      ports_repaired: repairs.reduce((total, one) => total + one.changed_ports, 0),
      unavailable_before: availability.length,
      taken_down_source_pages: availability.filter((row) => row.source_page.taken_down).length,
      playable_claims_added: 0
    },
    repairs,
    unavailable_availability: availability
  };
  await writeJson('validation/upstream-link-repair.json', report);

  const cell = (value) => text(value).replace(/\|/g, '\\|');
  const lines = [
    '# Archive upstream link repair and UNAVAILABLE investigation',
    '',
    `- Checked at: ${report.checked_at_iso}`,
    '- Method: GitHub API repository metadata + real HTTP GET of the reported homepage and each UNAVAILABLE source page.',
    '- Playable claims added by this report: **0** (a runtime Playwright probe is still required).',
    '- Existing aliases, licences and legal statuses preserved.',
    '',
    '## Verified upstream repairs',
    '',
    '| game | old URL | verified repository | verified homepage | HTTP | applied |',
    '|---|---|---|---|---:|---|',
    ...repairs.map((one) => `| ${cell(one.game_id)} | ${cell(one.old_url)} | ${cell(one.verified ? one.repo_url : one.error || 'not verified')} | ${cell(one.homepage || '—')} | ${one.http_status ?? '—'} | ${one.applied ? `yes (${one.changed_ports} port)` : 'no'} |`),
    '',
    '## Remaining UNAVAILABLE ports',
    '',
    '| game | port | source page HTTP | taken down | source page title | launch links found |',
    '|---|---|---:|---|---|---|',
    ...availability.map((row) => `| ${cell(row.game_id)} | ${cell(row.port_name)} | ${row.source_page.http_status ?? '—'} | ${row.source_page.taken_down ? 'yes' : 'no'} | ${cell(row.source_page.title || row.source_page.error || '—')} | ${cell((row.source_page.play_links_found || []).join(', ') || 'none')} |`),
    ''
  ];
  const withLinks = availability.filter((row) => (row.source_page.play_links_found || []).length > 0);
  if (!withLinks.length) {
    lines.push('No unavailable source page yielded a play link in this run; no launch URL was invented.');
  } else {
    lines.push(`${withLinks.length} unavailable source page(s) listed a play link; it is recorded above and is not promoted to a launch URL without a separate verification.`);
  }
  lines.push('');
  await writeText('docs/UPSTREAM-REPAIR-REPORT.md', lines.join('\n'));

  console.log(JSON.stringify(report.summary, null, 2));
  console.log('upstream link repair written: validation/upstream-link-repair.json and docs/UPSTREAM-REPAIR-REPORT.md');
}

await main();
