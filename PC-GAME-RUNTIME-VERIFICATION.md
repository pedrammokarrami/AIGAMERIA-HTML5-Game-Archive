# AIGAMERIA PC Game Runtime Verification

Generated: 2026-12-19
Branch: `feature/legendary-games-archive-2026-12-19` · Commit: `9f2ac1e531a3d664ccf24d4eb6a87fe951ad6640`
Workflow run: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50474517956 (#35)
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
| additional_playwright_tests | 2 |
| additional_passed | 2 |
| additional_failed | 0 |
| all_playwright_tests | 39 |
| all_playwright_passed | 39 |
| all_playwright_failed | 0 |

## Imported PC/retro games tested in this mission

| Game | Game ID | Launch URL | Probe test | Duration (ms) | Surface | Non-blank | Input effect | Mobile viewport observation | Failure |
|---|---|---|---|---|---|---|---|---|---|
| Javascript Racer | javascript-racer | https://jakesgordon.com/games/racer | passed | 18462 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Tetris | javascript-tetris | https://jakesgordon.com/games/tetris | passed | 11248 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Breakout | javascript-breakout | https://jakesgordon.com/games/breakout | passed | 11871 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Pong | javascript-pong | https://jakesgordon.com/games/pong | passed | 11581 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Snakes | javascript-snakes | https://jakesgordon.com/games/snakes | passed | 11410 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Gauntlet | javascript-gauntlet | https://jakesgordon.com/games/gauntlet | passed | 12520 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Delta | javascript-delta | https://jakesgordon.com/games/delta | passed | 12040 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Javascript Tiny Platformer | javascript-tiny-platformer | https://jakesgordon.com/games/tiny-platformer | passed | 11643 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Panzercorn | js13k-2026-panzercorn | https://play.js13kgames.com/panzercorn/ | passed | 123189 | canvas | non-blank | observed | mobile viewport non-blank | — |
| PRISMHOOF | js13k-2026-prismhoof | https://play.js13kgames.com/prismhoof/ | passed | 16163 | canvas | non-blank | observed | mobile viewport non-blank | — |
| SUUPAA YUNIKOON | js13k-2026-suupaa-yunikoon | https://play.js13kgames.com/suupaa-yunikoon/ | not in latest run | — | — | — | — | mobile check not in latest run | — |
| Unifrost | js13k-2026-unifrost | https://play.js13kgames.com/unifrost/ | not in latest run | — | — | — | — | mobile check not in latest run | — |
| Out Of Office | js13k-2026-out-of-office | https://play.js13kgames.com/out-of-office/ | passed | 13053 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Tycoon | js13k-2026-unicorn-tycoon | https://play.js13kgames.com/unicorn-tycoon/ | passed | 18344 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Rescue | js13k-2026-unicorn-rescue | https://play.js13kgames.com/unicorn-rescue/ | passed | 13532 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Jetout | js13k-2026-jetout | https://play.js13kgames.com/jetout/ | passed | 14802 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Hornbound | js13k-2026-hornbound | https://play.js13kgames.com/hornbound/ | passed | 11784 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Runicorn Zombie Apocalypse | js13k-2026-runicorn-zombie-apocalypse | https://play.js13kgames.com/runicorn-zombie-apocalypse/ | passed | 15241 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Rainbow Fight | js13k-2026-rainbow-fight | https://play.js13kgames.com/rainbow-fight/ | passed | 11901 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Unicorn Mining Co | js13k-2026-unicorn-mining-co | https://play.js13kgames.com/unicorn-mining-co/ | passed | 20456 | canvas | non-blank | observed | mobile viewport non-blank | — |
| DR1LL3R | js13k-2026-dr1ll3r | https://play.js13kgames.com/dr1ll3r/ | passed | 12719 | canvas | non-blank | observed | mobile viewport non-blank | — |
| RAILBOW | js13k-2026-railbow | https://play.js13kgames.com/railbow/ | passed | 11194 | canvas | non-blank | observed | mobile viewport non-blank | — |
| Rainbowball 2 | js13k-2026-rainbowball-2 | https://play.js13kgames.com/rainbowball-2/ | passed | 11204 | canvas | non-blank | observed | mobile viewport non-blank | — |

## Full probe set in the latest run

| Probe | Test | Status before | Status after | HTTP | Surface | Non-blank | Loading | Input performed | Effect observed | Duration (ms) | Mobile observation | Failure |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a-dark-room::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 3126 | touch effect observed | — |
| hextris::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5153 | touch effect observed | — |
| astray::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 18568 | no touch effect observed | — |
| chrome-dino::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6356 | no touch effect observed | — |
| battle-city::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5421 | touch effect observed | — |
| river-raid::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5821 | touch effect observed | — |
| hexgl::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 81959 | no touch effect observed | — |
| 2048::1 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6100 | touch effect observed | — |
| floppy-bird::1 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 5144 | touch effect observed | — |
| pac-man::1 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9093 | touch effect observed | — |
| skifree-js::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5790 | touch effect observed | — |
| clumsy-bird::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5549 | touch effect observed | — |
| blockly-games-maze::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 7083 | no touch effect observed | — |
| blockly-games-bird::0 | passed | PLAYABLE | PLAYABLE | 200 | dom | non-blank | cleared | yes | yes | 7074 | no touch effect observed | — |
| formula-1-wasm4::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 6088 | no touch effect observed | — |
| sapper-wasm4::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 5992 | no touch effect observed | — |
| javascript-racer::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 10319 | touch effect observed | — |
| javascript-tetris::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7275 | touch effect observed | — |
| javascript-breakout::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7385 | no touch effect observed | — |
| javascript-pong::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7361 | touch effect observed | — |
| javascript-snakes::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7299 | touch effect observed | — |
| javascript-gauntlet::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8093 | touch effect observed | — |
| javascript-delta::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8150 | touch effect observed | — |
| javascript-tiny-platformer::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7419 | touch effect observed | — |
| js13k-2026-panzercorn::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 49919 | no touch effect observed | — |
| js13k-2026-prismhoof::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9068 | touch effect observed | — |
| js13k-2026-out-of-office::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8367 | touch effect observed | — |
| js13k-2026-unicorn-tycoon::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 11207 | touch effect observed | — |
| js13k-2026-unicorn-rescue::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8561 | touch effect observed | — |
| js13k-2026-jetout::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 10806 | touch effect observed | — |
| js13k-2026-hornbound::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7839 | touch effect observed | — |
| js13k-2026-runicorn-zombie-apocalypse::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 9586 | touch effect observed | — |
| js13k-2026-rainbow-fight::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 8027 | touch effect observed | — |
| js13k-2026-unicorn-mining-co::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 12837 | touch effect observed | — |
| js13k-2026-dr1ll3r::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7903 | touch effect observed | — |
| js13k-2026-railbow::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7188 | touch effect observed | — |
| js13k-2026-rainbowball-2::0 | passed | PLAYABLE | PLAYABLE | 200 | canvas | non-blank | cleared | yes | yes | 7635 | touch effect observed | — |

## Evidence files

- Playwright results: validation/reports/playwright-results.json
- Latest summary: validation/reports/latest-summary.json and validation/reports/latest-summary.md
- Mobile viewport observations: validation/reports/mobile-evidence/{game_id}__{port_index}.json
- Machine-readable PC game manifest: catalog/pc-games-manifest.json
- Probe definitions: validation/probes.json
- Archive branch evidence: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/blob/feature/legendary-games-archive-2026-12-19/validation/reports/latest-summary.json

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
| js13k-2026-unifrost | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |
| js13k-2026-suupaa-yunikoon | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

| Audit run | Status | Non-blank | Effect observed | Duration (ms) | Page errors | Console errors | Failed requests | Bad responses | Error |
|---|---|---|---|---|---|---|---|---|---|
| javascript-pong #1 | passed | yes | yes | 7405 | 0 | 0 | 0 | 0 | — |
| javascript-pong #2 | passed | yes | yes | 6894 | 0 | 0 | 0 | 0 | — |
| javascript-pong #3 | passed | yes | yes | 6959 | 0 | 0 | 0 | 0 | — |
| javascript-pong #4 | passed | yes | yes | 6696 | 0 | 0 | 0 | 0 | — |
| javascript-pong #5 | passed | yes | yes | 6646 | 0 | 0 | 0 | 0 | — |
| js13k-2026-unifrost #1 | timeout | no | no | 240001 | 0 | 0 | 0 | 0 | page.waitForTimeout: Target page, context or browser has been closed |
| js13k-2026-unifrost #2 | timeout | no | no | 239998 | 0 | 0 | 0 | 0 | page.waitForTimeout: Target page, context or browser has been closed |
| js13k-2026-suupaa-yunikoon #1 | passed | yes | yes | 23031 | 0 | 0 | 0 | 0 | — |
| js13k-2026-suupaa-yunikoon #2 | passed | yes | yes | 21431 | 0 | 0 | 0 | 0 | — |
