# Expansion report

Generated: 2026-12-17

## Baseline and result

- Baseline preserved: **48** existing game records (no existing record deleted).
- New unique game records added from libretro-database metadata: **1290**.
- Total unique games: **1338**.
- Total web-port/emulator-route entries: **1343**.
- Total platforms/consoles: **47** (21 have at least one cataloged game).
- Total genres: **31**.
- Emulators: **15**; cores: **26**.
- Sources reviewed: **18**; sources with clear license: **9**.

## Execution status of games

| Execution status | Games |
|---|---|
| PLAYABLE | 6 |
| PARTIALLY_PLAYABLE | 0 |
| NEEDS_USER_ASSETS | 744 |
| EXTERNAL_ONLY | 20 |
| NEEDS_COMPATIBILITY_TEST | 6 |
| BROKEN | 2 |
| UNAVAILABLE | 1 |
| RESEARCH_ONLY | 559 |

## Graphics type

| Graphics type | Games |
|---|---|
| 2D | 146 |
| 3D | 584 |
| 2D/3D | 608 |
| unknown | 0 |

Note: for metadata-generated records `graphics_type` is a platform default (NES/SNES/Neo Geo = 2D; PS1/Saturn/DS = 2D/3D; GameCube/3DS/Switch/Wii/Wii U = 3D) and is labeled `graphics_type_source: platform_default`. Individual titles may differ.

## Web-port / emulator-route status

| Verification status | Web ports |
|---|---|
| PLAYABLE | 6 |
| PARTIALLY_PLAYABLE | 0 |
| NEEDS_USER_ASSETS | 731 |
| EXTERNAL_ONLY | 21 |
| NEEDS_COMPATIBILITY_TEST | 0 |
| BROKEN | 3 |
| UNVERIFIED | 8 |
| UNAVAILABLE | 1 |
| RESEARCH_ONLY | 560 |
| NEEDS_ASSETS | 13 |

## Key metrics

- Games with a PLAYABLE web port: **6**.
- Games with PARTIALLY_PLAYABLE web port only: **0**.
- Games requiring user files: **744**.
- External-only games: **20**.
- Research-only games: **559**.
- Games with an emulator route: **731**.
- Games with any recorded verification date: **12**.
- Integrated browser ports (non-external, non-research launch URL): **26**.
- Emulator-route ports: **731**.

## Source fetch log

| Platform | Source | OK | Parsed | Unique | Selected |
|---|---|---|---|---|---|
| playstation | libretro-database ps1.idlst | yes | 9241 | 5059 | 220 |
| nes | libretro-database NES DAT | yes | 1041 | 0 | 0 |
| snes | libretro-database SNES Virtual Console DAT | yes | 25 | 10 | 10 |
| sega-saturn | libretro-database Sega Saturn DAT | yes | 5 | 0 | 0 |
| neo-geo | libretro-database Neo Geo DAT | yes | 278 | 140 | 40 |
| nintendo-ds | libretro-database Nintendo DS DAT | yes | 7237 | 4927 | 80 |
| gamecube | libretro-database GameCube DAT | yes | 1828 | 826 | 70 |
| nintendo-3ds | libretro-database Nintendo 3DS DAT | yes | 1591 | 945 | 70 |
| nintendo-switch | libretro-database Nintendo Switch DAT | yes | 5056 | 3732 | 80 |
| wii | libretro-database Nintendo Wii DAT | yes | 3671 | 2091 | 40 |
| wii-u | libretro-database Nintendo Wii U DAT | yes | 492 | 226 | 20 |

## Tests and validation

- Catalog validation: PASS (0 errors).
- Playwright probes: 6/6 passed.
- Additional Playwright tests: 1/1 passed.
- All Playwright tests: 7/7 passed.
- Link validation: 93/99 OK, 6 non-OK.
- Duplicate report: 0 duplicate game candidates, 0 duplicate web-port candidates.

## Honest limitations

- Generated records are discovered from public libretro-database DAT metadata; they are **not individually Playwright-tested**.
- A game needing a user ROM/ISO/BIOS is **NEEDS_USER_ASSETS**, not BROKEN and not PLAYABLE.
- Generic emulator routes are recorded as `NEEDS_USER_ASSETS` with `compatibility_status: NEEDS_COMPATIBILITY_TEST`; they are not a per-game compatibility promise.
- PS2, PS3, PS4, Xbox, Xbox 360, Xbox One/Series, GameCube, Wii, Wii U, Nintendo 3DS, Nintendo Switch, Dreamcast, Sega Saturn and other difficult platforms are not claimed to have general browser emulators. Games from those platforms are either research-only or limited to a specific verified route.
- No ROM, BIOS, ISO, CHD, game image or proprietary asset was downloaded into this repository.
- No other repository was modified. Work is confined to branch `feature/universal-console-archive-expansion`; `main` is untouched until review.
