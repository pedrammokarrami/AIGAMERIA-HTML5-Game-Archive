# Latest Playwright verification summary

- Run at: 2026-12-19T16:25:32.078Z
- Workflow run: Catalog validation and Playwright probes #49
- Commit SHA: aeae0df599681220cf5d0bba4f91b82fae45ee59
- Branch/ref: mission/aaa-real-playability-2026-12-19
- Playwright report: `validation/reports/playwright-results.json`
- Probes: 6 total, 5 passed, 1 failed, 0 missing

| Game | Port | Test | Verification | Duration (ms) | URL |
|---|---:|---|---|---:|---|
| a-dark-room | 0 | passed | PLAYABLE | 3163 | https://adarkroom.doublespeakgames.com/ |
| hextris | 0 | passed | PLAYABLE | 5297 | https://hextris.io/ |
| astray | 0 | unexpected | BROKEN | 33674 | https://wwwtyro.github.io/Astray/ |
| chrome-dino | 0 | passed | PLAYABLE | 5421 | https://chromedino.com/ |
| battle-city | 0 | passed | PLAYABLE | 5385 | https://battle-city.berrry.app/ |
| river-raid | 0 | passed | PLAYABLE | 5237 | https://plicerin.github.io/riverraid-rom-port/ |

## Catalog counts after this run

- Games: 152
- Games with a PLAYABLE web port: 12
- Games with PARTIALLY_PLAYABLE web port only: 0
- Web ports: 169
- Web port statuses: `{"PLAYABLE":12,"PARTIALLY_PLAYABLE":0,"EXTERNAL_ONLY":45,"NEEDS_ASSETS":71,"BROKEN":4,"UNVERIFIED":36,"UNAVAILABLE":1}`
- Platforms with a PLAYABLE browser game: 7
- Platform IDs with a PLAYABLE browser game: atari-2600, browser-html5, ms-dos, nes, playstation-2, windows-classic, xbox-classic
- Sources reviewed: 15
- Sources with clear license: 8
- Games with OPEN_LICENSE legal_status: 5
- Games with PARTIAL_OPEN_LICENSE legal_status: 59

## Failed or missing probes

- astray::0 — unexpected: Error: Input was dispatched but no visible effect was detected at https://wwwtyro.github.io/Astray/
