# Latest Playwright verification summary

- Run at: 2026-12-18T23:38:54.608Z
- Workflow run: Catalog validation and Playwright probes #28
- Commit SHA: bb82ed5bd8560392cd7008cad8b376c6a1dabb67
- Branch/ref: mission/pc-retro-expansion-2026-12-18
- Playwright report: `validation/reports/playwright-results.json`
- Probes: 39 total, 33 passed, 6 failed, 0 missing
- Additional Playwright tests (for example BYO local import): 1 total, 1 passed, 0 failed
- All Playwright tests: 40 total, 34 passed, 6 failed/missing

| Game | Port | Test | Verification | Duration (ms) | URL |
|---|---:|---|---|---:|---|
| a-dark-room | 0 | passed | PLAYABLE | 6729 | https://adarkroom.doublespeakgames.com/ |
| hextris | 0 | passed | PLAYABLE | 8834 | https://hextris.io/ |
| astray | 0 | passed | PLAYABLE | 42743 | https://wwwtyro.github.io/Astray/ |
| chrome-dino | 0 | passed | PLAYABLE | 10144 | https://chromedino.com/ |
| battle-city | 0 | passed | PLAYABLE | 8878 | https://battle-city.berrry.app/ |
| river-raid | 0 | passed | PLAYABLE | 10591 | https://plicerin.github.io/riverraid-rom-port/ |
| hexgl | 0 | passed | PLAYABLE | 95449 | https://hexgl.bkcore.com/play/ |
| 2048 | 1 | passed | PLAYABLE | 10420 | https://peter.tilde.team/games/w4-2048/ |
| floppy-bird | 1 | passed | PLAYABLE | 8806 | https://nebez.github.io/floppybird/ |
| pac-man | 1 | passed | PLAYABLE | 15570 | https://pacman.platzh1rsch.ch/ |
| skifree-js | 0 | passed | PLAYABLE | 9437 | https://basicallydan.github.io/skifree.js/ |
| clumsy-bird | 0 | passed | PLAYABLE | 9013 | https://ellisonleao.github.io/clumsy-bird/ |
| blockly-games-maze | 0 | passed | PLAYABLE | 11347 | https://blockly.games/maze?lang=en |
| blockly-games-bird | 0 | passed | PLAYABLE | 11367 | https://blockly.games/bird?lang=en |
| formula-1-wasm4 | 0 | passed | PLAYABLE | 9492 | https://joyrider3774.github.io/formula1_wasm4/ |
| sapper-wasm4 | 0 | passed | PLAYABLE | 9242 | https://ov7a.github.io/sapper/ |
| javascript-racer | 0 | unexpected | BROKEN | 1885 | https://jakesgordon.com/games/racer |
| javascript-tetris | 0 | passed | PLAYABLE | 10565 | https://jakesgordon.com/games/tetris |
| javascript-breakout | 0 | passed | PLAYABLE | 11523 | https://jakesgordon.com/games/breakout |
| javascript-pong | 0 | passed | PLAYABLE | 10854 | https://jakesgordon.com/games/pong |
| javascript-snakes | 0 | unexpected | BROKEN | 2055 | https://jakesgordon.com/games/snakes |
| javascript-gauntlet | 0 | unexpected | BROKEN | 2169 | https://jakesgordon.com/games/gauntlet |
| javascript-delta | 0 | unexpected | BROKEN | 1970 | https://jakesgordon.com/games/delta |
| javascript-tiny-platformer | 0 | passed | PLAYABLE | 11715 | https://jakesgordon.com/games/tiny-platformer |
| js13k-2026-panzercorn | 0 | passed | PLAYABLE | 95960 | https://play.js13kgames.com/panzercorn/ |
| js13k-2026-prismhoof | 0 | passed | PLAYABLE | 12896 | https://play.js13kgames.com/prismhoof/ |
| js13k-2026-suupaa-yunikoon | 0 | passed | PLAYABLE | 87607 | https://play.js13kgames.com/suupaa-yunikoon/ |
| js13k-2026-unifrost | 0 | unexpected | BROKEN | 180396 | https://play.js13kgames.com/unifrost/ |
| js13k-2026-out-of-office | 0 | passed | PLAYABLE | 11607 | https://play.js13kgames.com/out-of-office/ |
| js13k-2026-unicorn-tycoon | 0 | passed | PLAYABLE | 15057 | https://play.js13kgames.com/unicorn-tycoon/ |
| js13k-2026-unicorn-rescue | 0 | passed | PLAYABLE | 11535 | https://play.js13kgames.com/unicorn-rescue/ |
| js13k-2026-jetout | 0 | passed | PLAYABLE | 12228 | https://play.js13kgames.com/jetout/ |
| js13k-2026-hornbound | 0 | passed | PLAYABLE | 11222 | https://play.js13kgames.com/hornbound/ |
| js13k-2026-runicorn-zombie-apocalypse | 0 | passed | PLAYABLE | 14513 | https://play.js13kgames.com/runicorn-zombie-apocalypse/ |
| js13k-2026-rainbow-fight | 0 | passed | PLAYABLE | 11234 | https://play.js13kgames.com/rainbow-fight/ |
| js13k-2026-unicorn-mining-co | 0 | passed | PLAYABLE | 16619 | https://play.js13kgames.com/unicorn-mining-co/ |
| js13k-2026-dr1ll3r | 0 | passed | PLAYABLE | 11804 | https://play.js13kgames.com/dr1ll3r/ |
| js13k-2026-railbow | 0 | unexpected | BROKEN | 7118 | https://play.js13kgames.com/railbow/ |
| js13k-2026-rainbowball-2 | 0 | passed | PLAYABLE | 11431 | https://play.js13kgames.com/rainbowball-2/ |

## Additional Playwright tests

- BYO local file import detects synthetic fixtures without uploading — passed (339 ms)

## Catalog counts after this run

- Games: 1367
- Games with a PLAYABLE web port: 33
- Games with a PLAYABLE_WITH_USER_FILES web port: 0
- Games with PARTIALLY_PLAYABLE web port only: 0
- Games by playability class: `{"PLAYABLE":33,"PLAYABLE_WITH_USER_FILES":0,"PARTIALLY_PLAYABLE":0,"NEEDS_COMPATIBILITY_TEST":768,"RESEARCH_ONLY":559,"BROKEN":7,"UNAVAILABLE":0}`
- Web ports: 1375
- Web port statuses: `{"PLAYABLE":33,"PLAYABLE_WITH_USER_FILES":0,"PARTIALLY_PLAYABLE":0,"NEEDS_USER_ASSETS":731,"EXTERNAL_ONLY":21,"NEEDS_COMPATIBILITY_TEST":0,"BROKEN":8,"UNVERIFIED":8,"UNAVAILABLE":1,"RESEARCH_ONLY":560,"NEEDS_ASSETS":13}`
- Platforms with a PLAYABLE browser game: 5
- Platform IDs with a PLAYABLE browser game: arcade, atari-2600, browser-html5, nes, windows-classic
- Sources reviewed: 18
- Sources with clear license: 9
- Games with OPEN_LICENSE legal_status: 10
- Games with PARTIAL_OPEN_LICENSE legal_status: 29

## Failed or missing probes

- javascript-racer::0 — unexpected: Error: Fatal page errors while loading https://jakesgordon.com/games/racer: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD
- javascript-snakes::0 — unexpected: Error: Fatal page errors while loading https://jakesgordon.com/games/snakes: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD
- javascript-gauntlet::0 — unexpected: Error: Fatal page errors while loading https://jakesgordon.com/games/gauntlet: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD
- javascript-delta::0 — unexpected: Error: Fatal page errors while loading https://jakesgordon.com/games/delta: play() failed because the user didn't interact with the document first. https://goo.gl/xX8pDD
- js13k-2026-unifrost::0 — unexpected: [31mTest timeout of 180000ms exceeded.[39m
- js13k-2026-railbow::0 — unexpected: Error: Fatal page errors after input at https://play.js13kgames.com/railbow/: Failed to execute 'setValueAtTime' on 'AudioParam': Time must be a finite non-negative number: -0.1
