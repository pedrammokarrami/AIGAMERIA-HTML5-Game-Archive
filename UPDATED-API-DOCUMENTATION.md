# Updated API documentation

Generated: 2026-12-19

The existing API paths and legacy fields are preserved. The playability mission adds fields and endpoints without removing or renaming existing ones.

## Classification fields

- Every game and every web port now carries `playability_class` using the seven-value taxonomy.
- `verification_status` on web ports and `execution_status` on games keep their legacy values for backward compatibility.
- Legacy statuses map explicitly (they are never promoted): `NEEDS_USER_ASSETS`, `NEEDS_ASSETS`, `EXTERNAL_ONLY` and `UNVERIFIED` map to `NEEDS_COMPATIBILITY_TEST`. `PLAYABLE`, `PARTIALLY_PLAYABLE`, `BROKEN`, `UNAVAILABLE` and `RESEARCH_ONLY` map to themselves. `PLAYABLE_WITH_USER_FILES` is a new additive value.
- A game's `playability_class` is the best class among its web ports.

| Class | Definition |
|---|---|
| PLAYABLE | A real Playwright probe passed without requiring user-supplied game files. |
| PLAYABLE_WITH_USER_FILES | A real Playwright run passed with legally supplied user files; the archive does not bundle those files. |
| PARTIALLY_PLAYABLE | A real probe passed limited checks; the known limitations are stated on the web port. |
| NEEDS_COMPATIBILITY_TEST | A credible port or emulator route exists, but this game has not passed a per-game Playwright test. |
| RESEARCH_ONLY | Research, console metadata or an experimental implementation only; no per-game browser execution route is claimed. |
| BROKEN | A real Playwright probe or page attempt failed; see the port known_issues and test_report. |
| UNAVAILABLE | The source or launch page is unavailable. |

| Legacy value | Mapped class |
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

## Endpoints

Existing endpoints (unchanged paths):

- `api/v1/index.json`
- `api/v1/games.json`
- `api/v1/playable-games.json` — only PLAYABLE and PARTIALLY_PLAYABLE; PLAYABLE_WITH_USER_FILES is deliberately separate.
- `api/v1/platforms.json` and `api/v1/platforms/{platform-id}.json`
- `api/v1/genres.json`, `api/v1/sources.json`, `api/v1/search-index.json`, `api/v1/stats.json`
- `api/v1/3d-games.json`, `api/v1/needs-user-assets.json`, `api/v1/external-only.json`, `api/v1/ports.json`, `api/v1/compatibility.json`
- `api/v1/consoles.json`, `api/v1/emulators.json`, `api/v1/cores.json`

New endpoints:

- `api/v1/playability.json` — taxonomy, legacy mapping, aggregate counts and per-game/per-port classes with evidence links.
- `api/v1/playable-with-user-files.json` — only the PLAYABLE_WITH_USER_FILES class; currently 0 game(s).
- `api/v1/native-browser-games.json` — browser-native games and native ports, with class, license and evidence.
- `api/v1/emulator-integration.json` — emulator/core route counts, license status and user-file route counts; infrastructure only.
- `api/v1/platform-compatibility.json` — per-platform class matrix and game IDs.
- `api/v1/user-file-requirements.json` — per-platform legal user-file and BIOS requirements for BYO routes.
- `api/v1/playwright-evidence.json` — real run metadata, per-probe evidence, status updates and mobile observations.

## Raw URL examples on this branch

```text
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/feature/legendary-games-archive-2026-12-19/api/v1/playability.json
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/feature/legendary-games-archive-2026-12-19/api/v1/native-browser-games.json
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/feature/legendary-games-archive-2026-12-19/api/v1/playwright-evidence.json
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/feature/legendary-games-archive-2026-12-19/api/v1/emulator-integration.json
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/feature/legendary-games-archive-2026-12-19/api/v1/platform-compatibility.json
https://raw.githubusercontent.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/feature/legendary-games-archive-2026-12-19/api/v1/user-file-requirements.json
```

These URLs serve the pull-request branch until the change is reviewed and merged; the existing `main` URLs remain valid.

## Compatibility guarantees

- No existing endpoint path was removed or renamed.
- No existing field was removed or renamed; existing status strings remain accepted.
- Search-index entries keep their old fields and add `playability_class` and `web_port_playability_classes`.
- `stats.json` keeps its existing counters and adds the `playability` section and new status counts.
- `playable-games.json` remains asset-free playable only; PLAYABLE_WITH_USER_FILES is exposed separately.
- The API remains static, deterministic and emulator-independent.
