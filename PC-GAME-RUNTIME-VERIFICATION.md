# AIGAMERIA PC Game Runtime Verification

Generated: 2026-12-19
Branch: `mission/pc-retro-expansion-2026-12-18` · Commit: `ffca8e60dd3db10d28088b15927bead73e69b9c8`
Workflow run: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50414226957 (#29)
Workflow: Catalog validation and Playwright probes

## What was tested

Every probe in validation/probes.json runs in real headless Chromium through Playwright (tests/games.spec.mjs). A probe passes only when the page loads without a fatal error, a game surface is visible, the surface is not blank, the loading overlay clears, real user input produces an observable effect and the game surface remains visible afterwards. A screenshot, loading screen or emulator boot screen alone is never counted as a playable game.

Playwright totals from validation/reports/latest-summary.json: | Measure | Count |
|---|---|
| probes | 38 |
| passed | 37 |
| failed | 1 |
| missing | 0 |
| additional_playwright_tests | 1 |
| additional_passed | 1 |
| additional_failed | 0 |
| all_playwright_tests | 39 |
| all_playwright_passed | 38 |
| all_playwright_failed | 1 |

## Imported PC/retro games tested in this mission

| Game | Game ID | Launch URL | Probe test | Duration (ms) | Surface | Non-blank | Input effect | Mobile viewport observation | Failure |
|---|---|---|---|---|---|---|---|---|---|
| Javascript Racer | javascript-racer | https://jakesgordon.com/games/racer | passed | 15595 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Tetris | javascript-tetris | https://jakesgordon.com/games/tetris | passed | 10802 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Breakout | javascript-breakout | https://jakesgordon.com/games/breakout | passed | 11536 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Pong | javascript-pong | https://jakesgordon.com/games/pong | passed | 10562 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Snakes | javascript-snakes | https://jakesgordon.com/games/snakes | passed | 10775 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Gauntlet | javascript-gauntlet | https://jakesgordon.com/games/gauntlet | passed | 11978 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Delta | javascript-delta | https://jakesgordon.com/games/delta | passed | 11420 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Tiny Platformer | javascript-tiny-platformer | https://jakesgordon.com/games/tiny-platformer | passed | 11460 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Panzercorn | js13k-2026-panzercorn | https://play.js13kgames.com/panzercorn/ | passed | 161334 | canvas | non-blank | observed | mobile viewport non-blank | — |
| PRISMHOOF | js13k-2026-prismhoof | https://play.js13kgames.com/prismhoof/ | passed | 14448 | canvas | non-blank | observed | mobile viewport non-blank | — |
| SUUPAA YUNIKOON | js13k-2026-suupaa-yunikoon | https://play.js13kgames.com/suupaa-yunikoon/ | unexpected | 180986 | canvas | non-blank | observed | mobile viewport non-blank | [31mTest timeout of 180000ms exceeded.[39m |
| Unifrost | js13k-2026-unifrost | https://play.js13kgames.com/unifrost/ | not in latest run | — | — | — | — | mobile check not in latest run | — |
| Out Of Office | js13k-2026-out-of-office | https://play.js13kgames.com/out-of-office/ | passed | 12358 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Tycoon | js13k-2026-unicorn-tycoon | https://play.js13kgames.com/unicorn-tycoon/ | passed | 16771 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Rescue | js13k-2026-unicorn-rescue | https://play.js13kgames.com/unicorn-rescue/ | passed | 12716 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Jetout | js13k-2026-jetout | https://play.js13kgames.com/jetout/ | passed | 13068 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Hornbound | js13k-2026-hornbound | https://play.js13kgames.com/hornbound/ | passed | 11247 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Runicorn Zombie Apocalypse | js13k-2026-runicorn-zombie-apocalypse | https://play.js13kgames.com/runicorn-zombie-apocalypse/ | passed | 14227 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Rainbow Fight | js13k-2026-rainbow-fight | https://play.js13kgames.com/rainbow-fight/ | passed | 11012 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Mining Co | js13k-2026-unicorn-mining-co | https://play.js13kgames.com/unicorn-mining-co/ | passed | 16442 | canvas | non-blank | observed | mobile viewport non-blank | — |
| DR1LL3R | js13k-2026-dr1ll3r | https://play.js13kgames.com/dr1ll3r/ | passed | 11800 | canvas | non-blank | observed | mobile viewport non-blank | — |
| RAILBOW | js13k-2026-railbow | https://play.js13kgames.com/railbow/ | passed | 10765 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Rainbowball 2 | js13k-2026-rainbowball-2 | https://play.js13kgames.com/rainbowball-2/ | passed | 11038 | canvas | non-blank | observed | mobile viewport non-blank | — |

## Full probe set in the latest run

| Probe | Test | Status before | Status after | HTTP | Surface | Non-blank | Loading | Input performed | Effect observed | Duration (ms) | Mobile observation | Failure |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a-dark-room::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 2991 | touch effect observed | — |
| hextris::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 4974 | touch effect observed | — |
| astray::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 15748 | no touch effect observed | — |
| chrome-dino::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5790 | no touch effect observed | — |
| battle-city::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5367 | no touch effect observed | — |
| river-raid::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5479 | touch effect observed | — |
| hexgl::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 59109 | touch effect observed | — |
| 2048::1 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6119 | touch effect observed | — |
| floppy-bird::1 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 4934 | touch effect observed | — |
| pac-man::1 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8647 | touch effect observed | — |
| skifree-js::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5610 | touch effect observed | — |
| clumsy-bird::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5381 | touch effect observed | — |
| blockly-games-maze::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 6774 | no touch effect observed | — |
| blockly-games-bird::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 6769 | no touch effect observed | — |
| formula-1-wasm4::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5834 | no touch effect observed | — |
| sapper-wasm4::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5935 | no touch effect observed | — |
| javascript-racer::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9137 | touch effect observed | — |
| javascript-tetris::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7027 | touch effect observed | — |
| javascript-breakout::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7220 | no touch effect observed | — |
| javascript-pong::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6893 | touch effect observed | — |
| javascript-snakes::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6962 | touch effect observed | — |
| javascript-gauntlet::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7941 | touch effect observed | — |
| javascript-delta::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7703 | touch effect observed | — |
| javascript-tiny-platformer::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7578 | touch effect observed | — |
| js13k-2026-panzercorn::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 34398 | no touch effect observed | — |
| js13k-2026-prismhoof::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8244 | touch effect observed | — |
| js13k-2026-suupaa-yunikoon::0 | unexpected | NEEDS_COMPATIBILITY_TEST | BROKEN | 200 | canvas | non-blank | cleared | yes | yes | 28797 | touch effect observed | [31mTest timeout of 180000ms exceeded.[39m |
| js13k-2026-out-of-office::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8129 | touch effect observed | — |
| js13k-2026-unicorn-tycoon::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 10244 | touch effect observed | — |
| js13k-2026-unicorn-rescue::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8158 | touch effect observed | — |
| js13k-2026-jetout::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9461 | touch effect observed | — |
| js13k-2026-hornbound::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7673 | touch effect observed | — |
| js13k-2026-runicorn-zombie-apocalypse::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9152 | touch effect observed | — |
| js13k-2026-rainbow-fight::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7578 | touch effect observed | — |
| js13k-2026-unicorn-mining-co::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 10191 | touch effect observed | — |
| js13k-2026-dr1ll3r::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7756 | touch effect observed | — |
| js13k-2026-railbow::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6942 | touch effect observed | — |
| js13k-2026-rainbowball-2::0 | passed | NEEDS_COMPATIBILITY_TEST | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7559 | touch effect observed | — |

## Evidence files

- Playwright results: validation/reports/playwright-results.json
- Latest summary: validation/reports/latest-summary.json and validation/reports/latest-summary.md
- Mobile viewport observations: validation/reports/mobile-evidence/{game_id}__{port_index}.json
- Machine-readable PC game manifest: catalog/pc-games-manifest.json
- Probe definitions: validation/probes.json
- Archive branch evidence: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/blob/mission/pc-retro-expansion-2026-12-18/validation/reports/latest-summary.json

## Desktop and mobile compatibility

- Imported games PLAYABLE in the desktop Chromium probe: 21 of 23.
- Imported games PARTIALLY_PLAYABLE: 0.
- Imported games failed or unavailable: 1.
- Mobile compatibility is a supplemental 390x844 touch-enabled viewport observation. It is reported honestly and never used to promote or demote a port.
- Keyboard and mouse input were dispatched by Playwright; gamepad support was not claimed or tested unless the port metadata says otherwise.

## Failed or pending probes

- js13k-2026-suupaa-yunikoon::0 — unexpected: [31mTest timeout of 180000ms exceeded.[39m
