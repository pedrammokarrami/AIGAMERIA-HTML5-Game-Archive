# License audit

Generated: 2026-12-19

## Game-level legal status

| Legal status | Games |
|---|---|
| OPEN_LICENSE | 10 |
| UNVERIFIED | 1468 |
| PARTIAL_OPEN_LICENSE | 43 |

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
| emulatorjs | GPL-3.0 | CLEAR | GitHub API research on 2026-12-19 reported GPL-3.0 for EmulatorJS/EmulatorJS. |
| webretro | MIT | CLEAR | GitHub API research on 2026-12-19 reported MIT for BinBashBanana/webretro. |
| nostalgist | MIT | CLEAR | GitHub API research on 2026-12-19 reported MIT for arianrhodsandlot/nostalgist. |
| webrcade | Apache-2.0 | CLEAR | GitHub API research on 2026-12-19 reported Apache-2.0 for webrcade/webrcade. |
| retroarch-web | GPL-3.0 | CLEAR | GitHub API research on 2026-12-19 reported GPL-3.0 for libretro/RetroArch. |
| js-dos | unclear | UNCLEAR | GitHub API research on 2026-12-19 reported no detected license for caiiiycuk/js-dos. |
| v86 | BSD-2-Clause | CLEAR | GitHub API research on 2026-12-19 reported BSD-2-Clause for copy/v86. |
| openlara | BSD-2-Clause | CLEAR | GitHub API research on 2026-12-19 reported BSD-2-Clause for XProger/OpenLara. |
| psp-web-recomp | MIT | CLEAR | GitHub API research on 2026-12-19 reported MIT for snuri00/psp-web-recomp. |
| webstationx | MIT | CLEAR | GitHub API research on 2026-12-19 reported MIT for ultimatejeeves/WebstationX. |
| rs1emulator | MIT | CLEAR | GitHub API research on 2026-12-19 reported MIT for CodingChar/RS1Emulator. |
| ps1-web-emulator | MIT | CLEAR | GitHub API research on 2026-12-19 reported MIT for Mpcsj/ps1-web-emulator. |
| ps2-web | BSD-2-Clause | CLEAR | GitHub API research on 2026-12-19 reported BSD-2-Clause for brayanspagnol/ps2-web. |
| ps2web | unclear | UNCLEAR | GitHub API research on 2026-12-19 reported no detected license for alvaro-zamorano/ps2web. |
| tabstationtoo | GPL-3.0 | CLEAR | GitHub API research on 2026-12-19 reported GPL-3.0 for TabStationToo/TabStationToo. |

## Core licenses

| Core | License | Status |
|---|---|---|
| fceumm | GPL-2.0 | CLEAR |
| nestopia | GPL-2.0 | CLEAR |
| snes9x | NOASSERTION | CLEAR |
| gambatte | GPL-2.0 | CLEAR |
| mgba | UNVERIFIED | UNCLEAR |
| melonds | GPL-3.0 | CLEAR |
| desmume | GPL-2.0 | CLEAR |
| mupen64plus-next | GPL-2.0 | CLEAR |
| pcsx-rearmed | GPL-2.0 | CLEAR |
| mednafen-saturn | GPL-2.0 | CLEAR |
| fbneo | NOASSERTION | CLEAR |
| mame | NOASSERTION | CLEAR |
| stella | unverified | UNCLEAR |
| prosystem | GPL-2.0 | CLEAR |
| handy | unverified | UNCLEAR |
| virtualjaguar | GPL-3.0 | CLEAR |
| genesis-plus-gx | NOASSERTION | CLEAR |
| picodrive | NOASSERTION | CLEAR |
| mednafen-pce | GPL-2.0 | CLEAR |
| ppsspp | NOASSERTION | CLEAR |
| dolphin | NOASSERTION | CLEAR |
| citra | UNVERIFIED | UNCLEAR |
| pcsx2 | GPL-3.0 | CLEAR |
| rpcs3 | GPL-2.0 | CLEAR |
| xemu | NOASSERTION | CLEAR |
| xenia | NOASSERTION | CLEAR |

## Verified license records

| Category | Count |
|---|---|
| sources_clear | 9 |
| emulators_clear | 13 |
| cores_clear | 22 |
| games_open_license | 10 |
| games_partial_open_license | 43 |
| total | 97 |

## Audit notes

- An emulator/core license does not grant rights to commercial game ROMs, BIOS or assets.
- **js-dos** license is unclear in this review; it is not used as a redistributed dependency.
- **Hextris**, **Freeciv-web**, **BrowserQuest**, **OpenVGDB**, **libretro-database-gametdb** and several port projects have unclear or NOASSERTION licenses and are treated accordingly.
- Generated metadata records use `legal_status: UNVERIFIED` because the game's assets and the emulator/core licenses are separate.
- No proprietary BIOS/ROM/ISO or game binary is included.
