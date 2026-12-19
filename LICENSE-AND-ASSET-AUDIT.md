# License and asset audit

Generated: 2026-12-19

## Curated playability additions and updates

| Game | Port | Kind | License | Legal status | Verification | Asset requirements | Source repository |
|---|---|---|---|---|---|---|---|
| 2048 | w4-2048 (WASM-4 port) | added web port to existing game | MIT | OPEN_LICENSE | PLAYABLE | none | https://github.com/peterhellberg/w4-2048 |
| hexgl | Official HexGL build | updated existing web port | MIT | OPEN_LICENSE | PLAYABLE | none | https://github.com/BKcore/HexGL |
| floppy-bird | GitHub Pages build | added web port to existing game | Apache-2.0 | OPEN_LICENSE | PLAYABLE | none | https://github.com/nebez/floppybird |
| pac-man | Pacman Canvas (platzhersh) | added web port to existing game | CC0-1.0 | PARTIAL_OPEN_LICENSE | PLAYABLE | none | https://github.com/platzhersh/pacman-canvas |
| skifree-js | Skifree.js GitHub Pages build | new native browser game | MIT (code; sprite credit noted in README) | PARTIAL_OPEN_LICENSE | PLAYABLE | none | https://github.com/basicallydan/skifree.js |
| clumsy-bird | Official GitHub Pages build | new native browser game | GPL-3.0 | OPEN_LICENSE | PLAYABLE | none | https://github.com/ellisonleao/clumsy-bird |
| blockly-games-maze | Official Blockly Games page (Maze) | new native browser game | Apache-2.0 | OPEN_LICENSE | PLAYABLE | none | https://github.com/blockly-games/blockly-games |
| blockly-games-bird | Official Blockly Games page (Bird) | new native browser game | Apache-2.0 | OPEN_LICENSE | PLAYABLE | none | https://github.com/blockly-games/blockly-games |
| formula-1-wasm4 | Official GitHub Pages build | new native browser game | MIT | OPEN_LICENSE | PLAYABLE | none | https://github.com/joyrider3774/formula1_wasm4 |
| sapper-wasm4 | Official GitHub Pages build | new native browser game | MIT | OPEN_LICENSE | PLAYABLE | none | https://github.com/ov7a/sapper |

## Repository review (GitHub API, 2026-12-17)

| Repository | License | License status | Archived | Last push | Homepage | Used for |
|---|---|---|---|---|---|---|
| https://github.com/gabrielecirulli/2048 | MIT | CLEAR | no | 2024-10-24 | https://play2048.co | 2048 (existing game; official port kept with its historical status) |
| https://github.com/peterhellberg/w4-2048 | MIT | CLEAR | no | 2021-09-19 | https://peter.tilde.team/games/w4-2048/ | 2048 alternative web port (w4-2048) |
| https://github.com/BKcore/HexGL | MIT | CLEAR | no | 2024-06-29 | http://hexgl.bkcore.com | HexGL (existing game; probe updated for the real START and continue flow) |
| https://github.com/nebez/floppybird | Apache-2.0 | CLEAR | no | 2026-02-17 | https://nebezb.com/floppybird/ | Floppy Bird GitHub Pages port |
| https://github.com/platzhersh/pacman-canvas | CC0-1.0 | CLEAR | no | 2026-09-24 | — | Pac-Man alternative web port (Pacman Canvas) |
| https://github.com/mordof/canvas-pacman | GPL-2.0 | CLEAR | no | 2024-11-13 | — | researched alternative; not added in this pass |
| https://github.com/basicallydan/skifree.js | MIT | CLEAR_FOR_CODE_ASSETS_UNCLEAR | no | 2026-06-01 | https://basicallydan.github.io/skifree.js | SkiFree web port (Skifree.js) |
| https://github.com/ellisonleao/clumsy-bird | GPL-3.0 | CLEAR | yes | 2018-04-13 | http://ellisonleao.github.io/clumsy-bird/ | Clumsy Bird |
| https://github.com/blockly-games/blockly-games | Apache-2.0 | CLEAR | no | 2024-07-19 | https://blockly.games/ | Blockly Games: Maze and Blockly Games: Bird |
| https://github.com/joyrider3774/formula1_wasm4 | MIT | CLEAR | no | 2025-03-01 | https://joyrider3774.github.io/formula1_wasm4/ | Formula 1 (WASM-4) |
| https://github.com/ov7a/sapper | MIT | CLEAR | no | 2024-07-05 | https://ov7a.github.io/sapper/ | Sapper (WASM-4) |
| https://github.com/AlexNisnevich/untrusted | none detected | NOT_DETECTED | no | 2025-05-31 | http://alex.nisnevich.com/untrusted/ | excluded (no repository license detected) |
| https://github.com/chvin/react-tetris | none detected | NOT_DETECTED | no | 2024-08-04 | https://chvin.github.io/react-tetris/?lan=en | excluded (no repository license detected) |
| https://github.com/aduros/wasm4 | ISC | CLEAR | no | 2026-11-17 | https://wasm4.org | WASM-4 runtime research; individual wasm4.org games were not added in this pass |

## Repository notes

- **https://github.com/gabrielecirulli/2048** — GitHub API on 2026-12-17 reported MIT and GitHub Pages enabled. gabrielecirulli.github.io/2048 redirects to play2048.co.
- **https://github.com/peterhellberg/w4-2048** — GitHub API on 2026-12-17 reported MIT; 16 stars; TinyGo/WASM-4 project. Live page showed a 393x393 Canvas.
- **https://github.com/BKcore/HexGL** — GitHub API on 2026-12-17 reported MIT. The HTTPS /play/ page was live and exposed two 393x852 canvases only after START and Click/Touch to continue.
- **https://github.com/nebez/floppybird** — GitHub API on 2026-12-17 reported Apache-2.0, default branch gh-pages and GitHub Pages enabled. The live nebez.github.io/floppybird page is DOM/CSS based. Its footer credits the original game/concept/art to Dong Nguyen.
- **https://github.com/platzhersh/pacman-canvas** — GitHub API on 2026-12-17 reported CC0-1.0 and repository creation 2012-07-20. The live page https://pacman.platzh1rsch.ch/ showed a 365x264 Canvas and a Click to Play action.
- **https://github.com/mordof/canvas-pacman** — GitHub API on 2026-12-17 reported GPL-2.0 and GitHub Pages enabled; the live page showed a Canvas at mordof.github.io/canvas-pacman/.
- **https://github.com/basicallydan/skifree.js** — GitHub API on 2026-12-17 reported MIT. README credits SkiFree sprites to Wing Wang Wao at The Spriters Resource and the original game to Chris Pirih; sprite asset rights were not established, so the game is PARTIAL_OPEN_LICENSE.
- **https://github.com/ellisonleao/clumsy-bird** — GitHub API on 2026-12-17 reported GPL-3.0, archived=true. README calls it a MelonJS Flappy Bird clone; the live GitHub Pages page still served a 900x600 canvas. No Flappy Bird ROM/assets are copied.
- **https://github.com/blockly-games/blockly-games** — GitHub API on 2026-12-17 reported Apache-2.0 for blockly-games/blockly-games; google/blockly-games redirected to this repository. Live pages exposed #svgMaze (400x400, 156 descendants) and #svgBird (400x400, 11 descendants).
- **https://github.com/joyrider3774/formula1_wasm4** — GitHub API on 2026-12-17 reported MIT and GitHub Pages enabled. The live page showed a WASM-4 Canvas and X/Z controls; no ROM/BIOS/core is required.
- **https://github.com/ov7a/sapper** — GitHub API on 2026-12-17 reported MIT and GitHub Pages enabled. The live page showed a WASM-4 Canvas and X/Z controls; no ROM/BIOS/core is required.
- **https://github.com/AlexNisnevich/untrusted** — GitHub API on 2026-12-17 reported license=null and the repository root had no LICENSE file. Live page redirected to untrustedgame.com and showed an editor/canvas interface, but it was not added because the code license was not established.
- **https://github.com/chvin/react-tetris** — GitHub API on 2026-12-17 reported license=null. Not added as an open-source game in this pass.
- **https://github.com/aduros/wasm4** — GitHub API on 2026-12-17 reported ISC. The wasm4.org/play/ catalog was inspected; the two sampled game pages (WASM Invaders, Number Slide) displayed CC BY-NC-SA, which is not an OSI open-source license, so they were not promoted as open-source games. The MIT-licensed standalone w4-2048, formula1_wasm4 and sapper projects were used instead.

## Excluded or deferred candidates

- **BrowserQuest** — Repository is archived and DEPRECATED; LICENSE says code MPL-2.0 and content CC-BY-SA-3.0, but the original browserquest.mozilla.org launch failed in earlier link validation and no maintained hosted build was confirmed in this pass.
- **Untrusted** — No repository license was detected and the repository root has no LICENSE file.
- **React Tetris** — GitHub API reported no license for chvin/react-tetris.
- **0h h1** — The guessed Q42/0h-h1 repository path returned HTTP 404; no current official repository/license was confirmed in this pass.
- **Freeciv-web** — Existing catalog record; play.freeciv.org failed TLS validation in the 2026-12-17 browser check, and GitHub API reports NOASSERTION for the repository license.
- **OpenLara** — Existing BROKEN record; xproger.info/projects/OpenLara/ failed TLS validation in the 2026-12-17 browser check.
- **WASM-4 game pages: WASM Invaders / Number Slide** — The pages identify CC BY-NC-SA (not an OSI open-source license) and were not added as open-source games.

## Catalog legal-status overview

| Legal status | Games |
|---|---|
| OPEN_LICENSE | 10 |
| UNVERIFIED | 1468 |
| PARTIAL_OPEN_LICENSE | 43 |

## Asset boundary

- No ROM, BIOS, ISO, CHD, cartridge, game binary, copied third-party source tree or proprietary art asset is stored in this repository.
- **SkiFree** is cataloged as `PARTIAL_OPEN_LICENSE`: the repository code is MIT, but its README credits the sprites to Wing Wang Wao at The Spriters Resource and the original game to Chris Pirih; separate sprite rights were not established.
- **Floppy Bird** is linked through its GitHub Pages build. The page credits the original game/concept/art to Dong Nguyen; the repository license is Apache-2.0, and no Flappy Bird files are copied.
- **Pac-Man** remains an existing `UNVERIFIED` game-level record; the new Pacman Canvas port code is CC0-1.0, while original Pac-Man rights remain with Namco and no original arcade assets are included.
- **Clumsy Bird** is GPL-3.0 per GitHub API and archived; it is linked only, with no Flappy Bird ROM or original Flappy Bird assets bundled.
- **Blockly Games: Maze/Bird** are Apache-2.0 per GitHub API; only links are stored.
- **Formula 1 (WASM-4)** and **Sapper (WASM-4)** are MIT per GitHub API; only links are stored, with no WASM cartridge file copied.
- **2048 w4-2048 port** is MIT per GitHub API; the existing official 2048 port is unchanged apart from its historical status.
- **HexGL** is MIT per GitHub API; the existing port URL was upgraded to HTTPS for the live probe.
- **Unverified or NOASSERTION projects remain unverified**: no open-license claim is made for their assets or code beyond what the recorded source says.
- A license for an emulator, core or port does not grant rights to commercial game ROMs, BIOS or original game assets.
