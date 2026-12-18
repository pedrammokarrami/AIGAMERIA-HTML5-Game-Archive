# All Imported Game Ports and PC Compatibility Projects

Generated 2026-12-18T01:00:21.086Z. Import date 2026-12-18.

Includes PC compatibility/execution layers (Wine, Proton, DXVK, VKD3D-Proton, box64, FEX) and source ports for PC, Android and browsers. Most game ports require the user to supply original game files; none are redistributed here.

## PC game compatibility and execution layers

### wine
Local directory: [source-vault/pc-compatibility/wine](source-vault/pc-compatibility/wine/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Wine** | [source](source-vault/pc-compatibility/wine/wine-mirror__wine/) | [wine-mirror/wine](https://github.com/wine-mirror/wine) | Linux, macOS, Windows API compatibility | UNVERIFIED | SOURCE_ONLY | NOT_PROBED | 91/100 | Wine source mirror for Windows API compatibility on POSIX systems. Large source tree; imported under the size policy if within budget. |

### proton
Local directory: [source-vault/pc-compatibility/proton](source-vault/pc-compatibility/proton/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Proton** | [source](source-vault/pc-compatibility/proton/ValveSoftware__Proton/) | [ValveSoftware/Proton](https://github.com/ValveSoftware/Proton) | Linux, Steam Deck, Windows games | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 68/100 | Steam Play compatibility tool built on Wine and related subprojects. Submodules (including the Wine tree) are not fetched so the snapshot remains bounded. |

### dxvk
Local directory: [source-vault/pc-compatibility/dxvk](source-vault/pc-compatibility/dxvk/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **DXVK** | [source](source-vault/pc-compatibility/dxvk/doitsujin__dxvk/) | [doitsujin/dxvk](https://github.com/doitsujin/dxvk) | Linux, Windows, D3D9/D3D10/D3D11 over Vulkan | Zlib | HEALTHY_VERIFIED | NOT_PROBED | 77/100 | Vulkan-based implementation of D3D9, D3D10 and D3D11 for Linux and Windows. |
| **VKD3D-Proton** | [source](source-vault/pc-compatibility/dxvk/HansKristian-Work__vkd3d-proton/) | [HansKristian-Work/vkd3d-proton](https://github.com/HansKristian-Work/vkd3d-proton) | Linux, Windows, Direct3D 12 over Vulkan | LGPL-2.1 | HEALTHY_VERIFIED | NOT_PROBED | 59/100 | Direct3D 12 over Vulkan implementation for Proton. |

### box64
Local directory: [source-vault/pc-compatibility/box64](source-vault/pc-compatibility/box64/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **box64** | [source](source-vault/pc-compatibility/box64/ptitSeb__box64/) | [ptitSeb/box64](https://github.com/ptitSeb/box64) | Linux ARM64, Android, x86_64 games on ARM64 | MIT | HEALTHY_VERIFIED | NOT_PROBED | 82/100 | x86_64 emulator/compatibility layer for ARM64 Linux and Android. Works with Wine and native games. |
| **box86** | [source](source-vault/pc-compatibility/box64/ptitSeb__box86/) | [ptitSeb/box86](https://github.com/ptitSeb/box86) | Linux ARM32, x86 games on ARM32 | MIT | HEALTHY_VERIFIED | NOT_PROBED | 73/100 | x86 emulator/compatibility layer for ARM32 Linux. |

### fex
Local directory: [source-vault/pc-compatibility/fex](source-vault/pc-compatibility/fex/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **FEX** | [source](source-vault/pc-compatibility/fex/FEX-Emu__FEX/) | [FEX-Emu/FEX](https://github.com/FEX-Emu/FEX) | Linux ARM64, x86/x86_64 games on ARM64 | MIT | HEALTHY_VERIFIED | NOT_PROBED | 64/100 | Fast emulation of x86/x86_64 on ARM64 for Linux and Android. Large upstream repo; submodules are not fetched so the source snapshot remains bounded. |


## Game source ports and mobile/browser ports

### pc-ports
Local directory: [source-vault/game-ports/pc-ports](source-vault/game-ports/pc-ports/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **DevilutionX** | [source](source-vault/game-ports/pc-ports/diasurgical__devilutionX/) | [diasurgical/DevilutionX](https://github.com/diasurgical/DevilutionX) | PC, Linux, Windows, macOS, Android, iOS, Nintendo Switch | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 77/100 | Diablo source port. Requires user-supplied DIABDAT.MPQ or shareware data. |
| **fheroes2** | [source](source-vault/game-ports/pc-ports/ihhub__fheroes2/) | [ihhub/fheroes2](https://github.com/ihhub/fheroes2) | PC, Linux, Windows, macOS, Android, iOS, WebAssembly | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 64/100 | Open-source reimplementation of Heroes of Might and Magic II engine. Requires original game data. |
| **OpenLara** | [source](source-vault/game-ports/pc-ports/XProger__OpenLara/) | [XProger/OpenLara](https://github.com/XProger/OpenLara) | PC, Browser, WebAssembly, Android, iOS, Nintendo Switch, Xbox | BSD-2-Clause | HEALTHY_VERIFIED | NOT_PROBED | 82/100 | Open-source Tomb Raider engine port. Requires user-supplied original game data. |
| **OpenRW** | [source](source-vault/game-ports/pc-ports/rwengine__openrw/) | [rwengine/openrw](https://github.com/rwengine/openrw) | PC, Linux, Windows, macOS | GPL-3.0 | EXPERIMENTAL | NOT_PROBED | 86/100 | Open-source recreation of the GTA III engine. Requires original game data. |
| **OpenXcom** | [source](source-vault/game-ports/pc-ports/OpenXcom__OpenXcom/) | [OpenXcom/OpenXcom](https://github.com/OpenXcom/OpenXcom) | PC, Linux, Windows, macOS | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 77/100 | Open-source reimplementation of X-COM: UFO Defense. Requires original game data. |
| **Ship of Harkinian (Shipwright)** | [source](source-vault/game-ports/pc-ports/HarbourMasters__Shipwright/) | [HarbourMasters/Shipwright](https://github.com/HarbourMasters/Shipwright) | PC, Linux, Windows, macOS, Nintendo Switch | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 73/100 | Ocarina of Time PC port. Requires user-supplied ROM for extraction. Upstream submodules are not fetched to keep the snapshot bounded. |
| **sm64ex** | [source](source-vault/game-ports/pc-ports/sm64pc__sm64ex/) | [sm64pc/sm64ex](https://github.com/sm64pc/sm64ex) | PC, Linux, Windows, macOS | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 77/100 | Super Mario 64 PC port. Requires user-supplied ROM. |
| **VCMI** | [source](source-vault/game-ports/pc-ports/vcmi__vcmi/) | [vcmi/vcmi](https://github.com/vcmi/vcmi) | PC, Linux, Windows, macOS, Android, iOS | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 | Open-source engine for Heroes of Might and Magic III. Requires original game data. |

### android-ports
Local directory: [source-vault/game-ports/android-ports](source-vault/game-ports/android-ports/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **p5r-android** | [source](source-vault/game-ports/android-ports/Brandon04Gonzalez__p5r-android/) | [Brandon04Gonzalez/p5r-android](https://github.com/Brandon04Gonzalez/p5r-android) | Android, Persona 5 Royal | MIT | EXPERIMENTAL | NOT_PROBED | 73/100 | Native Android port that runs a user-provided dump; the APK repository contains no game code or data. |
| **PojavLauncher** | [source](source-vault/game-ports/android-ports/PojavLauncherTeam__PojavLauncher/) | [PojavLauncherTeam/PojavLauncher](https://github.com/PojavLauncherTeam/PojavLauncher) | Android, iOS, Minecraft Java Edition | LGPL-3.0 | ARCHIVED_BUT_USABLE | NOT_PROBED | 73/100 | Minecraft Java Edition launcher for Android and iOS with touch controls. |
| **ra-port (Red Alert native port)** | [source](source-vault/game-ports/android-ports/dk8827__ra-port/) | [dk8827/ra-port](https://github.com/dk8827/ra-port) | Android, iOS, Linux, macOS | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 64/100 | Unofficial native port of Command & Conquer: Red Alert for iOS, Android, Linux and macOS. No game assets included; BYO game files. |

### browser-ports
Local directory: [source-vault/game-ports/browser-ports](source-vault/game-ports/browser-ports/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **openrw.js** | [source](source-vault/game-ports/browser-ports/screeny05__openrw.js/) | [screeny05/openrw.js](https://github.com/screeny05/openrw.js) | Browser, WebGL, TypeScript | GPL-3.0 | EXPERIMENTAL | NOT_PROBED | 23/100 | RenderWare implementation in TypeScript; browser-oriented research port. |

### Catalog candidates not imported

| Project | Upstream | Availability | Reason |
| --- | --- | --- | --- |
| **re3** | [GTAmodding/re3](https://github.com/GTAmodding/re3) | IMPORT_FAILED | GitHub metadata request failed: Repository access blocked |
| **reVC** | [GTAmodding/reVC](https://github.com/GTAmodding/reVC) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **nx2android** | [shirai91/nx2android](https://github.com/shirai91/nx2android) | DEFERRED_TOTAL_BUDGET | Adding 433024515 bytes would exceed maxTotalSourceBytes=4000000000 (already 3839225760). |
| **gu-native** | [khorne-hub/gu-native](https://github.com/khorne-hub/gu-native) | DEFERRED_TOTAL_BUDGET | Adding 24762861 bytes would exceed maxTotalSourceBytes=4000000000 (already 3981402041). |
| **ZalithLauncher** | [ZalithLauncher/ZalithLauncher](https://github.com/ZalithLauncher/ZalithLauncher) | DEFERRED_TOTAL_BUDGET | Adding 29226780 bytes would exceed maxTotalSourceBytes=4000000000 (already 3997338195). |
| **FoldCraftLauncher** | [FCL-Team/FoldCraftLauncher](https://github.com/FCL-Team/FoldCraftLauncher) | DEFERRED_TOTAL_BUDGET | Adding 103678715 bytes would exceed maxTotalSourceBytes=4000000000 (already 3997338195). |
| **mcpelauncher-manifest** | [mcpelauncher/mcpelauncher-manifest](https://github.com/mcpelauncher/mcpelauncher-manifest) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **2048-android** | [uberspot/2048-android](https://github.com/uberspot/2048-android) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999243915 of 4000000000 bytes). |
| **SDL controller/input interfaces (see SDL entry)** | [libsdl-org/SDL](https://github.com/libsdl-org/SDL) | DUPLICATE | Duplicate upstream repository libsdl-org/SDL; only the first catalog entry is imported. |


## BYO game-file rule

Projects such as OpenMW, OpenLara, OpenXcom, VCMI, fheroes2, DevilutionX, OpenRW, Shipwright, re3/reVC, p5r-android and psp-web-recomp need original game files. The source vault stores only source code and documentation; it does not provide commercial games, ROMs, ISOs, BIOS/firmware or keys.

