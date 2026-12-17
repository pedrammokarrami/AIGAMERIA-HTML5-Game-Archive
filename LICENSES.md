# Licenses and third-party notices

This repository's own code, schema, workflow and original catalog metadata are released under the MIT License in [`LICENSE`](LICENSE).

Nothing in this repository re-licenses a third-party game, ROM, BIOS, asset pack, emulator or list. The catalog records third-party licenses only where they were verified. See [`SOURCES.md`](SOURCES.md) for the research log and [`docs/UNSUPPORTED.md`](docs/UNSUPPORTED.md) for scope limits.

## Third-party code and source licenses verified on 2026-12-17

| Project | Used for | Verified license | Verification |
|---|---|---|---|
| EmulatorJS | Research; optional emulator front-end | GPL-3.0 | GitHub API |
| webЯcade | Research; optional emulator front-end | Apache-2.0 | GitHub API |
| WebRetro (BinBashBanana) | Research; optional emulator front-end | MIT | GitHub API |
| Nostalgist.js | Research; optional emulator library | MIT | GitHub API |
| v86 | Research; optional x86 emulator | BSD-2-Clause | GitHub API |
| OpenLara | Tomb Raider engine/demo web port | BSD-2-Clause | GitHub API |
| 2048 | Browser-native game/web port | MIT | GitHub API + official source |
| A Dark Room | Browser-native game/web port | MPL-2.0 | GitHub API |
| HexGL | Browser-native WebGL game | MIT | GitHub API |
| Astray | Browser-native WebGL game | Unlicense | GitHub API |
| Floppy Bird | Browser-native game | Apache-2.0 | GitHub API |
| T-Rex Runner (wayou) | Extracted Chrome Dino code | BSD-3-Clause (extracted source) | GitHub API |
| PSP Web Recomp | PSP-to-WebAssembly recompilation project | MIT | GitHub API |
| MBHaxe | Marble Blast Gold port code | MIT (port code; game assets separate) | GitHub API |
| `mohrt/mastersystem` | Master System/Game Gear emulator | MIT | GitHub API |
| `mumuy/pacman` | HTML5 Pac-Man implementation | MIT (code; Pac-Man IP separate) | GitHub API |
| The Browsing of Isaac | The Binding of Isaac: Repentance+ web recompilation | GPL-3.0 | GitHub API |
| Awesome Decomp Games | Discovery list | CC0-1.0 | GitHub API |
| Awesome Rebuilt Games | Discovery list | CC-BY-4.0 | GitHub API |

## Third-party projects with unclear or non-asserted licenses in this review

| Project/source | What GitHub API or research showed | How this catalog handles it |
|---|---|---|
| js-dos | `license: null`; raw LICENSE/LICENSE.md/LICENSE.txt probes on `8.xx` returned 404 | Source `license_status: UNCLEAR`; not used as a redistributed dependency |
| Hextris | SPDX `NOASSERTION` | Game `legal_status: UNVERIFIED`; not counted as open-license |
| Freeciv-web | SPDX `NOASSERTION` | Game/port `PARTIAL_OPEN_LICENSE` plus notes; not counted as fully open |
| BrowserQuest | SPDX `NOASSERTION`; repository archived and marked DEPRECATED | `UNVERIFIED`; no playable claim; launch URL checked separately |
| `vgrichina/battlecity` | No detected license | `UNVERIFIED`; only links to the source/site |
| `Plicerin/riverraid-rom-port` | No detected license | `UNVERIFIED`; only links to the source/site |
| `mumuy/pacman` game rights | Code is MIT; Pac-Man name/characters are Namco IP | `PARTIAL/UNVERIFIED` game-level legal status with note |
| Awesome Browser Game Ports | GitHub API `license: null`; README says CC0/MIT | Source `license_status: UNCLEAR`; discovery only |
| Awesome Recompiled Games | SPDX `NOASSERTION` | Source `license_status: UNCLEAR`; discovery only |
| DOS.Zone | No site-wide open license established | Source `license_status: UNCLEAR`; external link only |
| ClassicReload | No site-wide open license established | Source `license_status: UNCLEAR`; external link only |
| PlayClassic.games | No site-wide open license established | Source `license_status: UNCLEAR`; external link only |
| Emupedia/EmuOS | No site-wide open license established | Source `license_status: UNCLEAR`; discovery portal only |

## Game data, ROMs, BIOS and trademarks

- No ROM, BIOS, ISO, cartridge image, game asset archive or copyrighted screenshot is included in this repository.
- Browser ports of commercial games are linked only through their public sites/repositories. Where a port requires game data, `asset_requirements` says so.
- The repository code license of an emulator, engine or port does not grant rights to original game art, music, voice, levels, characters or trademarks.
- A `legal_status` of `UNVERIFIED` means this review did not establish the complete legal picture; it does not mean the project is illegal.
- External sites can change their terms. Re-check a source before redistributing its code or assets outside this linked catalog.

## Repository data license

The factual game metadata compiled here is provided under the repository's MIT License to the extent permitted by law. Upstream descriptions, names, trademarks and game rights remain with their respective owners. If you reuse the compiled catalog, keep the source attribution fields (`source_url`, `source_repository`, `license`, `legal_status`, `notes`) intact.
