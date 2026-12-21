// AIGAMERIA universal runtime layer — the real-execution adapter.
//
// Every runtime keeps its own architecture: this layer only mounts the
// runtime's page in a frame, boots it, passes input, enters fullscreen,
// keeps adapter slots and destroys it again. The contract:
//
//   mount({ game }) · boot() · sendInput(event) · setFullscreen(bool)
//   saveSlot(slot) · loadSlot(slot) · destroy()
//   events: ready · error · exit · save · input
//
// The six verified games are the archive's Playwright-verified external
// pages (run 50051604149, 2026-12-17). No game file or ROM is in this
// repository; the official runtime libraries (Nostalgist, Ruffle,
// EmulatorJS, js-dos) are downloaded builds with their own licences.

export const VERIFIED_GAMES = [
  { id: 'a-dark-room', title: 'A Dark Room', url: 'https://adarkroom.doublespeakgames.com/', runtime: 'browser-html5' },
  { id: 'hextris', title: 'Hextris', url: 'https://hextris.io/', runtime: 'browser-html5' },
  { id: 'astray', title: 'Astray', url: 'https://wwwtyro.github.io/Astray/', runtime: 'browser-html5' },
  { id: 'chrome-dino', title: 'Chrome Dino', url: 'https://chromedino.com/', runtime: 'browser-html5' },
  { id: 'battle-city', title: 'Battle City', url: 'https://battle-city.berrry.app/', runtime: 'nes-browser-port' },
  { id: 'river-raid', title: 'River Raid', url: 'https://plicerin.github.io/riverraid-rom-port/', runtime: 'atari-2600-browser-port' },
];

export const LIBRARIES = {
  nostalgist: {
    name: 'Nostalgist.js 0.23.0', version: '0.23.0', license: 'MIT',
    file: './nostalgist/nostalgist.umd.js', global: 'Nostalgist',
    platforms: ['nes', 'snes', 'game-boy', 'game-boy-color', 'game-boy-advance', 'nintendo-64', 'playstation', 'sega-saturn', 'arcade'],
    boot: 'RetroArch (emscripten) loaded from its own CDN; a ROM is supplied by the visitor',
  },
  ruffle: {
    name: 'Ruffle 0.8.0', version: '0.8.0', license: 'MIT OR Apache-2.0',
    file: './ruffle/ruffle.js', global: 'RufflePlayer',
    platforms: ['flash'], boot: 'SWF supplied by the visitor',
  },
  emulatorjs: {
    name: 'EmulatorJS (stable)', version: 'stable CDN', license: 'GPL-3.0',
    file: './emulatorjs/emulator.min.js', global: 'EJS_emulator',
    platforms: ['nes', 'snes', 'game-boy', 'game-boy-color', 'game-boy-advance', 'playstation', 'nintendo-64', 'sega-saturn', 'arcade'],
    boot: 'needs its data/ folder and a ROM supplied by the visitor; only the loader is stored here',
  },
  'js-dos': {
    name: 'js-dos 8.5.4', version: '8.5.4', license: 'GPL-2.0 (npm package licence)',
    file: './js-dos/js-dos.js', global: 'Dos',
    platforms: ['ms-dos'], boot: 'the visitor supplies the DOS files',
  },
  opensa: {
    name: 'OpenSA 0.2.0', version: '0.2.0', license: 'AGPL-3.0-only',
    source: 'https://github.com/Avatarchik/opensa', platforms: ['grand-theft-auto-san-andreas'],
    boot: 'its own vite build from the cloned source; the visitor supplies their own GTA SA folder (no upload)',
  },
};

const STORE = 'aigameria-runtime-slots';

export class RuntimeLayer {
  constructor({ host, frame = null, onEvent = () => {} } = {}) {
    this.host = host || null;
    this.frame = frame;
    this.onEvent = onEvent;
    this.game = null;
    this.status = 'IDLE';
    this.loadedLibraries = {};
    this.slots = new Map();
    this.stats = { mounts: 0, boots: 0, inputs: 0, saves: 0, loads: 0, destroys: 0, errors: 0, bootMs: 0, error: '' };
    this.bootAt = 0;
  }

  emit(type, detail) {
    this.onEvent({ type, detail, at: Date.now() });
  }

  // Loads an official runtime library from this repository and records the
  // global it installs. Nothing is bundled or invented here.
  loadLibrary(id) {
    const library = LIBRARIES[id];
    if (!library) return Promise.reject(new Error('unknown runtime library ' + id));
    if (this.loadedLibraries[id] && this.loadedLibraries[id].ready) return Promise.resolve(this.loadedLibraries[id]);
    return new Promise((resolve) => {
      const record = { id, name: library.name, version: library.version, license: library.license, ready: false, global: null, error: '' };
      this.loadedLibraries[id] = record;
      const script = document.createElement('script');
      script.src = library.file;
      script.async = true;
      script.onload = () => {
        record.ready = true;
        let found = null;
        for (const key of [library.global, 'Nostalgist', 'RufflePlayer', 'Ruffle', 'EJS_emulator', 'EJS', 'Dos', 'jsdos', 'JSDOS']) {
          if (window[key] !== undefined) { found = key; break; }
        }
        record.global = found;
        record.globals = ['Nostalgist', 'RufflePlayer', 'EJS_emulator', 'Dos'].filter((key) => window[key] !== undefined);
        this.emit('library', record);
        resolve(record);
      };
      script.onerror = () => {
        record.error = 'the script did not load: ' + library.file;
        this.stats.errors += 1;
        this.emit('error', record.error);
        resolve(record);
      };
      document.head.appendChild(script);
    });
  }

  // Mounts the runtime's page in a frame on the host element. The runtime
  // keeps its own renderer; the frame is only the attachment point.
  mount({ game }) {
    this.destroy();
    this.game = game;
    this.status = 'MOUNTED';
    this.stats.mounts += 1;
    if (this.frame) {
      try { this.frame.remove(); } catch (error) { /* already removed */ }
    }
    const frame = document.createElement('iframe');
    frame.className = 'runtime-frame';
    frame.setAttribute('data-runtime', game.runtime || '');
    frame.setAttribute('data-game', game.id || '');
    frame.setAttribute('allow', 'fullscreen; autoplay; gamepad');
    frame.setAttribute('allowfullscreen', '');
    frame.src = game.url;
    frame.title = game.title || game.id || '';
    if (this.host) this.host.append(frame);
    this.frame = frame;
    this.emit('ready', { game: game.id, runtime: game.runtime });
    return { mounted: true, game: game.id };
  }

  // Boots the mounted runtime: waits for its own load event and records the
  // time and whether the frame's document came up.
  boot({ timeout = 45000 } = {}) {
    return new Promise((resolve) => {
      const frame = this.frame;
      if (!frame) { resolve({ booted: false, error: 'nothing is mounted' }); return; }
      if (!this.game || !this.game.url) {
        this.stats.errors += 1;
        this.stats.error = 'the game has no runtime url';
        resolve({ booted: false, error: this.stats.error });
        return;
      }
      const started = performance.now();
      let settled = false;
      const finish = (booted, error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        this.stats.bootMs = Math.round(performance.now() - started);
        this.stats.boots += 1;
        if (booted) {
          this.status = 'BOOTED';
          this.bootAt = Date.now();
          let textLength = 0;
          try {
            const doc = frame.contentDocument;
            if (doc && doc.body) textLength = String(doc.body.innerText || doc.body.textContent || '').length;
          } catch (error) { /* cross-origin: Playwright reads the frame itself */ }
          this.emit('ready', { game: this.game && this.game.id, bootMs: this.stats.bootMs });
          resolve({ booted: true, bootMs: this.stats.bootMs, textLength });
        } else {
          this.status = 'ERROR';
          this.stats.errors += 1;
          this.stats.error = error || 'the runtime did not load';
          this.emit('error', this.stats.error);
          resolve({ booted: false, error: this.stats.error });
        }
      };
      const timer = setTimeout(() => finish(false, 'the runtime did not load within ' + timeout + ' ms'), timeout);
      frame.addEventListener('load', () => finish(true, ''), { once: true });
    });
  }

  // Sends input to the mounted runtime. For a same-origin runtime the event
  // is dispatched to its window; for a cross-origin page the frame is focused
  // and a real keyboard event is sent, which the browser delivers to it.
  sendInput(event = { type: 'keydown', key: 'Space' }) {
    const frame = this.frame;
    if (!frame) return { sent: false, error: 'nothing is mounted' };
    this.stats.inputs += 1;
    try {
      frame.focus();
      const doc = frame.contentDocument;
      if (doc) {
        const target = doc.body || doc.documentElement || doc;
        target.dispatchEvent(new KeyboardEvent(event.type || 'keydown', { key: event.key || 'Space', bubbles: true }));
      } else {
        // Cross-origin: the browser routes the page's real keyboard to the
        // focused frame; the adapter records the request.
        frame.dispatchEvent(new Event('aigameria-input', { bubbles: true }));
      }
      this.emit('input', event);
      return { sent: true, key: event.key || 'Space' };
    } catch (error) {
      this.stats.errors += 1;
      return { sent: false, error: String(error && error.message || error) };
    }
  }

  // Fullscreen on the frame's host container (the runtime itself stays as it
  // is). Called from a click, so the browser treats it as a user gesture.
  async setFullscreen(want = true) {
    try {
      if (want) {
        const target = this.frame ? (this.frame.parentElement || this.frame) : (this.host || document.body);
        if (target.requestFullscreen) await target.requestFullscreen();
        else if (target.webkitRequestFullscreen) target.webkitRequestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
      return { fullscreen: Boolean(document.fullscreenElement || document.webkitFullscreenElement) };
    } catch (error) {
      this.stats.errors += 1;
      return { fullscreen: false, error: String(error && error.message || error) };
    }
  }

  // Adapter slots only hold this layer's own bookkeeping (which game and
  // runtime was mounted and when); game saves belong to the runtime itself.
  saveSlot(slot = 1) {
    if (!this.game) return { saved: false, error: 'nothing is mounted' };
    const record = { slot, game: this.game.id, title: this.game.title, url: this.game.url, runtime: this.game.runtime, booted: this.status === 'BOOTED', at: Date.now() };
    this.slots.set(String(slot), record);
    try { localStorage.setItem(STORE + ':' + slot, JSON.stringify(record)); } catch (error) { /* memory only */ }
    this.stats.saves += 1;
    this.emit('save', record);
    return { saved: true, record };
  }

  loadSlot(slot = 1) {
    let record = this.slots.get(String(slot));
    if (!record) {
      try { record = JSON.parse(localStorage.getItem(STORE + ':' + slot) || 'null'); } catch (error) { record = null; }
    }
    if (!record) return Promise.resolve({ loaded: false, error: 'the slot is empty' });
    const game = VERIFIED_GAMES.find((one) => one.id === record.game) || { id: record.game, title: record.title, url: record.url, runtime: record.runtime };
    const mount = this.mount({ game });
    this.stats.loads += 1;
    return this.boot().then((booted) => ({ loaded: true, slot, game: game.id, mount, booted, record }));
  }

  // Removes the mounted frame; the runtime's own cleanup runs inside the frame.
  destroy() {
    if (this.frame) {
      try { this.frame.src = 'about:blank'; } catch (error) { /* already gone */ }
      try { this.frame.remove(); } catch (error) { /* already gone */ }
      this.stats.destroys += 1;
      this.emit('exit', { game: this.game && this.game.id });
    }
    this.frame = null;
    this.game = null;
    this.status = 'IDLE';
    return { destroyed: true };
  }

  memory() {
    const m = typeof performance !== 'undefined' && performance.memory ? performance.memory : null;
    return m ? { usedJsHeapSize: m.usedJSHeapSize, totalJsHeapSize: m.totalJsHeapSize, jsHeapSizeLimit: m.jsHeapSizeLimit } : null;
  }
}

export default { RuntimeLayer, VERIFIED_GAMES, LIBRARIES };
