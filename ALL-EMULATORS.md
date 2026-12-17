# All Imported Console Emulators

Generated 2026-12-17T23:04:24.820Z. Import date 2026-12-17.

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
| **Cemu** | [source](source-vault/emulators/nintendo/cemu-project__Cemu/) | [cemu-project/Cemu](https://github.com/cemu-project/Cemu) | Wii U | MPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 | Wii U emulator and debugger. Upstream submodules are not fetched to keep the snapshot bounded. |
| **Dolphin** | [source](source-vault/emulators/nintendo/dolphin-emu__dolphin/) | [dolphin-emu/dolphin](https://github.com/dolphin-emu/dolphin) | GameCube, Wii | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 100/100 | GameCube / Wii emulator. Build is heavy; source-only in default workflow. Upstream submodules are not fetched to keep the snapshot bounded. |
| **FCEUX** | [source](source-vault/emulators/nintendo/TASEmulators__fceux/) | [TASEmulators/fceux](https://github.com/TASEmulators/fceux) | NES, Famicom | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 | NES/Famicom emulator and TAS tooling. |
| **melonDS** | [source](source-vault/emulators/nintendo/melonDS-emu__melonDS/) | [melonDS-emu/melonDS](https://github.com/melonDS-emu/melonDS) | Nintendo DS | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 77/100 | Fast and accurate Nintendo DS emulator. |
| **Mesen 2** | [source](source-vault/emulators/nintendo/SourMesen__Mesen2/) | [SourMesen/Mesen2](https://github.com/SourMesen/Mesen2) | NES, SNES, Game Boy, Game Boy Advance, PC Engine | GPL-3.0 | ARCHIVED_BUT_USABLE | NOT_PROBED | 91/100 | Multi-system emulator with NES/SNES/GB/GBA/PCE support. |
| **mupen64plus-core** | [source](source-vault/emulators/nintendo/mupen64plus__mupen64plus-core/) | [mupen64plus/mupen64plus-core](https://github.com/mupen64plus/mupen64plus-core) | Nintendo 64 | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 73/100 | Core library for the Mupen64Plus Nintendo 64 emulator. |
| **Snes9x** | [source](source-vault/emulators/nintendo/snes9xgit__snes9x/) | [snes9xgit/snes9x](https://github.com/snes9xgit/snes9x) | SNES, Super Famicom | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 95/100 | Portable Super Nintendo Entertainment System emulator. Upstream submodules are not fetched to keep the snapshot bounded. |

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
| **MAME (full upstream, deferred)** | [mamedev/mame](https://github.com/mamedev/mame) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 861099397 bytes, above maxSingleRepoBytes=500000000. |
| **decaf-emu** | [decaf-emu/decaf-emu](https://github.com/decaf-emu/decaf-emu) | DEFERRED_TOTAL_BUDGET | Adding 170847010 bytes would exceed maxTotalSourceBytes=4000000000 (already 3839806918). |
| **mGBA** | [mgba-emu/mgba](https://github.com/mgba-emu/mgba) | DEFERRED_TOTAL_BUDGET | Adding 46681645 bytes would exceed maxTotalSourceBytes=4000000000 (already 3981611217). |
| **SameBoy** | [LIJI32/SameBoy](https://github.com/LIJI32/SameBoy) | DEFERRED_TOTAL_BUDGET | Adding 11478220 bytes would exceed maxTotalSourceBytes=4000000000 (already 3989897328). |
| **Azahar** | [azahar-emu/azahar](https://github.com/azahar-emu/azahar) | DEFERRED_TOTAL_BUDGET | Adding 38705049 bytes would exceed maxTotalSourceBytes=4000000000 (already 3997547371). |
| **Citra (availability check)** | [citra-emu/citra](https://github.com/citra-emu/citra) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **yuzu (research reference only)** | [yuzu-emu/yuzu](https://github.com/yuzu-emu/yuzu) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **Ryujinx (research reference only)** | [Ryujinx/Ryujinx](https://github.com/Ryujinx/Ryujinx) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **Stella** | [stella-emu/stella](https://github.com/stella-emu/stella) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **Hatari** | [hatari-emu/hatari](https://github.com/hatari-emu/hatari) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **Yabause** | [yabause/yabause](https://github.com/yabause/yabause) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **Flycast** | [flyinghead/flycast](https://github.com/flyinghead/flycast) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **DuckStation** | [stenzek/duckstation](https://github.com/stenzek/duckstation) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **PCSX2** | [PCSX2/pcsx2](https://github.com/PCSX2/pcsx2) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **RPCS3** | [RPCS3/rpcs3](https://github.com/RPCS3/rpcs3) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **PPSSPP** | [hrydgard/ppsspp](https://github.com/hrydgard/ppsspp) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **Vita3K** | [Vita3K/Vita3K](https://github.com/Vita3K/Vita3K) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **RPCSX** | [RPCSX/rpcsx](https://github.com/RPCSX/rpcsx) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **Orbital** | [AlexAltea/orbital](https://github.com/AlexAltea/orbital) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **xemu** | [xemu-project/xemu](https://github.com/xemu-project/xemu) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **Xenia** | [xenia-project/xenia](https://github.com/xenia-project/xenia) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **Cxbx-Reloaded** | [Cxbx-Reloaded/Cxbx-Reloaded](https://github.com/Cxbx-Reloaded/Cxbx-Reloaded) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **xqemu** | [xqemu/xqemu](https://github.com/xqemu/xqemu) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **ps1-web-emulator** | [Mpcsj/ps1-web-emulator](https://github.com/Mpcsj/ps1-web-emulator) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **RS1Emulator** | [CodingChar/RS1Emulator](https://github.com/CodingChar/RS1Emulator) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **TabStationToo** | [TabStationToo/TabStationToo](https://github.com/TabStationToo/TabStationToo) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **ps2web** | [alvaro-zamorano/ps2web](https://github.com/alvaro-zamorano/ps2web) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **ps2-web** | [brayanspagnol/ps2-web](https://github.com/brayanspagnol/ps2-web) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **psp-web-recomp** | [snuri00/psp-web-recomp](https://github.com/snuri00/psp-web-recomp) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **WebstationX** | [ultimatejeeves/WebstationX](https://github.com/ultimatejeeves/WebstationX) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **rpcs3-wasm** | [rtmtree/rpcs3-wasm](https://github.com/rtmtree/rpcs3-wasm) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **wasm-dolphin** | [dougchansan/wasm-dolphin](https://github.com/dougchansan/wasm-dolphin) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **Cube-Wasm** | [L1games/Cube-Wasm](https://github.com/L1games/Cube-Wasm) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **RustyPS3** | [Undertaker-afk/RustyPS3](https://github.com/Undertaker-afk/RustyPS3) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **MSX2 emulator** | [ruskin/msx2](https://github.com/ruskin/msx2) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **openMSX** | [openmsx/openMSX](https://github.com/openmsx/openMSX) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999453091 of 4000000000 bytes). |
| **Hatari (duplicate control)** | [hatari-emu/hatari](https://github.com/hatari-emu/hatari) | DUPLICATE | Duplicate upstream repository hatari-emu/hatari; only the first catalog entry is imported. |


## Never-claimed platforms

- PlayStation 5: no open-source full emulator is imported.
- Xbox One / Xbox Series: no open-source emulator is known in this vault.
- Nintendo Switch: source candidates are not imported because maintenance/legal clearance is unresolved; no browser route is claimed.
- Browser execution for GameCube/Wii/Wii U/Switch is not claimed unless a verified runtime and execution test exist.

