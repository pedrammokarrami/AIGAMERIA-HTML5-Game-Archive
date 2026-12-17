# AIGAMERIA Universal Gaming Source Vault — Index

Generated 2026-12-17T22:09:32.671Z. Import date 2026-12-17.

This index links to locally stored upstream source snapshots. A link to a project directory is a real directory in this repository, not an external URL. Upstream links are provenance references only.

## Summary

| Metric | Value |
| --- | --- |
| Discovered projects (catalog + GitHub discovery) | 269 |
| Catalog candidates | 178 |
| Imported source repositories | 40 |
| Imported emulator cores | 22 |
| Imported game ports | 0 |
| Imported game engines | 0 |
| Imported modding projects | 1 |
| Imported AI Gaming tools | 0 |
| Build verified / partial / not buildable | 0 / 0 / 0 |
| Source storage (uncompressed) | 858 MB (899942913 bytes) |
| Imported source files / code files | 40391 / 31820 |
| Catalog candidates not imported | 138 |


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
| emulator-cores | [source-vault/emulator-cores](source-vault/emulator-cores/) | 22 | 0 |
| emulators | [source-vault/emulators](source-vault/emulators/) | 11 | 40 |
| modding | [source-vault/modding](source-vault/modding/) | 1 | 21 |
| multi-system | [source-vault/multi-system](source-vault/multi-system/) | 6 | 3 |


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
| **FCEUX** | [source](source-vault/emulators/nintendo/TASEmulators__fceux/) | [TASEmulators/fceux](https://github.com/TASEmulators/fceux) | NES, Famicom | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **melonDS** | [source](source-vault/emulators/nintendo/melonDS-emu__melonDS/) | [melonDS-emu/melonDS](https://github.com/melonDS-emu/melonDS) | Nintendo DS | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 77/100 |
| **Mesen 2** | [source](source-vault/emulators/nintendo/SourMesen__Mesen2/) | [SourMesen/Mesen2](https://github.com/SourMesen/Mesen2) | NES, SNES, Game Boy, Game Boy Advance, PC Engine | GPL-3.0 | ARCHIVED_BUT_USABLE | NOT_PROBED | 91/100 |
| **mupen64plus-core** | [source](source-vault/emulators/nintendo/mupen64plus__mupen64plus-core/) | [mupen64plus/mupen64plus-core](https://github.com/mupen64plus/mupen64plus-core) | Nintendo 64 | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 73/100 |

### multi-system

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **SDL** | [source](source-vault/multi-system/controllers/libsdl-org__SDL/) | [libsdl-org/SDL](https://github.com/libsdl-org/SDL) | Windows, Linux, macOS, iOS, Android, Browser | Zlib | HEALTHY_VERIFIED | NOT_TESTED | 100/100 |
| **Nostalgist.js** | [source](source-vault/multi-system/frameworks/arianrhodsandlot__nostalgist/) | [arianrhodsandlot/nostalgist](https://github.com/arianrhodsandlot/nostalgist) | Browser, WebAssembly | MIT | HEALTHY_VERIFIED | NOT_PROBED | 68/100 |
| **EmulatorJS** | [source](source-vault/multi-system/frontends/EmulatorJS__EmulatorJS/) | [EmulatorJS/EmulatorJS](https://github.com/EmulatorJS/EmulatorJS) | Browser, WebAssembly | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 64/100 |
| **EmulatorJS (ethanaobrien)** | [source](source-vault/multi-system/frontends/ethanaobrien__EmulatorJS/) | [ethanaobrien/EmulatorJS](https://github.com/ethanaobrien/EmulatorJS) | Browser, WebAssembly | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 64/100 |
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
| **FCEUmm libretro core** | [source](source-vault/emulator-cores/libretro/libretro__libretro-fceumm/) | [libretro/libretro-fceumm](https://github.com/libretro/libretro-fceumm) | NES, Famicom | GPL-2.0 | HEALTHY_VERIFIED | NOT_TESTED | 77/100 |
| **FinalBurn Neo libretro core** | [source](source-vault/emulator-cores/libretro/libretro__FBNeo/) | [libretro/FBNeo](https://github.com/libretro/FBNeo) | Arcade, Neo Geo, CPS1, CPS2, CPS3 | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **Gambatte libretro core** | [source](source-vault/emulator-cores/libretro/libretro__gambatte-libretro/) | [libretro/gambatte-libretro](https://github.com/libretro/gambatte-libretro) | Game Boy, Game Boy Color | GPL-2.0 | HEALTHY_VERIFIED | NOT_TESTED | 59/100 |
| **Genesis Plus GX libretro core** | [source](source-vault/emulator-cores/libretro/libretro__Genesis-Plus-GX/) | [libretro/Genesis-Plus-GX](https://github.com/libretro/Genesis-Plus-GX) | Sega Master System, Sega Genesis / Mega Drive, Sega CD, Sega Game Gear, Sega 32X | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 82/100 |
| **Handy libretro core (Atari Lynx)** | [source](source-vault/emulator-cores/libretro/libretro__libretro-handy/) | [libretro/libretro-handy](https://github.com/libretro/libretro-handy) | Atari Lynx | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 64/100 |
| **libretro-common API libraries** | [source](source-vault/emulator-cores/libretro/libretro__libretro-common/) | [libretro/libretro-common](https://github.com/libretro/libretro-common) | Cross-platform | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **MAME 2003-Plus libretro core** | [source](source-vault/emulator-cores/libretro/libretro__mame2003-plus-libretro/) | [libretro/mame2003-plus-libretro](https://github.com/libretro/mame2003-plus-libretro) | Arcade, MAME 0.78-era systems | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **melonDS libretro core** | [source](source-vault/emulator-cores/libretro/libretro__melonDS/) | [libretro/melonDS](https://github.com/libretro/melonDS) | Nintendo DS | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **Mupen64Plus-Next libretro core** | [source](source-vault/emulator-cores/libretro/libretro__mupen64plus-libretro-nx/) | [libretro/mupen64plus-libretro-nx](https://github.com/libretro/mupen64plus-libretro-nx) | Nintendo 64 | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **Nestopia libretro core** | [source](source-vault/emulator-cores/libretro/libretro__nestopia/) | [libretro/nestopia](https://github.com/libretro/nestopia) | NES, Famicom | GPL-2.0 | HEALTHY_VERIFIED | NOT_TESTED | 77/100 |
| **PCSX-ReARMed libretro core** | [source](source-vault/emulator-cores/libretro/libretro__pcsx_rearmed/) | [libretro/pcsx_rearmed](https://github.com/libretro/pcsx_rearmed) | PlayStation 1 | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **PicoDrive libretro core** | [source](source-vault/emulator-cores/libretro/libretro__picodrive/) | [libretro/picodrive](https://github.com/libretro/picodrive) | Sega Genesis / Mega Drive, Sega CD, Sega 32X | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **ProSystem libretro core** | [source](source-vault/emulator-cores/libretro/libretro__prosystem-libretro/) | [libretro/prosystem-libretro](https://github.com/libretro/prosystem-libretro) | Atari 7800 | GPL-2.0 | HEALTHY_VERIFIED | NOT_TESTED | 68/100 |
| **Snes9x libretro core** | [source](source-vault/emulator-cores/libretro/libretro__snes9x/) | [libretro/snes9x](https://github.com/libretro/snes9x) | SNES, Super Famicom | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **Stella 2014 libretro core** | [source](source-vault/emulator-cores/libretro/libretro__stella2014-libretro/) | [libretro/stella2014-libretro](https://github.com/libretro/stella2014-libretro) | Atari 2600 | UNVERIFIED | HEALTHY_VERIFIED | NOT_TESTED | 77/100 |
| **Virtual Jaguar libretro core** | [source](source-vault/emulator-cores/libretro/libretro__virtualjaguar-libretro/) | [libretro/virtualjaguar-libretro](https://github.com/libretro/virtualjaguar-libretro) | Atari Jaguar, Atari Jaguar CD | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |

### modding

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **BepInEx** | [source](source-vault/modding/mod-loaders/BepInEx__BepInEx/) | [BepInEx/BepInEx](https://github.com/BepInEx/BepInEx) | Unity, IL2CPP, Windows, Linux, macOS | LGPL-2.1 | HEALTHY_VERIFIED | NOT_PROBED | 45/100 |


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

