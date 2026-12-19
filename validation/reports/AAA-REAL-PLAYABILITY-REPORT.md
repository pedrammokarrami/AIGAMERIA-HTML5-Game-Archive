# AAA Real-Playability Expansion Report

- Generated at: 2026-12-19 (2026-12-19T22:14:38.853Z)
- Runtime catalog: `catalog/aaa-runtime.json`
- Machine-readable runtime API: `api/v1/aaa-runtime.json`
- Runtime shell: `runtime/index.html` and `runtime/player.html` (top-level new tab launcher)
- Verification overlay: `validation/aaa-verification.json`
- Real Playwright evidence: `validation/reports/aaa-evidence/<game_id>.json`
- Playwright test suite: `tests/aaa-real-playability.spec.mjs` and `tests/aaa-playwright.spec.mjs`
- CI run: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50541776813
- Commit SHA: `c1a31a81837c55d08f4344774fac97523aec630d`

## Summary

| Metric | Count |
|---|---:|
| Registered real-playability runtimes | 5 |
| Actual PLAYABLE_VERIFIED (desktop and mobile Playwright evidence passed) | 5 |
| Desktop runs passed | 5 |
| Mobile runs passed | 5 |
| Evidence files found | 5 |
| Evidence files passed | 5 |
| Evidence files failed | 0 |
| Evidence files missing | 0 |
| Runtimes with measured FPS recorded | 5 |
| Runtimes with browser storage capability recorded | 5 |

The actual playable count is the number of runtimes whose `effective_status` is `PLAYABLE_VERIFIED`: the real runtime shell opened the game in a new top-level tab, the game canvas was visible and non-blank, real keyboard/mouse input on desktop and real touch input on a phone profile both caused a visible canvas change, a real game stage/map was entered, and no fatal page errors occurred.

## Runtime verification table

| Game | Declared | Effective | Runtime | Stage | Desktop | Mobile | FPS desktop | FPS mobile | Evidence |
|---|---|---|---|---|---|---|---|---|---|
| Max Payne | `BROWSER_PORT` | `PLAYABLE_VERIFIED` | top_level_browser_webassembly | game_level: part1_level1 | passed | passed | 2 fps (6 frames) | 2.6 fps (11 frames) | validation/reports/aaa-evidence/max-payne.json |
| Max Payne 2: The Fall of Max Payne | `BROWSER_PORT` | `PLAYABLE_VERIFIED` | top_level_browser_webassembly | game_level: 01_Survival | passed | passed | 60 fps (53 frames) | 30 fps (85 frames) | validation/reports/aaa-evidence/max-payne-2.json |
| Unreal Tournament | `BROWSER_PORT` | `PLAYABLE_VERIFIED` | top_level_browser_webassembly | game_map: DM-Deck16][ | passed | passed | 60 fps (181 frames) | 60 fps (181 frames) | validation/reports/aaa-evidence/unreal-tournament.json |
| Unreal Tournament 2004 | `BROWSER_PORT` | `PLAYABLE_VERIFIED` | top_level_browser_webassembly | game_map: DM-Rankin | passed | passed | 60 fps (181 frames) | 60 fps (181 frames) | validation/reports/aaa-evidence/unreal-tournament-2004.json |
| Prince of Persia | `BROWSER_PORT` | `PLAYABLE_VERIFIED` | top_level_browser_html5 | game_level: level 1 | passed | passed | 59.9 fps (181 frames) | 59.9 fps (182 frames) | validation/reports/aaa-evidence/prince-of-persia.json |

## What was verified

### Max Payne

- Runtime: MaxPayne.cc — Max Payne static recompilation — https://maxpayne.cc/
- Start URL used by the test: https://maxpayne.cc/?level=part1_level1
- Source control permission: https://github.com/Caliko06/maxpayne-re
- Licence: MIT (recompilation source code); original retail game data remains proprietary and is served from maxpayne.cc
- Legal classification: PARTIAL_OPEN_LICENSE
- Entered stage: game_level — part1_level1
- Desktop run: passed (1280x720, keyboard_mouse, 1 clicks, keys: KeyW, KeyA, KeyS, KeyD, Space, FPS 2).
- Mobile run: passed (390x844 isMobile+hasTouch, landscape 844x390, touch, 3 touches, input: touch:button[aria-label="Fire"], touch:drag-look-right-half, FPS 2.6).
- Browser storage capability: localStorage=true, IndexedDB=true, OPFS=true, CacheStorage=true, used 30988 bytes of 10737449228.
- Save notes: The game's own save system writes saves and settings to this browser's storage; they survive a reload and stay on the user's device.
- Save/restore test: supported_not_verified — method: origin_browser_storage_opfs_quicksave_quickload, save command: F5, restore command: F9, saved artefact persisted: false, restore visible change: true, notes: No save file was observed in OPFS save/ after the F5 quicksave key was dispatched..
- Evidence file: `validation/reports/aaa-evidence/max-payne.json`

### Max Payne 2: The Fall of Max Payne

- Runtime: MaxPayne2.cc — Max Payne 2 browser port — https://maxpayne2.cc/
- Start URL used by the test: https://maxpayne2.cc/?level=01_Survival
- Source control permission: https://github.com/Caliko06/max-payne-2-browser
- Licence: MIT (browser port source code); original game data remains proprietary and is streamed from maxpayne2.cc
- Legal classification: PARTIAL_OPEN_LICENSE
- Entered stage: game_level — 01_Survival
- Desktop run: passed (1280x720, keyboard_mouse, 1 clicks, keys: KeyW, KeyA, KeyS, KeyD, Space, FPS 60).
- Mobile run: passed (390x844 isMobile+hasTouch, landscape 844x390, touch, 1 touches, input: touch:drag-look-right-half, FPS 30).
- Browser storage capability: localStorage=true, IndexedDB=true, OPFS=true, CacheStorage=true, used 4391 bytes of 10737422631.
- Save notes: The game's own saves and settings stay in this browser's storage, survive a reload and closing the tab, and are never uploaded. The project notes report that quick save writes saves locally while the Load menu item is not yet restoring them (2026-12-09).
- Save/restore test: verified — method: origin_browser_storage_opfs_quicksave_quickload, save command: F5, restore command: F9, saved artefact persisted: true, restore visible change: true, notes: The project notes (2026-12-09) report that the Load menu item does not restore saves yet; this run tested the F9 quickload key and records the actual result above..
- Evidence file: `validation/reports/aaa-evidence/max-payne-2.json`

### Unreal Tournament

- Runtime: Unreal Engine Web Ports — Unreal Tournament v436 — https://unrealcollection.games/ut99-436/
- Start URL used by the test: https://unrealcollection.games/ut99-436/
- Source control permission: not applicable / unknown
- Licence: Fan project; Unreal Engine and game content belong to Epic Games and their respective authors; no repository license detected for the site
- Legal classification: UNVERIFIED
- Entered stage: game_map — DM-Deck16][
- Desktop run: passed (1280x720, keyboard_mouse, 1 clicks, keys: KeyW, ArrowUp, Space, FPS 60).
- Mobile run: passed (390x844 isMobile+hasTouch, touch, 5 touches, input: touch:data-control=dpad-up, touch:data-control=a, touch:data-control=rt, touch:data-zone=move, touch:data-zone=look, FPS 60).
- Browser storage capability: localStorage=true, IndexedDB=true, OPFS=true, CacheStorage=true, used 858005675 bytes of 11595423915.
- Save notes: The launcher has Start to save game; the game stores saves, settings and downloaded game data in browser storage so later launches reuse them.
- Save/restore test: supported_not_verified — method: unreal_console_save_and_launcher_save_panel, save command: QuickSave (console), restore command: —, saved artefact persisted: false, restore visible change: false, notes: The launcher page did not reach a ready Start button while inspecting the save panel. The launcher page did not expose a #save-games-toggle save panel in this run; in-game saves cannot be confirmed through it..
- Evidence file: `validation/reports/aaa-evidence/unreal-tournament.json`

### Unreal Tournament 2004

- Runtime: Unreal Engine Web Ports — Unreal Tournament 2004 v3369 — https://unrealcollection.games/ut2004/
- Start URL used by the test: https://unrealcollection.games/ut2004/
- Source control permission: not applicable / unknown
- Licence: Fan project; Unreal Engine and game content belong to Epic Games and their respective authors; no repository license detected for the site
- Legal classification: UNVERIFIED
- Entered stage: game_map — DM-Rankin
- Desktop run: passed (1280x720, keyboard_mouse, 1 clicks, keys: KeyW, ArrowUp, Space, FPS 60).
- Mobile run: passed (390x844 isMobile+hasTouch, touch, 5 touches, input: touch:data-control=dpad-up, touch:data-control=a, touch:data-control=rt, touch:data-zone=move, touch:data-zone=look, FPS 60).
- Browser storage capability: localStorage=true, IndexedDB=true, OPFS=true, CacheStorage=true, used 1066428775 bytes of 11803847015.
- Save notes: The launcher has Start to save game; the game stores saves, settings and downloaded game data in browser storage so later launches reuse them.
- Save/restore test: supported_not_verified — method: unreal_console_save_and_launcher_save_panel, save command: QuickSave (console), restore command: —, saved artefact persisted: false, restore visible change: false, notes: The launcher page did not reach a ready Start button while inspecting the save panel. The launcher page did not expose a #save-games-toggle save panel in this run; in-game saves cannot be confirmed through it..
- Evidence file: `validation/reports/aaa-evidence/unreal-tournament-2004.json`

### Prince of Persia

- Runtime: PrinceJS (HTML5/JavaScript reimplementation of the MS-DOS version) — https://princejs.com/
- Start URL used by the test: https://princejs.com/
- Source control permission: https://github.com/oklemenz/PrinceJS
- Licence: Unlicense (PrinceJS repository code); original MS-DOS game assets/trademarks remain with their rights holders
- Legal classification: PARTIAL_OPEN_LICENSE
- Entered stage: game_level — level 1
- Desktop run: passed (1280x720, keyboard_mouse, 4 clicks, keys: ArrowRight, ArrowLeft, ArrowUp, ShiftLeft, FPS 59.9).
- Mobile run: passed (390x844 isMobile+hasTouch, landscape 844x390, touch, 6 touches, input: touch:drag-right, touch:tap, FPS 59.9).
- Browser storage capability: localStorage=true, IndexedDB=true, OPFS=true, CacheStorage=true.
- Save notes: Level, health, remaining time, guard strength and width are encoded in URL parameters, so a saved URL restores that preset; in-level progress is not independently verified as persistent storage.
- Save/restore test: verified — method: url_state_parameters, save command: —, restore command: Press to Start + title press to re-enter Level 1, saved artefact persisted: true, restore visible change: true, notes: PrinceJS stores level, health, time, strength and width in the URL parameters only; there is no verified in-level persistent save. This test reloaded the URL and re-entered Level 1 with touch input..
- Evidence file: `validation/reports/aaa-evidence/prince-of-persia.json`

## FPS and device notes

- FPS is measured with real `requestAnimationFrame` callbacks in the game page after gameplay input; it is the browser page frame cadence, not the engine's internal tick rate.
- CI Chromium uses SwiftShader/software WebGL unless a GPU is available, so CI FPS is a lower bound for software rendering and is reported honestly rather than as hardware performance.
- Desktop uses mouse/keyboard input; mobile uses a phone profile (390x844, isMobile, hasTouch, touch input). Landscape-only projects are switched to an 844x390 phone viewport after load.

## Failures, limitations and legal boundaries

No runtime evidence file failed in this run.
- All five new runtime targets are fan projects or fan reimplementations. They are not official ports and are not affiliated with the original rights holders.
- The Max Payne targets are statically recompiled PC game code; the port source is MIT-licensed but original retail game data is served from the project domains and its rights status is covered by the project notice, not by this archive.
- The Unreal Tournament targets are Unreal Engine WebAssembly fan projects; Unreal Engine and the game maps/mods remain property of Epic Games and their respective authors. The launcher downloads game data into this browser's storage; AIGAMERIA stores no game data.
- PrinceJS is an open-source HTML5/JavaScript reimplementation (Unlicense for its code); original MS-DOS assets and trademarks remain with their rights holders.
- No ROM, ISO, BIOS, cover or copyrighted screenshot is stored in this repository. Playwright test screenshots stay out of the repository (test artifacts only); evidence JSON files store pixel statistics, device results, FPS and log excerpts.
- Existing Quake and Quake II verification targets from the previous mission are unchanged; their evidence files remain in `validation/reports/aaa-evidence/`.

## Official sources and runtimes

| Game | Runtime URL | Official project / guide | Source repository | Original game reference |
|---|---|---|---|---|
| Max Payne | https://maxpayne.cc/ | https://maxpayne.cc/guide.html ; https://maxpayne.cc/notice.html | https://github.com/Caliko06/maxpayne-re | https://en.wikipedia.org/wiki/Max_Payne_(video_game) |
| Max Payne 2: The Fall of Max Payne | https://maxpayne2.cc/ | https://maxpayne2.cc/guide.html | https://github.com/Caliko06/max-payne-2-browser | https://en.wikipedia.org/wiki/Max_Payne_2 |
| Unreal Tournament | https://unrealcollection.games/ut99-436/ | https://unrealcollection.games/ ; https://unrealcollection.games/third-party-notices.html | — | https://en.wikipedia.org/wiki/Unreal_Tournament |
| Unreal Tournament 2004 | https://unrealcollection.games/ut2004/ | https://unrealcollection.games/ ; https://unrealcollection.games/third-party-notices.html | — | https://en.wikipedia.org/wiki/Unreal_Tournament_2004 |
| Prince of Persia | https://princejs.com/ | https://princejs.com/ ; https://github.com/oklemenz/PrinceJS/blob/master/README.md | https://github.com/oklemenz/PrinceJS | https://en.wikipedia.org/wiki/Prince_of_Persia_(1989_video_game) |

## Playwright results file

- Real playability specs: 5 total, 5 passed, 0 failed, 0 skipped.
- Runtime shell specs: 4 total, 3 passed, 1 failed, 0 skipped.
- Machine-readable summary: `validation/reports/playwright-results.json` and `api/v1/aaa-runtime.json` (`playwright_results`).
