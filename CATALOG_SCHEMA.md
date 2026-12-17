# Catalog schema

Canonical files:

- `catalog/games.json` - game entities, platform releases and web ports.
- `catalog/platforms.json` - console/system taxonomy and browser research track.
- `catalog/genres.json` - controlled genre vocabulary.
- `catalog/sources.json` - reviewed sources and their own license status.
- `validation/probes.json` - real Playwright probe definitions.

## Identity rules

- `id` is a stable kebab-case slug. It is the AIGAMERIA lookup key.
- One record is one game. Multiple console versions are `platform_releases`; multiple browser implementations are `web_ports`.
- `original_platform` must match the one `platform_releases` entry with `is_original: true`.
- `original_release_year` is the first release year, or `null` when not established.
- `web_port_release_year` is the browser release year, or `null`.
- `platform_releases[].release_year` records the console/system release year, or `null`.
- `platforms[].release_year` records the hardware/system release year, or `null`.
- Do not guess an unknown year; use `null`.

## Game object

```json
{
  "id": "unique-game-id",
  "title": "Original Game Title",
  "aliases": [],
  "developer": null,
  "publisher": null,
  "original_release_year": null,
  "genre": [],
  "original_platform": "playstation",
  "platform_releases": [
    {
      "platform": "playstation",
      "release_year": null,
      "is_original": true,
      "region": null,
      "notes": null
    }
  ],
  "web_ports": [
    {
      "name": "Web Port Name",
      "source_url": "https://example.com",
      "source_repository": null,
      "technology": ["HTML5", "JavaScript", "WebAssembly"],
      "engine": null,
      "launch_url": null,
      "launch_method": "external",
      "iframe_supported": null,
      "controller_support": [],
      "keyboard_support": null,
      "gamepad_support": null,
      "touch_support": null,
      "fullscreen_supported": null,
      "mobile_support": null,
      "desktop_support": null,
      "requires_internet": null,
      "license": null,
      "legal_status": "UNVERIFIED",
      "asset_requirements": [],
      "verification_status": "UNVERIFIED",
      "last_verified": null,
      "known_issues": [],
      "test_report": null,
      "web_port_release_year": null,
      "notes": []
    }
  ],
  "artwork": [],
  "legal_status": "UNVERIFIED",
  "notes": [],
  "playability_class": "NEEDS_COMPATIBILITY_TEST"
}
```

Required fields in each game record: `id`, `title`, `developer`, `publisher`, `original_release_year`, `genre`, `original_platform`, `platform_releases`, `web_ports`, `artwork`, `legal_status`, `notes`. `aliases` must be an array. Unknown scalar values are `null`. `playability_class` is additive; legacy records without it derive the same value from their ports.

## Web port fields

| Field | Meaning |
|---|---|
| `name` | Human name of the browser build |
| `source_url` | Public source/project/launch page; required |
| `source_repository` | Repository URL if known, else `null` |
| `technology` | Non-empty array: HTML5, JavaScript, Canvas, WebGL, WebGL2, WebGPU, WebAssembly, Emscripten, Haxe, WebSockets, etc. |
| `engine` | Engine/framework if known, else `null` |
| `launch_url` | Real launch URL, or `null` when only a source repo is known |
| `launch_method` | `external`, `iframe` or `internal` |
| `iframe_supported` | `true`, `false` or `null` (not tested unless a probe says so) |
| `controller_support` | Array of `keyboard`, `mouse`, `gamepad`, `touch` |
| `keyboard_support`, `gamepad_support`, `touch_support` | `true`, `false` or `null` |
| `fullscreen_supported`, `mobile_support`, `desktop_support`, `requires_internet` | `true`, `false` or `null` |
| `license` | License of the port/engine or an explicit unclear value; not a license for the original game |
| `legal_status` | `OPEN_LICENSE`, `PARTIAL_OPEN_LICENSE` or `UNVERIFIED` |
| `asset_requirements` | Array of files/assets the user must supply; empty only when no requirement is known |
| `verification_status` | One of the statuses below; legacy values remain supported |
| `playability_class` | Additive seven-value taxonomy class mapped from `verification_status` |
| `last_verified` | ISO date of the last real probe, else `null` |
| `known_issues` | Array of concrete limitations or failures |
| `test_report` | Path to the real Playwright report for a tested port, else `null` |
| `web_port_release_year` | Browser release year or `null` |
| `notes` | Array of source-backed notes |

## Verification statuses and the seven-value taxonomy

Legacy `verification_status` values are preserved for backward compatibility:

`PLAYABLE`, `PLAYABLE_WITH_USER_FILES`, `PARTIALLY_PLAYABLE`, `EXTERNAL_ONLY`, `NEEDS_ASSETS`, `BROKEN`, `UNVERIFIED`, `UNAVAILABLE`, `NEEDS_USER_ASSETS`, `RESEARCH_ONLY`, `NEEDS_COMPATIBILITY_TEST`.

The additive `playability_class` uses exactly seven classes:

`PLAYABLE`, `PLAYABLE_WITH_USER_FILES`, `PARTIALLY_PLAYABLE`, `NEEDS_COMPATIBILITY_TEST`, `RESEARCH_ONLY`, `BROKEN`, `UNAVAILABLE`.

Legacy `NEEDS_USER_ASSETS`, `NEEDS_ASSETS`, `EXTERNAL_ONLY` and `UNVERIFIED` map to `NEEDS_COMPATIBILITY_TEST`; they are never promoted by the mapping. A game's class is the best class among its web ports. `PLAYABLE_WITH_USER_FILES` is not merged into the asset-free `PLAYABLE` count.

Validation rules enforced by `scripts/validate-games.mjs`:

- `PLAYABLE`, `PLAYABLE_WITH_USER_FILES` and `PARTIALLY_PLAYABLE` require a launch URL, `last_verified` and `test_report`.
- `PLAYABLE_WITH_USER_FILES` additionally requires at least one `asset_requirements` entry.
- `EXTERNAL_ONLY` requires an external launch URL.
- `NEEDS_ASSETS` and `NEEDS_USER_ASSETS` require at least one `asset_requirements` entry.
- A web port with no test is `UNVERIFIED`; it is never a playable claim.
- If `playability_class` is present it must be one of the seven values and must match the class mapped from `verification_status`.
- A probe's `classification_on_pass` must be `PLAYABLE`, `PLAYABLE_WITH_USER_FILES` or `PARTIALLY_PLAYABLE`; a `PLAYABLE_WITH_USER_FILES` probe requires `asset_requirements` on the port.

## Platform taxonomy

`platforms.json` records the platform id, name, aliases, family, manufacturer, release year, generation, handheld flag, `browser_track` and notes.

`browser_track` is one of:

- `browser_candidate`: a platform where browser examples can be collected and tested.
- `research_only`: identified for research, but no verified browser-playable example yet.
- `unsupported_research`: recorded as Unsupported / Research, not as a browser-playable console. PlayStation 3 and PlayStation 4 are in this category.

A platform is never described as supported merely because an emulator exists. The computed `api/v1/stats.json` counts platforms with at least one `PLAYABLE` web port.

## Probe object

`validation/probes.json` contains real Playwright probes:

- `game_id`, `port_index`, `url`.
- `classification_on_pass`: `PLAYABLE`, `PLAYABLE_WITH_USER_FILES` or `PARTIALLY_PLAYABLE`.
- `surface_selectors` and `surface_min`.
- `allow_loading_overlay`.
- `allowed_page_errors` (optional): regex strings for non-fatal third-party/autoplay errors; all errors are still recorded as `page_errors`, and matching ones are excluded only from `fatal_page_errors`.
- `pre_surface_click_texts` and `pre_surface_click_wait_ms` (optional): real clicks needed before the game surface exists, for example START or Click to Play.
- `input`: click actions, keys, `expect_effect`, optional `key_hold_ms` and `post_key_wait_ms`, optional `dom_effect` (for example, a tile-count increase for 2048), optional wait timings.
- `mobile_check`: set to `false` only to skip the supplemental mobile-viewport observation.
- `partial_note` for a partial classification.

The Playwright test also writes supplemental mobile-viewport observations to `validation/reports/mobile-evidence/{game_id}__{port_index}.json`. Those observations never promote or demote a port.

A probe that passes updates the matching web port only. A probe that fails makes the workflow fail and does not produce a `PLAYABLE` claim. The application script writes failed ports as `BROKEN` in its workspace summary; a failed workflow does not commit those changes.

## Static API

`scripts/build-catalog.mjs` generates:

- `api/v1/index.json`
- `api/v1/games.json`
- `api/v1/playable-games.json`
- `api/v1/platforms.json`
- `api/v1/platforms/{platform-id}.json` for every platform, including platforms with zero games
- `api/v1/genres.json`
- `api/v1/sources.json`
- `api/v1/search-index.json`
- `api/v1/stats.json`
- `api/v1/playability.json` (new taxonomy and per-port evidence)
- `api/v1/playable-with-user-files.json` (new class, separate from asset-free playable)
- `api/v1/native-browser-games.json`
- `api/v1/emulator-integration.json`
- `api/v1/platform-compatibility.json`
- `api/v1/user-file-requirements.json`
- `api/v1/playwright-evidence.json`

The API is deterministic and emulator-independent. `playable-games.json` includes only tested `PLAYABLE`/`PARTIALLY_PLAYABLE` ports; `UNVERIFIED`, `EXTERNAL_ONLY`, `NEEDS_ASSETS`, `NEEDS_USER_ASSETS` and `PLAYABLE_WITH_USER_FILES` entries are excluded from that file and remain in `games.json`; the last class has its own endpoint.

## Validation report files

- `validation/catalog-validation.json`
- `validation/duplicate-report.json`
- `validation/broken-links.json`
- `validation/reports/playwright-results.json` (Playwright JSON reporter output)
- `validation/reports/latest-summary.json`
- `validation/reports/latest-summary.md`

These files are generated by real runs. Do not overwrite them with invented values.
