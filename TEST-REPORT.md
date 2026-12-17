# Test report

Generated: 2026-12-17

## Latest committed Playwright summary

- Run: Catalog validation and Playwright probes #21 (50131561075)
- Commit: 42409dc69ba4a9253d7c53947b968a62cfe583a8
- Branch/ref: feature/universal-playability-expansion
- Probes: 16 total; 16 passed; 0 failed; 0 missing
- Additional Playwright tests: 1 total; 1 passed
- All Playwright tests: 17 total; 17 passed

## Playability classes from the latest applied run

| Playability class | Games | Web ports |
|---|---|---|
| PLAYABLE | 16 | 16 |
| PLAYABLE_WITH_USER_FILES | 0 | 0 |
| PARTIALLY_PLAYABLE | 0 | 0 |
| NEEDS_COMPATIBILITY_TEST | 768 | 773 |
| RESEARCH_ONLY | 559 | 560 |
| BROKEN | 1 | 2 |
| UNAVAILABLE | 0 | 1 |

## Probe results

| Game | Port | Test | Verification before | Verification after | Playability class after | Duration (ms) | URL |
|---|---|---|---|---|---|---|---|
| a-dark-room | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 6567 | https://adarkroom.doublespeakgames.com/ |
| hextris | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 9086 | https://hextris.io/ |
| astray | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 41976 | https://wwwtyro.github.io/Astray/ |
| chrome-dino | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 10538 | https://chromedino.com/ |
| battle-city | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 8885 | https://battle-city.berrry.app/ |
| river-raid | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 10449 | https://plicerin.github.io/riverraid-rom-port/ |
| hexgl | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 95341 | https://hexgl.bkcore.com/play/ |
| 2048 | 1 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 10375 | https://peter.tilde.team/games/w4-2048/ |
| floppy-bird | 1 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 8589 | https://nebez.github.io/floppybird/ |
| pac-man | 1 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 15129 | https://pacman.platzh1rsch.ch/ |
| skifree-js | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 9497 | https://basicallydan.github.io/skifree.js/ |
| clumsy-bird | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 8930 | https://ellisonleao.github.io/clumsy-bird/ |
| blockly-games-maze | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 11360 | https://blockly.games/maze?lang=en |
| blockly-games-bird | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 11496 | https://blockly.games/bird?lang=en |
| formula-1-wasm4 | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 9578 | https://joyrider3774.github.io/formula1_wasm4/ |
| sapper-wasm4 | 0 | passed | PLAYABLE | PLAYABLE | PLAYABLE | 9151 | https://ov7a.github.io/sapper/ |

## Desktop and mobile evidence

| Game | Port | Mode | HTTP | Surface | Non-blank | Touch/tap effect | Page errors | Error |
|---|---|---|---|---|---|---|---|---|
| 2048 | 1 | mobile_emulation | 200 | canvas | yes | yes | 0 | — |
| a-dark-room | 0 | mobile_emulation | 200 | #main | yes | yes | 0 | — |
| astray | 0 | mobile_emulation | 200 | canvas | yes | no | 0 | — |
| battle-city | 0 | mobile_emulation | 200 | canvas | yes | yes | 0 | — |
| blockly-games-bird | 0 | mobile_emulation | 200 | #svgBird | yes | no | 0 | — |
| blockly-games-maze | 0 | mobile_emulation | 200 | #svgMaze | yes | yes | 0 | — |
| chrome-dino | 0 | mobile_emulation | 200 | canvas | yes | no | 0 | — |
| clumsy-bird | 0 | mobile_emulation | 200 | canvas | yes | yes | 0 | — |
| floppy-bird | 1 | mobile_emulation | 200 | #gamecontainer | yes | yes | 1 | — |
| formula-1-wasm4 | 0 | mobile_emulation | 200 | canvas | yes | no | 0 | — |
| hexgl | 0 | mobile_emulation | 200 | canvas | yes | yes | 0 | — |
| hextris | 0 | mobile_emulation | 200 | canvas | yes | yes | 0 | — |
| pac-man | 1 | mobile_emulation | 200 | canvas | yes | yes | 0 | — |
| river-raid | 0 | mobile_emulation | 200 | canvas | yes | yes | 0 | — |
| sapper-wasm4 | 0 | mobile_emulation | 200 | canvas | yes | no | 0 | — |
| skifree-js | 0 | mobile_emulation | 200 | canvas | yes | yes | 0 | — |

## Additional Playwright tests

| Test | Status | Duration (ms) | Error |
|---|---|---|---|
| BYO local file import detects synthetic fixtures without uploading | passed | 303 | — |

## Link validation

- URLs checked: 114
- OK: 108
- Non-OK: 6
- Classification: {"network_error":3,"ok":108,"blocked":3}
- No 404/410 dead link in this run: yes

### Non-OK links

| URL | Status | Classification | References |
|---|---|---|---|
| http://browserquest.mozilla.org/ | network error | network_error | game:browserquest:source_url, game:browserquest:source_url, game:browserquest:launch_url |
| https://chronodivide.com/ | 403 | blocked | game:red-alert-2:source_url, game:red-alert-2:source_url, game:red-alert-2:launch_url |
| https://hextris.io/ | network error | network_error | game:hextris:source_url, game:hextris:source_url, game:hextris:launch_url |
| https://olivers.tools/play/ | 403 | blocked | game:super-mario-64:source_url, game:super-mario-64:source_url, game:super-mario-64:launch_url |
| https://passer-by.com/pacman/ | 403 | blocked | game:pac-man:source_url, game:pac-man:source_url, game:pac-man:launch_url |
| https://play.freeciv.org/ | network error | network_error | game:freeciv:source_url, game:freeciv:source_url, game:freeciv:launch_url |

## Evidence files

- `validation/reports/playwright-results.json` — Playwright JSON reporter output.
- `validation/reports/mobile-evidence/*.json` — supplemental mobile-viewport touch observations written by the real probe tests.
- `validation/reports/latest-summary.json` and `.md` — committed summary from the latest successful application.
- `validation/broken-links.json` — external-link check report.
- `validation/catalog-validation.json` — catalog validation report.
- `validation/duplicate-report.json` — duplicate report.
- GitHub Actions artifacts contain the job reports and test-results; see the workflow run linked in the final report.

## Honesty note

A passing Playwright probe is the only evidence for PLAYABLE. PLAYABLE_WITH_USER_FILES additionally requires a real run with the documented user files and is never counted as asset-free PLAYABLE. Mobile evidence is supplemental; a mobile touch observation does not promote or demote a port by itself. A generic emulator route is not a per-game compatibility test. The BYO local-import test uses synthetic fixtures and proves only local file detection/import, not commercial ROM compatibility.
