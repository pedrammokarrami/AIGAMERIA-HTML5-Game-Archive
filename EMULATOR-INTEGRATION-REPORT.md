# Emulator integration report

Generated: 2026-12-17

## Summary

- Emulator/front-end records: **15**; reusable cores: **26**.
- Emulator/core routes in the catalog: **731**.
- Routes requiring user files or BIOS: **1309**.
- Routes marked PLAYABLE_WITH_USER_FILES: **0**.
- Current PLAYABLE games (asset-free native/browser-playable probes): **16**.
- No generic emulator route is counted as PLAYABLE simply because a core or front-end exists.

## Routes by emulator

| Emulator ID | Name | Kind | License status | Browser WASM | Route count | PLAYABLE_WITH_USER_FILES routes |
|---|---|---|---|---|---|---|
| emulatorjs | EmulatorJS | browser_frontend | CLEAR | yes | 731 | 0 |
| webretro | WebRetro (BinBashBanana) | browser_frontend | CLEAR | yes | 0 | 0 |
| nostalgist | Nostalgist.js | browser_library | CLEAR | yes | 0 | 0 |
| webrcade | webЯcade | browser_frontend | CLEAR | yes | 0 | 0 |
| retroarch-web | RetroArch Web Player | browser_frontend | CLEAR | yes | 0 | 0 |
| js-dos | js-dos | browser_frontend | UNCLEAR | yes | 0 | 0 |
| v86 | v86 | browser_emulator | CLEAR | yes | 0 | 0 |
| openlara | OpenLara | game_engine | CLEAR | yes | 0 | 0 |
| psp-web-recomp | PSP Web Recomp | static_recompilation_framework | CLEAR | yes | 0 | 0 |
| webstationx | WebstationX | experimental_browser_emulator | CLEAR | yes | 0 | 0 |
| rs1emulator | RS1Emulator | experimental_browser_emulator | CLEAR | yes | 0 | 0 |
| ps1-web-emulator | PS1 Web Emulator (Mpcsj) | experimental_browser_emulator | CLEAR | yes | 0 | 0 |
| ps2-web | PS2 Web (Play! in WebAssembly) | experimental_browser_emulator | CLEAR | yes | 0 | 0 |
| ps2web | PS2Web (alvaro-zamorano) | experimental_browser_emulator | UNCLEAR | yes | 0 | 0 |
| tabstationtoo | TabStationToo | experimental_browser_emulator | CLEAR | yes | 0 | 0 |

## Routes by core

| Core ID | Platforms | Browser WASM | License status | Route count | PLAYABLE_WITH_USER_FILES routes |
|---|---|---|---|---|---|
| fceumm | nes | yes | CLEAR | 24 | 0 |
| nestopia | nes | yes | CLEAR | 0 | 0 |
| snes9x | snes | yes | CLEAR | 25 | 0 |
| gambatte | game-boy, game-boy-color | yes | CLEAR | 0 | 0 |
| mgba | game-boy-advance, game-boy, game-boy-color | yes | UNCLEAR | 0 | 0 |
| melonds | nintendo-ds | yes | CLEAR | 160 | 0 |
| desmume | nintendo-ds | yes | CLEAR | 0 | 0 |
| mupen64plus-next | nintendo-64 | yes | CLEAR | 0 | 0 |
| pcsx-rearmed | playstation | yes | CLEAR | 440 | 0 |
| mednafen-saturn | sega-saturn | yes | CLEAR | 2 | 0 |
| fbneo | neo-geo, cps1, cps2, cps3, arcade | yes | CLEAR | 80 | 0 |
| mame | mame, arcade, arcade-other | yes | CLEAR | 0 | 0 |
| stella | atari-2600 | yes | UNCLEAR | 0 | 0 |
| prosystem | atari-7800 | yes | CLEAR | 0 | 0 |
| handy | atari-lynx | yes | UNCLEAR | 0 | 0 |
| virtualjaguar | atari-jaguar | yes | CLEAR | 0 | 0 |
| genesis-plus-gx | mega-drive, master-system, game-gear, sega-cd | yes | CLEAR | 0 | 0 |
| picodrive | mega-drive, sega-cd, sega-32x, master-system | yes | CLEAR | 0 | 0 |
| mednafen-pce | pc-engine | yes | CLEAR | 0 | 0 |
| ppsspp | psp | no | CLEAR | 0 | 0 |
| dolphin | gamecube, wii | no | CLEAR | 0 | 0 |
| citra | nintendo-3ds | no | UNCLEAR | 0 | 0 |
| pcsx2 | playstation-2 | no | CLEAR | 0 | 0 |
| rpcs3 | playstation-3 | no | CLEAR | 0 | 0 |
| xemu | xbox-classic | no | CLEAR | 0 | 0 |
| xenia | xbox-360 | no | CLEAR | 0 | 0 |

## User-file integration status

- Generic generated EmulatorJS routes keep the legacy `NEEDS_USER_ASSETS` value and map to `playability_class: NEEDS_COMPATIBILITY_TEST`; they are not playable claims.
- The new `PLAYABLE_WITH_USER_FILES` value is accepted by the schema and API, and `api/v1/playable-with-user-files.json` lists only that class.
- In this run, no emulator route passed a real Playwright test with legal user-supplied files, so the class remains empty. This is reported honestly rather than inferred from an emulator project.
- The BYO local import demo and test still prove only local format detection with synthetic fixtures, not commercial game compatibility.

## Honest limits

- A core listing proves reusable infrastructure only; it does not prove a specific game runs.
- SharedArrayBuffer/COOP/COEP hosting limits still apply to cores that need threads; see `docs/COOP-COEP.md` and `_headers`.
- No ROM, BIOS, ISO, CHD, cartridge or proprietary game file is bundled.
