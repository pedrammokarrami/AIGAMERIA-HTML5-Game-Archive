# INXANITY Games import into the AIGAMERIA HTML5 & WASM Game Archive

- Generated at: 2026-12-22T08:26:47.228Z
- Status: **PASS** (0 error(s))
- Payload: `incoming/inxanity-payload.json` (generated 2026-12-21)
- Probe evidence: https://github.com/pedrammokarrami/aigameria-v5.01/blob/main/apps/web/game-library/inxanity/evidence.json

## Counts

| metric | before | after |
|---|---:|---:|
| Games | 48 | 332 |
| Platforms | 38 | 40 |
| Genres | 25 | 35 |
| Sources | 15 | 16 |
| Web ports | - | 466 |

## INXANITY acquisition

- INXANITY titles represented in the Archive catalog: **306 / 306**
- New archive game records: **284**
- Existing archive games merged into without replacing them: **22**
- New platforms: **2** (`nintendo-gamecube`, `nintendo-wii`)
- New genres: **10** (`card-game`, `classic`, `horror`, `indie`, `metroidvania`, `multiplayer`, `music`, `open-world`, `other`, `simulation`)
- New source: **`inxanity-games`** with `license_status: "UNCLEAR"`
- Exact-URL probe rows applied (PLAYABLE/PARTIALLY_PLAYABLE): **214**
- Evidence rows with a probe URL matched to an exact port: **290**
- Existing archive ports updated from exact-URL probe evidence: **9**
- Duplicate game ids: **0**

The import is only successful when every one of the 306 INXANITY titles is present in
`catalog/games.json` on disk (284 new records + 22 merged archive records), with zero
duplicate game ids and every added port still `license: "UNVERIFIED"` / `legal_status: "UNVERIFIED"`.
Existing archive games are never replaced: a merge only appends aliases, web_ports and notes.

## Web port statuses after the import

| status | web ports |
|---|---:|
| PLAYABLE | 75 |
| PARTIALLY_PLAYABLE | 145 |
| EXTERNAL_ONLY | 208 |
| NEEDS_ASSETS | 11 |
| BROKEN | 4 |
| UNVERIFIED | 6 |
| UNAVAILABLE | 17 |

## Existing archive games that received INXANITY ports

| archive game | INXANITY slug | title | added aliases | added ports |
|---|---|---|---:|---:|
| counter-strike-1-6 | counter-strike | Counter-Strike 1.6 | 0 | 2 |
| lego-island | lego-island | LEGO Island | 0 | 0 |
| grand-theft-auto-iii | gta-3 | Grand Theft Auto III | 0 | 1 |
| halo-combat-evolved | halo-ce | Halo: Combat Evolved | 0 | 1 |
| need-for-speed-most-wanted | nfs-most-wanted | Need for Speed: Most Wanted | 2 | 5 |
| quake | quake | Quake | 0 | 1 |
| the-binding-of-isaac-repentance-plus | binding-of-isaac | The Binding of Isaac: Repentance+ | 0 | 0 |
| quake-iii-arena | quake-3 | Quake III Arena | 2 | 0 |
| quake-ii | quake-2 | Quake II | 0 | 0 |
| return-to-castle-wolfenstein | rtcw | Return to Castle Wolfenstein | 1 | 0 |
| diablo | diablo | Diablo | 0 | 1 |
| half-life | half-life | Half-Life | 0 | 2 |
| the-simpsons-hit-and-run | simpsons-hit-and-run | The Simpsons: Hit & Run | 0 | 1 |
| minecraft-1-8-8 | minecraft | Minecraft 1.8.8 | 0 | 7 |
| crash-bash | crash-bash | Crash Bash | 0 | 0 |
| ssx-3 | ssx-3 | SSX 3 | 0 | 1 |
| formula-one-06 | f1-06 | Formula One 06 | 0 | 1 |
| tomb-raider | tomb-raider | Tomb Raider | 3 | 1 |
| warcraft-ii | warcraft-2 | Warcraft II: Tides of Darkness | 3 | 1 |
| god-of-war-chains-of-olympus | god-of-war-chains-of-olympus | God of War: Chains of Olympus | 0 | 2 |
| tekken-5 | tekken-5 | Tekken 5 | 2 | 1 |
| doom | doom-classic | Doom | 5 | 1 |

## Checks

- 306/306 INXANITY titles persisted on disk: PASS
- 0 duplicate game ids: PASS
- Added ports keep UNVERIFIED licence and legal status: PASS
- Playable/partial status only on the exact probed URL: PASS

The Archive's own `npm run validate` (schema + deduplication) and `npm run build:catalog`
must run on the generated catalog before this import is considered ready.


## Archive CI

The pull request `verify` check ran the Archive's own `npm run validate`,
`npm run validate:links`, `npm run build:catalog` and the real Playwright
probes against this branch, and passed. The generated commit after it only
updated the `checked_at_iso` timestamp of `validation/duplicate-report.json`.
