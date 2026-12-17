# AIGAMERIA HTML5 & WASM Game Archive

A structured, source-backed catalog of games that can be launched in a browser through HTML5, JavaScript, WebGL, WebAssembly, DOS browser runtimes and browser ports.

Repository: <https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive>

This repository is designed to be consumed by AIGAMERIA's Game Library without coupling the catalog to any emulator or player. EmulatorJS, webЯcade, WebRetro, Nostalgist.js, js-dos or a future AIGAMERIA player can all read the same records.

## What is in the archive

- **Expanded catalog: 1344 unique games** (the baseline 48 records are preserved, plus 1290 discovered from libretro-database metadata and 6 curated native browser games added by the playability mission). A game with several console releases has multiple `platform_releases`; a game with several browser/emulator routes has multiple `web_ports`, so a route is not counted as a second game.
- **1352 web-port/emulator-route entries** across browser-native titles, source ports, generic emulator routes and research-only console records.
- **47 platforms/consoles**, **31 genres**, **15 emulators**, **26 cores**, and **18 reviewed research sources** (9 with a clear source license at review time).
- **16 Playwright probes** in the current probe set, plus 1 separate Playwright BYO local-import test. The verified full-pass run ([#17](https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50126595226), 2026-12-17) passed **17 of 17 Playwright tests** (16/16 probes + 1/1 BYO import test); later regenerated reports link the newest run.
- Current game execution status: **16 PLAYABLE**, **0 PLAYABLE_WITH_USER_FILES**, **0 PARTIALLY_PLAYABLE**, **744 NEEDS_USER_ASSETS**, **19 EXTERNAL_ONLY**, **5 NEEDS_COMPATIBILITY_TEST**, **1 BROKEN**, **0 UNAVAILABLE**, **559 RESEARCH_ONLY**.
- Current web-port/emulator-route status: **16 PLAYABLE**, **0 PLAYABLE_WITH_USER_FILES**, **0 PARTIALLY_PLAYABLE**, **731 NEEDS_USER_ASSETS**, **21 EXTERNAL_ONLY**, **2 BROKEN**, **8 UNVERIFIED**, **1 UNAVAILABLE**, **560 RESEARCH_ONLY**, **13 NEEDS_ASSETS** (legacy). The seven-value web-port playability classes are **16 PLAYABLE**, **0 PLAYABLE_WITH_USER_FILES**, **0 PARTIALLY_PLAYABLE**, **773 NEEDS_COMPATIBILITY_TEST**, **560 RESEARCH_ONLY**, **2 BROKEN**, **1 UNAVAILABLE**.
- Graphics type: **152 2D**, **584 3D**, **608 2D/3D** (generated records use a documented platform default; see `graphics_type_source`).
- Latest external-link check: **114 URLs checked, 108 OK, 6 non-OK** (3 blocked by the remote site, 3 network errors); no 404/410 dead link was detected in that run. All new native browser launch URLs returned OK.
- Full expansion report: [`EXPANSION-REPORT.md`](EXPANSION-REPORT.md); console coverage: [`CONSOLE-COVERAGE.md`](CONSOLE-COVERAGE.md); tests: [`TEST-REPORT.md`](TEST-REPORT.md); licenses: [`LICENSE-AUDIT.md`](LICENSE-AUDIT.md).
- Playability expansion reports: [`PLAYABILITY-EXPANSION-REPORT.md`](PLAYABILITY-EXPANSION-REPORT.md), [`NATIVE-BROWSER-GAMES.md`](NATIVE-BROWSER-GAMES.md), [`EMULATOR-INTEGRATION-REPORT.md`](EMULATOR-INTEGRATION-REPORT.md), [`PLATFORM-COMPATIBILITY-MATRIX.md`](PLATFORM-COMPATIBILITY-MATRIX.md), [`LICENSE-AND-ASSET-AUDIT.md`](LICENSE-AND-ASSET-AUDIT.md), [`PLAYWRIGHT-EVIDENCE-REPORT.md`](PLAYWRIGHT-EVIDENCE-REPORT.md) and [`UPDATED-API-DOCUMENTATION.md`](UPDATED-API-DOCUMENTATION.md).
- No ROMs, BIOS files, game assets, screenshots of copyrighted games or copied third-party code are stored in this repository.

The exact current status counts are generated, not hand-written, and are available in:

- [`api/v1/stats.json`](api/v1/stats.json)
- [`api/v1/playable-games.json`](api/v1/playable-games.json)
- [`validation/reports/latest-summary.json`](validation/reports/latest-summary.json)

## Status model

`verification_status` is recorded per web port, because one game may run in one browser port and fail in another.

| Status | Meaning |
|---|---|
| `PLAYABLE` | A real Chromium/Playwright probe passed without user files: page loaded, a game surface was visible, no fatal page error occurred, the surface was not blank, the loading overlay cleared, and an input effect was observed. |
| `PLAYABLE_WITH_USER_FILES` | A real Chromium/Playwright run passed only with the documented legal user-supplied ROM/ISO/BIOS or game files. This class is separate from asset-free `PLAYABLE` and is listed in `api/v1/playable-with-user-files.json`. |
| `PARTIALLY_PLAYABLE` | A real probe passed the limited checks described in its probe note. The note says what was not verified. |
| `NEEDS_COMPATIBILITY_TEST` | A credible port or emulator route exists, but this specific game has not passed a per-game Playwright test. Legacy `NEEDS_USER_ASSETS`, `NEEDS_ASSETS`, `EXTERNAL_ONLY` and `UNVERIFIED` map here. |
| `RESEARCH_ONLY` | Technical research, console metadata or an experimental implementation only; no verified per-game browser execution route is claimed. |
| `EXTERNAL_ONLY` | Legacy value: the game is playable on the source website; this archive links to that page and does not copy the game. |
| `NEEDS_ASSETS` | Legacy value: the web build requires original game files or other external assets that are not included here. |
| `NEEDS_USER_ASSETS` | Legacy value: an emulator route requires legally obtained user files. This is not BROKEN and not PLAYABLE. |
| `BROKEN` | A real Playwright test attempted the page and failed. See `known_issues` and `test_report`. |
| `UNVERIFIED` | Legacy value: the game was identified, but no Playwright verification has passed yet. This is not a playable claim. |
| `UNAVAILABLE` | The source or launch page is unavailable. |

Every game and web port also carries the additive seven-value `playability_class`: `PLAYABLE`, `PLAYABLE_WITH_USER_FILES`, `PARTIALLY_PLAYABLE`, `NEEDS_COMPATIBILITY_TEST`, `RESEARCH_ONLY`, `BROKEN`, `UNAVAILABLE`. Existing status values and API paths remain for backward compatibility; see [`CATALOG_SCHEMA.md`](CATALOG_SCHEMA.md) and [`UPDATED-API-DOCUMENTATION.md`](UPDATED-API-DOCUMENTATION.md).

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
│   └── sources.json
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
│   └── apply-verification.mjs
├── tests/games.spec.mjs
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
| `api/v1/playability.json` | Seven-value taxonomy, legacy mapping and per-game/per-port evidence |
| `api/v1/playable-with-user-files.json` | Only the user-file-required playable class |
| `api/v1/native-browser-games.json` | Browser-native games and ports with classes, licenses and evidence |
| `api/v1/emulator-integration.json` | Emulator/core route counts and infrastructure status |
| `api/v1/platform-compatibility.json` | Per-platform playability class matrix and game IDs |
| `api/v1/user-file-requirements.json` | Per-platform legal user-file and BIOS requirements for BYO routes |
| `api/v1/playwright-evidence.json` | Real run metadata, probe evidence and mobile observations |

See [`UPDATED-API-DOCUMENTATION.md`](UPDATED-API-DOCUMENTATION.md) for the additive endpoints, fields and compatibility guarantees.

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
4. Installs Chromium and runs the real Playwright probes in `tests/games.spec.mjs`.
5. Reads Playwright's JSON output, updates only the probed web ports, and writes `validation/reports/latest-summary.json` and `.md`.
6. Uploads the reports, Playwright output and failure screenshots as a GitHub Actions artifact.
7. On a `mission/*` branch push, commits the real verification result back to that branch with `[skip ci]`.

The probes check the items the mission requires: HTTP availability, fatal JavaScript errors, a visible canvas or DOM game surface, a non-blank surface, loading-overlay clearance, user input dispatch where automatable, and a visible effect. A page merely opening is not enough; see `tests/games.spec.mjs`.

Current results: [GitHub Actions](https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions) · committed summary in `validation/reports/latest-summary.md`.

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
