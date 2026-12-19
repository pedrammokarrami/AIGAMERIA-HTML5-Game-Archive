# AIGAMERIA PC Game Runtime Verification

Generated: 2026-12-19
Branch: `mission/pc-retro-expansion-2026-12-18` · Commit: `e371b7ee51353bea2517e0f83decaaf85b065108`
Workflow run: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50461924636 (#33)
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
| Javascript Racer | javascript-racer | https://jakesgordon.com/games/racer | passed | 14678 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Tetris | javascript-tetris | https://jakesgordon.com/games/tetris | passed | 11111 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Breakout | javascript-breakout | https://jakesgordon.com/games/breakout | passed | 11616 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Pong | javascript-pong | https://jakesgordon.com/games/pong | passed | 11150 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Snakes | javascript-snakes | https://jakesgordon.com/games/snakes | passed | 11123 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Gauntlet | javascript-gauntlet | https://jakesgordon.com/games/gauntlet | passed | 12258 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Delta | javascript-delta | https://jakesgordon.com/games/delta | passed | 11857 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Tiny Platformer | javascript-tiny-platformer | https://jakesgordon.com/games/tiny-platformer | passed | 11566 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Panzercorn | js13k-2026-panzercorn | https://play.js13kgames.com/panzercorn/ | passed | 87212 | canvas | non-blank | observed | mobile viewport non-blank | — |
| PRISMHOOF | js13k-2026-prismhoof | https://play.js13kgames.com/prismhoof/ | passed | 14347 | canvas | non-blank | observed | mobile viewport non-blank | — |
| SUUPAA YUNIKOON | js13k-2026-suupaa-yunikoon | https://play.js13kgames.com/suupaa-yunikoon/ | not in latest run | — | — | — | — | mobile check not in latest run | — |
| Unifrost | js13k-2026-unifrost | https://play.js13kgames.com/unifrost/ | not in latest run | — | — | — | — | mobile check not in latest run | — |
| Out Of Office | js13k-2026-out-of-office | https://play.js13kgames.com/out-of-office/ | passed | 12088 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Tycoon | js13k-2026-unicorn-tycoon | https://play.js13kgames.com/unicorn-tycoon/ | passed | 15944 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Rescue | js13k-2026-unicorn-rescue | https://play.js13kgames.com/unicorn-rescue/ | passed | 12036 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Jetout | js13k-2026-jetout | https://play.js13kgames.com/jetout/ | passed | 13660 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Hornbound | js13k-2026-hornbound | https://play.js13kgames.com/hornbound/ | passed | 11486 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Runicorn Zombie Apocalypse | js13k-2026-runicorn-zombie-apocalypse | https://play.js13kgames.com/runicorn-zombie-apocalypse/ | passed | 14442 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Rainbow Fight | js13k-2026-rainbow-fight | https://play.js13kgames.com/rainbow-fight/ | passed | 11020 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Mining Co | js13k-2026-unicorn-mining-co | https://play.js13kgames.com/unicorn-mining-co/ | passed | 16272 | canvas | non-blank | observed | mobile viewport non-blank | — |
| DR1LL3R | js13k-2026-dr1ll3r | https://play.js13kgames.com/dr1ll3r/ | passed | 11677 | canvas | non-blank | observed | mobile viewport non-blank | — |
| RAILBOW | js13k-2026-railbow | https://play.js13kgames.com/railbow/ | passed | 10656 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Rainbowball 2 | js13k-2026-rainbowball-2 | https://play.js13kgames.com/rainbowball-2/ | passed | 11039 | canvas | non-blank | observed | mobile viewport non-blank | — |

## Full probe set in the latest run

| Probe | Test | Status before | Status after | HTTP | Surface | Non-blank | Loading | Input performed | Effect observed | Duration (ms) | Mobile observation | Failure |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a-dark-room::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 3153 | touch effect observed | — |
| hextris::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5151 | touch effect observed | — |
| astray::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 14965 | no touch effect observed | — |
| chrome-dino::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5153 | no touch effect observed | — |
| battle-city::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5298 | no touch effect observed | — |
| river-raid::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5438 | touch effect observed | — |
| hexgl::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 58429 | touch effect observed | — |
| 2048::1 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6121 | touch effect observed | — |
| floppy-bird::1 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 5046 | touch effect observed | — |
| pac-man::1 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8741 | touch effect observed | — |
| skifree-js::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5635 | touch effect observed | — |
| clumsy-bird::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5381 | touch effect observed | — |
| blockly-games-maze::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 7012 | no touch effect observed | — |
| blockly-games-bird::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 6922 | no touch effect observed | — |
| formula-1-wasm4::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6025 | no touch effect observed | — |
| sapper-wasm4::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5936 | no touch effect observed | — |
| javascript-racer::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9287 | touch effect observed | — |
| javascript-tetris::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7201 | touch effect observed | — |
| javascript-breakout::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7295 | no touch effect observed | — |
| javascript-pong::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7380 | touch effect observed | — |
| javascript-snakes::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7092 | touch effect observed | — |
| javascript-gauntlet::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8050 | touch effect observed | — |
| javascript-delta::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8003 | touch effect observed | — |
| javascript-tiny-platformer::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7465 | touch effect observed | — |
| js13k-2026-panzercorn::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 31970 | touch effect observed | — |
| js13k-2026-prismhoof::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8478 | touch effect observed | — |
| js13k-2026-out-of-office::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7916 | touch effect observed | — |
| js13k-2026-unicorn-tycoon::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9865 | touch effect observed | — |
| js13k-2026-unicorn-rescue::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8034 | touch effect observed | — |
| js13k-2026-jetout::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9847 | touch effect observed | — |
| js13k-2026-hornbound::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7757 | touch effect observed | — |
| js13k-2026-runicorn-zombie-apocalypse::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9282 | touch effect observed | — |
| js13k-2026-rainbow-fight::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7599 | touch effect observed | — |
| js13k-2026-unicorn-mining-co::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 10137 | touch effect observed | — |
| js13k-2026-dr1ll3r::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7729 | touch effect observed | — |
| js13k-2026-railbow::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6905 | touch effect observed | — |
| js13k-2026-rainbowball-2::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7567 | touch effect observed | — |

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
- Imported games failed or unavailable: 0.
- Mobile compatibility is a supplemental 390x844 touch-enabled viewport observation. It is reported honestly and never used to promote or demote a port.
- Keyboard and mouse input were dispatched by Playwright; gamepad support was not claimed or tested unless the port metadata says otherwise.

## Failed or pending probes

- None in the latest run.

## Repeated stability audit (Pong, Unifrost, SUUPAA YUNIKOON)

Independent sequential Chromium audit run by scripts/audit-probe-stability.mjs; evidence is in validation/reports/pc-stability-audit.json. This audit is evidence only and never changes catalog verification statuses.

| Target | Runs | Passed | Blank | Timeout | Errors | Page-error runs | Console-error runs | Failed-request runs | Bad-response runs |
|---|---|---|---|---|---|---|---|---|---|
| javascript-pong | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| js13k-2026-unifrost | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| js13k-2026-suupaa-yunikoon | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

| Audit run | Status | Non-blank | Effect observed | Duration (ms) | Page errors | Console errors | Failed requests | Bad responses | Error |
|---|---|---|---|---|---|---|---|---|---|
| javascript-pong #1 | passed | yes | yes | 7364 | 0 | 0 | 0 | 0 | — |
| javascript-pong #2 | passed | yes | yes | 6994 | 0 | 0 | 0 | 0 | — |
| javascript-pong #3 | passed | yes | yes | 6796 | 0 | 0 | 0 | 0 | — |
| javascript-pong #4 | passed | yes | yes | 6929 | 0 | 0 | 0 | 0 | — |
| javascript-pong #5 | passed | yes | yes | 7180 | 0 | 0 | 0 | 0 | — |
| js13k-2026-unifrost #1 | passed | yes | yes | 75067 | 0 | 0 | 0 | 0 | — |
| js13k-2026-unifrost #2 | passed | yes | yes | 76067 | 0 | 0 | 0 | 0 | — |
| js13k-2026-suupaa-yunikoon #1 | passed | yes | yes | 16302 | 0 | 0 | 0 | 0 | — |
| js13k-2026-suupaa-yunikoon #2 | passed | yes | yes | 16750 | 0 | 0 | 0 | 0 | — |
