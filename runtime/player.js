/*
 * AIGAMERIA runtime launcher page.
 * Reads ?game=<id>, explains the real runtime, and opens the game's runtime URL
 * in a top-level tab. Only the user's last-launch preference is kept locally.
 */
(function () {
  'use strict';

  const SHELL = window.AIGAMERIA_SHELL;
  const el = SHELL.el;
  const params = new URLSearchParams(window.location.search);
  const requestedGame = params.get('game') || '';
  const $ = function (id) { return document.getElementById(id); };

  function showError(title, message, links) {
    $('launcher-card').hidden = true;
    $('player-error-title').textContent = title;
    $('player-error-message').textContent = message;
    const list = $('player-error-list');
    SHELL.clear(list);
    for (const item of links || []) {
      if (item.href) {
        list.append(el('li', {}, [el('a', { href: item.href, text: item.label })]));
      } else {
        list.append(el('li', { text: item.label }));
      }
    }
    $('player-error').hidden = false;
  }

  function fillRich(node, paragraphs) {
    SHELL.clear(node);
    for (const text of paragraphs) {
      if (!text) continue;
      node.append(el('p', { text: text }));
    }
  }

  function fillList(node, values) {
    SHELL.clear(node);
    const items = Array.isArray(values) ? values.filter(Boolean) : [];
    if (items.length === 0) {
      node.append(el('li', { text: 'None stated.' }));
      return;
    }
    for (const value of items) node.append(el('li', { text: value }));
  }

  function renderHistory(entry) {
    const history = $('launch-history');
    const state = SHELL.readState();
    SHELL.clear(history);
    if (!state.available) {
      history.textContent = 'Browser storage is unavailable here; your last launch will not be remembered.';
      return;
    }
    if (!state.lastLaunch) {
      history.textContent = 'No launch recorded in this browser yet. This launcher only remembers your last launch on this device.';
      return;
    }
    const mine = state.launches && state.launches[entry.game_id || entry.id];
    history.textContent = 'Last launched in this browser: ' + state.lastLaunch.title + ' at ' + SHELL.formatDate(state.lastLaunch.at) +
      (mine && mine.count ? ' · launched ' + mine.count + ' time' + (mine.count === 1 ? '' : 's') : '') +
      '. Nothing is uploaded and no game data is stored by this page.';
  }

  function render(entry, data) {
    const card = $('launcher-card');
    card.dataset.gameId = entry.id;
    card.dataset.runtimeUrl = entry.runtime_url || '';
    const effective = entry.effective_status || entry.manifest_status || 'BROWSER_PORT';
    const tone = SHELL.statusTone(effective);

    $('game-meta').textContent = [entry.title, entry.runtime_kind].filter(Boolean).join(' · ') +
      (entry.project ? ' · ' + entry.project : '');
    $('game-title').textContent = entry.title;
    const badge = $('effective-status');
    badge.textContent = SHELL.statusLabel(effective);
    badge.className = 'badge ' + tone;
    $('declared-status').textContent = 'Declared in the discovery manifest: ' + SHELL.statusLabel(entry.manifest_status || 'BROWSER_PORT');
    $('evidence-line').textContent = entry.evidence_passed
      ? 'Real Playwright runtime evidence passed on ' + SHELL.formatDate(entry.verified_at) + ' (desktop and mobile runs). Evidence: ' + (entry.evidence_file || 'validation/reports/aaa-evidence/' + entry.game_id + '.json') + '.'
      : entry.evidence_passed === false
        ? 'Playwright runtime evidence did not pass' + (entry.evidence_failure_reason ? ': ' + entry.evidence_failure_reason : '') + '. The declared status stays effective until a passing run is recorded.'
        : 'No passing Playwright evidence is recorded yet for this runtime. The declared status stays effective until a real run passes.';

    const launch = $('launch-button');
    launch.disabled = !entry.runtime_url;
    launch.textContent = entry.runtime_url ? 'Launch ' + entry.title + ' in a new tab' : 'No launch URL recorded';
    $('launch-status').textContent = entry.runtime_url
      ? 'Ready. The launcher opens ' + entry.runtime_url + ' in a new top-level tab.'
      : 'This runtime has no launch URL yet.';
    $('launch-error').hidden = true;
    $('launch-fallback-link').hidden = true;
    $('launch-section').dataset.launchState = 'ready';

    const info = $('runtime-info');
    SHELL.clear(info);
    const rows = [
      ['Title', entry.title],
      ['Project', entry.project],
      ['Runtime', entry.runtime_kind],
      ['Engine', entry.engine],
      ['Renderer', entry.renderer],
      ['Launch URL', entry.runtime_url],
      ['Start URL', entry.start_url || entry.runtime_url],
      ['Declared status', SHELL.statusLabel(entry.manifest_status || 'BROWSER_PORT')],
      ['Effective status', SHELL.statusLabel(effective)],
      ['Platforms', Array.isArray(entry.platforms) ? entry.platforms.join(', ') : (entry.platforms || '—')],
      ['Maintenance', entry.maintenance],
      ['Last activity', entry.last_activity],
      ['Needs user files', entry.needs_user_files ? 'yes' : 'no'],
      ['Embedding', entry.embed_allowed ? (entry.embed_note || 'Allowed') : (entry.embed_note || 'Opens in its own top-level tab')]
    ];
    for (const row of rows) {
      info.append(el('dt', { text: row[0] }));
      info.append(el('dd', { text: row[1] === null || row[1] === undefined || row[1] === '' ? '—' : String(row[1]) }));
    }

    const devices = entry.device_support || {};
    const deviceList = $('device-support');
    SHELL.clear(deviceList);
    const deviceLabels = {
      desktop: 'Desktop',
      mobile: 'Phone',
      tablet: 'Tablet',
      touch: 'Touch controls',
      keyboard_mouse: 'Keyboard and mouse',
      gamepad: 'Gamepad'
    };
    for (const key of Object.keys(deviceLabels)) {
      const value = devices[key];
      const toneClass = value === true ? 'yes' : value === false ? 'no' : 'unknown';
      const mark = value === true ? '✓' : value === false ? '✕' : '?';
      deviceList.append(el('li', { class: 'chip ' + toneClass, text: mark + ' ' + deviceLabels[key] }));
    }

    const controls = entry.controls || {};
    const controlLines = [];
    if (Array.isArray(controls.keyboard_mouse)) controlLines.push('Keyboard and mouse: ' + controls.keyboard_mouse.join(' '));
    if (Array.isArray(controls.gamepad)) controlLines.push('Gamepad: ' + controls.gamepad.join(' '));
    if (Array.isArray(controls.touch)) controlLines.push('Touch: ' + controls.touch.join(' '));
    fillList($('controls-list'), controlLines);

    const save = entry.save || {};
    fillRich($('save-info'), [
      save.supported ? 'Save/restore supported: yes.' : 'Save/restore supported: not verified.',
      save.description || 'The game page owns its own save handling.',
      save.strategy ? 'Strategy: ' + save.strategy + (save.scope ? ' (' + save.scope + ')' : '') + '.' : null,
      save.reset ? 'Reset: ' + save.reset + '.' : null,
      entry.save_storage_verified ? 'Browser-storage save capability recorded in evidence.' : null
    ]);

    const loading = entry.loading || {};
    fillRich($('loading-info'), [
      loading.first_visit ? 'First visit: ' + loading.first_visit : null,
      loading.subsequent_visit ? 'Later visits: ' + loading.subsequent_visit : null,
      loading.ui ? 'Loading UI: ' + loading.ui : null,
      loading.error_handling ? 'Error handling: ' + loading.error_handling : null
    ]);

    fillRich($('legal-info'), [
      entry.license || 'License not stated.',
      entry.legal ? 'Legal classification: ' + entry.legal + '.' : null,
      'No ROM, ISO, BIOS or game data is stored by AIGAMERIA; the project page serves its own files.'
    ]);
    fillList($('requirements-list'), entry.requirements);
    fillList($('limitations-list'), entry.limitations);

    const links = $('links-list');
    SHELL.clear(links);
    const linkItems = [
      ['Official project', entry.source_url],
      ['How to play', entry.source_guide_url],
      ['Third-party notices / legal notice', entry.source_notice_url],
      ['Source repository', entry.source_repository],
      ['Project home', entry.project_url],
      ['Original game reference', entry.original_game_reference_url]
    ];
    const seen = new Set();
    for (const item of linkItems) {
      if (!item[1] || seen.has(item[1])) continue;
      seen.add(item[1]);
      links.append(el('li', {}, [SHELL.link(item[1], item[0], true)]));
    }
    if (links.childElementCount === 0) links.append(el('li', { text: 'No external links recorded.' }));

    card.hidden = false;
    $('player-error').hidden = true;
    renderHistory(entry);
    bindLaunch(entry, data);
    document.title = entry.title + ' · AIGAMERIA Runtime Launcher';
  }

  function bindLaunch(entry, data) {
    const button = $('launch-button');
    const status = $('launch-status');
    const launchSection = $('launch-section');
    const errorBox = $('launch-error');
    const errorText = $('launch-error-text');
    const fallback = $('launch-fallback-link');

    button.onclick = function () {
      const url = entry.runtime_url;
      if (!url) {
        errorText.textContent = 'This runtime has no launch URL recorded yet.';
        fallback.hidden = true;
        errorBox.hidden = false;
        status.textContent = 'Cannot launch: missing runtime URL.';
        launchSection.dataset.launchState = 'missing-url';
        return;
      }
      errorBox.hidden = true;
      fallback.hidden = true;
      button.disabled = true;
      status.textContent = 'Opening ' + entry.title + ' in a new tab…';
      launchSection.dataset.launchState = 'opening';
      let state = null;
      try {
        state = SHELL.recordLaunch(entry.game_id || entry.id, entry.title, url);
      } catch (error) {
        state = SHELL.readState();
      }
      let opened = null;
      try {
        opened = window.open(url, '_blank');
      } catch (error) {
        opened = null;
      }
      if (!opened) {
        errorText.textContent = 'The browser blocked the new tab. Allow pop-ups for this page, or open the game with the direct link below.';
        fallback.href = url;
        fallback.textContent = 'Open ' + entry.title + ' in a new tab';
        fallback.hidden = false;
        errorBox.hidden = false;
        status.textContent = 'Pop-up blocked — use the direct link.';
        launchSection.dataset.launchState = 'blocked';
      } else {
        status.textContent = 'Launched in a new top-level tab. Keep that tab open while you play: the game needs its own tab for cross-origin isolation and pointer lock.';
        launchSection.dataset.launchState = 'opened';
        try { opened.focus(); } catch (error) { /* focus is optional */ }
      }
      button.disabled = false;
      renderHistory(entry);
      if (state && !state.available) {
        status.textContent += ' Browser storage is unavailable, so this launch is not remembered.';
      }
    };
  }

  async function main() {
    const loaded = await SHELL.loadRuntimeData();
    if (!loaded.data) {
      showError(
        'Runtime catalog unavailable',
        'Neither runtime/catalog.js nor api/v1/aaa-runtime.json could be read. Build the runtime catalog with npm run build:catalog.',
        [{ href: 'index.html', label: 'Back to all runtimes' }]
      );
      return;
    }
    const runtimes = Array.isArray(loaded.data.runtimes) ? loaded.data.runtimes : [];
    const gameLinks = runtimes.map(function (entry) {
      return { href: 'player.html?game=' + encodeURIComponent(entry.id), label: entry.title + ' — open launcher' };
    });
    if (!requestedGame) {
      showError('No game selected', 'Choose a runtime to open its launcher. The launcher opens the real game in its own top-level tab.', gameLinks);
      return;
    }
    const entry = runtimes.find(function (item) {
      return item.id === requestedGame || item.game_id === requestedGame;
    });
    if (!entry) {
      showError(
        'Unknown runtime',
        'No runtime is registered for "' + requestedGame + '" in the AIGAMERIA runtime catalog.',
        gameLinks
      );
      return;
    }
    render(entry, loaded.data);
  }

  main().catch(function (error) {
    showError('Runtime launcher error', String(error && error.message ? error.message : error), [{ href: 'index.html', label: 'Back to all runtimes' }]);
  });
})();
