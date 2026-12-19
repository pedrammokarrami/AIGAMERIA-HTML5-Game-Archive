# Playability expansion report

Generated: 2026-12-19

## Run metadata

- Branch: `feature/legendary-games-archive-2026-12-19`
- Latest workflow run: [#35](https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50474517956)
- Commit SHA: 9f2ac1e531a3d664ccf24d4eb6a87fe951ad6640
- Playwright JSON: `validation/reports/playwright-results.json`
- Probe totals: 37/37 passed, 0 failed, 0 missing
- Mobile observations: 38 (non-blank surface 38, tap/touch effect observed 29). Mobile observations are supplemental and never change verification_status.

## Headline result

- Verified PLAYABLE games before this mission: **6**.
- Verified PLAYABLE games in the current catalog: **37**.
- Net increase from real Playwright probes: **+31**.
- PLAYABLE_WITH_USER_FILES games: **0** (kept separate; requires user-supplied legal files).
- PARTIALLY_PLAYABLE games: **0**.
- NEEDS_COMPATIBILITY_TEST games: **881**.
- RESEARCH_ONLY games: **602**.
- BROKEN games: **1**; UNAVAILABLE games: **0**.
- Total games: **1521**; web ports / emulator routes: **1529**.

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
| 2048 | 2048 | browser-html5 | w4-2048 (WASM-4 port) | 2026-12-19 |
| a-dark-room | A Dark Room | browser-html5 | Official web build | 2026-12-19 |
| hextris | Hextris | browser-html5 | Official web build | 2026-12-19 |
| hexgl | HexGL | browser-html5 | Official HexGL build | 2026-12-19 |
| astray | Astray | browser-html5 | Official GitHub Pages build | 2026-12-19 |
| floppy-bird | Floppy Bird | browser-html5 | GitHub Pages build | 2026-12-19 |
| chrome-dino | Chrome Dino (T-Rex Runner) | browser-html5 | t-rex-runner extracted port | 2026-12-19 |
| battle-city | Battle City | nes | Battle City browser reimplementation | 2026-12-19 |
| river-raid | River Raid | atari-2600 | River Raid ROM Port | 2026-12-19 |
| pac-man | Pac-Man | arcade | Pacman Canvas (platzhersh) | 2026-12-19 |
| skifree-js | SkiFree | windows-classic | Skifree.js GitHub Pages build | 2026-12-19 |
| clumsy-bird | Clumsy Bird | browser-html5 | Official GitHub Pages build | 2026-12-19 |
| blockly-games-maze | Blockly Games: Maze | browser-html5 | Official Blockly Games page (Maze) | 2026-12-19 |
| blockly-games-bird | Blockly Games: Bird | browser-html5 | Official Blockly Games page (Bird) | 2026-12-19 |
| formula-1-wasm4 | Formula 1 (WASM-4) | browser-html5 | Official GitHub Pages build | 2026-12-19 |
| sapper-wasm4 | Sapper (WASM-4) | browser-html5 | Official GitHub Pages build | 2026-12-19 |
| javascript-racer | Javascript Racer | browser-html5 | Official author browser build | 2026-12-19 |
| javascript-tetris | Javascript Tetris | browser-html5 | Official author browser build | 2026-12-19 |
| javascript-breakout | Javascript Breakout | browser-html5 | Official author browser build | 2026-12-19 |
| javascript-pong | Javascript Pong | browser-html5 | Official author browser build | 2026-12-19 |
| javascript-snakes | Javascript Snakes | browser-html5 | Official author browser build | 2026-12-19 |
| javascript-gauntlet | Javascript Gauntlet | browser-html5 | Official author browser build | 2026-12-19 |
| javascript-delta | Javascript Delta | browser-html5 | Official author browser build | 2026-12-19 |
| javascript-tiny-platformer | Javascript Tiny Platformer | browser-html5 | Official author browser build | 2026-12-19 |
| js13k-2026-panzercorn | Panzercorn | browser-html5 | Official js13kGames browser build | 2026-12-19 |
| js13k-2026-prismhoof | PRISMHOOF | browser-html5 | Official js13kGames browser build | 2026-12-19 |
| js13k-2026-out-of-office | Out Of Office | browser-html5 | Official js13kGames browser build | 2026-12-19 |
| js13k-2026-unicorn-tycoon | Unicorn Tycoon | browser-html5 | Official js13kGames browser build | 2026-12-19 |
| js13k-2026-unicorn-rescue | Unicorn Rescue | browser-html5 | Official js13kGames browser build | 2026-12-19 |
| js13k-2026-jetout | Jetout | browser-html5 | Official js13kGames browser build | 2026-12-19 |
| js13k-2026-hornbound | Hornbound | browser-html5 | Official js13kGames browser build | 2026-12-19 |
| js13k-2026-runicorn-zombie-apocalypse | Runicorn Zombie Apocalypse | browser-html5 | Official js13kGames browser build | 2026-12-19 |
| js13k-2026-rainbow-fight | Rainbow Fight | browser-html5 | Official js13kGames browser build | 2026-12-19 |
| js13k-2026-unicorn-mining-co | Unicorn Mining Co | browser-html5 | Official js13kGames browser build | 2026-12-19 |
| js13k-2026-dr1ll3r | DR1LL3R | browser-html5 | Official js13kGames browser build | 2026-12-19 |
| js13k-2026-railbow | RAILBOW | browser-html5 | Official js13kGames browser build | 2026-12-19 |
| js13k-2026-rainbowball-2 | Rainbowball 2 | browser-html5 | Official js13kGames browser build | 2026-12-19 |

## Real probe outcomes in the latest run

| Game | Port | URL | Result | Verification after | Duration (ms) | Error |
|---|---|---|---|---|---|---|
| a-dark-room | 0 | https://adarkroom.doublespeakgames.com/ | passed | PLAYABLE | 6761 | — |
| hextris | 0 | https://hextris.io/ | passed | PLAYABLE | 9860 | — |
| astray | 0 | https://wwwtyro.github.io/Astray/ | passed | PLAYABLE | 78986 | — |
| chrome-dino | 0 | https://chromedino.com/ | passed | PLAYABLE | 11811 | — |
| battle-city | 0 | https://battle-city.berrry.app/ | passed | PLAYABLE | 9673 | — |
| river-raid | 0 | https://plicerin.github.io/riverraid-rom-port/ | passed | PLAYABLE | 10487 | — |
| hexgl | 0 | https://hexgl.bkcore.com/play/ | passed | PLAYABLE | 169041 | — |
| 2048 | 1 | https://peter.tilde.team/games/w4-2048/ | passed | PLAYABLE | 10631 | — |
| floppy-bird | 1 | https://nebez.github.io/floppybird/ | passed | PLAYABLE | 9377 | — |
| pac-man | 1 | https://pacman.platzh1rsch.ch/ | passed | PLAYABLE | 16064 | — |
| skifree-js | 0 | https://basicallydan.github.io/skifree.js/ | passed | PLAYABLE | 10041 | — |
| clumsy-bird | 0 | https://ellisonleao.github.io/clumsy-bird/ | passed | PLAYABLE | 9679 | — |
| blockly-games-maze | 0 | https://blockly.games/maze?lang=en | passed | PLAYABLE | 11605 | — |
| blockly-games-bird | 0 | https://blockly.games/bird?lang=en | passed | PLAYABLE | 11604 | — |
| formula-1-wasm4 | 0 | https://joyrider3774.github.io/formula1_wasm4/ | passed | PLAYABLE | 10376 | — |
| sapper-wasm4 | 0 | https://ov7a.github.io/sapper/ | passed | PLAYABLE | 10185 | — |
| javascript-racer | 0 | https://jakesgordon.com/games/racer | passed | PLAYABLE | 18462 | — |
| javascript-tetris | 0 | https://jakesgordon.com/games/tetris | passed | PLAYABLE | 11248 | — |
| javascript-breakout | 0 | https://jakesgordon.com/games/breakout | passed | PLAYABLE | 11871 | — |
| javascript-pong | 0 | https://jakesgordon.com/games/pong | passed | PLAYABLE | 11581 | — |
| javascript-snakes | 0 | https://jakesgordon.com/games/snakes | passed | PLAYABLE | 11410 | — |
| javascript-gauntlet | 0 | https://jakesgordon.com/games/gauntlet | passed | PLAYABLE | 12520 | — |
| javascript-delta | 0 | https://jakesgordon.com/games/delta | passed | PLAYABLE | 12040 | — |
| javascript-tiny-platformer | 0 | https://jakesgordon.com/games/tiny-platformer | passed | PLAYABLE | 11643 | — |
| js13k-2026-panzercorn | 0 | https://play.js13kgames.com/panzercorn/ | passed | PLAYABLE | 123189 | — |
| js13k-2026-prismhoof | 0 | https://play.js13kgames.com/prismhoof/ | passed | PLAYABLE | 16163 | — |
| js13k-2026-out-of-office | 0 | https://play.js13kgames.com/out-of-office/ | passed | PLAYABLE | 13053 | — |
| js13k-2026-unicorn-tycoon | 0 | https://play.js13kgames.com/unicorn-tycoon/ | passed | PLAYABLE | 18344 | — |
| js13k-2026-unicorn-rescue | 0 | https://play.js13kgames.com/unicorn-rescue/ | passed | PLAYABLE | 13532 | — |
| js13k-2026-jetout | 0 | https://play.js13kgames.com/jetout/ | passed | PLAYABLE | 14802 | — |
| js13k-2026-hornbound | 0 | https://play.js13kgames.com/hornbound/ | passed | PLAYABLE | 11784 | — |
| js13k-2026-runicorn-zombie-apocalypse | 0 | https://play.js13kgames.com/runicorn-zombie-apocalypse/ | passed | PLAYABLE | 15241 | — |
| js13k-2026-rainbow-fight | 0 | https://play.js13kgames.com/rainbow-fight/ | passed | PLAYABLE | 11901 | — |
| js13k-2026-unicorn-mining-co | 0 | https://play.js13kgames.com/unicorn-mining-co/ | passed | PLAYABLE | 20456 | — |
| js13k-2026-dr1ll3r | 0 | https://play.js13kgames.com/dr1ll3r/ | passed | PLAYABLE | 12719 | — |
| js13k-2026-railbow | 0 | https://play.js13kgames.com/railbow/ | passed | PLAYABLE | 11194 | — |
| js13k-2026-rainbowball-2 | 0 | https://play.js13kgames.com/rainbowball-2/ | passed | PLAYABLE | 11204 | — |

## Curated playability additions in this mission

| Game | Port | Kind | Current verification | Playwright result | Mobile touch effect observed |
|---|---|---|---|---|---|
| 2048 | w4-2048 (WASM-4 port) | added web port to existing game | PLAYABLE | passed | yes |
| hexgl | Official HexGL build | updated existing web port | PLAYABLE | passed | no |
| floppy-bird | GitHub Pages build | added web port to existing game | PLAYABLE | passed | yes |
| pac-man | Pacman Canvas (platzhersh) | added web port to existing game | PLAYABLE | passed | yes |
| skifree-js | Skifree.js GitHub Pages build | new native browser game | PLAYABLE | passed | yes |
| clumsy-bird | Official GitHub Pages build | new native browser game | PLAYABLE | passed | yes |
| blockly-games-maze | Official Blockly Games page (Maze) | new native browser game | PLAYABLE | passed | no |
| blockly-games-bird | Official Blockly Games page (Bird) | new native browser game | PLAYABLE | passed | no |
| formula-1-wasm4 | Official GitHub Pages build | new native browser game | PLAYABLE | passed | no |
| sapper-wasm4 | Official GitHub Pages build | new native browser game | PLAYABLE | passed | no |

## Honest limits

- A game is counted as PLAYABLE only when its own Playwright probe passed in the real Actions run.
- Failed candidates are recorded in the test evidence and are not converted into playable claims.
- The original six playable games keep their own probes; no existing record was relabeled to inflate the count.
- PLAYABLE_WITH_USER_FILES is not merged into PLAYABLE and requires a real run with the documented legal files.
- Source and license findings are in `validation/playability-research.json`, `NATIVE-BROWSER-GAMES.md` and `LICENSE-AND-ASSET-AUDIT.md`.
