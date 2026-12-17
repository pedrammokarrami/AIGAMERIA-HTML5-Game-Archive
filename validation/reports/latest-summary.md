# Latest Playwright verification summary

- Run at: 2026-12-17T18:45:15.894Z
- Workflow run: Catalog validation and Playwright probes #19
- Commit SHA: c36f4a778858d3a8006a4a8d2cb44163fe54fc7b
- Branch/ref: feature/universal-playability-expansion
- Playwright report: `validation/reports/playwright-results.json`
- Probes: 16 total, 15 passed, 1 failed, 0 missing
- Additional Playwright tests (for example BYO local import): 1 total, 1 passed, 0 failed
- All Playwright tests: 17 total, 16 passed, 1 failed/missing

| Game | Port | Test | Verification | Duration (ms) | URL |
|---|---:|---|---|---:|---|
| a-dark-room | 0 | passed | PLAYABLE | 7073 | https://adarkroom.doublespeakgames.com/ |
| hextris | 0 | passed | PLAYABLE | 9153 | https://hextris.io/ |
| astray | 0 | unexpected | BROKEN | 34843 | https://wwwtyro.github.io/Astray/ |
| chrome-dino | 0 | passed | PLAYABLE | 14958 | https://chromedino.com/ |
| battle-city | 0 | passed | PLAYABLE | 9521 | https://battle-city.berrry.app/ |
| river-raid | 0 | passed | PLAYABLE | 9871 | https://plicerin.github.io/riverraid-rom-port/ |
| hexgl | 0 | passed | PLAYABLE | 142088 | https://hexgl.bkcore.com/play/ |
| 2048 | 1 | passed | PLAYABLE | 10177 | https://peter.tilde.team/games/w4-2048/ |
| floppy-bird | 1 | passed | PLAYABLE | 9367 | https://nebez.github.io/floppybird/ |
| pac-man | 1 | passed | PLAYABLE | 15304 | https://pacman.platzh1rsch.ch/ |
| skifree-js | 0 | passed | PLAYABLE | 10032 | https://basicallydan.github.io/skifree.js/ |
| clumsy-bird | 0 | passed | PLAYABLE | 9275 | https://ellisonleao.github.io/clumsy-bird/ |
| blockly-games-maze | 0 | passed | PLAYABLE | 11545 | https://blockly.games/maze?lang=en |
| blockly-games-bird | 0 | passed | PLAYABLE | 11602 | https://blockly.games/bird?lang=en |
| formula-1-wasm4 | 0 | passed | PLAYABLE | 10040 | https://joyrider3774.github.io/formula1_wasm4/ |
| sapper-wasm4 | 0 | passed | PLAYABLE | 10138 | https://ov7a.github.io/sapper/ |

## Additional Playwright tests

- BYO local file import detects synthetic fixtures without uploading — passed (335 ms)

## Catalog counts after this run

- Games: 1344
- Games with a PLAYABLE web port: 15
- Games with a PLAYABLE_WITH_USER_FILES web port: 0
- Games with PARTIALLY_PLAYABLE web port only: 0
- Games by playability class: `{"PLAYABLE":15,"PLAYABLE_WITH_USER_FILES":0,"PARTIALLY_PLAYABLE":0,"NEEDS_COMPATIBILITY_TEST":768,"RESEARCH_ONLY":559,"BROKEN":2,"UNAVAILABLE":0}`
- Web ports: 1352
- Web port statuses: `{"PLAYABLE":15,"PLAYABLE_WITH_USER_FILES":0,"PARTIALLY_PLAYABLE":0,"NEEDS_USER_ASSETS":731,"EXTERNAL_ONLY":21,"NEEDS_COMPATIBILITY_TEST":0,"BROKEN":3,"UNVERIFIED":8,"UNAVAILABLE":1,"RESEARCH_ONLY":560,"NEEDS_ASSETS":13}`
- Platforms with a PLAYABLE browser game: 5
- Platform IDs with a PLAYABLE browser game: arcade, atari-2600, browser-html5, nes, windows-classic
- Sources reviewed: 18
- Sources with clear license: 9
- Games with OPEN_LICENSE legal_status: 10
- Games with PARTIAL_OPEN_LICENSE legal_status: 6

## Failed or missing probes

- astray::0 — unexpected: Error: Input was dispatched but no visible effect was detected at https://wwwtyro.github.io/Astray/
