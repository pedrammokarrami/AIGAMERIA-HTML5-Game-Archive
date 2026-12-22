# Archive URL re-probe report

- Checked at: 2026-12-22T10:29:11.075Z
- Report file: `validation/url-reprobe.json`
- Request: real HTTP GET with redirects, 20s timeout, in GitHub Actions.
- Playable claims added by HTTP: **0** (runtime Playwright verification still required).
- Existing records, aliases and licences preserved.

## Summary

| metric | count |
|---|---:|
| Target ports (UNAVAILABLE / BROKEN) | 21 |
| Probed over HTTP | 21 |
| No URL | 0 |
| Reachable (HTTP 2xx/3xx) | 20 |
| Unreachable (HTTP error / network) | 1 |
| UNAVAILABLE before / after | 17 / 17 |
| BROKEN before / after | 4 / 1 |
| BROKEN cleared to UNVERIFIED by HTTP | 3 |
| Runtime Playwright re-runs | 0 |

## Results

| game | port | state before → after | HTTP | probed URL | final URL / error |
|---|---|---|---:|---|---|
| black-ops-2 | luckeysystems.com | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/black-ops-2 | https://www.inxanitylabs.com/games/black-ops-2 |
| cheese-cube | a fan remake | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/cheese-cube | https://www.inxanitylabs.com/games/cheese-cube |
| clustertruck | wasm.rip (port by NotRexed) | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/clustertruck | https://www.inxanitylabs.com/games/clustertruck |
| cyberpunk-2077 | omonkeyzz | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/cyberpunk-2077 | https://www.inxanitylabs.com/games/cyberpunk-2077 |
| darkwood | prismarine (Darkwood-Port) | BROKEN → BROKEN | 404 | https://prismarinecomplexity.github.io/Darkwood-Port/ | HTTP 404 |
| fifa-12 | Slayoner / snuri00 | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/fifa-12 | https://www.inxanitylabs.com/games/fifa-12 |
| floppy-bird | Project web build | UNAVAILABLE → UNAVAILABLE | 200 | https://nebezb.com/floppybird/ | https://nebezb.com/floppybird/ |
| fortnite-og | omonkeyzz | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/fortnite-og | https://www.inxanitylabs.com/games/fortnite-og |
| gta-paris-online | nobunaxbt / GTA on X | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/gta-paris-online | https://www.inxanitylabs.com/games/gta-paris-online |
| hexgl | Official HexGL build | BROKEN → UNVERIFIED | 200 | http://hexgl.bkcore.com/play/ | http://hexgl.bkcore.com/play/ |
| how-to-fish | wasm.rip (port by NotRexed) | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/how-to-fish | https://www.inxanitylabs.com/games/how-to-fish |
| kino-der-toten | a fan remake | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/kino-der-toten | https://www.inxanitylabs.com/games/kino-der-toten |
| mario-kart-8 | mariokart8.online | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/mario-kart-8 | https://www.inxanitylabs.com/games/mario-kart-8 |
| moon-zombies | a fan remake | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/moon-zombies | https://www.inxanitylabs.com/games/moon-zombies |
| mortal-kombat-9 | Lauta (@LautaTWT) | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/mortal-kombat-9 | https://www.inxanitylabs.com/games/mortal-kombat-9 |
| mortal-kombat-armageddon | Lauta (@LautaTWT) | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/mortal-kombat-armageddon | https://www.inxanitylabs.com/games/mortal-kombat-armageddon |
| spore-origins | nomadic_ua | BROKEN → UNVERIFIED | 200 | https://nomadic-ua.itch.io/spore-origins | https://nomadic-ua.itch.io/spore-origins |
| terraria | omonkeyzz and TAN0RR | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/terraria | https://www.inxanitylabs.com/games/terraria |
| tomb-raider | OpenLara | BROKEN → UNVERIFIED | 200 | http://xproger.info/projects/OpenLara/ | http://xproger.info/projects/OpenLara/ |
| trombone-champ | wasm.rip (port by gurtmuncher) | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/trombone-champ | https://www.inxanitylabs.com/games/trombone-champ |
| wangan-midnight-maximum-tune-3dx | Wangan Minimum Tune | UNAVAILABLE → UNAVAILABLE | 200 | https://www.inxanitylabs.com/games/wangan-midnight-maximum-tune-3dx | https://www.inxanitylabs.com/games/wangan-midnight-maximum-tune-3dx |

## Unresolved blockers

- **17 UNAVAILABLE ports** still have no live launch URL; their source page was re-probed and last_verified recorded, but no launch URL is invented.
  - black-ops-2 / luckeysystems.com: source page HTTP 200
  - cheese-cube / a fan remake: source page HTTP 200
  - clustertruck / wasm.rip (port by NotRexed): source page HTTP 200
  - cyberpunk-2077 / omonkeyzz: source page HTTP 200
  - fifa-12 / Slayoner / snuri00: source page HTTP 200
  - floppy-bird / Project web build: source page HTTP 200
  - fortnite-og / omonkeyzz: source page HTTP 200
  - gta-paris-online / nobunaxbt / GTA on X: source page HTTP 200
  - how-to-fish / wasm.rip (port by NotRexed): source page HTTP 200
  - kino-der-toten / a fan remake: source page HTTP 200
  - mario-kart-8 / mariokart8.online: source page HTTP 200
  - moon-zombies / a fan remake: source page HTTP 200
  - mortal-kombat-9 / Lauta (@LautaTWT): source page HTTP 200
  - mortal-kombat-armageddon / Lauta (@LautaTWT): source page HTTP 200
  - terraria / omonkeyzz and TAN0RR: source page HTTP 200
  - trombone-champ / wasm.rip (port by gurtmuncher): source page HTTP 200
  - wangan-midnight-maximum-tune-3dx / Wangan Minimum Tune: source page HTTP 200
- **1 BROKEN ports** still fail the HTTP re-probe and need a working URL before a runtime probe can pass.
  - darkwood / prismarine (Darkwood-Port): https://prismarinecomplexity.github.io/Darkwood-Port/ → HTTP 404

No port is marked PLAYABLE by this run. A Playwright runtime probe must re-open the exact URL and observe real gameplay before any PLAYABLE claim.
