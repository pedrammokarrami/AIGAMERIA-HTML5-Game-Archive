# Emulator and core registry

Generated: 2026-12-19

## Emulator/front-end projects

| ID | Kind | License | License status | Browser WASM | Core refs | Verified status |
|---|---|---|---|---|---|---|
| emulatorjs | browser_frontend | GPL-3.0 | CLEAR | true | 19 | RESEARCH_VERIFIED_FRONTEND; no bulk per-game compatibility claim |
| webretro | browser_frontend | MIT | CLEAR | true | 7 | RESEARCH_VERIFIED_FRONTEND |
| nostalgist | browser_library | MIT | CLEAR | true | 6 | RESEARCH_VERIFIED_LIBRARY |
| webrcade | browser_frontend | Apache-2.0 | CLEAR | true | 7 | RESEARCH_VERIFIED_FRONTEND |
| retroarch-web | browser_frontend | GPL-3.0 | CLEAR | true | 19 | RESEARCH_VERIFIED_FRONTEND |
| js-dos | browser_frontend | unclear | UNCLEAR | true | 0 | LICENSE_UNCLEAR |
| v86 | browser_emulator | BSD-2-Clause | CLEAR | true | 0 | RESEARCH_VERIFIED_EMULATOR |
| openlara | game_engine | BSD-2-Clause | CLEAR | true | 0 | ENGINE_ONLY |
| psp-web-recomp | static_recompilation_framework | MIT | CLEAR | true | 0 | FRAMEWORK_RESEARCH_ONLY |
| webstationx | experimental_browser_emulator | MIT | CLEAR | true | 0 | EXPERIMENTAL_RESEARCH_ONLY |
| rs1emulator | experimental_browser_emulator | MIT | CLEAR | true | 0 | EXPERIMENTAL_RESEARCH_ONLY |
| ps1-web-emulator | experimental_browser_emulator | MIT | CLEAR | true | 0 | EXPERIMENTAL_RESEARCH_ONLY |
| ps2-web | experimental_browser_emulator | BSD-2-Clause | CLEAR | true | 0 | EXPERIMENTAL_RESEARCH_ONLY |
| ps2web | experimental_browser_emulator | unclear | UNCLEAR | true | 0 | EXPERIMENTAL_RESEARCH_ONLY |
| tabstationtoo | experimental_browser_emulator | GPL-3.0 | CLEAR | true | 0 | EXPERIMENTAL_RESEARCH_ONLY |

## Reusable cores

| Core | Platforms | Emulators | Browser WASM | License status | Registry status |
|---|---|---|---|---|---|
| fceumm | nes | emulatorjs, webretro, nostalgist, webrcade, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| nestopia | nes | emulatorjs, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| snes9x | snes | emulatorjs, webretro, nostalgist, webrcade, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| gambatte | game-boy, game-boy-color | emulatorjs, webretro, nostalgist, webrcade, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| mgba | game-boy-advance, game-boy, game-boy-color | emulatorjs, webretro, nostalgist, webrcade, retroarch-web | yes | UNCLEAR | CORE_ROUTE_PLAUSIBLE |
| melonds | nintendo-ds | emulatorjs, webretro, webrcade, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| desmume | nintendo-ds | emulatorjs, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| mupen64plus-next | nintendo-64 | emulatorjs, webretro, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| pcsx-rearmed | playstation | emulatorjs, webretro, webrcade, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| mednafen-saturn | sega-saturn | emulatorjs, webrcade, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| fbneo | neo-geo, cps1, cps2, cps3, arcade | emulatorjs, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| mame | mame, arcade, arcade-other | emulatorjs, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| stella | atari-2600 | emulatorjs, retroarch-web | yes | UNCLEAR | CORE_ROUTE_PLAUSIBLE |
| prosystem | atari-7800 | emulatorjs, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| handy | atari-lynx | emulatorjs, retroarch-web | yes | UNCLEAR | CORE_ROUTE_PLAUSIBLE |
| virtualjaguar | atari-jaguar | emulatorjs, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| genesis-plus-gx | mega-drive, master-system, game-gear, sega-cd | emulatorjs, nostalgist, webrcade, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| picodrive | mega-drive, sega-cd, sega-32x, master-system | emulatorjs, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| mednafen-pce | pc-engine | emulatorjs, retroarch-web | yes | CLEAR | CORE_ROUTE_PLAUSIBLE |
| ppsspp | psp | — | no | CLEAR | NO_VERIFIED_BROWSER_ROUTE |
| dolphin | gamecube, wii | — | no | CLEAR | NO_VERIFIED_BROWSER_ROUTE |
| citra | nintendo-3ds | — | no | UNCLEAR | NO_VERIFIED_BROWSER_ROUTE |
| pcsx2 | playstation-2 | — | no | CLEAR | NO_VERIFIED_BROWSER_ROUTE |
| rpcs3 | playstation-3 | — | no | CLEAR | NO_VERIFIED_BROWSER_ROUTE |
| xemu | xbox-classic | — | no | CLEAR | NO_VERIFIED_BROWSER_ROUTE |
| xenia | xbox-360 | — | no | CLEAR | NO_VERIFIED_BROWSER_ROUTE |

## Registry notes

- Emulator license status is about the front-end/library project, not game ROMs or BIOS.
- Core license fields are **UNVERIFIED** unless explicitly marked; this review did not audit every core repository's license file.
- Cores with `browser_wasm: false` (PPSSPP, Dolphin, Citra, PCSX2, RPCS3, xemu, Xenia) are native-emulator references only; no verified browse route is claimed.
- No ROM/BIOS is embedded or distributed.
