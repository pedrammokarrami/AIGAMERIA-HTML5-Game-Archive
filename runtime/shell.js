/*
 * AIGAMERIA real-playability runtime shell helpers.
 * Loads the generated runtime catalog (runtime/catalog.js embedded data or the
 * static api/v1/aaa-runtime.json), renders safe DOM nodes and keeps only the
 * user's own last-launch preference in this browser's localStorage.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'aigameria.runtime.v1';

  const STATUS_LABELS = {
    PLAYABLE_VERIFIED: 'Playable verified',
    BROWSER_PORT: 'Browser port — not verified yet',
    ENGINE_AVAILABLE: 'Open engine — no verified browser build',
    BYOG_REQUIRED: 'Needs your own game files',
    CLOUD_ONLY: 'Cloud streaming only',
    RESEARCH_REQUIRED: 'Research required',
    BLOCKED: 'Blocked'
  };

  function storage() {
    try {
      const key = '__aigameria_probe__';
      window.localStorage.setItem(key, '1');
      window.localStorage.removeItem(key);
      return window.localStorage;
    } catch (error) {
      return null;
    }
  }

  function readState() {
    const store = storage();
    if (!store) return { available: false, lastLaunch: null, launches: {} };
    try {
      const raw = store.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return {
        available: true,
        lastLaunch: parsed && parsed.lastLaunch ? parsed.lastLaunch : null,
        launches: parsed && parsed.launches && typeof parsed.launches === 'object' ? parsed.launches : {}
      };
    } catch (error) {
      return { available: true, lastLaunch: null, launches: {} };
    }
  }

  function recordLaunch(gameId, title, runtimeUrl) {
    const current = readState();
    if (!current.available) return current;
    const store = storage();
    try {
      const at = new Date().toISOString();
      const lastLaunch = { game_id: gameId, title: title, runtime_url: runtimeUrl, at: at };
      const launches = Object.assign({}, current.launches);
      const previous = launches[gameId] && typeof launches[gameId] === 'object' ? launches[gameId] : null;
      launches[gameId] = { count: previous && Number(previous.count) ? Number(previous.count) + 1 : 1, at: at };
      store.setItem(STORAGE_KEY, JSON.stringify({ version: 1, lastLaunch: lastLaunch, launches: launches }));
      return { available: true, lastLaunch: lastLaunch, launches: launches };
    } catch (error) {
      return current;
    }
  }

  async function loadRuntimeData() {
    const embedded = window.AIGAMERIA_RUNTIME && Array.isArray(window.AIGAMERIA_RUNTIME.runtimes)
      ? window.AIGAMERIA_RUNTIME
      : null;
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      try {
        const response = await fetch('../api/v1/aaa-runtime.json', { cache: 'no-store' });
        if (response.ok) {
          const data = await response.json();
          if (data && Array.isArray(data.runtimes)) return { data: data, source: 'api/v1/aaa-runtime.json' };
        }
      } catch (error) {
        // A static file:// copy or an offline read falls back to runtime/catalog.js.
      }
    }
    if (embedded) return { data: embedded, source: 'runtime/catalog.js' };
    return { data: null, source: 'none' };
  }

  function statusLabel(status) {
    return STATUS_LABELS[status] || status || 'Unknown status';
  }

  function statusTone(status) {
    if (status === 'PLAYABLE_VERIFIED') return 'verified';
    if (status === 'BROWSER_PORT') return 'pending';
    return 'other';
  }

  function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  }

  function formatBytes(value) {
    const number = Number(value);
    if (!Number.isFinite(number) || number <= 0) return '—';
    if (number >= 1024 * 1024 * 1024) return (number / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
    if (number >= 1024 * 1024) return (number / (1024 * 1024)).toFixed(1) + ' MB';
    if (number >= 1024) return (number / 1024).toFixed(1) + ' KB';
    return number + ' B';
  }

  function formatFps(fps) {
    if (!fps) return 'not measured';
    if (!fps.measured) return 'not measured';
    if (fps.fps === null || fps.fps === undefined) return 'not measured';
    return String(fps.fps) + ' fps';
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const key of Object.keys(attrs)) {
        const value = attrs[key];
        if (value === null || value === undefined || value === false) continue;
        if (key === 'class') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key === 'dataset') Object.assign(node.dataset, value);
        else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
        else node.setAttribute(key, value === true ? '' : String(value));
      }
    }
    if (children) {
      for (const child of Array.isArray(children) ? children : [children]) {
        if (child === null || child === undefined || child === false) continue;
        node.append(child && child.nodeType ? child : document.createTextNode(String(child)));
      }
    }
    return node;
  }

  function clear(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function link(href, label, external) {
    if (!href) return null;
    const attrs = { href: href, text: label };
    if (external) {
      attrs.target = '_blank';
      attrs.rel = 'noopener noreferrer';
    }
    return el('a', attrs);
  }

  window.AIGAMERIA_SHELL = {
    STORAGE_KEY: STORAGE_KEY,
    loadRuntimeData: loadRuntimeData,
    readState: readState,
    recordLaunch: recordLaunch,
    statusLabel: statusLabel,
    statusTone: statusTone,
    formatDate: formatDate,
    formatBytes: formatBytes,
    formatFps: formatFps,
    el: el,
    clear: clear,
    link: link
  };
})();
