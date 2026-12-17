# Playwright evidence report

Generated: 2026-12-17

## Run

- Branch: `feature/universal-playability-expansion`
- Latest workflow run: [#22](https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50132734766)
- Commit SHA: 81966d01a3ebd3d5c37e011b6e0ff6435b2dc75f
- Run at: 2026-12-17T19:04:33.962Z
- Playwright JSON report: `validation/reports/playwright-results.json`
- Probe totals: 16/16 passed, 0 failed, 0 missing
- Additional Playwright tests: 1/1 passed
- All Playwright tests: 17/17 passed

## Probe evidence

| Game | Port | Result | URL | HTTP | Surface | Mode | Non-blank | Screenshot changed | Text changed | Page errors (recorded) | Fatal page errors | Verification after | Duration (ms) | Error |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a-dark-room | 0 | passed | https://adarkroom.doublespeakgames.com/ | 200 | #main | dom | yes | yes | yes | none | none | PLAYABLE | 6826 | — |
| hextris | 0 | passed | https://hextris.io/ | 200 | canvas | canvas | yes | yes | yes | none | none | PLAYABLE | 9119 | — |
| astray | 0 | passed | https://wwwtyro.github.io/Astray/ | 200 | canvas | canvas | yes | yes | no | none | none | PLAYABLE | 69753 | — |
| chrome-dino | 0 | passed | https://chromedino.com/ | 200 | canvas | canvas | yes | yes | no | none | none | PLAYABLE | 10875 | — |
| battle-city | 0 | passed | https://battle-city.berrry.app/ | 200 | canvas | canvas | yes | yes | yes | none | none | PLAYABLE | 9432 | — |
| river-raid | 0 | passed | https://plicerin.github.io/riverraid-rom-port/ | 200 | canvas | canvas | yes | yes | yes | none | none | PLAYABLE | 9782 | — |
| hexgl | 0 | passed | https://hexgl.bkcore.com/play/ | 200 | canvas | canvas | yes | yes | no | none | none | PLAYABLE | 154555 | — |
| 2048 | 1 | passed | https://peter.tilde.team/games/w4-2048/ | 200 | canvas | canvas | yes | yes | no | none | none | PLAYABLE | 10213 | — |
| floppy-bird | 1 | passed | https://nebez.github.io/floppybird/ | 200 | #gamecontainer | dom | yes | yes | no | play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD | none | PLAYABLE | 9355 | — |
| pac-man | 1 | passed | https://pacman.platzh1rsch.ch/ | 200 | canvas | canvas | yes | yes | yes | none | none | PLAYABLE | 14004 | — |
| skifree-js | 0 | passed | https://basicallydan.github.io/skifree.js/ | 200 | canvas | canvas | yes | yes | no | none | none | PLAYABLE | 9728 | — |
| clumsy-bird | 0 | passed | https://ellisonleao.github.io/clumsy-bird/ | 200 | canvas | canvas | yes | yes | no | none | none | PLAYABLE | 9369 | — |
| blockly-games-maze | 0 | passed | https://blockly.games/maze?lang=en | 200 | #svgMaze | dom | yes | yes | yes | none | none | PLAYABLE | 10795 | — |
| blockly-games-bird | 0 | passed | https://blockly.games/bird?lang=en | 200 | #svgBird | dom | yes | yes | yes | none | none | PLAYABLE | 10874 | — |
| formula-1-wasm4 | 0 | passed | https://joyrider3774.github.io/formula1_wasm4/ | 200 | canvas | canvas | yes | yes | no | none | none | PLAYABLE | 10065 | — |
| sapper-wasm4 | 0 | passed | https://ov7a.github.io/sapper/ | 200 | canvas | canvas | yes | yes | no | none | none | PLAYABLE | 9946 | — |

## Passing probes

- **a-dark-room::0** — passed in 6826 ms; surface `#main` (dom); verification after: `PLAYABLE`.
- **hextris::0** — passed in 9119 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **astray::0** — passed in 69753 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **chrome-dino::0** — passed in 10875 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **battle-city::0** — passed in 9432 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **river-raid::0** — passed in 9782 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **hexgl::0** — passed in 154555 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **2048::1** — passed in 10213 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **floppy-bird::1** — passed in 9355 ms; surface `#gamecontainer` (dom); verification after: `PLAYABLE`.
- **pac-man::1** — passed in 14004 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **skifree-js::0** — passed in 9728 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **clumsy-bird::0** — passed in 9369 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **blockly-games-maze::0** — passed in 10795 ms; surface `#svgMaze` (dom); verification after: `PLAYABLE`.
- **blockly-games-bird::0** — passed in 10874 ms; surface `#svgBird` (dom); verification after: `PLAYABLE`.
- **formula-1-wasm4::0** — passed in 10065 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.
- **sapper-wasm4::0** — passed in 9946 ms; surface `canvas` (canvas); verification after: `PLAYABLE`.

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
| chrome-dino | 0 | canvas | yes | no | 0 | — |
| clumsy-bird | 0 | canvas | yes | yes | 0 | — |
| floppy-bird | 1 | #gamecontainer | yes | yes | 1 | — |
| formula-1-wasm4 | 0 | canvas | yes | no | 0 | — |
| hexgl | 0 | canvas | yes | yes | 0 | — |
| hextris | 0 | canvas | yes | yes | 0 | — |
| pac-man | 1 | canvas | yes | yes | 0 | — |
| river-raid | 0 | canvas | yes | yes | 0 | — |
| sapper-wasm4 | 0 | canvas | yes | no | 0 | — |
| skifree-js | 0 | canvas | yes | yes | 0 | — |

Mobile observations use a real Chromium context at 390x844 with touch enabled. They are supplemental: they do not promote or demote a port, and a failed mobile observation is reported here rather than hidden.

The Floppy Bird GitHub Pages build fires a `play() failed because the user didn't interact with the document first` autoplay rejection on load. It is kept in `page_errors`, matched only by the probe's explicit autoplay allowlist, and excluded from `fatal_page_errors`; no other probe error is ignored.

## Additional Playwright tests

| Test | Result | Duration (ms) | Error |
|---|---|---|---|
| BYO local file import detects synthetic fixtures without uploading | passed | 268 | — |

## Evidence files and artifacts

- `validation/reports/playwright-results.json` — raw Playwright JSON reporter output with annotations.
- `validation/reports/mobile-evidence/*.json` — supplemental mobile-viewport observation files.
- `validation/reports/latest-summary.json` and `.md` — applied verification summary.
- `validation/playwright-evidence.json` (generated API copy) — machine-readable evidence endpoint.
- GitHub Actions artifact for the run contains the reports, JSON results and failure screenshots.

## Honesty statement

Only a passed real Playwright probe changes a web port to PLAYABLE or PLAYABLE_WITH_USER_FILES. A failed test is not reported as success, a page merely loading is not treated as playable, and synthetic BYO fixtures prove only local import detection.
