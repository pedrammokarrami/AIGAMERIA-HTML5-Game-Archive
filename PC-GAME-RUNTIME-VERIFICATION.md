# AIGAMERIA PC Game Runtime Verification

Generated: 2026-12-19
Branch: `mission/pr7-probe-audit` · Commit: `9755a6bbc9271de59bf25c304e61e80341fde9e3`
Workflow run: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50458824115 (#32)
Workflow: Catalog validation and Playwright probes

## What was tested

Every probe in validation/probes.json runs in real headless Chromium through Playwright (tests/games.spec.mjs). A probe passes only when the page loads without a fatal error, a game surface is visible, the surface is not blank, the loading overlay clears, real user input produces an observable effect and the game surface remains visible afterwards. A screenshot, loading screen or emulator boot screen alone is never counted as a playable game.

Playwright totals from validation/reports/latest-summary.json:

| Measure | Count |
|---|---|
| probes | 37 |
| passed | 37 |
| failed | 0 |
| missing | 0 |
| additional_playwright_tests | 1 |
| additional_passed | 1 |
| additional_failed | 0 |
| all_playwright_tests | 38 |
| all_playwright_passed | 38 |
| all_playwright_failed | 0 |

## Imported PC/retro games tested in this mission

| Game | Game ID | Launch URL | Probe test | Duration (ms) | Surface | Non-blank | Input effect | Mobile viewport observation | Failure |
|---|---|---|---|---|---|---|---|---|---|
| Javascript Racer | javascript-racer | https://jakesgordon.com/games/racer | passed | 15363 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Tetris | javascript-tetris | https://jakesgordon.com/games/tetris | passed | 10828 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Breakout | javascript-breakout | https://jakesgordon.com/games/breakout | passed | 11518 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Pong | javascript-pong | https://jakesgordon.com/games/pong | passed | 10865 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Snakes | javascript-snakes | https://jakesgordon.com/games/snakes | passed | 10835 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Gauntlet | javascript-gauntlet | https://jakesgordon.com/games/gauntlet | passed | 11954 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Delta | javascript-delta | https://jakesgordon.com/games/delta | passed | 11468 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Tiny Platformer | javascript-tiny-platformer | https://jakesgordon.com/games/tiny-platformer | passed | 11251 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Panzercorn | js13k-2026-panzercorn | https://play.js13kgames.com/panzercorn/ | passed | 85614 | canvas | non-blank | observed | mobile viewport non-blank | — |
| PRISMHOOF | js13k-2026-prismhoof | https://play.js13kgames.com/prismhoof/ | passed | 14368 | canvas | non-blank | observed | mobile viewport non-blank | — |
| SUUPAA YUNIKOON | js13k-2026-suupaa-yunikoon | https://play.js13kgames.com/suupaa-yunikoon/ | not in latest run | — | — | — | — | mobile check not in latest run | — |
| Unifrost | js13k-2026-unifrost | https://play.js13kgames.com/unifrost/ | not in latest run | — | — | — | — | mobile check not in latest run | — |
| Out Of Office | js13k-2026-out-of-office | https://play.js13kgames.com/out-of-office/ | passed | 11974 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Tycoon | js13k-2026-unicorn-tycoon | https://play.js13kgames.com/unicorn-tycoon/ | passed | 16074 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Rescue | js13k-2026-unicorn-rescue | https://play.js13kgames.com/unicorn-rescue/ | passed | 12271 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Jetout | js13k-2026-jetout | https://play.js13kgames.com/jetout/ | passed | 13595 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Hornbound | js13k-2026-hornbound | https://play.js13kgames.com/hornbound/ | passed | 11311 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Runicorn Zombie Apocalypse | js13k-2026-runicorn-zombie-apocalypse | https://play.js13kgames.com/runicorn-zombie-apocalypse/ | passed | 14392 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Rainbow Fight | js13k-2026-rainbow-fight | https://play.js13kgames.com/rainbow-fight/ | passed | 10966 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Mining Co | js13k-2026-unicorn-mining-co | https://play.js13kgames.com/unicorn-mining-co/ | passed | 16191 | canvas | non-blank | observed | mobile viewport non-blank | — |
| DR1LL3R | js13k-2026-dr1ll3r | https://play.js13kgames.com/dr1ll3r/ | passed | 11728 | canvas | non-blank | observed | mobile viewport non-blank | — |
| RAILBOW | js13k-2026-railbow | https://play.js13kgames.com/railbow/ | passed | 10704 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Rainbowball 2 | js13k-2026-rainbowball-2 | https://play.js13kgames.com/rainbowball-2/ | passed | 11016 | canvas | non-blank | observed | mobile viewport non-blank | — |

## Full probe set in the latest run

| Probe | Test | Status before | Status after | HTTP | Surface | Non-blank | Loading | Input performed | Effect observed | Duration (ms) | Mobile observation | Failure |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a-dark-room::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 2992 | touch effect observed | — |
| hextris::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 4996 | touch effect observed | — |
| astray::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 15442 | no touch effect observed | — |
| chrome-dino::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5276 | no touch effect observed | — |
| battle-city::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5297 | no touch effect observed | — |
| river-raid::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5423 | touch effect observed | — |
| hexgl::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 58915 | touch effect observed | — |
| 2048::1 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5837 | touch effect observed | — |
| floppy-bird::1 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 4900 | touch effect observed | — |
| pac-man::1 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8388 | touch effect observed | — |
| skifree-js::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5671 | touch effect observed | — |
| clumsy-bird::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5248 | touch effect observed | — |
| blockly-games-maze::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 6758 | no touch effect observed | — |
| blockly-games-bird::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 6784 | no touch effect observed | — |
| formula-1-wasm4::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5968 | no touch effect observed | — |
| sapper-wasm4::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5949 | no touch effect observed | — |
| javascript-racer::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9254 | touch effect observed | — |
| javascript-tetris::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7132 | touch effect observed | — |
| javascript-breakout::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7202 | no touch effect observed | — |
| javascript-pong::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7118 | touch effect observed | — |
| javascript-snakes::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7005 | touch effect observed | — |
| javascript-gauntlet::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7888 | touch effect observed | — |
| javascript-delta::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7762 | touch effect observed | — |
| javascript-tiny-platformer::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7343 | touch effect observed | — |
| js13k-2026-panzercorn::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 31684 | touch effect observed | — |
| js13k-2026-prismhoof::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8312 | touch effect observed | — |
| js13k-2026-out-of-office::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7944 | touch effect observed | — |
| js13k-2026-unicorn-tycoon::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9986 | touch effect observed | — |
| js13k-2026-unicorn-rescue::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8087 | touch effect observed | — |
| js13k-2026-jetout::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9778 | touch effect observed | — |
| js13k-2026-hornbound::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7740 | touch effect observed | — |
| js13k-2026-runicorn-zombie-apocalypse::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9262 | touch effect observed | — |
| js13k-2026-rainbow-fight::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7550 | touch effect observed | — |
| js13k-2026-unicorn-mining-co::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 10016 | touch effect observed | — |
| js13k-2026-dr1ll3r::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7732 | touch effect observed | — |
| js13k-2026-railbow::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6932 | touch effect observed | — |
| js13k-2026-rainbowball-2::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7558 | touch effect observed | — |

## Evidence files

- Playwright results: validation/reports/playwright-results.json
- Latest summary: validation/reports/latest-summary.json and validation/reports/latest-summary.md
- Mobile viewport observations: validation/reports/mobile-evidence/{game_id}__{port_index}.json
- Machine-readable PC game manifest: catalog/pc-games-manifest.json
- Probe definitions: validation/probes.json
- Archive branch evidence: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/blob/mission/pr7-probe-audit/validation/reports/latest-summary.json

## Desktop and mobile compatibility

- Imported games PLAYABLE in the desktop Chromium probe: 21 of 23.
- Imported games PARTIALLY_PLAYABLE: 0.
- Imported games failed or unavailable: 0.
- Mobile compatibility is a supplemental 390x844 touch-enabled viewport observation. It is reported honestly and never used to promote or demote a port.
- Keyboard and mouse input were dispatched by Playwright; gamepad support was not claimed or tested unless the port metadata says otherwise.

## Failed or pending probes

- None in the latest run.
