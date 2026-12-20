/*
 * AIGAMERIA runtime catalog page: lists every registered runtime with its
 * declared/effective status and opens the launcher for that game.
 */
(function () {
  'use strict';

  const SHELL = window.AIGAMERIA_SHELL;
  const el = SHELL.el;
  const list = document.getElementById('runtime-list');
  const summary = document.getElementById('runtime-summary');
  const errorBox = document.getElementById('runtime-error');
  const errorMessage = document.getElementById('runtime-error-message');

  function showError(message) {
    summary.textContent = 'Runtime catalog unavailable';
    errorMessage.textContent = message;
    errorBox.hidden = false;
  }

  function detailRow(term, value) {
    return [el('dt', { text: term }), el('dd', value && value.nodeType ? value : { text: value || '—' })];
  }

  function renderRuntime(entry) {
    const launcherHref = 'player.html?game=' + encodeURIComponent(entry.id);
    const effective = entry.effective_status || entry.manifest_status || 'BROWSER_PORT';
    const tone = SHELL.statusTone(effective);
    const devices = entry.device_support || {};
    const deviceChips = el('ul', { class: 'chips', 'aria-label': 'Device support' }, [
      el('li', { class: 'chip ' + (devices.desktop ? 'yes' : 'no'), text: (devices.desktop ? '✓' : '✕') + ' desktop' }),
      el('li', { class: 'chip ' + (devices.mobile ? 'yes' : 'no'), text: (devices.mobile ? '✓' : '✕') + ' mobile' }),
      el('li', { class: 'chip ' + (devices.touch ? 'yes' : 'no'), text: (devices.touch ? '✓' : '✕') + ' touch' }),
      el('li', { class: 'chip ' + (devices.gamepad ? 'yes' : 'no'), text: (devices.gamepad ? '✓' : '✕') + ' gamepad' })
    ]);
    const actions = el('div', { class: 'runtime-actions' }, [
      el('a', { class: 'primary', href: launcherHref, text: 'Open launcher' }),
      entry.source_url ? el('a', { class: 'secondary', href: entry.source_url, target: '_blank', rel: 'noopener noreferrer', text: 'Official project' }) : null,
      entry.source_repository ? el('a', { class: 'secondary', href: entry.source_repository, target: '_blank', rel: 'noopener noreferrer', text: 'Source repository' }) : null
    ]);
    const verifiedLine = entry.evidence_passed
      ? 'Real Playwright evidence passed on ' + SHELL.formatDate(entry.verified_at) + '.'
      : entry.evidence_passed === false
        ? 'Playwright evidence did not pass: ' + (entry.evidence_failure_reason || 'see evidence file') + '.'
        : 'No passing Playwright evidence recorded yet.';
    const facts = el('dl', { class: 'kv' }, [
      ...detailRow('Project', entry.project),
      ...detailRow('Runtime', entry.runtime_kind + ' · ' + (entry.engine || 'engine not stated')),
      ...detailRow('Renderer', entry.renderer),
      ...detailRow('Save', entry.save && entry.save.description ? entry.save.description : 'See the launcher for save notes.'),
      ...detailRow('Evidence', verifiedLine),
      ...detailRow('Legal', entry.license)
    ]);
    return el('article', { class: 'card runtime-item', dataset: { gameId: entry.id } }, [
      el('h2', {}, [el('a', { href: launcherHref, text: entry.title })]),
      el('p', { class: 'runtime-facts', text: (entry.project || '') + ' · ' + (entry.runtime_url || '') }),
      el('div', { class: 'status-row' }, [
        el('span', { id: 'status-' + entry.id, class: 'badge ' + tone, text: SHELL.statusLabel(effective) }),
        el('span', { class: 'status-meta', text: 'Declared in the discovery manifest: ' + SHELL.statusLabel(entry.manifest_status || 'BROWSER_PORT') })
      ]),
      deviceChips,
      facts,
      actions
    ]);
  }

  async function main() {
    const loaded = await SHELL.loadRuntimeData();
    if (!loaded.data) {
      showError('Neither runtime/catalog.js nor api/v1/aaa-runtime.json could be read. Build the runtime catalog with npm run build:catalog.');
      return;
    }
    const data = loaded.data;
    const runtimes = Array.isArray(data.runtimes) ? data.runtimes : [];
    SHELL.clear(list);
    if (runtimes.length === 0) {
      showError('The runtime catalog has no registered runtimes yet.');
      return;
    }
    const verified = runtimes.filter((entry) => entry.effective_status === 'PLAYABLE_VERIFIED').length;
    const desktop = runtimes.filter((entry) => entry.evidence_passed && entry.devices_verified && entry.devices_verified.desktop).length;
    const mobile = runtimes.filter((entry) => entry.evidence_passed && entry.devices_verified && entry.devices_verified.mobile).length;
    summary.textContent = runtimes.length + ' registered runtime' + (runtimes.length === 1 ? '' : 's') + ' · ' + verified +
      ' verified playable in real Playwright runs · ' + desktop + ' desktop pass · ' + mobile + ' mobile pass · data from ' + loaded.source + '.';
    for (const entry of runtimes) list.append(renderRuntime(entry));
  }

  main().catch((error) => showError('Runtime catalog script error: ' + String(error && error.message ? error.message : error)));
})();
