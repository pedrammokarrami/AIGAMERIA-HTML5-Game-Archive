# Playability expansion report

Generated: 2026-12-17

## Run metadata

- Branch: `feature/universal-playability-expansion`
- Latest workflow run: [#21](https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50131561075)
- Commit SHA: 42409dc69ba4a9253d7c53947b968a62cfe583a8
- Playwright JSON: `validation/reports/playwright-results.json`
- Probe totals: 16/16 passed, 0 failed, 0 missing
- Mobile observations: 16 (non-blank surface 16, tap/touch effect observed 11). Mobile observations are supplemental and never change verification_status.

## Headline result

- Verified PLAYABLE games before this mission: **6**.
- Verified PLAYABLE games in the current catalog: **16**.
- Net increase from real Playwright probes: **+10**.
- PLAYABLE_WITH_USER_FILES games: **0** (kept separate; requires user-supplied legal files).
- PARTIALLY_PLAYABLE games: **0**.
- NEEDS_COMPATIBILITY_TEST games: **768**.
- RESEARCH_ONLY games: **559**.
- BROKEN games: **1**; UNAVAILABLE games: **0**.
- Total games: **1344**; web ports / emulator routes: **1352**.

## Seven-value taxonomy

| Class | Meaning |
|---|---|
| PLAYABLE | A real Playwright probe passed without requiring user-supplied game files. |
| PLAYABLE_WITH_USER_FILES | A real Playwright run passed with legally supplied user files; the archive does not bundle those files. |
| PARTIALLY_PLAYABLE | A real probe passed limited checks; the known limitations are stated on the web port. |
| NEEDS_COMPATIBILITY_TEST | A credible port or emulator route exists, but this game has not passed a per-game Playwright test. |
| RESEARCH_ONLY | Research, console metadata or an experimental implementation only; no per-game browser execution route is claimed. |
| BROKEN | A real Playwright probe or page attempt failed; see the port known_issues and test_report. |
| UNAVAILABLE | The source or launch page is unavailable. |

## Legacy mapping

| Legacy verification_status | Mapped playability_class |
|---|---|
| PLAYABLE | PLAYABLE |
| PLAYABLE_WITH_USER_FILES | PLAYABLE_WITH_USER_FILES |
| PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE |
| NEEDS_COMPATIBILITY_TEST | NEEDS_COMPATIBILITY_TEST |
| NEEDS_USER_ASSETS | NEEDS_COMPATIBILITY_TEST |
| NEEDS_ASSETS | NEEDS_COMPATIBILITY_TEST |
| EXTERNAL_ONLY | NEEDS_COMPATIBILITY_TEST |
| UNVERIFIED | NEEDS_COMPATIBILITY_TEST |
| RESEARCH_ONLY | RESEARCH_ONLY |
| BROKEN | BROKEN |
| UNAVAILABLE | UNAVAILABLE |

## Verified PLAYABLE games

| Game ID | Title | Original platform | PLAYABLE web ports | Latest verification date |
|---|---|---|---|---|
| 2048 | 2048 | browser-html5 | w4-2048 (WASM-4 port) | 2026-12-17 |
| a-dark-room | A Dark Room | browser-html5 | Official web build | 2026-12-17 |
| hextris | Hextris | browser-html5 | Official web build | 2026-12-17 |
| hexgl | HexGL | browser-html5 | Official HexGL build | 2026-12-17 |
| astray | Astray | browser-html5 | Official GitHub Pages build | 2026-12-17 |
| floppy-bird | Floppy Bird | browser-html5 | GitHub Pages build | 2026-12-17 |
| chrome-dino | Chrome Dino (T-Rex Runner) | browser-html5 | t-rex-runner extracted port | 2026-12-17 |
| battle-city | Battle City | nes | Battle City browser reimplementation | 2026-12-17 |
| river-raid | River Raid | atari-2600 | River Raid ROM Port | 2026-12-17 |
| pac-man | Pac-Man | arcade | Pacman Canvas (platzhersh) | 2026-12-17 |
| skifree-js | SkiFree | windows-classic | Skifree.js GitHub Pages build | 2026-12-17 |
| clumsy-bird | Clumsy Bird | browser-html5 | Official GitHub Pages build | 2026-12-17 |
| blockly-games-maze | Blockly Games: Maze | browser-html5 | Official Blockly Games page (Maze) | 2026-12-17 |
| blockly-games-bird | Blockly Games: Bird | browser-html5 | Official Blockly Games page (Bird) | 2026-12-17 |
| formula-1-wasm4 | Formula 1 (WASM-4) | browser-html5 | Official GitHub Pages build | 2026-12-17 |
| sapper-wasm4 | Sapper (WASM-4) | browser-html5 | Official GitHub Pages build | 2026-12-17 |

## Real probe outcomes in the latest run

| Game | Port | URL | Result | Verification after | Duration (ms) | Error |
|---|---|---|---|---|---|---|
| a-dark-room | 0 | https://adarkroom.doublespeakgames.com/ | passed | PLAYABLE | 6567 | — |
| hextris | 0 | https://hextris.io/ | passed | PLAYABLE | 9086 | — |
| astray | 0 | https://wwwtyro.github.io/Astray/ | passed | PLAYABLE | 41976 | — |
| chrome-dino | 0 | https://chromedino.com/ | passed | PLAYABLE | 10538 | — |
| battle-city | 0 | https://battle-city.berrry.app/ | passed | PLAYABLE | 8885 | — |
| river-raid | 0 | https://plicerin.github.io/riverraid-rom-port/ | passed | PLAYABLE | 10449 | — |
| hexgl | 0 | https://hexgl.bkcore.com/play/ | passed | PLAYABLE | 95341 | — |
| 2048 | 1 | https://peter.tilde.team/games/w4-2048/ | passed | PLAYABLE | 10375 | — |
| floppy-bird | 1 | https://nebez.github.io/floppybird/ | passed | PLAYABLE | 8589 | — |
| pac-man | 1 | https://pacman.platzh1rsch.ch/ | passed | PLAYABLE | 15129 | — |
| skifree-js | 0 | https://basicallydan.github.io/skifree.js/ | passed | PLAYABLE | 9497 | — |
| clumsy-bird | 0 | https://ellisonleao.github.io/clumsy-bird/ | passed | PLAYABLE | 8930 | — |
| blockly-games-maze | 0 | https://blockly.games/maze?lang=en | passed | PLAYABLE | 11360 | — |
| blockly-games-bird | 0 | https://blockly.games/bird?lang=en | passed | PLAYABLE | 11496 | — |
| formula-1-wasm4 | 0 | https://joyrider3774.github.io/formula1_wasm4/ | passed | PLAYABLE | 9578 | — |
| sapper-wasm4 | 0 | https://ov7a.github.io/sapper/ | passed | PLAYABLE | 9151 | — |

## Curated playability additions in this mission

| Game | Port | Kind | Current verification | Playwright result | Mobile touch effect observed |
|---|---|---|---|---|---|
| 2048 | w4-2048 (WASM-4 port) | added web port to existing game | PLAYABLE | passed | yes |
| hexgl | Official HexGL build | updated existing web port | PLAYABLE | passed | yes |
| floppy-bird | GitHub Pages build | added web port to existing game | PLAYABLE | passed | yes |
| pac-man | Pacman Canvas (platzhersh) | added web port to existing game | PLAYABLE | passed | yes |
| skifree-js | Skifree.js GitHub Pages build | new native browser game | PLAYABLE | passed | yes |
| clumsy-bird | Official GitHub Pages build | new native browser game | PLAYABLE | passed | yes |
| blockly-games-maze | Official Blockly Games page (Maze) | new native browser game | PLAYABLE | passed | yes |
| blockly-games-bird | Official Blockly Games page (Bird) | new native browser game | PLAYABLE | passed | no |
| formula-1-wasm4 | Official GitHub Pages build | new native browser game | PLAYABLE | passed | no |
| sapper-wasm4 | Official GitHub Pages build | new native browser game | PLAYABLE | passed | no |

## Honest limits

- A game is counted as PLAYABLE only when its own Playwright probe passed in the real Actions run.
- Failed candidates are recorded in the test evidence and are not converted into playable claims.
- The original six playable games keep their own probes; no existing record was relabeled to inflate the count.
- PLAYABLE_WITH_USER_FILES is not merged into PLAYABLE and requires a real run with the documented legal files.
- Source and license findings are in `validation/playability-research.json`, `NATIVE-BROWSER-GAMES.md` and `LICENSE-AND-ASSET-AUDIT.md`.
