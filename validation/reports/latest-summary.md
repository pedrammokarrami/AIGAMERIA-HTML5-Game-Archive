# Latest Playwright verification summary

- Run at: 2026-12-19T23:46:04.994Z
- Workflow run: Catalog validation and Playwright probes #54
- Commit SHA: e2939af09bb7d8e906844400bf2703a960e1f850
- Branch/ref: mission/aaa-real-playability-2026-12-19
- Playwright report: `validation/reports/playwright-results.json`
- Probes: 6 total, 5 passed, 1 failed, 0 missing

| Game | Port | Test | Verification | Duration (ms) | URL |
|---|---:|---|---|---:|---|
| a-dark-room | 0 | passed | PLAYABLE | 3275 | https://adarkroom.doublespeakgames.com/ |
| hextris | 0 | passed | PLAYABLE | 5472 | https://hextris.io/ |
| astray | 0 | unexpected | BROKEN | 140166 | https://wwwtyro.github.io/Astray/ |
| chrome-dino | 0 | passed | PLAYABLE | 5978 | https://chromedino.com/ |
| battle-city | 0 | passed | PLAYABLE | 5595 | https://battle-city.berrry.app/ |
| river-raid | 0 | passed | PLAYABLE | 5171 | https://plicerin.github.io/riverraid-rom-port/ |

## Catalog counts after this run

- Games: 152
- Games with a PLAYABLE web port: 12
- Games with PARTIALLY_PLAYABLE web port only: 0
- Web ports: 166
- Web port statuses: `{"PLAYABLE":12,"PARTIALLY_PLAYABLE":0,"EXTERNAL_ONLY":45,"NEEDS_ASSETS":68,"BROKEN":4,"UNVERIFIED":36,"UNAVAILABLE":1}`
- Platforms with a PLAYABLE browser game: 7
- Platform IDs with a PLAYABLE browser game: atari-2600, browser-html5, ms-dos, nes, playstation-2, windows-classic, xbox-classic
- Sources reviewed: 15
- Sources with clear license: 8
- Games with OPEN_LICENSE legal_status: 5
- Games with PARTIAL_OPEN_LICENSE legal_status: 59

## Failed or missing probes

- astray::0 — unexpected: Error: Input was dispatched but no visible effect was detected at https://wwwtyro.github.io/Astray/
