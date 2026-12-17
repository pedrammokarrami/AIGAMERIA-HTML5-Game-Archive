# License audit

Generated: 2026-12-17

## Game-level legal status

| Legal status | Games |
|---|---|
| OPEN_LICENSE | 5 |
| UNVERIFIED | 698 |
| PARTIAL_OPEN_LICENSE | 5 |

## Source licenses

| Source | License | Status | Reviewed |
|---|---|---|---|
| emulatorjs | GPL-3.0 | CLEAR | 2026-12-17 |
| webrcade | Apache-2.0 | CLEAR | 2026-12-17 |
| webretro | MIT | CLEAR | 2026-12-17 |
| nostalgist | MIT | CLEAR | 2026-12-17 |
| js-dos | unclear | UNCLEAR | 2026-12-17 |
| v86 | BSD-2-Clause | CLEAR | 2026-12-17 |
| openlara | BSD-2-Clause | CLEAR | 2026-12-17 |
| doszone | unclear | UNCLEAR | 2026-12-17 |
| classicreload | unclear | UNCLEAR | 2026-12-17 |
| playclassic | unclear | UNCLEAR | 2026-12-17 |
| emuos | unclear | UNCLEAR | 2026-12-17 |
| awesome-browser-game-ports | unclear | UNCLEAR | 2026-12-17 |
| awesome-decomp-games | CC0-1.0 | CLEAR | 2026-12-17 |
| awesome-rebuilt-games | CC-BY-4.0 | CLEAR | 2026-12-17 |
| awesome-recompiled-games | NOASSERTION | UNCLEAR | 2026-12-17 |
| libretro-database | CC-BY-SA-4.0 | CLEAR | 2026-12-17 |
| openvgdb | unclear | UNCLEAR | 2026-12-17 |
| retro-database-gametdb | unclear | UNCLEAR | 2026-12-17 |

## Emulator licenses

| Emulator | License | Status | Evidence |
|---|---|---|---|
| emulatorjs | GPL-3.0 | CLEAR | GitHub API on 2026-12-17 reported GPL-3.0. |
| webretro | MIT | CLEAR | GitHub API on 2026-12-17 reported MIT. |
| nostalgist | MIT | CLEAR | GitHub API on 2026-12-17 reported MIT. |
| webrcade | Apache-2.0 | CLEAR | GitHub API on 2026-12-17 reported Apache-2.0. |
| retroarch-web | GPL-3.0 | CLEAR | RetroArch is distributed under GPL-3.0; the browser build is a frontend over libretro cores. |
| js-dos | unclear | UNCLEAR | GitHub API reported license=null on 2026-12-17; LICENSE raw probes on 8.xx returned 404. |
| v86 | BSD-2-Clause | CLEAR | GitHub API on 2026-12-17 reported BSD-2-Clause. |
| openlara | BSD-2-Clause | CLEAR | GitHub API on 2026-12-17 reported BSD-2-Clause. |
| psp-web-recomp | MIT | CLEAR | GitHub API on 2026-12-17 reported MIT. |
| webstationx | MIT | CLEAR | GitHub API on 2026-12-17 reported MIT; created 2026-10-04, 5 open issues. |

## Core licenses

| Core | License | Status |
|---|---|---|
| fceumm | UNVERIFIED | UNCLEAR |
| nestopia | UNVERIFIED | UNCLEAR |
| snes9x | UNVERIFIED | UNCLEAR |
| gambatte | UNVERIFIED | UNCLEAR |
| mgba | UNVERIFIED | UNCLEAR |
| melonds | UNVERIFIED | UNCLEAR |
| desmume | UNVERIFIED | UNCLEAR |
| mupen64plus-next | UNVERIFIED | UNCLEAR |
| pcsx-rearmed | UNVERIFIED | UNCLEAR |
| mednafen-saturn | UNVERIFIED | UNCLEAR |
| fbneo | UNVERIFIED | UNCLEAR |
| mame | UNVERIFIED | UNCLEAR |
| stella | UNVERIFIED | UNCLEAR |
| prosystem | UNVERIFIED | UNCLEAR |
| handy | UNVERIFIED | UNCLEAR |
| virtualjaguar | UNVERIFIED | UNCLEAR |
| genesis-plus-gx | UNVERIFIED | UNCLEAR |
| picodrive | UNVERIFIED | UNCLEAR |
| mednafen-pce | UNVERIFIED | UNCLEAR |
| ppsspp | UNVERIFIED | UNCLEAR |
| dolphin | UNVERIFIED | UNCLEAR |
| citra | UNVERIFIED | UNCLEAR |
| pcsx2 | UNVERIFIED | UNCLEAR |
| rpcs3 | UNVERIFIED | UNCLEAR |
| xemu | UNVERIFIED | UNCLEAR |
| xenia | UNVERIFIED | UNCLEAR |

## Verified license records

| Category | Count |
|---|---|
| sources_clear | 9 |
| emulators_clear | 9 |
| cores_clear | 0 |
| games_open_license | 5 |
| games_partial_open_license | 5 |
| total | 28 |

## Audit notes

- An emulator/core license does not grant rights to commercial game ROMs, BIOS or assets.
- **js-dos** license is unclear in this review; it is not used as a redistributed dependency.
- **Hextris**, **Freeciv-web**, **BrowserQuest**, **OpenVGDB**, **libretro-database-gametdb** and several port projects have unclear or NOASSERTION licenses and are treated accordingly.
- Generated metadata records use `legal_status: UNVERIFIED` because the game's assets and the emulator/core licenses are separate.
- No proprietary BIOS/ROM/ISO or game binary is included.
