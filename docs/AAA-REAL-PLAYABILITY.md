# AAA real-playability runtime layer

`catalog/aaa-runtime.json` records the concrete browser runtimes that AIGAMERIA opens for discovered AAA and high-graphics games. Each runtime is a fan project or fan reimplementation that runs in its own top-level browser tab. AIGAMERIA links to the project and opens its runtime; it does not host ROMs, ISOs, BIOS files or game data.

## Runtime shell

- `runtime/index.html` lists every registered runtime with its declared/effective status, project, engine, device support, save notes and evidence state.
- `runtime/player.html?game=<id>` is the launcher for one runtime. It explains the runtime, its controls, save/restore behaviour, loading/error handling, legal notes and limitations, then opens the game's runtime URL in a new top-level tab with `window.open(url, '_blank')`.
- If the browser blocks the new tab, the launcher shows an error and a direct link to the same runtime URL.
- An unknown `?game=` id shows an error listing the registered runtimes.
- The launcher keeps only the user's last launch in this browser under `localStorage` key `aigameria.runtime.v1`. Nothing is uploaded and no game data is stored by the shell.
- `runtime/catalog.js` is generated from `api/v1/aaa-runtime.json` by `scripts/build-aaa-runtime.mjs`; the pages read the API first and fall back to the embedded catalog when they are opened from disk.

## Statuses

`catalog/aaa-runtime.json` entries do not declare `PLAYABLE_VERIFIED` themselves. The discovery manifest keeps the research status (for the current targets `BROWSER_PORT`) and the runtime layer computes the effective status:

- `PLAYABLE_VERIFIED` only when `validation/reports/aaa-evidence/<game_id>.json` has `passed: true`, `canvas_visible: true`, `canvas_visible_after: true`, `non_blank: true`, `screenshot_changed: true`, `input_performed: true` and no `page_errors`, and both the desktop and mobile device runs passed.
- `BROWSER_PORT` when the runtime is linked but no passing runtime evidence exists.
- Other discovery statuses (`ENGINE_AVAILABLE`, `BYOG_REQUIRED`, `CLOUD_ONLY`, `RESEARCH_REQUIRED`, `BLOCKED`) stay at their declared value when no runtime evidence applies.

A project link, README, screenshot or page opening alone never promotes a status.

## Playwright test

`tests/aaa-real-playability.spec.mjs` serves the repository on a local static server and runs one real Chromium test per runtime entry:

1. Opens `runtime/player.html?game=<id>`, checks the launcher metadata and clicks/taps the Launch button.
2. Waits for the game in a real top-level tab opened by the shell.
3. Desktop context: 1280x720, keyboard and mouse; sends real gameplay keys and requires a visible canvas change.
4. Mobile context: 390x844 `isMobile` + `hasTouch`, touch input on the game's own touch controls; landscape-only projects are switched to a 844x390 phone viewport after load.
5. Requires a visible, non-blank gameplay canvas, entry into a real game level/map (via the project's `?level=` start URL or the launcher's map selector), no fatal page errors, and records a real `requestAnimationFrame` FPS measurement and browser storage capability.
6. Writes `validation/reports/aaa-evidence/<game_id>.json` on pass and fail. Screenshots stay in Playwright test artifacts only and are not committed; the committed evidence stores pixel statistics, device results, FPS and log excerpts, not game images.
7. Desktop runs also attempt real persistence and record the honest outcome under `persistence` and `persistence_status` (`verified`, `supported_not_verified`, `attempted_no_supported_path`, `not_tested`); an unsupported capability never fails the gameplay run and is never claimed as verified:
   - Max Payne / Max Payne 2: F5 quicksave via the game's own save system into OPFS `save/`, reload the start URL, F9 quickload and compare a real canvas frame. Max Payne 2's project notes (2026-12-09) say the Load menu item does not restore saves yet; the F9 result is recorded as measured.
   - PrinceJS: URL parameters only (`level`, `health`, `time`, `strength`, `width`); the test reloads the URL and re-enters Level 1 with real input. No in-level persistent save is claimed.
   - Unreal Tournament / UT2004: dispatches the `QuickSave` console command and reopens the launcher to inspect the Saved games panel (`#save-games-toggle`, `#save-games-body`, `.save-game-row`); if a save row exists it selects it with Start and checks for a non-blank game frame.
8. Mobile QA tests: `runtime-shell::mobile-qa-viewports` runs 390x844, 360x800 and 844x390 landscape on `runtime/index.html` and `runtime/player.html` (no horizontal overflow, popup launch, blocked-popup fallback, browser back navigation, localStorage launch history after reload); `<game_id>::mobile-qa-360x800` runs each game at 360x800 rotated to 800x360 with real touch input and overflow/canvas measurements. Evidence goes to `validation/reports/aaa-mobile-qa/`.
9. `max-payne::mobile-performance-diagnostics` measures real `requestAnimationFrame` FPS, engine `d3d8 Present` cadence from the engine log, visible canvas update cadence from successive screenshots, input-to-visible-change latency and renderer info across phone 390x844 DPR 2 baseline, 844x390 landscape, DPR 1, `mp.forceWebGL2=1` WebGL 2 compatibility, `?profile=ultralite` and a desktop 1280x720 reference. It writes `validation/reports/aaa-mobile-performance/max-payne.json`. Desktop playability and phone performance are classified separately; CI FPS is never edited or faked, and real hardware-phone performance stays unverified.

Current adapter targets:

| Game | Runtime | Adapter | Stage entered by the test |
|---|---|---|---|
| Max Payne | `https://maxpayne.cc/` | `maxpayne` | Chapter 1 `part1_level1` (Roscoe Street Station) via `?level=part1_level1` |
| Max Payne 2 | `https://maxpayne2.cc/` | `maxpayne` | `01_Survival` via `?level=01_Survival` |
| Unreal Tournament | `https://unrealcollection.games/ut99-436/` | `unreal-collection` | `DM-Deck16][` selected with the launcher's Start to custom map control |
| Unreal Tournament 2004 | `https://unrealcollection.games/ut2004/` | `unreal-collection` | DM map selected with the launcher's Start to custom map control |
| Prince of Persia | `https://princejs.com/` | `princejs` | Level 1, verified by the URL state `level=1` |

## Build and verification flow

1. `npm run validate` validates `catalog/aaa-discovery.json` (including the updated runtime URLs, projects and legal statuses), merges it into `catalog/games.json` and validates/deduplicates the catalog. Matched discovery-managed web ports are updated in place (technology, engine, controls, licence, asset requirements) while their verification fields are preserved; a stale earlier discovery port with the same `aaa_discovery_id` is removed when the verified route is linked (or replaced in place when no route is linked) instead of appending a duplicate.
2. `npm run build:catalog` builds `api/v1/*` and then runs `scripts/build-aaa-runtime.mjs`, which writes `api/v1/aaa-runtime.json`, `runtime/catalog.js`, `validation/reports/AAA-REAL-PLAYABILITY-REPORT.md`, `validation/reports/AAA-MOBILE-PERFORMANCE-REPORT.md`, `validation/reports/AAA-LEGAL-STATUS-REPORT.md`, `validation/reports/AAA-MOBILE-QA-REPORT.md` and `validation/reports/AAA-RELEASE-AUDIT-REGRESSION-REPORT.md`.
3. `npm test` runs the existing probes, `tests/aaa-playwright.spec.mjs` and `tests/aaa-real-playability.spec.mjs`.
4. `npm run aaa:verify` reads the evidence and matches each runtime to the catalog web port by the evidence URL first (port launch/source URL matching the evidence runtime/final URL), then by `aaa_discovery_id`. A passing runtime marks that port `PLAYABLE` and the entry `PLAYABLE_VERIFIED`; a failed runtime marks it `BROKEN` and never promotes it.
5. `npm run build:catalog` and `npm run aaa:report` regenerate the API and reports; CI commits them on a `mission/*` branch with `[skip ci]`.

## Legal and asset boundary

- No ROM, ISO, BIOS, game data, cover or copyrighted screenshot is stored in this repository.
- Max Payne and Max Payne 2 are fan static recompilations: the port source is MIT-licensed (verified from each repository's LICENSE file), while original retail game data is served from the project domains (`maxpayne.cc`, `maxpayne2.cc`) and remains proprietary.
- Unreal Tournament and Unreal Tournament 2004 are fan Unreal Engine WebAssembly projects: no repository licence was detected for the site, so their legal classification stays `UNVERIFIED`; the third-party notices list the engine/component licences, and Unreal Engine and the game maps/mods remain the property of Epic Games and their respective authors. The launcher downloads game data into the browser's storage; AIGAMERIA does not store it.
- PrinceJS is an open-source HTML5/JavaScript reimplementation (Unlicense for its code, verified from the repository LICENSE and GitHub API); the original MS-DOS assets and trademarks remain with their rights holders.
- AIGAMERIA links to these projects and opens their runtime pages in a new top-level tab; it never frames, copies or rehosts the games. Full details are in `validation/reports/AAA-LEGAL-STATUS-REPORT.md`.
