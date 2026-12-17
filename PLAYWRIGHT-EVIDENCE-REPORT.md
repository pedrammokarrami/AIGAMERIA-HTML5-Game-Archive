# Playwright evidence report

Generated: 2026-12-17

## Run

- Branch: `feature/universal-playability-expansion`
- Latest workflow run: [#17](https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50126595226)
- Commit SHA: 15ee3f24d0d69db5ab0341a94ca94b8250030a1a
- Run at: 2026-12-17T18:32:36.824Z
- Playwright JSON report: `validation/reports/playwright-results.json`
- Probe totals: 16/16 passed, 0 failed, 0 missing
- Additional Playwright tests: 1/1 passed
- All Playwright tests: 17/17 passed

## Probe evidence

| Game | Port | Result | URL | HTTP | Surface | Mode | Non-blank | Screenshot changed | Text changed | Verification after | Duration (ms) | Error |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a-dark-room | 0 | passed | https://adarkroom.doublespeakgames.com/ | 200 | #main | dom | yes | yes | yes | PLAYABLE | 6798 | — |
| hextris | 0 | passed | https://hextris.io/ | 200 | canvas | canvas | yes | yes | yes | PLAYABLE | 9349 | — |
| astray | 0 | passed | https://wwwtyro.github.io/Astray/ | 200 | canvas | canvas | yes | yes | no | PLAYABLE | 36926 | — |
| chrome-dino | 0 | passed | https://chromedino.com/ | 200 | canvas | canvas | yes | yes | no | PLAYABLE | 10582 | — |
| battle-city | 0 | passed | https://battle-city.berrry.app/ | 200 | canvas | canvas | yes | yes | yes | PLAYABLE | 9684 | — |
| river-raid | 0 | passed | https://plicerin.github.io/riverraid-rom-port/ | 200 | canvas | canvas | yes | yes | yes | PLAYABLE | 9768 | — |
| hexgl | 0 | passed | https://hexgl.bkcore.com/play/ | 200 | canvas | canvas | yes | yes | no | PLAYABLE | 86884 | — |
| 2048 | 1 | passed | https://peter.tilde.team/games/w4-2048/ | 200 | canvas | canvas | yes | yes | no | PLAYABLE | 9957 | — |
| floppy-bird | 1 | passed | https://nebez.github.io/floppybird/ | 200 | #gamecontainer | dom | yes | yes | no | PLAYABLE | 8678 | — |
| pac-man | 1 | passed | https://pacman.platzh1rsch.ch/ | 200 | canvas | canvas | yes | yes | yes | PLAYABLE | 14291 | — |
| skifree-js | 0 | passed | https://basicallydan.github.io/skifree.js/ | 200 | canvas | canvas | yes | yes | no | PLAYABLE | 9499 | — |
| clumsy-bird | 0 | passed | https://ellisonleao.github.io/clumsy-bird/ | 200 | canvas | canvas | yes | yes | no | PLAYABLE | 8937 | — |
| blockly-games-maze | 0 | passed | https://blockly.games/maze?lang=en | 200 | #svgMaze | dom | yes | yes | yes | PLAYABLE | 10903 | — |
| blockly-games-bird | 0 | passed | https://blockly.games/bird?lang=en | 200 | #svgBird | dom | yes | yes | yes | PLAYABLE | 10856 | — |
| formula-1-wasm4 | 0 | passed | https://joyrider3774.github.io/formula1_wasm4/ | 200 | canvas | canvas | yes | yes | no | PLAYABLE | 9730 | — |
| sapper-wasm4 | 0 | passed | https://ov7a.github.io/sapper/ | 200 | canvas | canvas | yes | yes | no | PLAYABLE | 9242 | — |

## Passing probes

- **a-dark-room::0** — passed in 6798 ms; surface `#main` (dom); verification after: `PLAYABLE`.
- **hextris::0** — passed in 9349 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **astray::0** — passed in 36926 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **chrome-dino::0** — passed in 10582 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **battle-city::0** — passed in 9684 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **river-raid::0** — passed in 9768 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **hexgl::0** — passed in 86884 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **2048::1** — passed in 9957 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **floppy-bird::1** — passed in 8678 ms; surface `#gamecontainer` (dom); verification after: `PLAYABLE`.
- **pac-man::1** — passed in 14291 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **skifree-js::0** — passed in 9499 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **clumsy-bird::0** — passed in 8937 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **blockly-games-maze::0** — passed in 10903 ms; surface `#svgMaze` (dom); verification after: `PLAYABLE`.
- **blockly-games-bird::0** — passed in 10856 ms; surface `#svgBird` (dom); verification after: `PLAYABLE`.
- **formula-1-wasm4::0** — passed in 9730 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **sapper-wasm4::0** — passed in 9242 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.

## Failed or missing probes

None in this run.

## Mobile-viewport observations

| Game | Port | Surface | Non-blank | Tap effect observed | Page errors | Error |
|---|---|---|---|---|---|---|
| 2048 | 1 | canvas | yes | yes | 0 | — |
| a-dark-room | 0 | #main | yes | yes | 0 | — |
| astray | 0 | canvas | yes | no | 0 | — |
| battle-city | 0 | canvas | yes | yes | 0 | — |
| blockly-games-bird | 0 | #svgBird | yes | no | 0 | — |
| blockly-games-maze | 0 | #svgMaze | yes | no | 0 | — |
| chrome-dino | 0 | canvas | yes | yes | 0 | — |
| clumsy-bird | 0 | canvas | yes | yes | 0 | — |
| floppy-bird | 1 | #gamecontainer | yes | yes | 1 | — |
| formula-1-wasm4 | 0 | canvas | yes | yes | 0 | — |
| hexgl | 0 | canvas | yes | yes | 0 | — |
| hextris | 0 | canvas | yes | yes | 0 | — |
| pac-man | 1 | canvas | yes | yes | 0 | — |
| river-raid | 0 | canvas | yes | yes | 0 | — |
| sapper-wasm4 | 0 | canvas | yes | no | 0 | — |
| skifree-js | 0 | canvas | yes | yes | 0 | — |

Mobile observations use a real Chromium context at 390x844 with touch enabled. They are supplemental: they do not promote or demote a port, and a failed mobile observation is reported here rather than hidden.

## Additional Playwright tests

| Test | Result | Duration (ms) | Error |
|---|---|---|---|
| BYO local file import detects synthetic fixtures without uploading | passed | 195 | — |

## Evidence files and artifacts

- `validation/reports/playwright-results.json` — raw Playwright JSON reporter output with annotations.
- `validation/reports/mobile-evidence/*.json` — supplemental mobile-viewport observation files.
- `validation/reports/latest-summary.json` and `.md` — applied verification summary.
- `validation/playwright-evidence.json` (generated API copy) — machine-readable evidence endpoint.
- GitHub Actions artifact for the run contains the reports, JSON results and failure screenshots.

## Honesty statement

Only a passed real Playwright probe changes a web port to PLAYABLE or PLAYABLE_WITH_USER_FILES. A failed test is not reported as success, a page merely loading is not treated as playable, and synthetic BYO fixtures prove only local import detection.
