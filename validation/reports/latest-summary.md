# Latest Playwright verification summary

- Run at: 2026-12-17T12:06:38.045Z
- Workflow run: Catalog validation and Playwright probes #4
- Commit SHA: 7f65d2318fa5c8974f8da2450cba24bf12c5bd12
- Branch/ref: mission/catalog
- Playwright report: `validation/reports/playwright-results.json`
- Probes: 10 total, 4 passed, 6 failed, 0 missing

| Game | Port | Test | Verification | Duration (ms) | URL |
|---|---:|---|---|---:|---|
| 2048 | 0 | unexpected | BROKEN | 22464 | https://play2048.co/ |
| a-dark-room | 0 | unexpected | BROKEN | 26761 | https://adarkroom.doublespeakgames.com/ |
| hextris | 0 | passed | PLAYABLE | 4738 | https://hextris.io/ |
| astray | 0 | passed | PLAYABLE | 12279 | https://wwwtyro.github.io/Astray/ |
| floppy-bird | 0 | unexpected | BROKEN | 77089 | https://nebezb.com/floppybird/ |
| chrome-dino | 0 | unexpected | BROKEN | 3082 | https://chromedino.com/ |
| hexgl | 0 | unexpected | BROKEN | 78158 | http://hexgl.bkcore.com/play/ |
| quake-iii-arena | 0 | unexpected | BROKEN | 77265 | https://q3js.com/ |
| battle-city | 0 | passed | PLAYABLE | 4538 | https://battle-city.berrry.app/ |
| river-raid | 0 | passed | PLAYABLE | 4679 | https://plicerin.github.io/riverraid-rom-port/ |

## Catalog counts after this run

- Games: 48
- Games with a PLAYABLE web port: 4
- Games with PARTIALLY_PLAYABLE web port only: 0
- Web ports: 52
- Web port statuses: `{"PLAYABLE":4,"PARTIALLY_PLAYABLE":0,"EXTERNAL_ONLY":21,"NEEDS_ASSETS":13,"BROKEN":7,"UNVERIFIED":7,"UNAVAILABLE":0}`
- Platforms with a PLAYABLE browser game: 3
- Platform IDs with a PLAYABLE browser game: atari-2600, browser-html5, nes
- Sources reviewed: 15
- Sources with clear license: 8
- Games with OPEN_LICENSE legal_status: 5
- Games with PARTIAL_OPEN_LICENSE legal_status: 5

## Failed or missing probes

- 2048::0 — unexpected: Error: DOM effect selector .tile-container .tile did not reach 2 items
- a-dark-room::0 — unexpected: Error: locator.waitFor: Timeout 25000ms exceeded.
- floppy-bird::0 — unexpected: Error: No visible game surface matched ["canvas"] at https://nebezb.com/floppybird/
- chrome-dino::0 — unexpected: Error: Game surface looks blank at https://chromedino.com/
- hexgl::0 — unexpected: Error: No visible game surface matched ["canvas"] at http://hexgl.bkcore.com/play/
- quake-iii-arena::0 — unexpected: Error: No visible game surface matched ["canvas"] at https://q3js.com/
