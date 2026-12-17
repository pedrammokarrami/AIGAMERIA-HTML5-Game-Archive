# All Imported Console Emulators

Generated 2026-12-17T22:09:32.671Z. Import date 2026-12-17.

Includes standalone emulators and browser/WebAssembly emulator experiments imported under `source-vault/emulators/`. Multi-system frontends, libretro cores and controller libraries are listed in [ALL-EMULATOR-CORES.md](ALL-EMULATOR-CORES.md). Browser/WASM entries are research snapshots, not verified playable browser claims.

## Platform coverage and honest gaps

| Platform | Status | Note |
| --- | --- | --- |
| Nintendo Switch | NO_VERIFIED_BROWSER_OR_IMPORTED_RUNTIME | Open-source Switch emulator repositories have contested status and unclear maintenance/legal clearance. Candidate entries are kept as research references only until a verified source and execution route exist. |
| PlayStation 5 | NO_OPEN_SOURCE_FULL_EMULATOR | No usable open-source PS5 emulator is known. PS4/PS5 research is experimental; native PS3 emulation is the closest imported source. |
| PlayStation 4 | EXPERIMENTAL_ONLY | RPCSX and Orbital are experimental research emulators. They are imported as source references, not as verified playable emulators. |
| Xbox One / Xbox Series | NO_OPEN_SOURCE_EMULATOR | No open-source Xbox One or Xbox Series emulator is known. Original Xbox (xemu/Cxbx-Reloaded) and Xbox 360 (xenia) are imported separately. |
| Wii U / Switch browser execution | NO_VERIFIED_BROWSER_ROUTE | Cemu/decaf are native Wii U emulators. No browser WebAssembly runtime is claimed. Switch browser execution is unverified. |


## Standalone and browser emulator snapshots

### nintendo
Local directory: [source-vault/emulators/nintendo](source-vault/emulators/nintendo/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **ares** | [source](source-vault/emulators/nintendo/ares-emulator__ares/) | [ares-emulator/ares](https://github.com/ares-emulator/ares) | NES, SNES, Nintendo 64, Game Boy, Game Boy Advance, Sega Genesis, PlayStation 1 | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 91/100 | Multi-system emulator focused on accuracy and clean design. |
| **bsnes** | [source](source-vault/emulators/nintendo/bsnes-emu__bsnes/) | [bsnes-emu/bsnes](https://github.com/bsnes-emu/bsnes) | SNES, Super Famicom | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 86/100 | Accuracy-focused SNES emulator. |
| **FCEUX** | [source](source-vault/emulators/nintendo/TASEmulators__fceux/) | [TASEmulators/fceux](https://github.com/TASEmulators/fceux) | NES, Famicom | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 | NES/Famicom emulator and TAS tooling. |
| **melonDS** | [source](source-vault/emulators/nintendo/melonDS-emu__melonDS/) | [melonDS-emu/melonDS](https://github.com/melonDS-emu/melonDS) | Nintendo DS | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 77/100 | Fast and accurate Nintendo DS emulator. |
| **Mesen 2** | [source](source-vault/emulators/nintendo/SourMesen__Mesen2/) | [SourMesen/Mesen2](https://github.com/SourMesen/Mesen2) | NES, SNES, Game Boy, Game Boy Advance, PC Engine | GPL-3.0 | ARCHIVED_BUT_USABLE | NOT_PROBED | 91/100 | Multi-system emulator with NES/SNES/GB/GBA/PCE support. |
| **mupen64plus-core** | [source](source-vault/emulators/nintendo/mupen64plus__mupen64plus-core/) | [mupen64plus/mupen64plus-core](https://github.com/mupen64plus/mupen64plus-core) | Nintendo 64 | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 73/100 | Core library for the Mupen64Plus Nintendo 64 emulator. |

### atari
Local directory: [source-vault/emulators/atari](source-vault/emulators/atari/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Atari800** | [source](source-vault/emulators/atari/atari800__atari800/) | [atari800/atari800](https://github.com/atari800/atari800) | Atari 8-bit | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 77/100 | Atari 8-bit computer emulator. Firmware/ROM requirements are documented upstream; no BIOS is imported. |

### browser-wasm
Local directory: [source-vault/emulators/browser-wasm](source-vault/emulators/browser-wasm/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **flycast-wasm** | [source](source-vault/emulators/browser-wasm/nasomers__flycast-wasm/) | [nasomers/flycast-wasm](https://github.com/nasomers/flycast-wasm) | Sega Dreamcast, Browser, WebAssembly | GPL-2.0 | EXPERIMENTAL | NOT_PROBED | 45/100 | Experimental Dreamcast emulator in WebAssembly. No playable claim without execution evidence. |
| **PlayStation Web Emulator launcher** | [source](source-vault/emulators/browser-wasm/timmysmathwork__playstation-web-emulator/) | [timmysmathwork/playstation-web-emulator](https://github.com/timmysmathwork/playstation-web-emulator) | PlayStation 1, PlayStation 2, PlayStation Portable, PlayStation 3, Browser | MIT | EXPERIMENTAL | NOT_PROBED | 27/100 | Browser launcher for modular WASM cores. A launcher is not itself an emulator core; imported for reference. |

### dos
Local directory: [source-vault/emulators/dos](source-vault/emulators/dos/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **js-dos** | [source](source-vault/emulators/dos/caiiiycuk__js-dos/) | [caiiiycuk/js-dos](https://github.com/caiiiycuk/js-dos) | DOS | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 68/100 | API for running DOS programs and games in the browser. |
| **v86** | [source](source-vault/emulators/dos/copy__v86/) | [copy/v86](https://github.com/copy/v86) | x86 PC, DOS, Windows compatibility | BSD-2-Clause | HEALTHY_VERIFIED | NOT_PROBED | 59/100 | x86 PC emulator and x86-to-wasm JIT that runs in the browser. Supports user-supplied disk images only. |

### Catalog candidates not imported

| Project | Upstream | Availability | Reason |
| --- | --- | --- | --- |
| **MAME (full upstream, deferred)** | [mamedev/mame](https://github.com/mamedev/mame) | DEFERRED_POLICY | Upstream repository size exceeds the configured API-size guard; avoids making the source vault impractical. |
| **Snes9x** | [snes9xgit/snes9x](https://github.com/snes9xgit/snes9x) | IMPORT_FAILED | Import exception: ENOTEMPTY: directory not empty, rmdir '/home/runner/work/AIGAMERIA-HTML5-Game-Archive/AIGAMERIA-HTML5-Game-Archive/source-vault/.staging/snes9xgit-snes9x-1797543356892/.git/modules/win32/zlib/src' |
| **Dolphin** | [dolphin-emu/dolphin](https://github.com/dolphin-emu/dolphin) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 350833336 bytes, above maxSingleRepoBytes=230000000. |
| **Cemu** | [cemu-project/Cemu](https://github.com/cemu-project/Cemu) | DEFERRED_TOTAL_BUDGET | Adding 133235714 bytes would exceed maxTotalSourceBytes=900000000 (already 878252583). |
| **decaf-emu** | [decaf-emu/decaf-emu](https://github.com/decaf-emu/decaf-emu) | DEFERRED_TOTAL_BUDGET | Adding 170845789 bytes would exceed maxTotalSourceBytes=900000000 (already 878252583). |
| **mGBA** | [mgba-emu/mgba](https://github.com/mgba-emu/mgba) | DEFERRED_TOTAL_BUDGET | Adding 46633947 bytes would exceed maxTotalSourceBytes=900000000 (already 890465590). |
| **SameBoy** | [LIJI32/SameBoy](https://github.com/LIJI32/SameBoy) | DEFERRED_TOTAL_BUDGET | Adding 11478220 bytes would exceed maxTotalSourceBytes=900000000 (already 890465590). |
| **Azahar** | [azahar-emu/azahar](https://github.com/azahar-emu/azahar) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 397484042 bytes, above maxSingleRepoBytes=230000000. |
| **Citra (availability check)** | [citra-emu/citra](https://github.com/citra-emu/citra) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **yuzu (research reference only)** | [yuzu-emu/yuzu](https://github.com/yuzu-emu/yuzu) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **Ryujinx (research reference only)** | [Ryujinx/Ryujinx](https://github.com/Ryujinx/Ryujinx) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **Stella** | [stella-emu/stella](https://github.com/stella-emu/stella) | DEFERRED_TOTAL_BUDGET | Adding 29553297 bytes would exceed maxTotalSourceBytes=900000000 (already 890465590). |
| **Hatari** | [hatari-emu/hatari](https://github.com/hatari-emu/hatari) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **Yabause** | [yabause/yabause](https://github.com/yabause/yabause) | DEFERRED_TOTAL_BUDGET | Adding 15900469 bytes would exceed maxTotalSourceBytes=900000000 (already 896390491). |
| **Flycast** | [flyinghead/flycast](https://github.com/flyinghead/flycast) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 442200184 bytes, above maxSingleRepoBytes=230000000. |
| **DuckStation** | [stenzek/duckstation](https://github.com/stenzek/duckstation) | DEFERRED_TOTAL_BUDGET | Adding 151478230 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **PCSX2** | [PCSX2/pcsx2](https://github.com/PCSX2/pcsx2) | DEFERRED_TOTAL_BUDGET | Adding 129030761 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **RPCS3** | [RPCS3/rpcs3](https://github.com/RPCS3/rpcs3) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot has 205625 files, above maxFilesPerRepo=120000. |
| **PPSSPP** | [hrydgard/ppsspp](https://github.com/hrydgard/ppsspp) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 470524366 bytes, above maxSingleRepoBytes=230000000. |
| **Vita3K** | [Vita3K/Vita3K](https://github.com/Vita3K/Vita3K) | IMPORT_FAILED | Import exception: ENOTEMPTY: directory not empty, rmdir '/home/runner/work/AIGAMERIA-HTML5-Game-Archive/AIGAMERIA-HTML5-Game-Archive/source-vault/.staging/vita3k-vita3k-1797543956631/.git/modules/external/yaml-cpp/objec… |
| **RPCSX** | [RPCSX/rpcsx](https://github.com/RPCSX/rpcsx) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot has 183400 files, above maxFilesPerRepo=120000. |
| **Orbital** | [AlexAltea/orbital](https://github.com/AlexAltea/orbital) | DEFERRED_TOTAL_BUDGET | Adding 6634709 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **xemu** | [xemu-project/xemu](https://github.com/xemu-project/xemu) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 1052926205 bytes, above maxSingleRepoBytes=230000000. |
| **Xenia** | [xenia-project/xenia](https://github.com/xenia-project/xenia) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 1128255679 bytes, above maxSingleRepoBytes=230000000. |
| **Cxbx-Reloaded** | [Cxbx-Reloaded/Cxbx-Reloaded](https://github.com/Cxbx-Reloaded/Cxbx-Reloaded) | DEFERRED_TOTAL_BUDGET | Adding 139087794 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **xqemu** | [xqemu/xqemu](https://github.com/xqemu/xqemu) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 488171708 bytes, above maxSingleRepoBytes=230000000. |
| **ps1-web-emulator** | [Mpcsj/ps1-web-emulator](https://github.com/Mpcsj/ps1-web-emulator) | DEFERRED_TOTAL_BUDGET | Adding 2182286 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **RS1Emulator** | [CodingChar/RS1Emulator](https://github.com/CodingChar/RS1Emulator) | DEFERRED_TOTAL_BUDGET | Adding 1194623 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **TabStationToo** | [TabStationToo/TabStationToo](https://github.com/TabStationToo/TabStationToo) | DEFERRED_TOTAL_BUDGET | Adding 67954620 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **ps2web** | [alvaro-zamorano/ps2web](https://github.com/alvaro-zamorano/ps2web) | DEFERRED_TOTAL_BUDGET | Adding 1002907 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **ps2-web** | [brayanspagnol/ps2-web](https://github.com/brayanspagnol/ps2-web) | DEFERRED_TOTAL_BUDGET | Adding 3751079 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **psp-web-recomp** | [snuri00/psp-web-recomp](https://github.com/snuri00/psp-web-recomp) | DEFERRED_TOTAL_BUDGET | Adding 12334957 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **WebstationX** | [ultimatejeeves/WebstationX](https://github.com/ultimatejeeves/WebstationX) | DEFERRED_TOTAL_BUDGET | Adding 7379511 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **rpcs3-wasm** | [rtmtree/rpcs3-wasm](https://github.com/rtmtree/rpcs3-wasm) | DEFERRED_TOTAL_BUDGET | Adding 48641575 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **wasm-dolphin** | [dougchansan/wasm-dolphin](https://github.com/dougchansan/wasm-dolphin) | DEFERRED_TOTAL_BUDGET | Adding 9032093 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **Cube-Wasm** | [L1games/Cube-Wasm](https://github.com/L1games/Cube-Wasm) | DEFERRED_TOTAL_BUDGET | Adding 14218513 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **RustyPS3** | [Undertaker-afk/RustyPS3](https://github.com/Undertaker-afk/RustyPS3) | REJECTED_NO_IMPLEMENTATION_CODE | No recognized implementation source files were found after cloning and exclusions. |
| **MSX2 emulator** | [ruskin/msx2](https://github.com/ruskin/msx2) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **openMSX** | [openmsx/openMSX](https://github.com/openmsx/openMSX) | DEFERRED_TOTAL_BUDGET | Adding 30416423 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **Hatari (duplicate control)** | [hatari-emu/hatari](https://github.com/hatari-emu/hatari) | DUPLICATE | Duplicate upstream repository hatari-emu/hatari; only the first catalog entry is imported. |


## Never-claimed platforms

- PlayStation 5: no open-source full emulator is imported.
- Xbox One / Xbox Series: no open-source emulator is known in this vault.
- Nintendo Switch: source candidates are not imported because maintenance/legal clearance is unresolved; no browser route is claimed.
- Browser execution for GameCube/Wii/Wii U/Switch is not claimed unless a verified runtime and execution test exist.

