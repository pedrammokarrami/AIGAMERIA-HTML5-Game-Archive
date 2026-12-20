# AIGAMERIA HTML5 & WASM Game Archive

A structured, source-backed catalog of games that can be launched in a browser through HTML5, JavaScript, WebGL, WebAssembly, DOS browser runtimes and browser ports.

Repository: <https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive>

This repository is designed to be consumed by AIGAMERIA's Game Library without coupling the catalog to any emulator or player. EmulatorJS, webЯcade, WebRetro, Nostalgist.js, js-dos or a future AIGAMERIA player can all read the same records.

## What is in the archive

- **152 game entities**: 48 in the original catalog plus 104 AAA and high-graphics discovery titles. A game with several console releases has multiple `platform_releases`; a game with several browser implementations has multiple `web_ports`, so a port is not counted as a second game.
- **166 web-port entries** across browser-native titles, source ports and browser-embedded retro games. The AAA discovery merge updates matched discovery ports in place and removes the earlier stale discovery ports for Unreal Tournament, Unreal Tournament 2004 and Prince of Persia instead of keeping duplicates.
- **15 reviewed research sources**, of which 8 had a clear license for the source's own code/list at review time.
- **6 Playwright probes** in the current probe set, **2 AAA discovery verification targets** (Quake Qwasm and Quake II Qwasm2) and **5 real-playability runtime targets** (Max Payne, Max Payne 2, Unreal Tournament, Unreal Tournament 2004 and PrinceJS), each launched through the top-level AIGAMERIA runtime shell and tested on both desktop and phone profiles. Their results are what may change a web port to `PLAYABLE`/`PARTIALLY_PLAYABLE` or a discovery entry to `PLAYABLE_VERIFIED`.
- Latest committed run (2026-12-19): **6 of 6 probes passed**, **2 of 2 AAA discovery verification targets passed**, **5 of 5 real-playability runtimes passed on both desktop and mobile** (10 device runs), **5 of 5 360x800 mobile QA runs and the 390x844/360x800/844x390 runtime-shell mobile QA passed**, and the **Max Payne mobile performance diagnostics** were measured and classified separately from desktop playability. Web ports: **13 PLAYABLE**, **0 PARTIALLY_PLAYABLE**, **45 EXTERNAL_ONLY**, **68 NEEDS_ASSETS**, **3 BROKEN**, **36 UNVERIFIED**, **1 UNAVAILABLE**. Seven platform lines have a verified browser-playable game: **NES**, **Atari 2600**, **Browser HTML5**, **MS-DOS**, **Windows Classic**, **PlayStation 2** and **Xbox (Classic)**.
- Latest recorded external-link check: **140 URLs checked, 129 OK, 11 non-OK** (4 blocked by the remote site, 4 network errors, 3 dead links); see `validation/broken-links.json`.
- No ROMs, BIOS files, game assets, screenshots of copyrighted games or copied third-party code are stored in this repository.

The exact current status counts are generated, not hand-written, and are available in:

- [`api/v1/stats.json`](api/v1/stats.json)
- [`api/v1/playable-games.json`](api/v1/playable-games.json)
- [`validation/reports/latest-summary.json`](validation/reports/latest-summary.json)

## Status model

`verification_status` is recorded per web port, because one game may run in one browser port and fail in another.

| Status | Meaning |
|---|---|
| `PLAYABLE` | A real Chromium/Playwright probe passed: page loaded, a game surface was visible, no fatal page error occurred, the surface was not blank, the loading overlay cleared, and an input effect was observed. |
| `PARTIALLY_PLAYABLE` | A real probe passed the limited checks described in its probe note. The note says what was not verified. |
| `EXTERNAL_ONLY` | The game is playable on the source website; this archive links to that page and does not copy the game. |
| `NEEDS_ASSETS` | The web build requires original game files or other external assets that are not included here. |
| `BROKEN` | A real Playwright test attempted the page and failed. See `known_issues` and `test_report`. |
| `UNVERIFIED` | The game was identified, but no Playwright verification has passed yet. This is not a playable claim. |
| `UNAVAILABLE` | The source or launch page is unavailable. |

Legal status is separate from technical status:

- `OPEN_LICENSE`: the cataloged code has a clear open license; see the notes for asset and trademark caveats.
- `PARTIAL_OPEN_LICENSE`: only part of the stack (for example an engine or port) is open; original game assets/names remain under separate rights.
- `UNVERIFIED`: rights were not clearly established.

A `UNVERIFIED` or `EXTERNAL_ONLY` record is never presented as a tested playable game. A `NEEDS_ASSETS` record is never described as asset-free.

## Repository layout

```text
AIGAMERIA-HTML5-Game-Archive/
├── README.md
├── SOURCES.md
├── LICENSES.md
├── CONTRIBUTING.md
├── CATALOG_SCHEMA.md
├── catalog/
│   ├── games.json
│   ├── platforms.json
│   ├── genres.json
│   ├── sources.json
│   ├── aaa-discovery.json
│   └── aaa-runtime.json
├── runtime/               # top-level launcher pages (catalog.js is generated)
│   ├── index.html
│   ├── player.html
│   ├── player.css
│   ├── shell.js
│   ├── index.js
│   └── player.js
├── platforms/
│   ├── nintendo/README.md
│   ├── sony/README.md
│   ├── sega/README.md
│   ├── atari/README.md
│   ├── microsoft/README.md
│   ├── arcade/README.md
│   └── pc-browser/README.md
├── metadata/games/README.md
├── validation/
│   ├── probes.json
│   ├── reports/README.md
│   ├── broken-links.json
│   └── duplicate-report.json
├── scripts/
│   ├── validate-games.mjs
│   ├── deduplicate.mjs
│   ├── validate-links.mjs
│   ├── build-catalog.mjs
│   ├── build-aaa-runtime.mjs
│   └── apply-verification.mjs
├── tests/
│   ├── games.spec.mjs
│   ├── aaa-playwright.spec.mjs
│   └── aaa-real-playability.spec.mjs
├── api/v1/               # generated by scripts/build-catalog.mjs
├── docs/
└── .github/workflows/ci.yml
```

## Static JSON API for AIGAMERIA

The primary data file is [`catalog/games.json`](catalog/games.json). It is already usable on its own. GitHub Actions also builds a static, emulator-independent API under `api/v1/`:

| Endpoint | Purpose |
|---|---|
| `api/v1/games.json` | Full catalog with status legend and all game/web-port records |
| `api/v1/playable-games.json` | Only games with a `PLAYABLE` or `PARTIALLY_PLAYABLE` web port |
| `api/v1/platforms.json` | All consoles/systems with computed per-platform counts |
| `api/v1/platforms/{platform-id}.json` | Games and browser counts for one console/system |
| `api/v1/genres.json` | Genres with game counts |
| `api/v1/sources.json` | Research sources and their license status |
| `api/v1/search-index.json` | Lightweight search/filter index |
| `api/v1/stats.json` | Complete computed metrics and status by platform, genre, year and legal status |
| `api/v1/aaa-games.json` | Separate AAA and high-graphics game discovery layer with its own evidence-based statuses, graphics tiers, runtime strategies, controls and legal requirements |
| `api/v1/aaa-runtime.json` | Real-playability runtime layer: top-level runtime URLs, start URLs, desktop/mobile Playwright evidence, FPS, browser-storage capability and effective statuses |

Raw URLs on `main` look like:

```text
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/main/api/v1/games.json
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/main/api/v1/platforms/nes.json
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/main/api/v1/stats.json
```

The API has stable game IDs and supports filtering without depending on any UI. AIGAMERIA can filter the full JSON by `title`, `original_release_year`, `genre`, `original_platform`, `web_ports[].verification_status`, `web_ports[].technology`, `web_ports[].license` and `legal_status`.

## Playwright verification

The workflow in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push and pull request:

1. Validates catalog structure and cross-references.
2. Runs the deduplication check.
3. Checks external URLs and records dead, blocked or failing links in `validation/broken-links.json`.
4. Installs Chromium and runs the real Playwright probes in `tests/games.spec.mjs`, the AAA discovery verification targets in `tests/aaa-playwright.spec.mjs` and the real-playability runtime shell tests in `tests/aaa-real-playability.spec.mjs`.
5. Reads Playwright's JSON output, updates only the probed web ports, and writes `validation/reports/latest-summary.json` and `.md`.
6. Uploads the reports, Playwright output and failure screenshots as a GitHub Actions artifact.
7. On a `mission/*` branch push, commits the real verification result back to that branch with `[skip ci]`.

The probes check the items the mission requires: HTTP availability, fatal JavaScript errors, a visible canvas or DOM game surface, a non-blank surface, loading-overlay clearance, user input dispatch where automatable, and a visible effect. A page merely opening is not enough; see `tests/games.spec.mjs`.

Current results: [GitHub Actions](https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions) · committed summary in `validation/reports/latest-summary.md`.

## AAA and high-graphics discovery

`catalog/aaa-discovery.json` is a curated research layer for famous AAA, high-graphics and nostalgic PC/console games. It records a browser-port, engine-port, BYOG (bring your own game files), cloud, research or blocked route for each title, with source links and legal notes. It is not part of the main game count until `scripts/apply-aaa-discovery.mjs` merges it into `catalog/games.json`.

The discovery statuses are `PLAYABLE_VERIFIED`, `BROWSER_PORT`, `ENGINE_AVAILABLE`, `BYOG_REQUIRED`, `CLOUD_ONLY`, `RESEARCH_REQUIRED` and `BLOCKED`. A title is `PLAYABLE_VERIFIED` only when `validation/reports/aaa-evidence/<id>.json` records a passing real Chromium Playwright test (page load, age/start controls, visible non-blank canvas, real mouse/keyboard input, visible canvas change and no fatal page errors). A README, screenshot, demo link or project page never promotes a status.

- `npm run aaa:merge` validates the discovery manifest and merges its entries and browser routes into `catalog/games.json`.
- `tests/aaa-playwright.spec.mjs` runs the real Playwright checks for entries that have a `verify` target.
- `tests/aaa-real-playability.spec.mjs` launches the runtime shell (`runtime/player.html`) and each registered runtime in a real top-level Chromium tab, on a 1280x720 desktop profile with keyboard/mouse and a 390x844 phone profile with touch; it requires a real game stage/map, a visible canvas change from input, no fatal page errors and records FPS and storage capability in `validation/reports/aaa-evidence/<id>.json`. A runtime only becomes `PLAYABLE_VERIFIED` when both device runs pass. The same suite attempts real persistence for every runtime (OPFS quicksave/quickload keys for Max Payne and Max Payne 2, URL state reload/re-entry for PrinceJS, launcher save panel and QuickSave console command for Unreal Tournament and UT2004) and records the honest outcome under `persistence` without failing an unsupported capability; it also runs the `runtime-shell::mobile-qa-viewports` and `<game_id>::mobile-qa-360x800` checks at 390x844, 360x800 and 844x390 landscape, plus the `max-payne::mobile-performance-diagnostics` measurement across phone profiles, DPR 1, WebGL 2 compatibility mode, ultralite profile and a desktop reference. Mobile playability and mobile performance are classified separately; desktop and phone FPS evidence are never edited to look better, and hardware-phone performance stays unverified.
- `npm run aaa:verify` reads the real evidence and writes `validation/aaa-verification.json`; it promotes only entries with passing evidence and matches the catalog web port by the evidence URL first.
- `npm run aaa:report` writes `validation/reports/AAA-GRAPHICS-DISCOVERY-REPORT.md`; `scripts/build-aaa-runtime.mjs` (part of `npm run build:catalog`) writes `api/v1/aaa-runtime.json`, `runtime/catalog.js`, `validation/reports/AAA-REAL-PLAYABILITY-REPORT.md`, `validation/reports/AAA-MOBILE-PERFORMANCE-REPORT.md`, `validation/reports/AAA-LEGAL-STATUS-REPORT.md`, `validation/reports/AAA-MOBILE-QA-REPORT.md` and `validation/reports/AAA-RELEASE-AUDIT-REGRESSION-REPORT.md`.
- `api/v1/aaa-games.json` is the machine-readable discovery API and `api/v1/aaa-runtime.json` the runtime API; `api/v1/stats.json` also exposes the counted effective statuses.
- See [`docs/AAA-REAL-PLAYABILITY.md`](docs/AAA-REAL-PLAYABILITY.md) for the runtime shell, adapter targets, save/device notes and legal boundaries.

The discovery layer follows the same legal boundary as the rest of the archive: no ROMs, ISOs, BIOS files, game assets or copyrighted screenshots are stored. `media_url` links to the official project or official game page; BYOG entries list the files the user must supply, and those files must be processed locally in any future AIGAMERIA import.

## Classification

Games are organized by manufacturer, console family, generation and release year in `catalog/platforms.json` and the per-platform folders. Games can have:

- `original_release_year`: first release year.
- `web_port_release_year`: browser release year, when known; otherwise `null`.
- `platform_releases[].release_year`: console/system release years.
- `original_platform` and `platform_releases`: console/system classification.

Unknown values are `null`, never guessed.

Platforms with no verified browser-playable example are marked `research_only` or `unsupported_research`. PlayStation 3 and PlayStation 4 are explicitly recorded as **Unsupported / Research**, not as browser-playable consoles. Nintendo 3DS, PlayStation Vita, Sega Saturn, Atari Jaguar and similar lines are research-only until a real browser example exists.

## Legal and content boundaries

- This archive links to projects and game pages; it does not host ROMs, BIOS files, game assets or copied source code.
- Licenses are recorded separately from technical playability.
- A source's open license for an emulator or engine does not grant rights to a commercial game's assets.
- External sites can change or disappear; `UNVERIFIED`, `BROKEN`, `UNAVAILABLE` and `NEEDS_ASSETS` are kept explicit instead of hiding uncertainty.
- See [`SOURCES.md`](SOURCES.md), [`LICENSES.md`](LICENSES.md) and [`docs/UNSUPPORTED.md`](docs/UNSUPPORTED.md).

## License

Repository code, schema and original catalog metadata are released under the MIT License (see [`LICENSE`](LICENSE)). Third-party projects, games, engines and lists remain under their own licenses; see [`LICENSES.md`](LICENSES.md).
