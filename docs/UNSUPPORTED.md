# Unsupported, research-only and blocked scope

This page records what the archive does **not** claim and what must not be added.

## Unsupported / Research consoles

- **PlayStation 3**: `unsupported_research`. No browser-playable PS3 example was verified. Native recompilation projects found in research do not make the console browser-playable.
- **PlayStation 4**: `unsupported_research`. Same rule.
- **Nintendo 3DS**, **PlayStation Vita**, **Sega Saturn**, **Atari Jaguar**, **MAME-compatible systems**, **Neo Geo**, **CPS1**, **CPS2**, **CPS3**, **SG-1000**, **Sega CD**, **Game Gear**, **Atari 5200**, **Atari 7800**, **Atari Lynx**, **Nintendo DS**, **Game Boy Advance**, **Game Boy Color**, **SNES** and **Xbox 360**: `research_only` or `browser_candidate` with no verified browser-playable title yet. None is presented as a supported browser console just because an emulator or a native recompilation exists.

## Technical limitations and blocking rules

- Emulator front-ends (EmulatorJS, webЯcade, WebRetro, Nostalgist.js, js-dos, v86) are not game sources. They do not grant ROM or game rights.
- Any console/game requiring a ROM, BIOS, ISO, firmware or original game data is marked `NEEDS_ASSETS` and is not counted as playable without a real user-owned setup.
- No ROM, BIOS, ISO, asset archive or copied game code is accepted in this repository.
- No game is marked `PLAYABLE` from a page merely opening; a real Playwright probe must pass.
- A site can block automated browsers, require a login, be region-limited, be temporarily offline or require a game file upload. Such cases remain `UNVERIFIED`, `BROKEN` or `UNAVAILABLE`; they are not hidden or relabeled.
- External pages can change or disappear after the review date; link and probe reports are the source of truth for the current run.
- Multiplayer-only sites may load a lobby but not automate a full match; they can only become `PARTIALLY_PLAYABLE` with a specific note.
- Sites with unclear redistribution rights remain `EXTERNAL_ONLY`; their games are linked, never copied.
- Source licenses that were not clearly established in the review: js-dos, DOS.Zone, ClassicReload, PlayClassic.games, EmuOS/Emupedia, Awesome Browser Game Ports and Awesome Recompiled Games. They are not treated as open-license asset sources.
- `Hextris` uses an SPDX `NOASSERTION` license; `BrowserQuest` is archived and described as deprecated; `Freeciv-web` uses SPDX `NOASSERTION`. Their legal status is not overstated.
- Third-party game names, characters, music and trademarks remain with their owners. A permissive license on a port or engine is not a license for the original game.

## What is deliberately not done

- No copyrighted ROM/BIOS downloading.
- No copying of complete games or assets from external sites.
- No forced iframe embedding of sites that do not allow it; `iframe_supported` remains `null` unless tested.
- No changing any other repository under the user's account.
- No claim that the catalog is complete; it is a source-backed, testable archive that can grow.
