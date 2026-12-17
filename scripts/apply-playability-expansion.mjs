import { readJson, writeJson, todayUTC } from './lib.mjs';
import {
  executionStatusFromPorts,
  playabilityClassForStatus,
  playabilityClassForGame
} from './catalog-metrics.mjs';

// Curated playability additions researched on 2026-12-17.
// Nothing is marked PLAYABLE here. New ports start as NEEDS_COMPATIBILITY_TEST and
// only scripts/apply-verification.mjs may promote them after a real Playwright run.

const SOURCE_URLS = {
  w4_2048: 'https://peter.tilde.team/games/w4-2048/',
  hexgl: 'https://hexgl.bkcore.com/play/',
  floppyBird: 'https://nebez.github.io/floppybird/',
  pacmanCanvas: 'https://pacman.platzh1rsch.ch/',
  skifree: 'https://basicallydan.github.io/skifree.js/',
  clumsyBird: 'https://ellisonleao.github.io/clumsy-bird/',
  blocklyMaze: 'https://blockly.games/maze?lang=en',
  blocklyBird: 'https://blockly.games/bird?lang=en',
  formula1Wasm4: 'https://joyrider3774.github.io/formula1_wasm4/',
  sapperWasm4: 'https://ov7a.github.io/sapper/'
};

function buildPort(spec) {
  return {
    name: spec.name,
    source_url: spec.source_url,
    source_repository: spec.source_repository ?? null,
    technology: spec.technology,
    engine: spec.engine ?? null,
    launch_url: spec.launch_url ?? spec.source_url,
    launch_method: 'external',
    iframe_supported: null,
    controller_support: spec.controller_support ?? ['keyboard'],
    keyboard_support: spec.keyboard_support ?? true,
    gamepad_support: spec.gamepad_support ?? false,
    touch_support: spec.touch_support ?? null,
    fullscreen_supported: null,
    mobile_support: spec.mobile_support ?? null,
    desktop_support: spec.desktop_support ?? true,
    requires_internet: true,
    license: spec.license,
    legal_status: spec.legal_status,
    asset_requirements: spec.asset_requirements ?? [],
    verification_status: 'NEEDS_COMPATIBILITY_TEST',
    last_verified: null,
    known_issues: spec.known_issues ?? [],
    test_report: null,
    web_port_release_year: spec.web_port_release_year ?? null,
    notes: spec.notes ?? []
  };
}

function buildGame(spec, port) {
  return {
    id: spec.id,
    title: spec.title,
    aliases: spec.aliases ?? [],
    developer: spec.developer ?? null,
    publisher: spec.publisher ?? null,
    original_release_year: spec.original_release_year ?? null,
    genre: spec.genre,
    original_platform: spec.original_platform,
    platform_releases: [
      {
        platform: spec.original_platform,
        release_year: spec.original_release_year ?? null,
        is_original: true,
        region: null,
        notes: spec.platform_release_notes ?? 'Browser-native or browser-port release; no console ROM is involved.'
      }
    ],
    web_ports: [port],
    artwork: [],
    legal_status: spec.legal_status,
    notes: spec.notes ?? [],
    description: spec.description ?? null,
    cover_image_source: null,
    gameplay_screenshot_sources: [],
    graphics_type: spec.graphics_type ?? '2D',
    graphics_type_source: 'curated',
    execution_status: 'NEEDS_COMPATIBILITY_TEST',
    emulator_requirements: [
      {
        name: port.name,
        engine: port.engine,
        emulator_id: null,
        core_id: null,
        status: 'NEEDS_COMPATIBILITY_TEST'
      }
    ],
    required_user_assets: [],
    bios_requirements: [],
    supported_file_formats: [],
    controller_support: port.controller_support,
    save_support: null,
    browser_compatibility: null,
    source_repositories: [spec.source_repository],
    license_information: {
      game: spec.legal_status,
      web_ports: [spec.license],
      metadata_source: 'GitHub API and live page review 2026-12-17'
    },
    verification_date: null,
    verification_evidence: [],
    known_issues: [],
    metadata_source: 'playability expansion research 2026-12-17',
    source_refs: []
  };
}

const PORT_UPDATES = [
  {
    game_id: '2048',
    port: buildPort({
      name: 'w4-2048 (WASM-4 port)',
      source_url: SOURCE_URLS.w4_2048,
      source_repository: 'https://github.com/peterhellberg/w4-2048',
      technology: ['WebAssembly', 'JavaScript', 'Canvas', 'WASM-4', 'TinyGo'],
      engine: 'WASM-4 web runtime',
      controller_support: ['keyboard', 'touch'],
      keyboard_support: true,
      gamepad_support: false,
      touch_support: true,
      license: 'MIT',
      legal_status: 'OPEN_LICENSE',
      web_port_release_year: 2021,
      notes: [
        'GitHub API on 2026-12-17 reports MIT, homepage https://peter.tilde.team/games/w4-2048/ and TinyGo.',
        'The live page exposes a WASM-4 canvas (393x393 in the 2026-12-17 browser check).',
        'This is an alternative browser port of 2048; the official play2048.co port keeps its own historical status.'
      ]
    })
  },
  {
    game_id: 'floppy-bird',
    port: buildPort({
      name: 'GitHub Pages build',
      source_url: SOURCE_URLS.floppyBird,
      source_repository: 'https://github.com/nebez/floppybird',
      technology: ['HTML5', 'JavaScript', 'CSS'],
      engine: 'custom DOM game',
      controller_support: ['keyboard', 'mouse', 'touch'],
      keyboard_support: true,
      gamepad_support: false,
      touch_support: true,
      license: 'Apache-2.0',
      legal_status: 'OPEN_LICENSE',
      notes: [
        'GitHub API on 2026-12-17 reports Apache-2.0, default branch gh-pages and GitHub Pages enabled for nebez/floppybird.',
        'The live page credits the original game/concept/art to Dong Nguyen and the recreation to nebez; the archive links to the page and copies no game files.',
        'The game surface is DOM/CSS (#gamecontainer / #gamescreen), not a canvas.'
      ]
    })
  },
  {
    game_id: 'pac-man',
    port: buildPort({
      name: 'Pacman Canvas (platzhersh)',
      source_url: SOURCE_URLS.pacmanCanvas,
      source_repository: 'https://github.com/platzhersh/pacman-canvas',
      technology: ['HTML5', 'JavaScript', 'Canvas'],
      engine: 'custom canvas game',
      controller_support: ['keyboard', 'touch'],
      keyboard_support: true,
      gamepad_support: false,
      touch_support: true,
      license: 'CC0-1.0',
      legal_status: 'PARTIAL_OPEN_LICENSE',
      web_port_release_year: 2012,
      notes: [
        'GitHub API on 2026-12-17 reports CC0-1.0 and repository creation 2012-07-20 for platzhersh/pacman-canvas.',
        'The live page is an HTML5 Canvas Pac-Man reimplementation. Original Pac-Man rights remain with Namco; the port license does not grant original arcade assets, and no original arcade files are copied into this archive.'
      ]
    })
  }
];

const HEXGL_UPDATE = {
  game_id: 'hexgl',
  source_url: SOURCE_URLS.hexgl,
  notes: [
    'Live HTTPS page checked on 2026-12-17. The page presents START, then a Click/Touch to continue prompt, then the WebGL canvases.',
    'GitHub API on 2026-12-17 reports MIT for BKcore/HexGL.'
  ]
};

const NEW_GAMES = [
  buildGame({
    id: 'skifree-js',
    title: 'SkiFree',
    aliases: ['Skifree.js', 'SkiFree.js'],
    developer: 'Dan Friedman (basicallydan)',
    original_release_year: 1991,
    genre: ['sports', 'arcade', 'casual'],
    original_platform: 'windows-classic',
    legal_status: 'PARTIAL_OPEN_LICENSE',
    description: 'A JavaScript and Canvas browser port of Chris Pirih\'s 1991 SkiFree downhill skiing game, including trees, monsters, distance tracking and touch controls.',
    notes: [
      'Original SkiFree (1991) is by Chris Pirih and was published by Microsoft; the JavaScript port is by basicallydan.',
      'README credits the SkiFree sprites to Wing Wang Wao at The Spriters Resource. GitHub API on 2026-12-17 reports MIT for the repository code; separate rights to the sprites were not established in this review.',
      'The live GitHub Pages build is linked only; no game code, sprites or other assets are copied into this archive.'
    ],
    source_repository: 'https://github.com/basicallydan/skifree.js',
    license: 'MIT (code; sprites credited to The Spriters Resource, separate asset rights not established)',
    platform_release_notes: 'SkiFree was released for Windows 3.x / classic Windows in 1991; the web port is a later JavaScript recreation.'
  }, buildPort({
    name: 'Skifree.js GitHub Pages build',
    source_url: SOURCE_URLS.skifree,
    source_repository: 'https://github.com/basicallydan/skifree.js',
    technology: ['HTML5', 'JavaScript', 'Canvas'],
    engine: 'custom canvas game',
    controller_support: ['keyboard', 'touch'],
    keyboard_support: true,
    gamepad_support: false,
    touch_support: true,
    license: 'MIT (code; sprite credit noted in README)',
    legal_status: 'PARTIAL_OPEN_LICENSE',
    notes: [
      'GitHub API on 2026-12-17 reports MIT and homepage https://basicallydan.github.io/skifree.js.',
      'README says the port supports keyboard and touch/mobile control and credits the source sprites to The Spriters Resource.'
    ]
  })),
  buildGame({
    id: 'clumsy-bird',
    title: 'Clumsy Bird',
    aliases: ['ClumsyBird'],
    developer: 'Ellison Leão (ellisonleao)',
    original_release_year: 2014,
    genre: ['arcade', 'casual', 'endless-runner'],
    original_platform: 'browser-html5',
    legal_status: 'OPEN_LICENSE',
    description: 'A MelonJS and HTML5 Canvas endless flyer by Ellison Leão; its README describes it as a MelonJS "Flappy Bird" clone.',
    notes: [
      'GitHub API on 2026-12-17 reports GPL-3.0, archived=true and homepage https://ellisonleao.github.io/clumsy-bird/.',
      'The live GitHub Pages build is linked only. No Flappy Bird ROM or original Flappy Bird assets are included in this archive.'
    ],
    source_repository: 'https://github.com/ellisonleao/clumsy-bird',
    license: 'GPL-3.0',
    platform_release_notes: 'Browser-native MelonJS release hosted on GitHub Pages.'
  }, buildPort({
    name: 'Official GitHub Pages build',
    source_url: SOURCE_URLS.clumsyBird,
    source_repository: 'https://github.com/ellisonleao/clumsy-bird',
    technology: ['HTML5', 'JavaScript', 'Canvas', 'MelonJS'],
    engine: 'MelonJS',
    controller_support: ['keyboard', 'mouse', 'touch'],
    keyboard_support: true,
    gamepad_support: false,
    touch_support: true,
    license: 'GPL-3.0',
    legal_status: 'OPEN_LICENSE',
    web_port_release_year: 2014,
    notes: [
      'GitHub API on 2026-12-17 reports GPL-3.0 and homepage https://ellisonleao.github.io/clumsy-bird/.',
      'Repository is archived; the GitHub Pages page still served a 900x600 canvas (browser check 2026-12-17).'
    ]
  })),
  buildGame({
    id: 'blockly-games-maze',
    title: 'Blockly Games: Maze',
    aliases: ['Blockly Maze'],
    developer: 'Google Blockly team / Blockly Games contributors',
    publisher: 'Google',
    original_release_year: 2014,
    genre: ['education', 'puzzle', 'maze'],
    original_platform: 'browser-html5',
    legal_status: 'OPEN_LICENSE',
    description: 'A Blockly visual-programming puzzle: assemble blocks and run the program to guide the character through the maze.',
    notes: [
      'GitHub API on 2026-12-17 reports Apache-2.0 for blockly-games/blockly-games (the old google/blockly-games path redirects there) and homepage https://blockly.games/.',
      'The gameplay surface is the SVG element #svgMaze (400x400 in the 2026-12-17 browser check); the Run Program button executes the block program.',
      'No ROM, BIOS or external game files are required. The archive links to the live site and copies no game files.'
    ],
    source_repository: 'https://github.com/blockly-games/blockly-games',
    license: 'Apache-2.0',
    platform_release_notes: 'Browser-native Blockly Games release; repository created 2014-08-25.'
  }, buildPort({
    name: 'Official Blockly Games page (Maze)',
    source_url: SOURCE_URLS.blocklyMaze,
    source_repository: 'https://github.com/blockly-games/blockly-games',
    technology: ['HTML5', 'JavaScript', 'SVG', 'Blockly'],
    engine: 'Blockly Games',
    controller_support: ['keyboard', 'mouse', 'touch'],
    keyboard_support: true,
    gamepad_support: false,
    touch_support: true,
    license: 'Apache-2.0',
    legal_status: 'OPEN_LICENSE',
    web_port_release_year: 2014,
    notes: [
      'GitHub API on 2026-12-17 reports Apache-2.0 for blockly-games/blockly-games.',
      'SVG game surface #svgMaze; the probe clicks the real Run Program button and waits for the rendered maze to change.'
    ]
  })),
  buildGame({
    id: 'blockly-games-bird',
    title: 'Blockly Games: Bird',
    aliases: ['Blockly Bird'],
    developer: 'Google Blockly team / Blockly Games contributors',
    publisher: 'Google',
    original_release_year: 2014,
    genre: ['education', 'puzzle', 'arcade'],
    original_platform: 'browser-html5',
    legal_status: 'OPEN_LICENSE',
    description: 'A Blockly visual-programming game: assemble blocks and run the program to help the bird reach the target.',
    notes: [
      'GitHub API on 2026-12-17 reports Apache-2.0 for blockly-games/blockly-games and homepage https://blockly.games/.',
      'The gameplay surface is the SVG element #svgBird (400x400 in the 2026-12-17 browser check); the Run Program button executes the block program.',
      'No ROM, BIOS or external game files are required. The archive links to the live site and copies no game files.'
    ],
    source_repository: 'https://github.com/blockly-games/blockly-games',
    license: 'Apache-2.0',
    platform_release_notes: 'Browser-native Blockly Games release; repository created 2014-08-25.'
  }, buildPort({
    name: 'Official Blockly Games page (Bird)',
    source_url: SOURCE_URLS.blocklyBird,
    source_repository: 'https://github.com/blockly-games/blockly-games',
    technology: ['HTML5', 'JavaScript', 'SVG', 'Blockly'],
    engine: 'Blockly Games',
    controller_support: ['keyboard', 'mouse', 'touch'],
    keyboard_support: true,
    gamepad_support: false,
    touch_support: true,
    license: 'Apache-2.0',
    legal_status: 'OPEN_LICENSE',
    web_port_release_year: 2014,
    notes: [
      'GitHub API on 2026-12-17 reports Apache-2.0 for blockly-games/blockly-games.',
      'SVG game surface #svgBird; the probe clicks the real Run Program button and waits for the rendered bird/maze to change.'
    ]
  })),
  buildGame({
    id: 'formula-1-wasm4',
    title: 'Formula 1 (WASM-4)',
    aliases: ['formula1_wasm4'],
    developer: 'joyrider3774',
    original_release_year: null,
    genre: ['racing', 'arcade'],
    original_platform: 'browser-html5',
    legal_status: 'OPEN_LICENSE',
    description: 'A Game & Watch-style Formula 1 racing game for the WASM-4 fantasy console, delivered as a WebAssembly cartridge and Canvas display in the browser.',
    notes: [
      'GitHub API on 2026-12-17 reports MIT and homepage https://joyrider3774.github.io/formula1_wasm4/; repository created 2024-06-17; exact first public release date was not established.',
      'Runs directly in the browser on the WASM-4 runtime with no ROM, BIOS or emulator core.',
      'The live GitHub Pages build is linked only; no cartridge file is copied into this archive.'
    ],
    source_repository: 'https://github.com/joyrider3774/formula1_wasm4',
    license: 'MIT',
    platform_release_notes: 'Browser-native WASM-4 game; original release date not established.'
  }, buildPort({
    name: 'Official GitHub Pages build',
    source_url: SOURCE_URLS.formula1Wasm4,
    source_repository: 'https://github.com/joyrider3774/formula1_wasm4',
    technology: ['WebAssembly', 'JavaScript', 'Canvas', 'WASM-4'],
    engine: 'WASM-4 web runtime',
    controller_support: ['keyboard', 'touch'],
    keyboard_support: true,
    gamepad_support: false,
    touch_support: true,
    license: 'MIT',
    legal_status: 'OPEN_LICENSE',
    notes: [
      'GitHub API on 2026-12-17 reports MIT and homepage https://joyrider3774.github.io/formula1_wasm4/.',
      'Browser check on 2026-12-17 showed the WASM-4 canvas plus on-screen X/Z controls.'
    ]
  })),
  buildGame({
    id: 'sapper-wasm4',
    title: 'Sapper (WASM-4)',
    aliases: ['Sapper'],
    developer: 'ov7a',
    original_release_year: null,
    genre: ['puzzle'],
    original_platform: 'browser-html5',
    legal_status: 'OPEN_LICENSE',
    description: 'A Minesweeper-style puzzle game for the WASM-4 fantasy console, delivered as a WebAssembly cartridge and Canvas display in the browser.',
    notes: [
      'GitHub API on 2026-12-17 reports MIT and homepage https://ov7a.github.io/sapper/; repository created 2024-06-29; exact first public release date was not established.',
      'Runs directly in the browser on the WASM-4 runtime with no ROM, BIOS or emulator core.',
      'The live GitHub Pages build is linked only; no cartridge file is copied into this archive.'
    ],
    source_repository: 'https://github.com/ov7a/sapper',
    license: 'MIT',
    platform_release_notes: 'Browser-native WASM-4 game; original release date not established.'
  }, buildPort({
    name: 'Official GitHub Pages build',
    source_url: SOURCE_URLS.sapperWasm4,
    source_repository: 'https://github.com/ov7a/sapper',
    technology: ['WebAssembly', 'JavaScript', 'Canvas', 'WASM-4'],
    engine: 'WASM-4 web runtime',
    controller_support: ['keyboard', 'touch'],
    keyboard_support: true,
    gamepad_support: false,
    touch_support: true,
    license: 'MIT',
    legal_status: 'OPEN_LICENSE',
    notes: [
      'GitHub API on 2026-12-17 reports MIT and homepage https://ov7a.github.io/sapper/.',
      'Browser check on 2026-12-17 showed the WASM-4 canvas plus on-screen X/Z controls.'
    ]
  }))
];

const PROBE_SPECS = [
  {
    game_id: 'astray',
    port_url: 'https://wwwtyro.github.io/Astray/',
    probe: {
      classification_on_pass: 'PLAYABLE',
      surface_selectors: ['canvas'],
      surface_min: { width: 120, height: 100 },
      allow_loading_overlay: false,
      input: { click_surface_first: true, keys: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'], key_hold_ms: 300, expect_effect: true, post_click_wait_ms: 1500, post_input_wait_ms: 2500 },
      partial_note: null,
      notes: [
        'WebGL maze game. Source inspection on 2026-12-17 shows KeyboardJS.bind.axis maps the four arrow keys (and vim h/j/k/l); W/A/S/D are not mapped. The probe holds real arrow keys for 300ms each, requires a changing WebGL screenshot and allows four measured attempts.'
      ]
    }
  },
  {
    game_id: 'hexgl',
    port_url: SOURCE_URLS.hexgl,
    probe: {
      classification_on_pass: 'PLAYABLE',
      surface_selectors: ['canvas'],
      surface_min: { width: 160, height: 120 },
      allow_loading_overlay: false,
      pre_surface_click_texts: ['START', 'Click/Touch to continue.'],
      pre_surface_click_wait_ms: 2500,
      input: { click_surface_first: true, keys: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'], expect_effect: true, post_input_wait_ms: 2000 },
      partial_note: null,
      notes: [
        'Live GitHub-homepage-backed HexGL build. The probe clicks START and the Click/Touch to continue prompt, then requires the WebGL canvas and a screenshot change from real keyboard input.'
      ]
    }
  },
  {
    game_id: '2048',
    port_url: SOURCE_URLS.w4_2048,
    probe: {
      classification_on_pass: 'PLAYABLE',
      surface_selectors: ['canvas'],
      surface_min: { width: 120, height: 100 },
      allow_loading_overlay: false,
      input: { click_surface_first: true, keys: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyX'], expect_effect: true, post_input_wait_ms: 1600 },
      partial_note: null,
      notes: [
        'w4-2048 WASM-4 port. The probe uses real arrow/X input and requires the Canvas screenshot to change.'
      ]
    }
  },
  {
    game_id: 'floppy-bird',
    port_url: SOURCE_URLS.floppyBird,
    probe: {
      classification_on_pass: 'PLAYABLE',
      surface_selectors: ['#gamecontainer', '#gamescreen', '#sky', '#flyarea'],
      surface_min: { width: 150, height: 100 },
      allow_loading_overlay: false,
      allowed_page_errors: ['NotAllowedError', 'play\\(\\) failed because the user didn\'t interact'],
      input: { click_surface_first: true, keys: ['Space', 'ArrowUp'], expect_effect: true, post_input_wait_ms: 1600 },
      partial_note: null,
      notes: [
        'GitHub Pages DOM/CSS build. The probe clicks the game surface, sends real Space/ArrowUp input and requires a visible screenshot effect.',
        'The page starts its buzz.js sound before a user gesture; Chromium may reject that autoplay play() promise with NotAllowedError. The probe records all page errors and only treats non-autoplay errors as fatal.'
      ]
    }
  },
  {
    game_id: 'pac-man',
    port_url: SOURCE_URLS.pacmanCanvas,
    probe: {
      classification_on_pass: 'PLAYABLE',
      surface_selectors: ['canvas'],
      surface_min: { width: 120, height: 100 },
      allow_loading_overlay: false,
      pre_surface_click_texts: ['Click to Play'],
      pre_surface_click_wait_ms: 1200,
      input: { click_surface_first: true, keys: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'], expect_effect: true, post_input_wait_ms: 1600 },
      partial_note: null,
      notes: [
        'Pacman Canvas (platzhersh). The probe clicks Click to Play, focuses the canvas and sends real arrow keys; it requires a screenshot change.'
      ]
    }
  },
  {
    game_id: 'skifree-js',
    port_url: SOURCE_URLS.skifree,
    probe: {
      classification_on_pass: 'PLAYABLE',
      surface_selectors: ['canvas'],
      surface_min: { width: 120, height: 100 },
      allow_loading_overlay: false,
      input: { click_surface_first: true, keys: ['ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyF'], expect_effect: true, post_input_wait_ms: 1800 },
      partial_note: null,
      notes: [
        'Skifree.js Canvas game. The probe clicks the canvas and sends real skiing keys; it requires a screenshot change.'
      ]
    }
  },
  {
    game_id: 'clumsy-bird',
    port_url: SOURCE_URLS.clumsyBird,
    probe: {
      classification_on_pass: 'PLAYABLE',
      surface_selectors: ['canvas'],
      surface_min: { width: 120, height: 100 },
      allow_loading_overlay: false,
      input: { click_surface_first: true, keys: ['Space', 'ArrowUp'], expect_effect: true, post_input_wait_ms: 2000 },
      partial_note: null,
      notes: [
        'Clumsy Bird MelonJS Canvas game. The probe clicks the surface, sends real Space/ArrowUp input and requires a screenshot change.'
      ]
    }
  },
  {
    game_id: 'blockly-games-maze',
    port_url: SOURCE_URLS.blocklyMaze,
    probe: {
      classification_on_pass: 'PLAYABLE',
      surface_selectors: ['#svgMaze'],
      surface_min: { width: 200, height: 200 },
      allow_loading_overlay: false,
      input: { click_text: 'Run Program', keys: [], expect_effect: true, post_input_wait_ms: 4500 },
      partial_note: null,
      notes: [
        'Blockly Games Maze. The probe clicks the real Run Program button and requires the rendered SVG maze to change.'
      ]
    }
  },
  {
    game_id: 'blockly-games-bird',
    port_url: SOURCE_URLS.blocklyBird,
    probe: {
      classification_on_pass: 'PLAYABLE',
      surface_selectors: ['#svgBird'],
      surface_min: { width: 200, height: 200 },
      allow_loading_overlay: false,
      input: { click_text: 'Run Program', keys: [], expect_effect: true, post_input_wait_ms: 4500 },
      partial_note: null,
      notes: [
        'Blockly Games Bird. The probe clicks the real Run Program button and requires the rendered SVG game to change.'
      ]
    }
  },
  {
    game_id: 'formula-1-wasm4',
    port_url: SOURCE_URLS.formula1Wasm4,
    probe: {
      classification_on_pass: 'PLAYABLE',
      surface_selectors: ['canvas'],
      surface_min: { width: 120, height: 100 },
      allow_loading_overlay: false,
      input: { click_surface_first: true, keys: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyX', 'KeyZ'], expect_effect: true, post_input_wait_ms: 1800 },
      partial_note: null,
      notes: [
        'Formula 1 WASM-4 game. The probe focuses the Canvas with a real click and sends real arrow/X/Z input; it requires a screenshot change.'
      ]
    }
  },
  {
    game_id: 'sapper-wasm4',
    port_url: SOURCE_URLS.sapperWasm4,
    probe: {
      classification_on_pass: 'PLAYABLE',
      surface_selectors: ['canvas'],
      surface_min: { width: 120, height: 100 },
      allow_loading_overlay: false,
      input: { click_surface_first: true, keys: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyX', 'KeyZ'], expect_effect: true, post_input_wait_ms: 1800 },
      partial_note: null,
      notes: [
        'Sapper WASM-4 game. The probe focuses the Canvas with a real click and sends real arrow/X/Z input; it requires a screenshot change.'
      ]
    }
  }
];

const { games } = await readJson('catalog/games.json');
const probesData = await readJson('validation/probes.json');
const gamesById = new Map(games.map((game) => [game.id, game]));
const addedPorts = [];
const addedGames = [];
const updatedPorts = [];

function portForGame(game, url) {
  return game.web_ports.find((port) => port.source_url === url || port.launch_url === url) || null;
}

for (const update of PORT_UPDATES) {
  const game = gamesById.get(update.game_id);
  if (!game) throw new Error(`Unknown game for port update: ${update.game_id}`);
  let target = portForGame(game, update.port.source_url);
  if (!target) {
    target = { ...update.port, playability_expansion_kind: 'added_web_port_to_existing_game' };
    game.web_ports.push(target);
    game.source_repositories = [...new Set([...(game.source_repositories || []), ...(update.port.source_repository ? [update.port.source_repository] : [])])];
    game.emulator_requirements = game.emulator_requirements || [];
    if (!game.emulator_requirements.some((requirement) => requirement.name === update.port.name)) {
      game.emulator_requirements.push({
        name: update.port.name,
        engine: update.port.engine,
        emulator_id: null,
        core_id: null,
        status: 'NEEDS_COMPATIBILITY_TEST'
      });
    }
    addedPorts.push({ game_id: game.id, name: update.port.name, source_url: update.port.source_url });
  } else {
    target.playability_expansion_kind = 'added_web_port_to_existing_game';
  }
}

const hexgl = gamesById.get(HEXGL_UPDATE.game_id);
if (!hexgl) throw new Error('hexgl game record is missing');
const hexglPort = portForGame(hexgl, 'https://hexgl.bkcore.com/play/') || portForGame(hexgl, 'http://hexgl.bkcore.com/play/') || hexgl.web_ports[0];
if (!hexglPort) throw new Error('hexgl web port is missing');
hexglPort.source_url = HEXGL_UPDATE.source_url;
hexglPort.launch_url = HEXGL_UPDATE.source_url;
hexglPort.notes = [...new Set([...(hexglPort.notes || []), ...HEXGL_UPDATE.notes])];
hexglPort.playability_expansion_kind = 'updated_existing_web_port';
updatedPorts.push({ game_id: hexgl.id, name: hexglPort.name, source_url: hexglPort.source_url });

for (const game of NEW_GAMES) {
  if (!gamesById.has(game.id)) {
    games.push(game);
    gamesById.set(game.id, game);
    addedGames.push({ id: game.id, title: game.title });
  }
  const stored = gamesById.get(game.id);
  for (const port of stored.web_ports) port.playability_expansion_kind = 'new_native_browser_game';
}

const existingProbeTitles = new Map(probesData.probes.map((probe, index) => [`${probe.game_id}::${probe.port_index}`, index]));
for (const spec of PROBE_SPECS) {
  const game = gamesById.get(spec.game_id);
  if (!game) throw new Error(`Unknown game for probe: ${spec.game_id}`);
  const portIndex = game.web_ports.findIndex((port) => port.source_url === spec.port_url || port.launch_url === spec.port_url);
  if (portIndex < 0) throw new Error(`No web port matches ${spec.port_url} for ${spec.game_id}`);
  const port = game.web_ports[portIndex];
  const url = port.launch_url || port.source_url;
  const probe = {
    game_id: spec.game_id,
    port_index: portIndex,
    url,
    ...spec.probe
  };
  const title = `${probe.game_id}::${probe.port_index}`;
  if (existingProbeTitles.has(title)) {
    probesData.probes[existingProbeTitles.get(title)] = probe;
  } else {
    probesData.probes.push(probe);
    existingProbeTitles.set(title, probesData.probes.length - 1);
  }
}

for (const game of games) {
  for (const port of game.web_ports) {
    port.playability_class = playabilityClassForStatus(port.verification_status);
  }
  if (!game.execution_status) game.execution_status = executionStatusFromPorts(game.web_ports);
  game.playability_class = playabilityClassForGame(game);
}

await writeJson('catalog/games.json', {
  schema_version: '1.0.0',
  description: 'Canonical game records. One record is one game; alternate console releases live in platform_releases and alternate browser implementations live in web_ports. Unknown facts are null. verification_status is overwritten only from real Playwright test results; see validation/probes.json and validation/reports/. Extended fields are additive for backward compatibility. playability_class is the additive seven-value playability taxonomy; legacy verification_status values remain intact and are mapped explicitly.',
  games
});
await writeJson('validation/probes.json', probesData);

const persistedAddedGames = games
  .filter((game) => game.metadata_source === 'playability expansion research 2026-12-17')
  .map((game) => ({ id: game.id, title: game.title }));
const persistedAddedPorts = games.flatMap((game) => game.web_ports
  .filter((port) => port.playability_expansion_kind === 'added_web_port_to_existing_game')
  .map((port) => ({ game_id: game.id, name: port.name, source_url: port.source_url })));
const persistedUpdatedPorts = games.flatMap((game) => game.web_ports
  .filter((port) => port.playability_expansion_kind === 'updated_existing_web_port')
  .map((port) => ({ game_id: game.id, name: port.name, source_url: port.source_url })));

await writeJson('validation/playability-expansion.json', {
  generated_at: todayUTC(),
  script: 'scripts/apply-playability-expansion.mjs',
  added_games: persistedAddedGames,
  added_web_ports: persistedAddedPorts,
  updated_web_ports: persistedUpdatedPorts,
  probe_titles: probesData.probes.map((probe) => `${probe.game_id}::${probe.port_index}`),
  note: 'This script only adds researched metadata and probes. It never promotes a port to PLAYABLE; run the real Playwright probes and scripts/apply-verification.mjs for that.'
});

console.log(JSON.stringify({
  added_games: persistedAddedGames.length,
  added_web_ports: persistedAddedPorts.length,
  updated_web_ports: persistedUpdatedPorts.length,
  probes: probesData.probes.length
}, null, 2));
