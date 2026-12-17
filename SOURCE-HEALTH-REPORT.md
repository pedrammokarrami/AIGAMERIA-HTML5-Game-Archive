# Source Health, Integrity and License Report

Generated 2026-12-17T22:09:32.671Z. Import date 2026-12-17.

## Totals

| Metric | Value |
| --- | --- |
| Total discovered projects | 269 |
| Total imported source repositories | 40 |
| Total imported emulator cores | 22 |
| Total imported game ports | 0 |
| Total imported game engines | 0 |
| Total imported modding projects | 1 |
| Total imported AI Gaming tools | 0 |
| Build-verified projects | 0 |
| Partially buildable projects | 0 |
| Projects not buildable (failed probes) | 0 |
| Build probes skipped | 0 |
| Imported projects not build-tested | 40 |
| Extracted source storage | 858 MB (899942913 bytes) |
| Source files / code files | 40391 / 31820 |
| Excluded asset/generated files | 332 files (203 MB) |
| License UNVERIFIED (imported) | 12 |
| Catalog candidates not imported | 138 |


### Imported by bucket

| Key | Count |
| --- | --- |
| emulator-cores | 22 |
| emulators | 11 |
| multi-system | 6 |
| modding | 1 |


### Imported by health status

| Key | Count |
| --- | --- |
| HEALTHY_VERIFIED | 37 |
| EXPERIMENTAL | 2 |
| ARCHIVED_BUT_USABLE | 1 |


### Imported by build status

| Key | Count |
| --- | --- |
| NOT_PROBED | 34 |
| NOT_TESTED | 6 |


### Imported by source completeness

| Key | Count |
| --- | --- |
| SOURCE_COMPLETE_WITH_NONSOURCE_EXCLUSIONS | 31 |
| COMPLETE_SOURCE_SNAPSHOT | 9 |


### Imported by license identifier

| Key | Count |
| --- | --- |
| GPL-2.0 | 15 |
| UNVERIFIED | 12 |
| GPL-3.0 | 6 |
| MIT | 3 |
| Apache-2.0 | 1 |
| Zlib | 1 |
| BSD-2-Clause | 1 |
| LGPL-2.1 | 1 |


## Catalog candidates not imported

Missing, deferred, duplicate and failed candidates are recorded honestly. A missing repository is never represented as imported, and a deferred repository is never represented as unavailable in the upstream world.

| Result | Count |
| --- | --- |
| DEFERRED_TOTAL_BUDGET | 94 |
| DEFERRED_SINGLE_REPO_LIMIT | 15 |
| MISSING_UPSTREAM_REPOSITORY | 15 |
| DUPLICATE | 5 |
| DEFERRED_SIZE_LIMIT | 4 |
| IMPORT_FAILED | 3 |
| DEFERRED_POLICY | 1 |
| REJECTED_NO_IMPLEMENTATION_CODE | 1 |


| Project | Upstream | Availability | Reason |
| --- | --- | --- | --- |
| **MAME (full upstream, deferred)** | [mamedev/mame](https://github.com/mamedev/mame) | DEFERRED_POLICY | Upstream repository size exceeds the configured API-size guard; avoids making the source vault impractical. |
| **Azahar** | [azahar-emu/azahar](https://github.com/azahar-emu/azahar) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 397484042 bytes, above maxSingleRepoBytes=230000000. |
| **Dolphin** | [dolphin-emu/dolphin](https://github.com/dolphin-emu/dolphin) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 350833336 bytes, above maxSingleRepoBytes=230000000. |
| **FEX** | [FEX-Emu/FEX](https://github.com/FEX-Emu/FEX) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 1396532420 bytes, above maxSingleRepoBytes=230000000. |
| **Flycast** | [flyinghead/flycast](https://github.com/flyinghead/flycast) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 442200184 bytes, above maxSingleRepoBytes=230000000. |
| **libretro-database** | [libretro/libretro-database](https://github.com/libretro/libretro-database) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 554657866 bytes, above maxSingleRepoBytes=230000000. |
| **nx2android** | [shirai91/nx2android](https://github.com/shirai91/nx2android) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 433022222 bytes, above maxSingleRepoBytes=230000000. |
| **PPSSPP** | [hrydgard/ppsspp](https://github.com/hrydgard/ppsspp) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 470524366 bytes, above maxSingleRepoBytes=230000000. |
| **Proton** | [ValveSoftware/Proton](https://github.com/ValveSoftware/Proton) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 2641322821 bytes, above maxSingleRepoBytes=230000000. |
| **RetroArch** | [libretro/RetroArch](https://github.com/libretro/RetroArch) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 259170677 bytes, above maxSingleRepoBytes=230000000. |
| **RPCS3** | [RPCS3/rpcs3](https://github.com/RPCS3/rpcs3) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot has 205625 files, above maxFilesPerRepo=120000. |
| **RPCSX** | [RPCSX/rpcsx](https://github.com/RPCSX/rpcsx) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot has 183400 files, above maxFilesPerRepo=120000. |
| **Wine** | [wine-mirror/wine](https://github.com/wine-mirror/wine) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 370393029 bytes, above maxSingleRepoBytes=230000000. |
| **xemu** | [xemu-project/xemu](https://github.com/xemu-project/xemu) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 1052926205 bytes, above maxSingleRepoBytes=230000000. |
| **Xenia** | [xenia-project/xenia](https://github.com/xenia-project/xenia) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 1128255679 bytes, above maxSingleRepoBytes=230000000. |
| **xqemu** | [xqemu/xqemu](https://github.com/xqemu/xqemu) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 488171708 bytes, above maxSingleRepoBytes=230000000. |
| **BizHawk** | [TASEmulators/BizHawk](https://github.com/TASEmulators/BizHawk) | DEFERRED_SIZE_LIMIT | Upstream GitHub repository size 1564814 KB exceeds maxRepoApiSizeKb=1500000. |
| **FoldCraftLauncher** | [FCL-Team/FoldCraftLauncher](https://github.com/FCL-Team/FoldCraftLauncher) | DEFERRED_SIZE_LIMIT | Upstream GitHub repository size 1821811 KB exceeds maxRepoApiSizeKb=1500000. |
| **Godot Engine** | [godotengine/godot](https://github.com/godotengine/godot) | DEFERRED_SIZE_LIMIT | Upstream GitHub repository size 2028924 KB exceeds maxRepoApiSizeKb=1500000. |
| **Unity ML-Agents** | [Unity-Technologies/ml-agents](https://github.com/Unity-Technologies/ml-agents) | DEFERRED_SIZE_LIMIT | Upstream GitHub repository size 3028621 KB exceeds maxRepoApiSizeKb=1500000. |
| **2048-android** | [uberspot/2048-android](https://github.com/uberspot/2048-android) | DEFERRED_TOTAL_BUDGET | Adding 2562429 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **box64** | [ptitSeb/box64](https://github.com/ptitSeb/box64) | DEFERRED_TOTAL_BUDGET | Adding 52537855 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **box86** | [ptitSeb/box86](https://github.com/ptitSeb/box86) | DEFERRED_TOTAL_BUDGET | Adding 14396953 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **Cemu** | [cemu-project/Cemu](https://github.com/cemu-project/Cemu) | DEFERRED_TOTAL_BUDGET | Adding 133235714 bytes would exceed maxTotalSourceBytes=900000000 (already 878252583). |
| **Cheat Engine** | [cheat-engine/cheat-engine](https://github.com/cheat-engine/cheat-engine) | DEFERRED_TOTAL_BUDGET | Adding 35094472 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Checkpoint** | [FlagBrew/Checkpoint](https://github.com/FlagBrew/Checkpoint) | DEFERRED_TOTAL_BUDGET | Adding 8047932 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Colyseus** | [colyseus/colyseus](https://github.com/colyseus/colyseus) | DEFERRED_TOTAL_BUDGET | Adding 5806072 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Cube-Wasm** | [L1games/Cube-Wasm](https://github.com/L1games/Cube-Wasm) | DEFERRED_TOTAL_BUDGET | Adding 14218513 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **Cxbx-Reloaded** | [Cxbx-Reloaded/Cxbx-Reloaded](https://github.com/Cxbx-Reloaded/Cxbx-Reloaded) | DEFERRED_TOTAL_BUDGET | Adding 139087794 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **decaf-emu** | [decaf-emu/decaf-emu](https://github.com/decaf-emu/decaf-emu) | DEFERRED_TOTAL_BUDGET | Adding 170845789 bytes would exceed maxTotalSourceBytes=900000000 (already 878252583). |
| **DevilutionX** | [diasurgical/devilutionX](https://github.com/diasurgical/devilutionX) | DEFERRED_TOTAL_BUDGET | Adding 29564533 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **DuckStation** | [stenzek/duckstation](https://github.com/stenzek/duckstation) | DEFERRED_TOTAL_BUDGET | Adding 151478230 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **DXVK** | [doitsujin/dxvk](https://github.com/doitsujin/dxvk) | DEFERRED_TOTAL_BUDGET | Adding 64388080 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **Fabric Loader** | [FabricMC/fabric-loader](https://github.com/FabricMC/fabric-loader) | DEFERRED_TOTAL_BUDGET | Adding 1317785 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Godot RL Agents** | [edbeeching/godot_rl_agents](https://github.com/edbeeching/godot_rl_agents) | DEFERRED_TOTAL_BUDGET | Adding 1898786 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **gu-native** | [khorne-hub/gu-native](https://github.com/khorne-hub/gu-native) | DEFERRED_TOTAL_BUDGET | Adding 24762861 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **Gymnasium** | [Farama-Foundation/Gymnasium](https://github.com/Farama-Foundation/Gymnasium) | DEFERRED_TOTAL_BUDGET | Adding 103521158 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Harmony** | [pardeike/Harmony](https://github.com/pardeike/Harmony) | DEFERRED_TOTAL_BUDGET | Adding 108032625 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Heroic Games Launcher** | [Heroic-Games-Launcher/HeroicGamesLauncher](https://github.com/Heroic-Games-Launcher/HeroicGamesLauncher) | DEFERRED_TOTAL_BUDGET | Adding 17128475 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Iris** | [IrisShaders/Iris](https://github.com/IrisShaders/Iris) | DEFERRED_TOTAL_BUDGET | Adding 3358148 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **keyboard** | [boppreh/keyboard](https://github.com/boppreh/keyboard) | DEFERRED_TOTAL_BUDGET | Adding 253564 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Lance** | [lance-gg/lance](https://github.com/lance-gg/lance) | DEFERRED_TOTAL_BUDGET | Adding 645769 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **libGDX** | [libgdx/libgdx](https://github.com/libgdx/libgdx) | DEFERRED_TOTAL_BUDGET | Adding 80730085 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **LOOT** | [loot/loot](https://github.com/loot/loot) | DEFERRED_TOTAL_BUDGET | Adding 4469016 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **LÖVE** | [love2d/love](https://github.com/love2d/love) | DEFERRED_TOTAL_BUDGET | Adding 43395293 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Lutris** | [lutris/lutris](https://github.com/lutris/lutris) | DEFERRED_TOTAL_BUDGET | Adding 11179320 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Malmo** | [microsoft/malmo](https://github.com/microsoft/malmo) | DEFERRED_TOTAL_BUDGET | Adding 4444491 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **MelonLoader** | [LavaGang/MelonLoader](https://github.com/LavaGang/MelonLoader) | DEFERRED_TOTAL_BUDGET | Adding 4653912 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **mGBA** | [mgba-emu/mgba](https://github.com/mgba-emu/mgba) | DEFERRED_TOTAL_BUDGET | Adding 46633947 bytes would exceed maxTotalSourceBytes=900000000 (already 890465590). |
| **Minecraft Forge** | [MinecraftForge/MinecraftForge](https://github.com/MinecraftForge/MinecraftForge) | DEFERRED_TOTAL_BUDGET | Adding 6743121 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **MineDojo** | [MineDojo/MineDojo](https://github.com/MineDojo/MineDojo) | DEFERRED_TOTAL_BUDGET | Adding 32233332 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **MiniGrid** | [Farama-Foundation/MiniGrid](https://github.com/Farama-Foundation/MiniGrid) | DEFERRED_TOTAL_BUDGET | Adding 12558634 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Mod Organizer 2** | [ModOrganizer2/modorganizer](https://github.com/ModOrganizer2/modorganizer) | DEFERRED_TOTAL_BUDGET | Adding 4310600 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **MonoGame** | [MonoGame/MonoGame](https://github.com/MonoGame/MonoGame) | DEFERRED_TOTAL_BUDGET | Adding 220591953 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **MonoMod** | [MonoMod/MonoMod](https://github.com/MonoMod/MonoMod) | DEFERRED_TOTAL_BUDGET | Adding 4431735 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **NeoForge** | [neoforged/NeoForge](https://github.com/neoforged/NeoForge) | DEFERRED_TOTAL_BUDGET | Adding 10676866 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **NetHack Learning Environment** | [facebookresearch/nle](https://github.com/facebookresearch/nle) | DEFERRED_TOTAL_BUDGET | Adding 25755572 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Ocarina of Time decompilation** | [zeldaret/oot](https://github.com/zeldaret/oot) | DEFERRED_TOTAL_BUDGET | Adding 42872594 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **OpenAI Gym** | [openai/gym](https://github.com/openai/gym) | DEFERRED_TOTAL_BUDGET | Adding 1856723 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **OpenAI Retro** | [openai/retro](https://github.com/openai/retro) | DEFERRED_TOTAL_BUDGET | Adding 217153789 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **OpenCV** | [opencv/opencv](https://github.com/opencv/opencv) | DEFERRED_TOTAL_BUDGET | Adding 160081728 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **OpenLara** | [XProger/OpenLara](https://github.com/XProger/OpenLara) | DEFERRED_TOTAL_BUDGET | Adding 23754388 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **openMSX** | [openmsx/openMSX](https://github.com/openmsx/openMSX) | DEFERRED_TOTAL_BUDGET | Adding 30416423 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **OpenMW** | [OpenMW/openmw](https://github.com/OpenMW/openmw) | DEFERRED_TOTAL_BUDGET | Adding 30105030 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **OpenRA** | [OpenRA/OpenRA](https://github.com/OpenRA/OpenRA) | DEFERRED_TOTAL_BUDGET | Adding 64118729 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **OpenRCT2** | [OpenRCT2/OpenRCT2](https://github.com/OpenRCT2/OpenRCT2) | DEFERRED_TOTAL_BUDGET | Adding 91264856 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **OpenRW** | [rwengine/openrw](https://github.com/rwengine/openrw) | DEFERRED_TOTAL_BUDGET | Adding 14250370 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **openrw.js** | [screeny05/openrw.js](https://github.com/screeny05/openrw.js) | DEFERRED_TOTAL_BUDGET | Adding 2358851 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **OpenTTD** | [OpenTTD/OpenTTD](https://github.com/OpenTTD/OpenTTD) | DEFERRED_TOTAL_BUDGET | Adding 55675968 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **OpenXcom** | [OpenXcom/OpenXcom](https://github.com/OpenXcom/OpenXcom) | DEFERRED_TOTAL_BUDGET | Adding 8790406 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **Orbital** | [AlexAltea/orbital](https://github.com/AlexAltea/orbital) | DEFERRED_TOTAL_BUDGET | Adding 6634709 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **p5r-android** | [Brandon04Gonzalez/p5r-android](https://github.com/Brandon04Gonzalez/p5r-android) | DEFERRED_TOTAL_BUDGET | Adding 4507541 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **PCSX2** | [PCSX2/pcsx2](https://github.com/PCSX2/pcsx2) | DEFERRED_TOTAL_BUDGET | Adding 129030761 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **PettingZoo** | [Farama-Foundation/PettingZoo](https://github.com/Farama-Foundation/PettingZoo) | DEFERRED_TOTAL_BUDGET | Adding 43618604 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **PKHeX** | [kwsch/PKHeX](https://github.com/kwsch/PKHeX) | DEFERRED_TOTAL_BUDGET | Adding 53291404 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **pkNX** | [kwsch/pkNX](https://github.com/kwsch/pkNX) | DEFERRED_TOTAL_BUDGET | Adding 5063535 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Playnite** | [JosefNemec/Playnite](https://github.com/JosefNemec/Playnite) | DEFERRED_TOTAL_BUDGET | Adding 18341498 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Playwright** | [microsoft/playwright](https://github.com/microsoft/playwright) | DEFERRED_TOTAL_BUDGET | Adding 68886318 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **PojavLauncher** | [PojavLauncherTeam/PojavLauncher](https://github.com/PojavLauncherTeam/PojavLauncher) | DEFERRED_TOTAL_BUDGET | Adding 5751257 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **ps1-web-emulator** | [Mpcsj/ps1-web-emulator](https://github.com/Mpcsj/ps1-web-emulator) | DEFERRED_TOTAL_BUDGET | Adding 2182286 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **ps2-web** | [brayanspagnol/ps2-web](https://github.com/brayanspagnol/ps2-web) | DEFERRED_TOTAL_BUDGET | Adding 3751079 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **ps2web** | [alvaro-zamorano/ps2web](https://github.com/alvaro-zamorano/ps2web) | DEFERRED_TOTAL_BUDGET | Adding 1002907 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **psp-web-recomp** | [snuri00/psp-web-recomp](https://github.com/snuri00/psp-web-recomp) | DEFERRED_TOTAL_BUDGET | Adding 12334957 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **PyAutoGUI** | [asweigart/pyautogui](https://github.com/asweigart/pyautogui) | DEFERRED_TOTAL_BUDGET | Adding 496417 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **pygame** | [pygame/pygame](https://github.com/pygame/pygame) | DEFERRED_TOTAL_BUDGET | Adding 12704037 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **pynput** | [moses-palmer/pynput](https://github.com/moses-palmer/pynput) | DEFERRED_TOTAL_BUDGET | Adding 395794 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **pywinauto** | [pywinauto/pywinauto](https://github.com/pywinauto/pywinauto) | DEFERRED_TOTAL_BUDGET | Adding 122623127 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **ra-port (Red Alert native port)** | [dk8827/ra-port](https://github.com/dk8827/ra-port) | DEFERRED_TOTAL_BUDGET | Adding 13813361 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **raylib** | [raysan5/raylib](https://github.com/raysan5/raylib) | DEFERRED_TOTAL_BUDGET | Adding 96351673 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **rpcs3-wasm** | [rtmtree/rpcs3-wasm](https://github.com/rtmtree/rpcs3-wasm) | DEFERRED_TOTAL_BUDGET | Adding 48641575 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **RS1Emulator** | [CodingChar/RS1Emulator](https://github.com/CodingChar/RS1Emulator) | DEFERRED_TOTAL_BUDGET | Adding 1194623 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **SameBoy** | [LIJI32/SameBoy](https://github.com/LIJI32/SameBoy) | DEFERRED_TOTAL_BUDGET | Adding 11478220 bytes would exceed maxTotalSourceBytes=900000000 (already 890465590). |
| **scanmem** | [scanmem/scanmem](https://github.com/scanmem/scanmem) | DEFERRED_TOTAL_BUDGET | Adding 849810 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **SerpentAI** | [SerpentAI/SerpentAI](https://github.com/SerpentAI/SerpentAI) | DEFERRED_TOTAL_BUDGET | Adding 3817095 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Ship of Harkinian (Shipwright)** | [HarbourMasters/Shipwright](https://github.com/HarbourMasters/Shipwright) | DEFERRED_TOTAL_BUDGET | Adding 136548300 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **sm64ex** | [sm64pc/sm64ex](https://github.com/sm64pc/sm64ex) | DEFERRED_TOTAL_BUDGET | Adding 44729394 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **Socket.IO** | [socketio/socket.io](https://github.com/socketio/socket.io) | DEFERRED_TOTAL_BUDGET | Adding 16658588 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Sodium** | [CaffeineMC/sodium](https://github.com/CaffeineMC/sodium) | DEFERRED_TOTAL_BUDGET | Adding 2509384 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Stable-Baselines3** | [DLR-RM/stable-baselines3](https://github.com/DLR-RM/stable-baselines3) | DEFERRED_TOTAL_BUDGET | Adding 2638712 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **Stella** | [stella-emu/stella](https://github.com/stella-emu/stella) | DEFERRED_TOTAL_BUDGET | Adding 29553297 bytes would exceed maxTotalSourceBytes=900000000 (already 890465590). |
| **Super Mario 64 decompilation** | [n64decomp/sm64](https://github.com/n64decomp/sm64) | DEFERRED_TOTAL_BUDGET | Adding 53303639 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **TabStationToo** | [TabStationToo/TabStationToo](https://github.com/TabStationToo/TabStationToo) | DEFERRED_TOTAL_BUDGET | Adding 67954620 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **TES3MP** | [TES3MP/TES3MP](https://github.com/TES3MP/TES3MP) | DEFERRED_TOTAL_BUDGET | Adding 45735540 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **tModLoader** | [tModLoader/tModLoader](https://github.com/tModLoader/tModLoader) | DEFERRED_TOTAL_BUDGET | Adding 56842470 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **VCMI** | [vcmi/vcmi](https://github.com/vcmi/vcmi) | DEFERRED_TOTAL_BUDGET | Adding 57268182 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **ViZDoom** | [Farama-Foundation/ViZDoom](https://github.com/Farama-Foundation/ViZDoom) | DEFERRED_TOTAL_BUDGET | Adding 57278738 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **VKD3D-Proton** | [HansKristian-Work/vkd3d-proton](https://github.com/HansKristian-Work/vkd3d-proton) | DEFERRED_TOTAL_BUDGET | Adding 145224788 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **Vortex** | [Nexus-Mods/Vortex](https://github.com/Nexus-Mods/Vortex) | DEFERRED_TOTAL_BUDGET | Adding 102658726 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **VulkanMod** | [xCollateral/VulkanMod](https://github.com/xCollateral/VulkanMod) | DEFERRED_TOTAL_BUDGET | Adding 1581634 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **wasm-dolphin** | [dougchansan/wasm-dolphin](https://github.com/dougchansan/wasm-dolphin) | DEFERRED_TOTAL_BUDGET | Adding 9032093 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **WebstationX** | [ultimatejeeves/WebstationX](https://github.com/ultimatejeeves/WebstationX) | DEFERRED_TOTAL_BUDGET | Adding 7379511 bytes would exceed maxTotalSourceBytes=900000000 (already 899166449). |
| **Yabause** | [yabause/yabause](https://github.com/yabause/yabause) | DEFERRED_TOTAL_BUDGET | Adding 15900469 bytes would exceed maxTotalSourceBytes=900000000 (already 896390491). |
| **YOLOv5** | [ultralytics/yolov5](https://github.com/ultralytics/yolov5) | DEFERRED_TOTAL_BUDGET | Adding 1891421 bytes would exceed maxTotalSourceBytes=900000000 (already 899942913). |
| **ZalithLauncher** | [ZalithLauncher/ZalithLauncher](https://github.com/ZalithLauncher/ZalithLauncher) | DEFERRED_TOTAL_BUDGET | Adding 29226780 bytes would exceed maxTotalSourceBytes=900000000 (already 899236112). |
| **Duplicate detection control entry** | [libretro/libretro-common](https://github.com/libretro/libretro-common) | DUPLICATE | Duplicate upstream repository libretro/libretro-common; only the first catalog entry is imported. |
| **Hatari (duplicate control)** | [hatari-emu/hatari](https://github.com/hatari-emu/hatari) | DUPLICATE | Duplicate upstream repository hatari-emu/hatari; only the first catalog entry is imported. |
| **libretro-database (duplicate control)** | [libretro/libretro-database](https://github.com/libretro/libretro-database) | DUPLICATE | Duplicate upstream repository libretro/libretro-database; only the first catalog entry is imported. |
| **OpenRCT2 (duplicate control)** | [OpenRCT2/OpenRCT2](https://github.com/OpenRCT2/OpenRCT2) | DUPLICATE | Duplicate upstream repository OpenRCT2/OpenRCT2; only the first catalog entry is imported. |
| **SDL controller/input interfaces (see SDL entry)** | [libsdl-org/SDL](https://github.com/libsdl-org/SDL) | DUPLICATE | Duplicate upstream repository libsdl-org/SDL; only the first catalog entry is imported. |
| **re3** | [GTAmodding/re3](https://github.com/GTAmodding/re3) | IMPORT_FAILED | GitHub metadata request failed: Repository access blocked |
| **Snes9x** | [snes9xgit/snes9x](https://github.com/snes9xgit/snes9x) | IMPORT_FAILED | Import exception: ENOTEMPTY: directory not empty, rmdir '/home/runner/work/AIGAMERIA-HTML5-Game-Archive/AIGAMERIA-HTML5-Game-Archive/source-vault/.staging/snes9xgit-snes9x-1797543356892/.git/modules/win32/zlib/src' |
| **Vita3K** | [Vita3K/Vita3K](https://github.com/Vita3K/Vita3K) | IMPORT_FAILED | Import exception: ENOTEMPTY: directory not empty, rmdir '/home/runner/work/AIGAMERIA-HTML5-Game-Archive/AIGAMERIA-HTML5-Game-Archive/source-vault/.staging/vita3k-vita3k-1797543956631/.git/modules/external/yaml-cpp/objec… |
| **Arcade Learning Environment** | [Farama-Foundation/ArcadeLearningEnvironment](https://github.com/Farama-Foundation/ArcadeLearningEnvironment) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **Citra (availability check)** | [citra-emu/citra](https://github.com/citra-emu/citra) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **CorsixTH** | [corsix/corsix-th](https://github.com/corsix/corsix-th) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **Daggerfall Unity** | [DaggerfallWorkshop/DaggerfallUnity](https://github.com/DaggerfallWorkshop/DaggerfallUnity) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **EmulationStation Desktop Edition** | [EmulationStation-Desktop/EmulationStation-DE](https://github.com/EmulationStation-Desktop/EmulationStation-DE) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **fheroes2** | [fheroes2/fheroes2](https://github.com/fheroes2/fheroes2) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **geckos.io** | [geckos.io/geckos.io](https://github.com/geckos.io/geckos.io) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **Hatari** | [hatari-emu/hatari](https://github.com/hatari-emu/hatari) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **mcpelauncher-manifest** | [mcpelauncher/mcpelauncher-manifest](https://github.com/mcpelauncher/mcpelauncher-manifest) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **MineRL** | [minerl/minerl](https://github.com/minerl/minerl) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **mss (screen capture)** | [python-mss/mss](https://github.com/python-mss/mss) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **MSX2 emulator** | [ruskin/msx2](https://github.com/ruskin/msx2) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **reVC** | [GTAmodding/reVC](https://github.com/GTAmodding/reVC) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **Ryujinx (research reference only)** | [Ryujinx/Ryujinx](https://github.com/Ryujinx/Ryujinx) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **yuzu (research reference only)** | [yuzu-emu/yuzu](https://github.com/yuzu-emu/yuzu) | MISSING_UPSTREAM_REPOSITORY | GitHub API returned 404 for the upstream repository. |
| **RustyPS3** | [Undertaker-afk/RustyPS3](https://github.com/Undertaker-afk/RustyPS3) | REJECTED_NO_IMPLEMENTATION_CODE | No recognized implementation source files were found after cloning and exclusions. |


## License review

License review is not a selection gate. Upstream LICENSE/NOTICE files and copyright headers are preserved. Missing or unclear upstream license metadata is marked `UNVERIFIED`; it does not mean the project is rejected or that every snapshot is commercially reusable.

Imported projects with UNVERIFIED license metadata (12):

| Project | Local source | Upstream license field | License files present |
| --- | --- | --- | --- |
| **Stella 2014 libretro core** | [source](source-vault/emulator-cores/libretro/libretro__stella2014-libretro/) | UNKNOWN | stella/license.txt |
| **Handy libretro core (Atari Lynx)** | [source](source-vault/emulator-cores/libretro/libretro__libretro-handy/) | UNKNOWN | lynx/license.txt |
| **Snes9x libretro core** | [source](source-vault/emulator-cores/libretro/libretro__snes9x/) | Other | LICENSE |
| **Genesis Plus GX libretro core** | [source](source-vault/emulator-cores/libretro/libretro__Genesis-Plus-GX/) | Other | LICENSE.txt, core/cd_hw/libchdr/LICENSE.txt, core/cd_hw/libchdr/deps/libFLAC/COPYING.Xiph, core/ntsc/license.txt, core/sound/minimp3/LICENSE.txt, core/sound/tremor/COPYING, gcw0/opk-data/LICENSE.txt, gx/utils/wiidrc/LICENSE, libretro/deps/libchdr/LICENSE.txt, libretro/deps/lzma-19.00/LICENSE, libretro/deps/zstd/COPYING, libretro/deps/zstd/LICENSE |
| **PicoDrive libretro core** | [source](source-vault/emulator-cores/libretro/libretro__picodrive/) | Other | COPYING, cpu/cyclone/License.txt, pico/cd/libchdr/LICENSE.txt, pico/cd/libchdr/deps/lzma-24.05/LICENSE, pico/cd/libchdr/deps/zlib-1.3.1/LICENSE, pico/cd/libchdr/deps/zstd-1.5.6/COPYING, pico/cd/libchdr/deps/zstd-1.5.6/LICENSE, pico/cd/libchdr/deps/zstd-1.5.6/build/LICENSE, pico/sound/emu2413/LICENSE, platform/common/dr_libs/LICENSE, platform/common/dr_libs/tests/external/miniaudio/LICENSE, platform/common/tremor/COPYING |
| **FinalBurn Neo libretro core** | [source](source-vault/emulator-cores/libretro/libretro__FBNeo/) | Other | LICENSE.md, projectfiles/xcode/Doc/License.rtf, src/burn/drv/gba/license.txt, src/burn/drv/snes/license.txt, src/burner/libretro/deps/ugui/LICENSE.md, src/dep/libs/dr_libs/LICENSE.txt, src/dep/libs/libchdr/LICENSE.txt, src/dep/libs/lzma/LICENSE, src/license.txt |
| **MAME 2003-Plus libretro core** | [source](source-vault/emulator-cores/libretro/libretro__mame2003-plus-libretro/) | Other | LICENSE.md, src/lib/libchdr/LICENSE.txt, src/lib/libchdr/deps/lzma/LICENSE, src/lib/sljit/LICENSE |
| **libretro-common API libraries** | [source](source-vault/emulator-cores/libretro/libretro__libretro-common/) | UNKNOWN | formats/h264/COPYING.MIT, formats/h264/COPYING.OpenH264, formats/pyrowave/COPYING.MIT, formats/wma/COPYING.MIT, formats/wma/COPYING.MIT.WaxFlow, samples/formats/atrac9/COPYING.codebooks |
| **js-dos** | [source](source-vault/emulators/dos/caiiiycuk__js-dos/) | UNKNOWN | none detected |
| **bsnes** | [source](source-vault/emulators/nintendo/bsnes-emu__bsnes/) | Other | LICENSE.txt, bsnes/gb/.github/actions/LICENSE, bsnes/gb/Cocoa/License.html, bsnes/gb/HexFiend/License.txt, bsnes/gb/LICENSE, bsnes/gb/iOS/License.html, libco/LICENSE |
| **mupen64plus-core** | [source](source-vault/emulators/nintendo/mupen64plus__mupen64plus-core/) | UNKNOWN | none detected |
| **ares** | [source](source-vault/emulators/nintendo/ares-emulator__ares/) | Other | LICENSE, ares/n64/vulkan/parallel-rdp/LICENSE, thirdparty/TZXFile/LICENSE, thirdparty/libchdr/LICENSE.txt, thirdparty/libchdr/deps/lzma-25.01/LICENSE, thirdparty/sljit/LICENSE, thirdparty/ymfm/LICENSE |


## Suspicious-code and asset review

- High-confidence suspicious candidates not imported: 0.
- Imported projects with medium-confidence download-pipe-shell findings: 4. These are heuristic findings, not malware verdicts.
- Excluded non-source/asset files across imported snapshots: 332 files (203 MB).
- ROM/ISO/BIOS/firmware/key/prebuilt-binary exclusions are heuristic. Any remaining user-supplied game files are not stored in this repository.

### Medium-confidence findings in imported projects

| Project | Count | Example path | Excerpt |
| --- | --- | --- | --- |
| **Virtual Jaguar libretro core** | 3 | .github/workflows/release.yml:1474 | echo "curl -fsSL ${RAW}/install.sh \| sh -s -- --what app --channel nightly" |
| **webЯcade** | 1 | Dockerfile:8 | #RUN curl -fsSL https://deb.nodesource.com/setup_12.x \| bash - && apt-get install -y nodejs |
| **v86** | 3 | .devcontainer/Dockerfile:7 | RUN curl https://sh.rustup.rs -sSf \| sh -s -- -y |
| **FCEUX** | 2 | pipelines/linux_build.sh:138 | curl -sflL 'https://raw.githubusercontent.com/appveyor/ci/master/scripts/enable-ssh.sh' \| bash -e - |


## Integrity

- Integrity report: [integrity-report.json](source-vault/source-manifests/integrity-report.json) (0 issue(s), 0 locally modified project(s)).
- Each imported project records a `local_content_hash`. Updates refuse to overwrite a snapshot whose hash no longer matches.

## Storage and build limitations

- Extracted source storage: 858 MB. Git storage on GitHub includes compressed objects and is reported separately in the final PR summary.
- The full MAME repository is deferred by the size guard; arcade coverage uses FBNeo and MAME 2003-Plus libretro cores.
- Heavy native emulator builds (for example Dolphin, PCSX2, RPCS3, RetroArch, Cemu and forks) are source-only in the default workflow, not falsely marked build-verified.
- Build logs: [source-vault/source-manifests/build-logs/](source-vault/source-manifests/build-logs/). Build matrix: [BUILD-COMPATIBILITY-MATRIX.md](BUILD-COMPATIBILITY-MATRIX.md).

## Known limitations aggregated by project

| Project | Known limitation |
| --- | --- |
| **ProSystem libretro core** | 2 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **Stella 2014 libretro core** | License identifier is UNVERIFIED upstream; review before redistribution. |
| **Nestopia libretro core** | 3 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **Handy libretro core (Atari Lynx)** | License identifier is UNVERIFIED upstream; review before redistribution. |
| **Handy libretro core (Atari Lynx)** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Virtual Jaguar libretro core** | 23 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **Virtual Jaguar libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Virtual Jaguar libretro core** | 3 medium-confidence download-pipe-shell patterns were found by the heuristic scanner; review before executing upstream scripts. |
| **Virtual Jaguar libretro core** | Upstream or catalog notes mention user-supplied game/system files; none are included. |
| **DeSmuME libretro core** | 12 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **DeSmuME libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **melonDS libretro core** | 6 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **melonDS libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Snes9x libretro core** | License identifier is UNVERIFIED upstream; review before redistribution. |
| **Snes9x libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Genesis Plus GX libretro core** | License identifier is UNVERIFIED upstream; review before redistribution. |
| **Genesis Plus GX libretro core** | 4 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **Genesis Plus GX libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **PicoDrive libretro core** | License identifier is UNVERIFIED upstream; review before redistribution. |
| **PicoDrive libretro core** | 11 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **PicoDrive libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Beetle Saturn libretro core** | 4 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **Beetle Saturn libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Beetle Saturn libretro core** | Upstream or catalog notes mention user-supplied game/system files; none are included. |
| **PCSX-ReARMed libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Beetle PSX libretro core** | 1 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **Beetle PSX libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Beetle PCE Fast libretro core** | 1 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **Beetle PCE Fast libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Beetle SuperGrafx libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Beetle Neo Geo Pocket libretro core** | 2 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **Beetle Neo Geo Pocket libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **FinalBurn Neo libretro core** | License identifier is UNVERIFIED upstream; review before redistribution. |
| **FinalBurn Neo libretro core** | 2 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **FinalBurn Neo libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **MAME 2003-Plus libretro core** | License identifier is UNVERIFIED upstream; review before redistribution. |
| **MAME 2003-Plus libretro core** | 9 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **MAME 2003-Plus libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **libretro-common API libraries** | License identifier is UNVERIFIED upstream; review before redistribution. |
| **libretro-common API libraries** | 10 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **libretro-common API libraries** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **EmulatorJS** | 2 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **EmulatorJS** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **EmulatorJS (ethanaobrien)** | 2 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **EmulatorJS (ethanaobrien)** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **webЯcade** | 2 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **webЯcade** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **webЯcade** | 1 medium-confidence download-pipe-shell patterns were found by the heuristic scanner; review before executing upstream scripts. |
| **WebRetro** | 27 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **WebRetro** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Nostalgist.js** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **SDL** | 1 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **v86** | 6 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **v86** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **v86** | 3 medium-confidence download-pipe-shell patterns were found by the heuristic scanner; review before executing upstream scripts. |
| **js-dos** | License identifier is UNVERIFIED upstream; review before redistribution. |
| **js-dos** | 1 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **js-dos** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **FCEUX** | 98 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **FCEUX** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **FCEUX** | 2 medium-confidence download-pipe-shell patterns were found by the heuristic scanner; review before executing upstream scripts. |
| **bsnes** | License identifier is UNVERIFIED upstream; review before redistribution. |
| **bsnes** | 6 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **bsnes** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Mesen 2** | Upstream repository is archived; maintenance may have stopped. |
| **Mesen 2** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **mupen64plus-core** | License identifier is UNVERIFIED upstream; review before redistribution. |
| **mupen64plus-core** | 1 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **mupen64plus-core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Mupen64Plus-Next libretro core** | 22 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **Mupen64Plus-Next libretro core** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **ares** | License identifier is UNVERIFIED upstream; review before redistribution. |
| **ares** | 56 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **ares** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **melonDS** | 9 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **melonDS** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Atari800** | 4 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **Atari800** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **Atari800** | Upstream or catalog notes mention user-supplied game/system files; none are included. |
| **flycast-wasm** | 2 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **flycast-wasm** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **PlayStation Web Emulator launcher** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |
| **BepInEx** | 3 non-source/asset files were excluded by the AIGAMERIA asset policy. |
| **BepInEx** | No automated build probe is configured; build status is NOT_PROBED unless separately verified. |


