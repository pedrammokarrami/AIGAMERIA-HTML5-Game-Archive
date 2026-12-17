# Expansion report

Generated: 2026-12-17

## Baseline and result

- Baseline preserved: **48** existing game records (no existing record deleted).
- New unique game records discovered from libretro-database metadata: **1290**.
- Curated native browser game records added by the playability mission: **6**.
- Total unique games: **1344**.
- Total web-port/emulator-route entries: **1352**.
- Total platforms/consoles: **47** (21 have at least one cataloged game).
- Total genres: **31**.
- Emulators: **15**; cores: **26**.
- Sources reviewed: **18**; sources with clear license: **9**.
- Verified PLAYABLE games: **16** (baseline snapshot was 6; delta **+10** after real Playwright results in the latest run).

## Seven-value playability taxonomy

| Playability class | Games | Web ports |
|---|---|---|
| PLAYABLE | 16 | 16 |
| PLAYABLE_WITH_USER_FILES | 0 | 0 |
| PARTIALLY_PLAYABLE | 0 | 0 |
| NEEDS_COMPATIBILITY_TEST | 768 | 773 |
| RESEARCH_ONLY | 559 | 560 |
| BROKEN | 1 | 2 |
| UNAVAILABLE | 0 | 1 |

Legacy status mapping:

| Legacy verification_status | playability_class |
|---|---|
| PLAYABLE | PLAYABLE |
| PLAYABLE_WITH_USER_FILES | PLAYABLE_WITH_USER_FILES |
| PARTIALLY_PLAYABLE | PARTIALLY_PLAYABLE |
| NEEDS_COMPATIBILITY_TEST | NEEDS_COMPATIBILITY_TEST |
| NEEDS_USER_ASSETS | NEEDS_COMPATIBILITY_TEST |
| NEEDS_ASSETS | NEEDS_COMPATIBILITY_TEST |
| EXTERNAL_ONLY | NEEDS_COMPATIBILITY_TEST |
| UNVERIFIED | NEEDS_COMPATIBILITY_TEST |
| RESEARCH_ONLY | RESEARCH_ONLY |
| BROKEN | BROKEN |
| UNAVAILABLE | UNAVAILABLE |

## Execution status of games

| Execution status | Games |
|---|---|
| PLAYABLE | 16 |
| PLAYABLE_WITH_USER_FILES | 0 |
| PARTIALLY_PLAYABLE | 0 |
| NEEDS_USER_ASSETS | 744 |
| EXTERNAL_ONLY | 19 |
| NEEDS_COMPATIBILITY_TEST | 5 |
| BROKEN | 1 |
| UNAVAILABLE | 0 |
| RESEARCH_ONLY | 559 |

## Graphics type

| Graphics type | Games |
|---|---|
| 2D | 152 |
| 3D | 584 |
| 2D/3D | 608 |
| unknown | 0 |

Note: for metadata-generated records `graphics_type` is a platform default (NES/SNES/Neo Geo = 2D; PS1/Saturn/DS = 2D/3D; GameCube/3DS/Switch/Wii/Wii U = 3D) and is labeled `graphics_type_source: platform_default`. Individual titles may differ.

## Web-port / emulator-route status

| Verification status | Web ports |
|---|---|
| PLAYABLE | 16 |
| PLAYABLE_WITH_USER_FILES | 0 |
| PARTIALLY_PLAYABLE | 0 |
| NEEDS_USER_ASSETS | 731 |
| EXTERNAL_ONLY | 21 |
| NEEDS_COMPATIBILITY_TEST | 0 |
| BROKEN | 2 |
| UNVERIFIED | 8 |
| UNAVAILABLE | 1 |
| RESEARCH_ONLY | 560 |
| NEEDS_ASSETS | 13 |

## Key metrics

- Games with a PLAYABLE web port: **16**.
- Games with PARTIALLY_PLAYABLE web port only: **0**.
- Games requiring user files: **744**.
- External-only games: **19**.
- Research-only games: **559**.
- Games with an emulator route: **731**.
- Games with any recorded verification date: **18**.
- Integrated browser ports (non-external, non-research launch URL): **35**.
- Emulator-route ports: **731**.

## Source fetch log

| Platform | Source | OK | Parsed | Unique | Selected |
|---|---|---|---|---|---|
| all | Expansion threshold reached (1000+ unique games); source fetch skipped to keep runs idempotent | yes | 0 | 0 | 0 |

## Tests and validation

- Catalog validation: PASS (0 errors).
- Playwright probes: 16/16 passed.
- Additional Playwright tests: 1/1 passed.
- All Playwright tests: 17/17 passed.
- Link validation: 108/114 OK, 6 non-OK.
- Duplicate report: 0 duplicate game candidates, 0 duplicate web-port candidates.

## Honest limitations

- Generated records are discovered from public libretro-database DAT metadata; they are **not individually Playwright-tested**.
- A game needing a user ROM/ISO/BIOS is **NEEDS_USER_ASSETS**, not BROKEN and not PLAYABLE.
- Generic emulator routes are recorded as `NEEDS_USER_ASSETS` with `compatibility_status: NEEDS_COMPATIBILITY_TEST`; they are not a per-game compatibility promise.
- PS2, PS3, PS4, Xbox, Xbox 360, Xbox One/Series, GameCube, Wii, Wii U, Nintendo 3DS, Nintendo Switch, Dreamcast, Sega Saturn and other difficult platforms are not claimed to have general browser emulators. Games from those platforms are either research-only or limited to a specific verified route.
- No ROM, BIOS, ISO, CHD, game image or proprietary asset was downloaded into this repository.
- No other repository was modified. Work is confined to branch `feature/universal-playability-expansion`; `main` and the existing expansion branch were not modified directly, and no pull request was merged.
