# AIGAMERIA Universal Gaming Source Vault — Index

Generated 2026-12-18T00:55:23.275Z. Import date 2026-12-18.

This index links to locally stored upstream source snapshots. A link to a project directory is a real directory in this repository, not an external URL. Upstream links are provenance references only.

## Summary

| Metric | Value |
| --- | --- |
| Discovered projects (catalog + GitHub discovery) | 269 |
| Catalog candidates | 178 |
| Imported source repositories | 105 |
| Imported emulator cores | 22 |
| Imported game ports | 12 |
| Imported game engines | 11 |
| Imported modding projects | 15 |
| Imported AI Gaming tools | 16 |
| Build verified / partial / not buildable | 2 / 0 / 3 |
| Source storage (uncompressed) | 3.72 GB (3999246754 bytes) |
| Imported source files / code files | 222978 / 134658 |
| Catalog candidates not imported | 73 |


## Required reports

- [ALL-EMULATORS.md](ALL-EMULATORS.md) — console/standalone emulators, browser-WASM experiments, platform gaps.
- [ALL-EMULATOR-CORES.md](ALL-EMULATOR-CORES.md) — libretro cores, libretro API, frontends and multi-system frameworks.
- [ALL-GAME-PORTS.md](ALL-GAME-PORTS.md) — PC compatibility layers, source ports, Android/browser ports.
- [ALL-GAME-ENGINES.md](ALL-GAME-ENGINES.md) — game engines, reimplementations, reverse-engineered projects and browser multiplayer.
- [ALL-MODDING-PROJECTS.md](ALL-MODDING-PROJECTS.md) — mod loaders, patching frameworks, modifications and tools.
- [AI-GAMING-TOOLS.md](AI-GAMING-TOOLS.md) — AI Gaming tools, observation/input/state interfaces and RL environments.
- [SOURCE-HEALTH-REPORT.md](SOURCE-HEALTH-REPORT.md) — source health, missing repositories, licenses, storage and suspicious-code review.
- [BUILD-COMPATIBILITY-MATRIX.md](BUILD-COMPATIBILITY-MATRIX.md) — build probes, commands, exit codes and exact failure logs.
- [SOURCE-UPDATE-GUIDE.md](SOURCE-UPDATE-GUIDE.md) — reproducible import, update, verify and report workflow.
- [DISCOVERED-PROJECTS.md](DISCOVERED-PROJECTS.md) — GitHub discovery queries and candidates not yet curated.
- [SOURCE-IMPORT-MANIFEST.json](SOURCE-IMPORT-MANIFEST.json) — machine-readable manifest for all candidates and imported projects.

## Local vault structure

| Bucket | Local directory | Imported | Not imported |
| --- | --- | --- | --- |
| ai-gaming | [source-vault/ai-gaming](source-vault/ai-gaming/) | 16 | 11 |
| emulator-cores | [source-vault/emulator-cores](source-vault/emulator-cores/) | 22 | 0 |
| emulators | [source-vault/emulators](source-vault/emulators/) | 14 | 37 |
| game-engines | [source-vault/game-engines](source-vault/game-engines/) | 11 | 8 |
| game-ports | [source-vault/game-ports](source-vault/game-ports/) | 12 | 9 |
| modding | [source-vault/modding](source-vault/modding/) | 15 | 7 |
| multi-system | [source-vault/multi-system](source-vault/multi-system/) | 8 | 1 |
| pc-compatibility | [source-vault/pc-compatibility](source-vault/pc-compatibility/) | 7 | 0 |


## All imported source snapshots

### emulators

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Atari800** | [source](source-vault/emulators/atari/atari800__atari800/) | [atari800/atari800](https://github.com/atari800/atari800) | Atari 8-bit | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 77/100 |
| **flycast-wasm** | [source](source-vault/emulators/browser-wasm/nasomers__flycast-wasm/) | [nasomers/flycast-wasm](https://github.com/nasomers/flycast-wasm) | Sega Dreamcast, Browser, WebAssembly | GPL-2.0 | EXPERIMENTAL | NOT_PROBED | 45/100 |
| **PlayStation Web Emulator launcher** | [source](source-vault/emulators/browser-wasm/timmysmathwork__playstation-web-emulator/) | [timmysmathwork/playstation-web-emulator](https://github.com/timmysmathwork/playstation-web-emulator) | PlayStation 1, PlayStation 2, PlayStation Portable, PlayStation 3, Browser | MIT | EXPERIMENTAL | NOT_PROBED | 27/100 |
| **js-dos** | [source](source-vault/emulators/dos/caiiiycuk__js-dos/) | [caiiiycuk/js-dos](https://github.com/caiiiycuk/js-dos) | DOS | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 68/100 |
| **v86** | [source](source-vault/emulators/dos/copy__v86/) | [copy/v86](https://github.com/copy/v86) | x86 PC, DOS, Windows compatibility | BSD-2-Clause | HEALTHY_VERIFIED | NOT_PROBED | 59/100 |
| **ares** | [source](source-vault/emulators/nintendo/ares-emulator__ares/) | [ares-emulator/ares](https://github.com/ares-emulator/ares) | NES, SNES, Nintendo 64, Game Boy, Game Boy Advance, Sega Genesis, PlayStation 1 | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **bsnes** | [source](source-vault/emulators/nintendo/bsnes-emu__bsnes/) | [bsnes-emu/bsnes](https://github.com/bsnes-emu/bsnes) | SNES, Super Famicom | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **Cemu** | [source](source-vault/emulators/nintendo/cemu-project__Cemu/) | [cemu-project/Cemu](https://github.com/cemu-project/Cemu) | Wii U | MPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **Dolphin** | [source](source-vault/emulators/nintendo/dolphin-emu__dolphin/) | [dolphin-emu/dolphin](https://github.com/dolphin-emu/dolphin) | GameCube, Wii | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **FCEUX** | [source](source-vault/emulators/nintendo/TASEmulators__fceux/) | [TASEmulators/fceux](https://github.com/TASEmulators/fceux) | NES, Famicom | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **melonDS** | [source](source-vault/emulators/nintendo/melonDS-emu__melonDS/) | [melonDS-emu/melonDS](https://github.com/melonDS-emu/melonDS) | Nintendo DS | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 77/100 |
| **Mesen 2** | [source](source-vault/emulators/nintendo/SourMesen__Mesen2/) | [SourMesen/Mesen2](https://github.com/SourMesen/Mesen2) | NES, SNES, Game Boy, Game Boy Advance, PC Engine | GPL-3.0 | ARCHIVED_BUT_USABLE | NOT_PROBED | 91/100 |
| **mupen64plus-core** | [source](source-vault/emulators/nintendo/mupen64plus__mupen64plus-core/) | [mupen64plus/mupen64plus-core](https://github.com/mupen64plus/mupen64plus-core) | Nintendo 64 | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 73/100 |
| **Snes9x** | [source](source-vault/emulators/nintendo/snes9xgit__snes9x/) | [snes9xgit/snes9x](https://github.com/snes9xgit/snes9x) | SNES, Super Famicom | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |

### multi-system

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **SDL** | [source](source-vault/multi-system/controllers/libsdl-org__SDL/) | [libsdl-org/SDL](https://github.com/libsdl-org/SDL) | Windows, Linux, macOS, iOS, Android, Browser | Zlib | HEALTHY_VERIFIED | NOT_TESTED | 100/100 |
| **Nostalgist.js** | [source](source-vault/multi-system/frameworks/arianrhodsandlot__nostalgist/) | [arianrhodsandlot/nostalgist](https://github.com/arianrhodsandlot/nostalgist) | Browser, WebAssembly | MIT | HEALTHY_VERIFIED | NOT_PROBED | 68/100 |
| **BizHawk** | [source](source-vault/multi-system/frontends/TASEmulators__BizHawk/) | [TASEmulators/BizHawk](https://github.com/TASEmulators/BizHawk) | SNES, NES, Game Boy, Nintendo 64, PlayStation 1, Sega Genesis, Atari 2600, Arcade | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **EmulatorJS** | [source](source-vault/multi-system/frontends/EmulatorJS__EmulatorJS/) | [EmulatorJS/EmulatorJS](https://github.com/EmulatorJS/EmulatorJS) | Browser, WebAssembly | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 64/100 |
| **EmulatorJS (ethanaobrien)** | [source](source-vault/multi-system/frontends/ethanaobrien__EmulatorJS/) | [ethanaobrien/EmulatorJS](https://github.com/ethanaobrien/EmulatorJS) | Browser, WebAssembly | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 64/100 |
| **RetroArch** | [source](source-vault/multi-system/frontends/libretro__RetroArch/) | [libretro/RetroArch](https://github.com/libretro/RetroArch) | Cross-platform | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **WebRetro** | [source](source-vault/multi-system/frontends/BinBashBanana__webretro/) | [BinBashBanana/webretro](https://github.com/BinBashBanana/webretro) | Browser, WebAssembly | MIT | HEALTHY_VERIFIED | NOT_PROBED | 59/100 |
| **webЯcade** | [source](source-vault/multi-system/frontends/webrcade__webrcade/) | [webrcade/webrcade](https://github.com/webrcade/webrcade) | Browser, WebAssembly | Apache-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 32/100 |

### emulator-cores

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Beetle Neo Geo Pocket libretro core** | [source](source-vault/emulator-cores/libretro/libretro__beetle-ngp-libretro/) | [libretro/beetle-ngp-libretro](https://github.com/libretro/beetle-ngp-libretro) | Neo Geo Pocket, Neo Geo Pocket Color | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 59/100 |
| **Beetle PCE Fast libretro core** | [source](source-vault/emulator-cores/libretro/libretro__beetle-pce-fast-libretro/) | [libretro/beetle-pce-fast-libretro](https://github.com/libretro/beetle-pce-fast-libretro) | PC Engine, TurboGrafx-16, SuperGrafx | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 77/100 |
| **Beetle PSX libretro core** | [source](source-vault/emulator-cores/libretro/libretro__beetle-psx-libretro/) | [libretro/beetle-psx-libretro](https://github.com/libretro/beetle-psx-libretro) | PlayStation 1 | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **Beetle Saturn libretro core** | [source](source-vault/emulator-cores/libretro/libretro__beetle-saturn-libretro/) | [libretro/beetle-saturn-libretro](https://github.com/libretro/beetle-saturn-libretro) | Sega Saturn | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **Beetle SuperGrafx libretro core** | [source](source-vault/emulator-cores/libretro/libretro__beetle-supergrafx-libretro/) | [libretro/beetle-supergrafx-libretro](https://github.com/libretro/beetle-supergrafx-libretro) | PC Engine, SuperGrafx | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **DeSmuME libretro core** | [source](source-vault/emulator-cores/libretro/libretro__desmume/) | [libretro/desmume](https://github.com/libretro/desmume) | Nintendo DS | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **FCEUmm libretro core** | [source](source-vault/emulator-cores/libretro/libretro__libretro-fceumm/) | [libretro/libretro-fceumm](https://github.com/libretro/libretro-fceumm) | NES, Famicom | GPL-2.0 | BUILD_VERIFIED | PASSED | 77/100 |
| **FinalBurn Neo libretro core** | [source](source-vault/emulator-cores/libretro/libretro__FBNeo/) | [libretro/FBNeo](https://github.com/libretro/FBNeo) | Arcade, Neo Geo, CPS1, CPS2, CPS3 | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **Gambatte libretro core** | [source](source-vault/emulator-cores/libretro/libretro__gambatte-libretro/) | [libretro/gambatte-libretro](https://github.com/libretro/gambatte-libretro) | Game Boy, Game Boy Color | GPL-2.0 | BUILD_VERIFIED | PASSED | 59/100 |
| **Genesis Plus GX libretro core** | [source](source-vault/emulator-cores/libretro/libretro__Genesis-Plus-GX/) | [libretro/Genesis-Plus-GX](https://github.com/libretro/Genesis-Plus-GX) | Sega Master System, Sega Genesis / Mega Drive, Sega CD, Sega Game Gear, Sega 32X | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 82/100 |
| **Handy libretro core (Atari Lynx)** | [source](source-vault/emulator-cores/libretro/libretro__libretro-handy/) | [libretro/libretro-handy](https://github.com/libretro/libretro-handy) | Atari Lynx | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 64/100 |
| **libretro-common API libraries** | [source](source-vault/emulator-cores/libretro/libretro__libretro-common/) | [libretro/libretro-common](https://github.com/libretro/libretro-common) | Cross-platform | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **MAME 2003-Plus libretro core** | [source](source-vault/emulator-cores/libretro/libretro__mame2003-plus-libretro/) | [libretro/mame2003-plus-libretro](https://github.com/libretro/mame2003-plus-libretro) | Arcade, MAME 0.78-era systems | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **melonDS libretro core** | [source](source-vault/emulator-cores/libretro/libretro__melonDS/) | [libretro/melonDS](https://github.com/libretro/melonDS) | Nintendo DS | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **Mupen64Plus-Next libretro core** | [source](source-vault/emulator-cores/libretro/libretro__mupen64plus-libretro-nx/) | [libretro/mupen64plus-libretro-nx](https://github.com/libretro/mupen64plus-libretro-nx) | Nintendo 64 | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **Nestopia libretro core** | [source](source-vault/emulator-cores/libretro/libretro__nestopia/) | [libretro/nestopia](https://github.com/libretro/nestopia) | NES, Famicom | GPL-2.0 | HEALTHY_VERIFIED | FAILED | 77/100 |
| **PCSX-ReARMed libretro core** | [source](source-vault/emulator-cores/libretro/libretro__pcsx_rearmed/) | [libretro/pcsx_rearmed](https://github.com/libretro/pcsx_rearmed) | PlayStation 1 | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **PicoDrive libretro core** | [source](source-vault/emulator-cores/libretro/libretro__picodrive/) | [libretro/picodrive](https://github.com/libretro/picodrive) | Sega Genesis / Mega Drive, Sega CD, Sega 32X | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **ProSystem libretro core** | [source](source-vault/emulator-cores/libretro/libretro__prosystem-libretro/) | [libretro/prosystem-libretro](https://github.com/libretro/prosystem-libretro) | Atari 7800 | GPL-2.0 | HEALTHY_VERIFIED | FAILED | 68/100 |
| **Snes9x libretro core** | [source](source-vault/emulator-cores/libretro/libretro__snes9x/) | [libretro/snes9x](https://github.com/libretro/snes9x) | SNES, Super Famicom | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **Stella 2014 libretro core** | [source](source-vault/emulator-cores/libretro/libretro__stella2014-libretro/) | [libretro/stella2014-libretro](https://github.com/libretro/stella2014-libretro) | Atari 2600 | UNVERIFIED | HEALTHY_VERIFIED | NOT_TESTED | 77/100 |
| **Virtual Jaguar libretro core** | [source](source-vault/emulator-cores/libretro/libretro__virtualjaguar-libretro/) | [libretro/virtualjaguar-libretro](https://github.com/libretro/virtualjaguar-libretro) | Atari Jaguar, Atari Jaguar CD | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |

### pc-compatibility

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **box64** | [source](source-vault/pc-compatibility/box64/ptitSeb__box64/) | [ptitSeb/box64](https://github.com/ptitSeb/box64) | Linux ARM64, Android, x86_64 games on ARM64 | MIT | HEALTHY_VERIFIED | NOT_PROBED | 82/100 |
| **box86** | [source](source-vault/pc-compatibility/box64/ptitSeb__box86/) | [ptitSeb/box86](https://github.com/ptitSeb/box86) | Linux ARM32, x86 games on ARM32 | MIT | HEALTHY_VERIFIED | NOT_PROBED | 73/100 |
| **DXVK** | [source](source-vault/pc-compatibility/dxvk/doitsujin__dxvk/) | [doitsujin/dxvk](https://github.com/doitsujin/dxvk) | Linux, Windows, D3D9/D3D10/D3D11 over Vulkan | Zlib | HEALTHY_VERIFIED | NOT_PROBED | 77/100 |
| **VKD3D-Proton** | [source](source-vault/pc-compatibility/dxvk/HansKristian-Work__vkd3d-proton/) | [HansKristian-Work/vkd3d-proton](https://github.com/HansKristian-Work/vkd3d-proton) | Linux, Windows, Direct3D 12 over Vulkan | LGPL-2.1 | HEALTHY_VERIFIED | NOT_PROBED | 59/100 |
| **FEX** | [source](source-vault/pc-compatibility/fex/FEX-Emu__FEX/) | [FEX-Emu/FEX](https://github.com/FEX-Emu/FEX) | Linux ARM64, x86/x86_64 games on ARM64 | MIT | HEALTHY_VERIFIED | NOT_PROBED | 64/100 |
| **Proton** | [source](source-vault/pc-compatibility/proton/ValveSoftware__Proton/) | [ValveSoftware/Proton](https://github.com/ValveSoftware/Proton) | Linux, Steam Deck, Windows games | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 68/100 |
| **Wine** | [source](source-vault/pc-compatibility/wine/wine-mirror__wine/) | [wine-mirror/wine](https://github.com/wine-mirror/wine) | Linux, macOS, Windows API compatibility | UNVERIFIED | SOURCE_ONLY | NOT_PROBED | 91/100 |

### game-ports

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **p5r-android** | [source](source-vault/game-ports/android-ports/Brandon04Gonzalez__p5r-android/) | [Brandon04Gonzalez/p5r-android](https://github.com/Brandon04Gonzalez/p5r-android) | Android, Persona 5 Royal | MIT | EXPERIMENTAL | NOT_PROBED | 73/100 |
| **PojavLauncher** | [source](source-vault/game-ports/android-ports/PojavLauncherTeam__PojavLauncher/) | [PojavLauncherTeam/PojavLauncher](https://github.com/PojavLauncherTeam/PojavLauncher) | Android, iOS, Minecraft Java Edition | LGPL-3.0 | ARCHIVED_BUT_USABLE | NOT_PROBED | 73/100 |
| **ra-port (Red Alert native port)** | [source](source-vault/game-ports/android-ports/dk8827__ra-port/) | [dk8827/ra-port](https://github.com/dk8827/ra-port) | Android, iOS, Linux, macOS | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 64/100 |
| **openrw.js** | [source](source-vault/game-ports/browser-ports/screeny05__openrw.js/) | [screeny05/openrw.js](https://github.com/screeny05/openrw.js) | Browser, WebGL, TypeScript | GPL-3.0 | EXPERIMENTAL | NOT_PROBED | 23/100 |
| **DevilutionX** | [source](source-vault/game-ports/pc-ports/diasurgical__devilutionX/) | [diasurgical/DevilutionX](https://github.com/diasurgical/DevilutionX) | PC, Linux, Windows, macOS, Android, iOS, Nintendo Switch | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 77/100 |
| **fheroes2** | [source](source-vault/game-ports/pc-ports/ihhub__fheroes2/) | [ihhub/fheroes2](https://github.com/ihhub/fheroes2) | PC, Linux, Windows, macOS, Android, iOS, WebAssembly | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 64/100 |
| **OpenLara** | [source](source-vault/game-ports/pc-ports/XProger__OpenLara/) | [XProger/OpenLara](https://github.com/XProger/OpenLara) | PC, Browser, WebAssembly, Android, iOS, Nintendo Switch, Xbox | BSD-2-Clause | HEALTHY_VERIFIED | NOT_PROBED | 82/100 |
| **OpenRW** | [source](source-vault/game-ports/pc-ports/rwengine__openrw/) | [rwengine/openrw](https://github.com/rwengine/openrw) | PC, Linux, Windows, macOS | GPL-3.0 | EXPERIMENTAL | NOT_PROBED | 86/100 |
| **OpenXcom** | [source](source-vault/game-ports/pc-ports/OpenXcom__OpenXcom/) | [OpenXcom/OpenXcom](https://github.com/OpenXcom/OpenXcom) | PC, Linux, Windows, macOS | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 77/100 |
| **Ship of Harkinian (Shipwright)** | [source](source-vault/game-ports/pc-ports/HarbourMasters__Shipwright/) | [HarbourMasters/Shipwright](https://github.com/HarbourMasters/Shipwright) | PC, Linux, Windows, macOS, Nintendo Switch | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 73/100 |
| **sm64ex** | [source](source-vault/game-ports/pc-ports/sm64pc__sm64ex/) | [sm64pc/sm64ex](https://github.com/sm64pc/sm64ex) | PC, Linux, Windows, macOS | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 77/100 |
| **VCMI** | [source](source-vault/game-ports/pc-ports/vcmi__vcmi/) | [vcmi/vcmi](https://github.com/vcmi/vcmi) | PC, Linux, Windows, macOS, Android, iOS | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |

### game-engines

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Colyseus** | [source](source-vault/game-engines/browser-multiplayer/colyseus__colyseus/) | [colyseus/colyseus](https://github.com/colyseus/colyseus) | Node.js, Browser | MIT | HEALTHY_VERIFIED | NOT_PROBED | 73/100 |
| **geckos.io** | [source](source-vault/game-engines/browser-multiplayer/geckosio__geckos.io/) | [geckosio/geckos.io](https://github.com/geckosio/geckos.io) | Node.js, Browser, WebRTC | BSD-3-Clause | HEALTHY_VERIFIED | NOT_PROBED | 14/100 |
| **Lance** | [source](source-vault/game-engines/browser-multiplayer/lance-gg__lance/) | [lance-gg/lance](https://github.com/lance-gg/lance) | Node.js, Browser | Apache-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 41/100 |
| **Socket.IO** | [source](source-vault/game-engines/browser-multiplayer/socketio__socket.io/) | [socketio/socket.io](https://github.com/socketio/socket.io) | Node.js, Browser | MIT | HEALTHY_VERIFIED | NOT_PROBED | 32/100 |
| **CorsixTH** | [source](source-vault/game-engines/reimplementations/CorsixTH__CorsixTH/) | [CorsixTH/CorsixTH](https://github.com/CorsixTH/CorsixTH) | PC, Linux, Windows, macOS | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 73/100 |
| **OpenMW** | [source](source-vault/game-engines/reimplementations/OpenMW__openmw/) | [OpenMW/openmw](https://github.com/OpenMW/openmw) | PC, Linux, Windows, macOS, Android | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **OpenRA** | [source](source-vault/game-engines/reimplementations/OpenRA__OpenRA/) | [OpenRA/OpenRA](https://github.com/OpenRA/OpenRA) | PC, Linux, Windows, macOS | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 59/100 |
| **OpenRCT2** | [source](source-vault/game-engines/reimplementations/OpenRCT2__OpenRCT2/) | [OpenRCT2/OpenRCT2](https://github.com/OpenRCT2/OpenRCT2) | PC, Linux, Windows, macOS, Android, iOS | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 82/100 |
| **OpenTTD** | [source](source-vault/game-engines/reimplementations/OpenTTD__OpenTTD/) | [OpenTTD/OpenTTD](https://github.com/OpenTTD/OpenTTD) | PC, Linux, Windows, macOS | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **Ocarina of Time decompilation** | [source](source-vault/game-engines/reverse-engineered-engines/zeldaret__oot/) | [zeldaret/oot](https://github.com/zeldaret/oot) | Nintendo 64 | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 73/100 |
| **Super Mario 64 decompilation** | [source](source-vault/game-engines/reverse-engineered-engines/n64decomp__sm64/) | [n64decomp/sm64](https://github.com/n64decomp/sm64) | Nintendo 64 | CC0-1.0 | HEALTHY_VERIFIED | NOT_PROBED | 50/100 |

### modding

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Iris** | [source](source-vault/modding/game-modifications/IrisShaders__Iris/) | [IrisShaders/Iris](https://github.com/IrisShaders/Iris) | Minecraft Java Edition | LGPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 50/100 |
| **Sodium** | [source](source-vault/modding/game-modifications/CaffeineMC__sodium/) | [CaffeineMC/sodium](https://github.com/CaffeineMC/sodium) | Minecraft Java Edition | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 50/100 |
| **TES3MP** | [source](source-vault/modding/game-modifications/TES3MP__TES3MP/) | [TES3MP/TES3MP](https://github.com/TES3MP/TES3MP) | PC, OpenMW | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **VulkanMod** | [source](source-vault/modding/game-modifications/xCollateral__VulkanMod/) | [xCollateral/VulkanMod](https://github.com/xCollateral/VulkanMod) | Minecraft Java Edition, Android | LGPL-3.0 | EXPERIMENTAL | NOT_PROBED | 45/100 |
| **BepInEx** | [source](source-vault/modding/mod-loaders/BepInEx__BepInEx/) | [BepInEx/BepInEx](https://github.com/BepInEx/BepInEx) | Unity, IL2CPP, Windows, Linux, macOS | LGPL-2.1 | HEALTHY_VERIFIED | NOT_PROBED | 45/100 |
| **Fabric Loader** | [source](source-vault/modding/mod-loaders/FabricMC__fabric-loader/) | [FabricMC/fabric-loader](https://github.com/FabricMC/fabric-loader) | Minecraft Java Edition | Apache-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 27/100 |
| **MelonLoader** | [source](source-vault/modding/mod-loaders/LavaGang__MelonLoader/) | [LavaGang/MelonLoader](https://github.com/LavaGang/MelonLoader) | Unity, Windows | Apache-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 50/100 |
| **Minecraft Forge** | [source](source-vault/modding/mod-loaders/MinecraftForge__MinecraftForge/) | [MinecraftForge/MinecraftForge](https://github.com/MinecraftForge/MinecraftForge) | Minecraft Java Edition | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 41/100 |
| **NeoForge** | [source](source-vault/modding/mod-loaders/neoforged__NeoForge/) | [neoforged/NeoForge](https://github.com/neoforged/NeoForge) | Minecraft Java Edition | LGPL-2.1 | HEALTHY_VERIFIED | NOT_PROBED | 45/100 |
| **tModLoader** | [source](source-vault/modding/mod-loaders/tModLoader__tModLoader/) | [tModLoader/tModLoader](https://github.com/tModLoader/tModLoader) | Terraria, Windows, Linux, macOS | MIT | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **Harmony** | [source](source-vault/modding/patches/pardeike__Harmony/) | [pardeike/Harmony](https://github.com/pardeike/Harmony) | C#, .NET, Unity | MIT | HEALTHY_VERIFIED | NOT_PROBED | 59/100 |
| **MonoMod** | [source](source-vault/modding/patches/MonoMod__MonoMod/) | [MonoMod/MonoMod](https://github.com/MonoMod/MonoMod) | C#, .NET, Unity | MIT | HEALTHY_VERIFIED | NOT_PROBED | 50/100 |
| **LOOT** | [source](source-vault/modding/tools/loot__loot/) | [loot/loot](https://github.com/loot/loot) | Windows, Linux, macOS | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 27/100 |
| **Mod Organizer 2** | [source](source-vault/modding/tools/ModOrganizer2__modorganizer/) | [ModOrganizer2/modorganizer](https://github.com/ModOrganizer2/modorganizer) | Windows, Linux | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 50/100 |
| **Vortex** | [source](source-vault/modding/tools/Nexus-Mods__Vortex/) | [Nexus-Mods/Vortex](https://github.com/Nexus-Mods/Vortex) | Windows, Linux | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 73/100 |

### ai-gaming

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **YOLOv5** | [source](source-vault/ai-gaming/computer-vision/ultralytics__yolov5/) | [ultralytics/yolov5](https://github.com/ultralytics/yolov5) | Python | AGPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 27/100 |
| **SerpentAI** | [source](source-vault/ai-gaming/input-automation/SerpentAI__SerpentAI/) | [SerpentAI/SerpentAI](https://github.com/SerpentAI/SerpentAI) | Windows, Python | MIT | ARCHIVED_BUT_USABLE | NOT_PROBED | 55/100 |
| **Gymnasium** | [source](source-vault/ai-gaming/reinforcement-learning/Farama-Foundation__Gymnasium/) | [Farama-Foundation/Gymnasium](https://github.com/Farama-Foundation/Gymnasium) | Python | MIT | HEALTHY_VERIFIED | NOT_TESTED | 45/100 |
| **MiniGrid** | [source](source-vault/ai-gaming/reinforcement-learning/Farama-Foundation__MiniGrid/) | [Farama-Foundation/Minigrid](https://github.com/Farama-Foundation/Minigrid) | Python | UNVERIFIED | HEALTHY_VERIFIED | NOT_TESTED | 14/100 |
| **OpenAI Gym** | [source](source-vault/ai-gaming/reinforcement-learning/openai__gym/) | [openai/gym](https://github.com/openai/gym) | Python | UNVERIFIED | ARCHIVED_BUT_USABLE | NOT_PROBED | 32/100 |
| **PettingZoo** | [source](source-vault/ai-gaming/reinforcement-learning/Farama-Foundation__PettingZoo/) | [Farama-Foundation/PettingZoo](https://github.com/Farama-Foundation/PettingZoo) | Python | MIT | HEALTHY_VERIFIED | NOT_TESTED | 41/100 |
| **Stable-Baselines3** | [source](source-vault/ai-gaming/reinforcement-learning/DLR-RM__stable-baselines3/) | [DLR-RM/stable-baselines3](https://github.com/DLR-RM/stable-baselines3) | Python | MIT | HEALTHY_VERIFIED | NOT_PROBED | 27/100 |
| **Unity ML-Agents** | [source](source-vault/ai-gaming/reinforcement-learning/Unity-Technologies__ml-agents/) | [Unity-Technologies/ml-agents](https://github.com/Unity-Technologies/ml-agents) | Unity, Python | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 64/100 |
| **Arcade Learning Environment** | [source](source-vault/ai-gaming/runtime-adapters/Farama-Foundation__Arcade-Learning-Environment/) | [Farama-Foundation/Arcade-Learning-Environment](https://github.com/Farama-Foundation/Arcade-Learning-Environment) | Atari 2600, Python, C++ | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 59/100 |
| **Godot RL Agents** | [source](source-vault/ai-gaming/runtime-adapters/edbeeching__godot_rl_agents/) | [edbeeching/godot_rl_agents](https://github.com/edbeeching/godot_rl_agents) | Godot, Python | MIT | EXPERIMENTAL | NOT_PROBED | 36/100 |
| **Malmo** | [source](source-vault/ai-gaming/runtime-adapters/microsoft__malmo/) | [microsoft/malmo](https://github.com/microsoft/malmo) | Minecraft, Python | MIT | ARCHIVED_BUT_USABLE | NOT_PROBED | 55/100 |
| **MineDojo** | [source](source-vault/ai-gaming/runtime-adapters/MineDojo__MineDojo/) | [MineDojo/MineDojo](https://github.com/MineDojo/MineDojo) | Minecraft, Python | MIT | EXPERIMENTAL | NOT_PROBED | 59/100 |
| **MineRL** | [source](source-vault/ai-gaming/runtime-adapters/minerllabs__minerl/) | [minerllabs/minerl](https://github.com/minerllabs/minerl) | Minecraft, Python | UNVERIFIED | EXPERIMENTAL | NOT_PROBED | 50/100 |
| **NetHack Learning Environment** | [source](source-vault/ai-gaming/runtime-adapters/facebookresearch__nle/) | [facebookresearch/nle](https://github.com/facebookresearch/nle) | NetHack, Python | UNVERIFIED | ARCHIVED_BUT_USABLE | NOT_PROBED | 77/100 |
| **OpenAI Retro** | [source](source-vault/ai-gaming/runtime-adapters/openai__retro/) | [openai/retro](https://github.com/openai/retro) | Sega Genesis, NES, SNES, Game Boy, Python | MIT | ARCHIVED_BUT_USABLE | NOT_PROBED | 100/100 |
| **ViZDoom** | [source](source-vault/ai-gaming/runtime-adapters/Farama-Foundation__ViZDoom/) | [Farama-Foundation/ViZDoom](https://github.com/Farama-Foundation/ViZDoom) | Doom, Python, C++ | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |


## Status and evidence rules

- `BUILD_VERIFIED`: a local build probe compiled/installed and its final stage exited 0.
- `PARTIALLY_BUILDABLE`: an earlier build stage passed and a later stage failed or timed out.
- `HEALTHY_VERIFIED`: source tree and metadata were verified; no build probe was configured or run.
- `SOURCE_ONLY`: real implementation source exists but no build files/instructions were detected or it is intentionally source-only.
- `ARCHIVED_BUT_USABLE`: upstream is archived but the imported source is intact.
- `EXPERIMENTAL`: browser/WASM/research project with no verified playable claim.
- `UNVERIFIED` license means the upstream license metadata was missing or unclear; it is not a rejection.
- AI scores are source-keyword evidence only (`runtime_verified=false`), never invented from repository descriptions.
- No commercial ROMs, BIOS/firmware dumps, keys, game images or prebuilt binaries are intentionally stored. See the per-project `AIGAMERIA-SOURCE.json` exclusions and limitations.

