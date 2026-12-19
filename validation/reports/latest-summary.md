# Latest Playwright verification summary

- Run at: 2026-12-19T23:06:50.639Z
- Workflow run: Catalog validation and Playwright probes #53
- Commit SHA: b535c0e4bdbdb5534cef2ab7ac76f918bccdf816
- Branch/ref: mission/aaa-real-playability-2026-12-19
- Playwright report: `validation/reports/playwright-results.json`
- Probes: 6 total, 5 passed, 1 failed, 0 missing

| Game | Port | Test | Verification | Duration (ms) | URL |
|---|---:|---|---|---:|---|
| a-dark-room | 0 | passed | PLAYABLE | 3298 | https://adarkroom.doublespeakgames.com/ |
| hextris | 0 | passed | PLAYABLE | 5524 | https://hextris.io/ |
| astray | 0 | unexpected | BROKEN | 47179 | https://wwwtyro.github.io/Astray/ |
| chrome-dino | 0 | passed | PLAYABLE | 5863 | https://chromedino.com/ |
| battle-city | 0 | passed | PLAYABLE | 5522 | https://battle-city.berrry.app/ |
| river-raid | 0 | passed | PLAYABLE | 5659 | https://plicerin.github.io/riverraid-rom-port/ |

## Catalog counts after this run

- Games: 152
- Games with a PLAYABLE web port: 11
- Games with PARTIALLY_PLAYABLE web port only: 0
- Web ports: 166
- Web port statuses: `{"PLAYABLE":11,"PARTIALLY_PLAYABLE":0,"EXTERNAL_ONLY":45,"NEEDS_ASSETS":68,"BROKEN":5,"UNVERIFIED":36,"UNAVAILABLE":1}`
- Platforms with a PLAYABLE browser game: 7
- Platform IDs with a PLAYABLE browser game: atari-2600, browser-html5, ms-dos, nes, playstation-2, windows-classic, xbox-classic
- Sources reviewed: 15
- Sources with clear license: 8
- Games with OPEN_LICENSE legal_status: 5
- Games with PARTIAL_OPEN_LICENSE legal_status: 59

## Failed or missing probes

- astray::0 — unexpected: Error: Input was dispatched but no visible effect was detected at https://wwwtyro.github.io/Astray/
