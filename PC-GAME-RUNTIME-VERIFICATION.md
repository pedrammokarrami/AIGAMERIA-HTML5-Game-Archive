# AIGAMERIA PC Game Runtime Verification

Generated: 2026-12-18
Branch: `mission/pc-retro-expansion-2026-12-18` · Commit: `bb82ed5bd8560392cd7008cad8b376c6a1dabb67`
Workflow run: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50410665539 (#28)
Workflow: Catalog validation and Playwright probes

## What was tested

Every probe in validation/probes.json runs in real headless Chromium through Playwright (tests/games.spec.mjs). A probe passes only when the page loads without a fatal error, a game surface is visible, the surface is not blank, the loading overlay clears, real user input produces an observable effect and the game surface remains visible afterwards. A screenshot, loading screen or emulator boot screen alone is never counted as a playable game.

Playwright totals from validation/reports/latest-summary.json: | Measure | Count |
|---|---|
| probes | 39 |
| passed | 33 |
| failed | 6 |
| missing | 0 |
| additional_playwright_tests | 1 |
| additional_passed | 1 |
| additional_failed | 0 |
| all_playwright_tests | 40 |
| all_playwright_passed | 34 |
| all_playwright_failed | 6 |

## Imported PC/retro games tested in this mission

| Game | Game ID | Launch URL | Probe test | Duration (ms) | Surface | Non-blank | Input effect | Mobile viewport observation | Failure |
|---|---|---|---|---|---|---|---|---|---|
| Javascript Racer | javascript-racer | https://jakesgordon.com/games/racer | unexpected | 1885 | — | — | — | mobile check not in latest run | Error: Fatal page errors while loading https://jakesgordon.com/games/racer: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD |
| Javascript Tetris | javascript-tetris | https://jakesgordon.com/games/tetris | passed | 10565 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Breakout | javascript-breakout | https://jakesgordon.com/games/breakout | passed | 11523 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Pong | javascript-pong | https://jakesgordon.com/games/pong | passed | 10854 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Snakes | javascript-snakes | https://jakesgordon.com/games/snakes | unexpected | 2055 | — | — | — | mobile check not in latest run | Error: Fatal page errors while loading https://jakesgordon.com/games/snakes: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD |
| Javascript Gauntlet | javascript-gauntlet | https://jakesgordon.com/games/gauntlet | unexpected | 2169 | — | — | — | mobile check not in latest run | Error: Fatal page errors while loading https://jakesgordon.com/games/gauntlet: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD |
| Javascript Delta | javascript-delta | https://jakesgordon.com/games/delta | unexpected | 1970 | — | — | — | mobile check not in latest run | Error: Fatal page errors while loading https://jakesgordon.com/games/delta: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD |
| Javascript Tiny Platformer | javascript-tiny-platformer | https://jakesgordon.com/games/tiny-platformer | passed | 11715 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Panzercorn | js13k-2026-panzercorn | https://play.js13kgames.com/panzercorn/ | passed | 95960 | canvas | non-blank | observed | mobile viewport non-blank | — |
| PRISMHOOF | js13k-2026-prismhoof | https://play.js13kgames.com/prismhoof/ | passed | 12896 | canvas | non-blank | observed | mobile viewport non-blank | — |
| SUUPAA YUNIKOON | js13k-2026-suupaa-yunikoon | https://play.js13kgames.com/suupaa-yunikoon/ | passed | 87607 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unifrost | js13k-2026-unifrost | https://play.js13kgames.com/unifrost/ | unexpected | 180396 | — | — | — | mobile check not in latest run | [31mTest timeout of 180000ms exceeded.[39m |
| Out Of Office | js13k-2026-out-of-office | https://play.js13kgames.com/out-of-office/ | passed | 11607 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Tycoon | js13k-2026-unicorn-tycoon | https://play.js13kgames.com/unicorn-tycoon/ | passed | 15057 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Rescue | js13k-2026-unicorn-rescue | https://play.js13kgames.com/unicorn-rescue/ | passed | 11535 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Jetout | js13k-2026-jetout | https://play.js13kgames.com/jetout/ | passed | 12228 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Hornbound | js13k-2026-hornbound | https://play.js13kgames.com/hornbound/ | passed | 11222 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Runicorn Zombie Apocalypse | js13k-2026-runicorn-zombie-apocalypse | https://play.js13kgames.com/runicorn-zombie-apocalypse/ | passed | 14513 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Rainbow Fight | js13k-2026-rainbow-fight | https://play.js13kgames.com/rainbow-fight/ | passed | 11234 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Mining Co | js13k-2026-unicorn-mining-co | https://play.js13kgames.com/unicorn-mining-co/ | passed | 16619 | canvas | non-blank | observed | mobile viewport non-blank | — |
| DR1LL3R | js13k-2026-dr1ll3r | https://play.js13kgames.com/dr1ll3r/ | passed | 11804 | canvas | non-blank | observed | mobile viewport non-blank | — |
| RAILBOW | js13k-2026-railbow | https://play.js13kgames.com/railbow/ | unexpected | 7118 | — | — | — | mobile check not in latest run | Error: Fatal page errors after input at https://play.js13kgames.com/railbow/: Failed to execute 'setValueAtTime' on 'AudioParam': Time must be a finite non-negative number: -0.1 |
| Rainbowball 2 | js13k-2026-rainbowball-2 | https://play.js13kgames.com/rainbowball-2/ | passed | 11431 | canvas | non-blank | observed | mobile viewport non-blank | — |

## Full probe set in the latest run

| Probe | Test | Status before | Status after | HTTP | Surface | Non-blank | Loading | Input performed | Effect observed | Duration (ms) | Mobile observation | Failure |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a-dark-room::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 3185 | touch effect observed | — |
| hextris::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 4986 | touch effect observed | — |
| astray::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 13631 | no touch effect observed | — |
| chrome-dino::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5609 | no touch effect observed | — |
| battle-city::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5156 | touch effect observed | — |
| river-raid::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6572 | touch effect observed | — |
| hexgl::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 42580 | touch effect observed | — |
| 2048::1 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6018 | touch effect observed | — |
| floppy-bird::1 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 5010 | touch effect observed | — |
| pac-man::1 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9134 | touch effect observed | — |
| skifree-js::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5613 | touch effect observed | — |
| clumsy-bird::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5305 | touch effect observed | — |
| blockly-games-maze::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 6983 | touch effect observed | — |
| blockly-games-bird::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 7017 | no touch effect observed | — |
| formula-1-wasm4::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5854 | no touch effect observed | — |
| sapper-wasm4::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5772 | no touch effect observed | — |
| javascript-racer::0 | unexpected | NEEDS_COMPATIBILITY_TEST | BROKEN | — | — | — | — | — | — | 1885 | not tested | Error: Fatal page errors while loading https://jakesgordon.com/games/racer: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD |
| javascript-tetris::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6786 | touch effect observed | — |
| javascript-breakout::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7187 | no touch effect observed | — |
| javascript-pong::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6987 | touch effect observed | — |
| javascript-snakes::0 | unexpected | NEEDS_COMPATIBILITY_TEST | BROKEN | — | — | — | — | — | — | 2055 | not tested | Error: Fatal page errors while loading https://jakesgordon.com/games/snakes: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD |
| javascript-gauntlet::0 | unexpected | NEEDS_COMPATIBILITY_TEST | BROKEN | — | — | — | — | — | — | 2169 | not tested | Error: Fatal page errors while loading https://jakesgordon.com/games/gauntlet: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD |
| javascript-delta::0 | unexpected | NEEDS_COMPATIBILITY_TEST | BROKEN | — | — | — | — | — | — | 1970 | not tested | Error: Fatal page errors while loading https://jakesgordon.com/games/delta: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD |
| javascript-tiny-platformer::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7663 | touch effect observed | — |
| js13k-2026-panzercorn::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 26267 | no touch effect observed | — |
| js13k-2026-prismhoof::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8025 | touch effect observed | — |
| js13k-2026-suupaa-yunikoon::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 21065 | touch effect observed | — |
| js13k-2026-unifrost::0 | unexpected | NEEDS_COMPATIBILITY_TEST | BROKEN | — | — | — | — | — | — | 180396 | not tested | [31mTest timeout of 180000ms exceeded.[39m |
| js13k-2026-out-of-office::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7789 | touch effect observed | — |
| js13k-2026-unicorn-tycoon::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9563 | touch effect observed | — |
| js13k-2026-unicorn-rescue::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7769 | touch effect observed | — |
| js13k-2026-jetout::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8611 | touch effect observed | — |
| js13k-2026-hornbound::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7632 | touch effect observed | — |
| js13k-2026-runicorn-zombie-apocalypse::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9265 | touch effect observed | — |
| js13k-2026-rainbow-fight::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7679 | touch effect observed | — |
| js13k-2026-unicorn-mining-co::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 10273 | touch effect observed | — |
| js13k-2026-dr1ll3r::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7816 | touch effect observed | — |
| js13k-2026-railbow::0 | unexpected | NEEDS_COMPATIBILITY_TEST | BROKEN | — | — | — | — | — | — | 7118 | not tested | Error: Fatal page errors after input at https://play.js13kgames.com/railbow/: Failed to execute 'setValueAtTime' on 'AudioParam': Time must be a finite non-negative number: -0.1 |
| js13k-2026-rainbowball-2::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7758 | touch effect observed | — |

## Evidence files

- Playwright results: validation/reports/playwright-results.json
- Latest summary: validation/reports/latest-summary.json and validation/reports/latest-summary.md
- Mobile viewport observations: validation/reports/mobile-evidence/{game_id}__{port_index}.json
- Machine-readable PC game manifest: catalog/pc-games-manifest.json
- Probe definitions: validation/probes.json
- Archive branch evidence: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/blob/mission/pc-retro-expansion-2026-12-18/validation/reports/latest-summary.json

## Desktop and mobile compatibility

- Imported games PLAYABLE in the desktop Chromium probe: 17 of 23.
- Imported games PARTIALLY_PLAYABLE: 0.
- Imported games failed or unavailable: 6.
- Mobile compatibility is a supplemental 390x844 touch-enabled viewport observation. It is reported honestly and never used to promote or demote a port.
- Keyboard and mouse input were dispatched by Playwright; gamepad support was not claimed or tested unless the port metadata says otherwise.

## Failed or pending probes

- javascript-racer::0 — unexpected: Error: Fatal page errors while loading https://jakesgordon.com/games/racer: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD
- javascript-snakes::0 — unexpected: Error: Fatal page errors while loading https://jakesgordon.com/games/snakes: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD
- javascript-gauntlet::0 — unexpected: Error: Fatal page errors while loading https://jakesgordon.com/games/gauntlet: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD
- javascript-delta::0 — unexpected: Error: Fatal page errors while loading https://jakesgordon.com/games/delta: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD
- js13k-2026-unifrost::0 — unexpected: [31mTest timeout of 180000ms exceeded.[39m
- js13k-2026-railbow::0 — unexpected: Error: Fatal page errors after input at https://play.js13kgames.com/railbow/: Failed to execute 'setValueAtTime' on 'AudioParam': Time must be a finite non-negative number: -0.1
