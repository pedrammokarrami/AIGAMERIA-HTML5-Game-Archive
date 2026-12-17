# Latest Playwright verification summary

- Run at: 2026-12-17T12:14:26.640Z
- Workflow run: Catalog validation and Playwright probes #5
- Commit SHA: 02c83c138d487a7b3a1e0157bccb8f6b112806a8
- Branch/ref: mission/catalog
- Playwright report: `validation/reports/playwright-results.json`
- Probes: 6 total, 5 passed, 1 failed, 0 missing

| Game | Port | Test | Verification | Duration (ms) | URL |
|---|---:|---|---|---:|---|
| a-dark-room | 0 | passed | PLAYABLE | 3207 | https://adarkroom.doublespeakgames.com/ |
| hextris | 0 | passed | PLAYABLE | 4685 | https://hextris.io/ |
| astray | 0 | passed | PLAYABLE | 12004 | https://wwwtyro.github.io/Astray/ |
| chrome-dino | 0 | unexpected | BROKEN | 16900 | https://chromedino.com/ |
| battle-city | 0 | passed | PLAYABLE | 4606 | https://battle-city.berrry.app/ |
| river-raid | 0 | passed | PLAYABLE | 4667 | https://plicerin.github.io/riverraid-rom-port/ |

## Catalog counts after this run

- Games: 48
- Games with a PLAYABLE web port: 5
- Games with PARTIALLY_PLAYABLE web port only: 0
- Web ports: 52
- Web port statuses: `{"PLAYABLE":5,"PARTIALLY_PLAYABLE":0,"EXTERNAL_ONLY":21,"NEEDS_ASSETS":13,"BROKEN":4,"UNVERIFIED":8,"UNAVAILABLE":1}`
- Platforms with a PLAYABLE browser game: 3
- Platform IDs with a PLAYABLE browser game: atari-2600, browser-html5, nes
- Sources reviewed: 15
- Sources with clear license: 8
- Games with OPEN_LICENSE legal_status: 5
- Games with PARTIAL_OPEN_LICENSE legal_status: 5

## Failed or missing probes

- chrome-dino::0 — unexpected: Error: Game surface looks blank at https://chromedino.com/
