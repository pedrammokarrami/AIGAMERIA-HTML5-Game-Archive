# AI Gaming Tools and Runtime Adapters

Generated 2026-12-18T00:55:23.275Z. Import date 2026-12-18.

AI Gaming compatibility metadata is derived only from literal API/keyword evidence in imported source files. No capability score is invented from repository descriptions, and no score is runtime-verified. The full per-project evidence is in `AIGAMERIA-SOURCE.json` inside each local source directory.

## Method

- 22 capability checks are scanned in code/build files only: frame capture, screenshot APIs, video output access, input injection, controller APIs, keyboard/mouse APIs, memory inspection, game-state access, save-state support, replay support, scripting, debugging APIs, multiplayer interfaces, WebAssembly support, Android support, Windows support, Linux support, macOS support, iOS support, plugin architecture, headless mode and automation support.
- `AI_INTEGRATION_SCORE` = round(100 × verified present capabilities / 22). It is a discovery/ranking aid, not proof of runtime function.
- `runtime_verified` is false for every project in this vault unless a separate explicit runtime test says otherwise.

## AI Gaming category

### input-automation
Local directory: [source-vault/ai-gaming/input-automation](source-vault/ai-gaming/input-automation/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **SerpentAI** | [source](source-vault/ai-gaming/input-automation/SerpentAI__SerpentAI/) | [SerpentAI/SerpentAI](https://github.com/SerpentAI/SerpentAI) | Windows, Python | MIT | ARCHIVED_BUT_USABLE | NOT_PROBED | 55/100 | Game agent framework combining screen observation and input control. Archived/legacy. |

### reinforcement-learning
Local directory: [source-vault/ai-gaming/reinforcement-learning](source-vault/ai-gaming/reinforcement-learning/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Gymnasium** | [source](source-vault/ai-gaming/reinforcement-learning/Farama-Foundation__Gymnasium/) | [Farama-Foundation/Gymnasium](https://github.com/Farama-Foundation/Gymnasium) | Python | MIT | HEALTHY_VERIFIED | NOT_TESTED | 45/100 | Maintained reinforcement learning environment API. Build probe installs the package and imports it. |
| **MiniGrid** | [source](source-vault/ai-gaming/reinforcement-learning/Farama-Foundation__MiniGrid/) | [Farama-Foundation/Minigrid](https://github.com/Farama-Foundation/Minigrid) | Python | UNVERIFIED | HEALTHY_VERIFIED | NOT_TESTED | 14/100 | Lightweight gridworld RL environments. Build probe installs and imports. |
| **OpenAI Gym** | [source](source-vault/ai-gaming/reinforcement-learning/openai__gym/) | [openai/gym](https://github.com/openai/gym) | Python | UNVERIFIED | ARCHIVED_BUT_USABLE | NOT_PROBED | 32/100 | Archived legacy RL environment API. Gymnasium is the maintained successor. |
| **PettingZoo** | [source](source-vault/ai-gaming/reinforcement-learning/Farama-Foundation__PettingZoo/) | [Farama-Foundation/PettingZoo](https://github.com/Farama-Foundation/PettingZoo) | Python | MIT | HEALTHY_VERIFIED | NOT_TESTED | 41/100 | Multi-agent reinforcement learning environment API. Build probe installs and imports. |
| **Stable-Baselines3** | [source](source-vault/ai-gaming/reinforcement-learning/DLR-RM__stable-baselines3/) | [DLR-RM/stable-baselines3](https://github.com/DLR-RM/stable-baselines3) | Python | MIT | HEALTHY_VERIFIED | NOT_PROBED | 27/100 | PyTorch RL algorithm library compatible with Gymnasium. |
| **Unity ML-Agents** | [source](source-vault/ai-gaming/reinforcement-learning/Unity-Technologies__ml-agents/) | [Unity-Technologies/ml-agents](https://github.com/Unity-Technologies/ml-agents) | Unity, Python | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 64/100 | Toolkit for training agents in Unity environments. Large upstream repo; allow_api_size_over_guard permits the snapshot and submodules are not fetched to keep it bounded. |

### computer-vision
Local directory: [source-vault/ai-gaming/computer-vision](source-vault/ai-gaming/computer-vision/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **YOLOv5** | [source](source-vault/ai-gaming/computer-vision/ultralytics__yolov5/) | [ultralytics/yolov5](https://github.com/ultralytics/yolov5) | Python | AGPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 27/100 | Object detection toolkit for visual game understanding. |

### runtime-adapters
Local directory: [source-vault/ai-gaming/runtime-adapters](source-vault/ai-gaming/runtime-adapters/)

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score | Notes / BYO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Arcade Learning Environment** | [source](source-vault/ai-gaming/runtime-adapters/Farama-Foundation__Arcade-Learning-Environment/) | [Farama-Foundation/Arcade-Learning-Environment](https://github.com/Farama-Foundation/Arcade-Learning-Environment) | Atari 2600, Python, C++ | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 59/100 | Atari 2600 RL environment exposing frames, RAM and discrete actions. Heavy native build; source-only in default workflow. |
| **Godot RL Agents** | [source](source-vault/ai-gaming/runtime-adapters/edbeeching__godot_rl_agents/) | [edbeeching/godot_rl_agents](https://github.com/edbeeching/godot_rl_agents) | Godot, Python | MIT | EXPERIMENTAL | NOT_PROBED | 36/100 | Reinforcement learning integration for Godot games. |
| **Malmo** | [source](source-vault/ai-gaming/runtime-adapters/microsoft__malmo/) | [microsoft/malmo](https://github.com/microsoft/malmo) | Minecraft, Python | MIT | ARCHIVED_BUT_USABLE | NOT_PROBED | 55/100 | Minecraft-based AI research platform. Archived/legacy; source reference only. |
| **MineDojo** | [source](source-vault/ai-gaming/runtime-adapters/MineDojo__MineDojo/) | [MineDojo/MineDojo](https://github.com/MineDojo/MineDojo) | Minecraft, Python | MIT | EXPERIMENTAL | NOT_PROBED | 59/100 | Minecraft open-ended AI agent environment and benchmark. |
| **MineRL** | [source](source-vault/ai-gaming/runtime-adapters/minerllabs__minerl/) | [minerllabs/minerl](https://github.com/minerllabs/minerl) | Minecraft, Python | UNVERIFIED | EXPERIMENTAL | NOT_PROBED | 50/100 | Minecraft reinforcement learning environment. Requires user-supplied Minecraft installation/files where applicable. |
| **NetHack Learning Environment** | [source](source-vault/ai-gaming/runtime-adapters/facebookresearch__nle/) | [facebookresearch/nle](https://github.com/facebookresearch/nle) | NetHack, Python | UNVERIFIED | ARCHIVED_BUT_USABLE | NOT_PROBED | 77/100 | NetHack Learning Environment exposing game state and actions. |
| **OpenAI Retro** | [source](source-vault/ai-gaming/runtime-adapters/openai__retro/) | [openai/retro](https://github.com/openai/retro) | Sega Genesis, NES, SNES, Game Boy, Python | MIT | ARCHIVED_BUT_USABLE | NOT_PROBED | 100/100 | Retro game reinforcement learning environments with emulator integration and replay support. Archived upstream but technically useful. Upstream submodules are not fetche… |
| **ViZDoom** | [source](source-vault/ai-gaming/runtime-adapters/Farama-Foundation__ViZDoom/) | [Farama-Foundation/ViZDoom](https://github.com/Farama-Foundation/ViZDoom) | Doom, Python, C++ | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 86/100 | Doom-based reinforcement learning environment. Requires user-supplied Doom WAD where applicable. |

### Catalog candidates not imported

| Project | Upstream | Availability | Reason |
| --- | --- | --- | --- |
| **libretro-database** | [libretro/libretro-database](https://github.com/libretro/libretro-database) | DEFERRED_SINGLE_REPO_LIMIT | Snapshot is 554657866 bytes, above maxSingleRepoBytes=500000000. |
| **OpenCV** | [opencv/opencv](https://github.com/opencv/opencv) | DEFERRED_TOTAL_BUDGET | Adding 160081728 bytes would exceed maxTotalSourceBytes=4000000000 (already 3997338195). |
| **mss (screen capture)** | [BoboTiG/python-mss](https://github.com/BoboTiG/python-mss) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999243915 of 4000000000 bytes). |
| **PyAutoGUI** | [asweigart/pyautogui](https://github.com/asweigart/pyautogui) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999243915 of 4000000000 bytes). |
| **pynput** | [moses-palmer/pynput](https://github.com/moses-palmer/pynput) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999246754 of 4000000000 bytes). |
| **keyboard** | [boppreh/keyboard](https://github.com/boppreh/keyboard) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999246754 of 4000000000 bytes). |
| **pywinauto** | [pywinauto/pywinauto](https://github.com/pywinauto/pywinauto) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999246754 of 4000000000 bytes). |
| **Playwright** | [microsoft/playwright](https://github.com/microsoft/playwright) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999246754 of 4000000000 bytes). |
| **Cheat Engine** | [cheat-engine/cheat-engine](https://github.com/cheat-engine/cheat-engine) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999246754 of 4000000000 bytes). |
| **scanmem** | [scanmem/scanmem](https://github.com/scanmem/scanmem) | DEFERRED_TOTAL_BUDGET | Less than 1 MB remains in the source budget (already 3999246754 of 4000000000 bytes). |
| **libretro-database (duplicate control)** | [libretro/libretro-database](https://github.com/libretro/libretro-database) | DUPLICATE | Duplicate upstream repository libretro/libretro-database; only the first catalog entry is imported. |


## High-scoring AI integration signals in other categories

| Project | Local source | Upstream | Platforms | License | Health | Build | AI score |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Virtual Jaguar libretro core** | [source](source-vault/emulator-cores/libretro/libretro__virtualjaguar-libretro/) | [libretro/virtualjaguar-libretro](https://github.com/libretro/virtualjaguar-libretro) | Atari Jaguar, Atari Jaguar CD | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **FinalBurn Neo libretro core** | [source](source-vault/emulator-cores/libretro/libretro__FBNeo/) | [libretro/FBNeo](https://github.com/libretro/FBNeo) | Arcade, Neo Geo, CPS1, CPS2, CPS3 | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **RetroArch** | [source](source-vault/multi-system/frontends/libretro__RetroArch/) | [libretro/RetroArch](https://github.com/libretro/RetroArch) | Cross-platform | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **SDL** | [source](source-vault/multi-system/controllers/libsdl-org__SDL/) | [libsdl-org/SDL](https://github.com/libsdl-org/SDL) | Windows, Linux, macOS, iOS, Android, Browser | Zlib | HEALTHY_VERIFIED | NOT_TESTED | 100/100 |
| **BizHawk** | [source](source-vault/multi-system/frontends/TASEmulators__BizHawk/) | [TASEmulators/BizHawk](https://github.com/TASEmulators/BizHawk) | SNES, NES, Game Boy, Nintendo 64, PlayStation 1, Sega Genesis, Atari 2600, Arcade | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **Mupen64Plus-Next libretro core** | [source](source-vault/emulator-cores/libretro/libretro__mupen64plus-libretro-nx/) | [libretro/mupen64plus-libretro-nx](https://github.com/libretro/mupen64plus-libretro-nx) | Nintendo 64 | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **Dolphin** | [source](source-vault/emulators/nintendo/dolphin-emu__dolphin/) | [dolphin-emu/dolphin](https://github.com/dolphin-emu/dolphin) | GameCube, Wii | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 100/100 |
| **PCSX-ReARMed libretro core** | [source](source-vault/emulator-cores/libretro/libretro__pcsx_rearmed/) | [libretro/pcsx_rearmed](https://github.com/libretro/pcsx_rearmed) | PlayStation 1 | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **Beetle PSX libretro core** | [source](source-vault/emulator-cores/libretro/libretro__beetle-psx-libretro/) | [libretro/beetle-psx-libretro](https://github.com/libretro/beetle-psx-libretro) | PlayStation 1 | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **MAME 2003-Plus libretro core** | [source](source-vault/emulator-cores/libretro/libretro__mame2003-plus-libretro/) | [libretro/mame2003-plus-libretro](https://github.com/libretro/mame2003-plus-libretro) | Arcade, MAME 0.78-era systems | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **FCEUX** | [source](source-vault/emulators/nintendo/TASEmulators__fceux/) | [TASEmulators/fceux](https://github.com/TASEmulators/fceux) | NES, Famicom | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **Snes9x** | [source](source-vault/emulators/nintendo/snes9xgit__snes9x/) | [snes9xgit/snes9x](https://github.com/snes9xgit/snes9x) | SNES, Super Famicom | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **Cemu** | [source](source-vault/emulators/nintendo/cemu-project__Cemu/) | [cemu-project/Cemu](https://github.com/cemu-project/Cemu) | Wii U | MPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **VCMI** | [source](source-vault/game-ports/pc-ports/vcmi__vcmi/) | [vcmi/vcmi](https://github.com/vcmi/vcmi) | PC, Linux, Windows, macOS, Android, iOS | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 95/100 |
| **DeSmuME libretro core** | [source](source-vault/emulator-cores/libretro/libretro__desmume/) | [libretro/desmume](https://github.com/libretro/desmume) | Nintendo DS | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **PicoDrive libretro core** | [source](source-vault/emulator-cores/libretro/libretro__picodrive/) | [libretro/picodrive](https://github.com/libretro/picodrive) | Sega Genesis / Mega Drive, Sega CD, Sega 32X | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **Beetle Saturn libretro core** | [source](source-vault/emulator-cores/libretro/libretro__beetle-saturn-libretro/) | [libretro/beetle-saturn-libretro](https://github.com/libretro/beetle-saturn-libretro) | Sega Saturn | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **libretro-common API libraries** | [source](source-vault/emulator-cores/libretro/libretro__libretro-common/) | [libretro/libretro-common](https://github.com/libretro/libretro-common) | Cross-platform | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **Mesen 2** | [source](source-vault/emulators/nintendo/SourMesen__Mesen2/) | [SourMesen/Mesen2](https://github.com/SourMesen/Mesen2) | NES, SNES, Game Boy, Game Boy Advance, PC Engine | GPL-3.0 | ARCHIVED_BUT_USABLE | NOT_PROBED | 91/100 |
| **ares** | [source](source-vault/emulators/nintendo/ares-emulator__ares/) | [ares-emulator/ares](https://github.com/ares-emulator/ares) | NES, SNES, Nintendo 64, Game Boy, Game Boy Advance, Sega Genesis, PlayStation 1 | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **Wine** | [source](source-vault/pc-compatibility/wine/wine-mirror__wine/) | [wine-mirror/wine](https://github.com/wine-mirror/wine) | Linux, macOS, Windows API compatibility | UNVERIFIED | SOURCE_ONLY | NOT_PROBED | 91/100 |
| **tModLoader** | [source](source-vault/modding/mod-loaders/tModLoader__tModLoader/) | [tModLoader/tModLoader](https://github.com/tModLoader/tModLoader) | Terraria, Windows, Linux, macOS | MIT | HEALTHY_VERIFIED | NOT_PROBED | 91/100 |
| **melonDS libretro core** | [source](source-vault/emulator-cores/libretro/libretro__melonDS/) | [libretro/melonDS](https://github.com/libretro/melonDS) | Nintendo DS | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **Snes9x libretro core** | [source](source-vault/emulator-cores/libretro/libretro__snes9x/) | [libretro/snes9x](https://github.com/libretro/snes9x) | SNES, Super Famicom | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **Beetle SuperGrafx libretro core** | [source](source-vault/emulator-cores/libretro/libretro__beetle-supergrafx-libretro/) | [libretro/beetle-supergrafx-libretro](https://github.com/libretro/beetle-supergrafx-libretro) | PC Engine, SuperGrafx | GPL-2.0 | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **bsnes** | [source](source-vault/emulators/nintendo/bsnes-emu__bsnes/) | [bsnes-emu/bsnes](https://github.com/bsnes-emu/bsnes) | SNES, Super Famicom | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **OpenMW** | [source](source-vault/game-engines/reimplementations/OpenMW__openmw/) | [OpenMW/openmw](https://github.com/OpenMW/openmw) | PC, Linux, Windows, macOS, Android | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **OpenRW** | [source](source-vault/game-ports/pc-ports/rwengine__openrw/) | [rwengine/openrw](https://github.com/rwengine/openrw) | PC, Linux, Windows, macOS | GPL-3.0 | EXPERIMENTAL | NOT_PROBED | 86/100 |
| **OpenTTD** | [source](source-vault/game-engines/reimplementations/OpenTTD__OpenTTD/) | [OpenTTD/OpenTTD](https://github.com/OpenTTD/OpenTTD) | PC, Linux, Windows, macOS | UNVERIFIED | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |
| **TES3MP** | [source](source-vault/modding/game-modifications/TES3MP__TES3MP/) | [TES3MP/TES3MP](https://github.com/TES3MP/TES3MP) | PC, OpenMW | GPL-3.0 | HEALTHY_VERIFIED | NOT_PROBED | 86/100 |


## Detailed capability evidence

| Project | Capability | Evidence file | Line | Matched keyword | Source excerpt |
| --- | --- | --- | --- | --- | --- |
| Arcade Learning Environment | Keyboard/mouse APIs | docs/wasm/example.html | 162 | keyboard | .keyboard-help { |
| Arcade Learning Environment | Keyboard/mouse APIs | src/ale/common/ScreenSDL.cpp | 202 | SDL_KEYDOWN | case SDL_KEYDOWN: |
| Arcade Learning Environment | Game state access | packages/wasm/ale.d.ts | 49 | savestate | saveState(): Uint8Array; |
| Arcade Learning Environment | Game state access | src/ale/emucore/Random.cxx | 194 | savestate | bool Random::saveState(Serializer& ser) { |
| Arcade Learning Environment | Save-state support | packages/wasm/ale.d.ts | 49 | savestate | saveState(): Uint8Array; |
| Arcade Learning Environment | Save-state support | src/ale/common/Constants.h | 66 | save_state | SAVE_STATE             = 43, |
| Arcade Learning Environment | Replay support | src/ale/vector/preprocessed_env.cpp | 153 | replay | // Replay a start state instead of re-emulating the ~68 bring-up frames: |
| Arcade Learning Environment | Replay support | src/ale/vector/preprocessed_env.hpp | 148 | replay | // Start states from this env's first resets, replayed on later ones (see |
| Arcade Learning Environment | Debugging APIs | src/ale/emucore/CartMC.cxx | 292 | debugger | // TODO: add support for debugger |
| Arcade Learning Environment | Debugging APIs | src/ale/emucore/TIA.cxx | 665 | debugger | // frame got finished or interrupted by the debugger hitting a break/trap. |
| Arcade Learning Environment | Multiplayer interfaces | docs/multi-agent-environments/list.html | 79 | coop | <a href="entombed_cooperative"> |
| Arcade Learning Environment | WebAssembly support | CMakeLists.txt | 31 | EMSCRIPTEN | # SDL is required for WASM (Emscripten provides SDL2 compatibility layer) |
| Arcade Learning Environment | WebAssembly support | cmake/custom-triplets/wasm32-emscripten.cmake | 6 | EMSCRIPTEN | set(VCPKG_CMAKE_SYSTEM_NAME Emscripten) |
| Arcade Learning Environment | Windows support | pyproject.toml | 94 | WIN32 | if.platform-system = "^win32" |
| Arcade Learning Environment | Windows support | src/ale/CMakeLists.txt | 106 | WIN32 | REGEX "os_dependent\/.*(Win32)\.(h\|h(xx)?\|h(pp)?\|c(xx)?\|c(pp)?)$" EXCLUDE) |
| Arcade Learning Environment | Linux support | cmake/custom-triplets/arm64-linux-mixed.cmake | 3 | linux | set(VCPKG_CMAKE_SYSTEM_NAME Linux) |
| Arcade Learning Environment | Linux support | cmake/custom-triplets/x64-linux-mixed.cmake | 3 | linux | set(VCPKG_CMAKE_SYSTEM_NAME Linux) |
| Arcade Learning Environment | macOS support | cmake/custom-triplets/arm64-osx-mixed.cmake | 6 | macOS | if(DEFINED ENV{MACOSX_DEPLOYMENT_TARGET}) |
| Arcade Learning Environment | macOS support | cmake/custom-triplets/universal2-osx-mixed.cmake | 6 | macOS | if(DEFINED ENV{MACOSX_DEPLOYMENT_TARGET}) |
| Arcade Learning Environment | iOS support | cmake/custom-triplets/x64-windows-mixed.cmake | 5 | ios | # It's only needed for cross-compilation scenarios |
| Arcade Learning Environment | iOS support | src/ale/ale_interface.cpp | 39 | ios | #include <iostream> |
| Arcade Learning Environment | Plugin architecture | src/ale/common/DynamicLoad.cpp | 19 | LoadLibrary | #define DynamicLoadLibrary(lib) \ |
| Arcade Learning Environment | Plugin architecture | src/ale/python/__init__.py | 24 | LoadLibrary | # The best approach seems to be using LoadLibraryEx with user defined search paths. |
| Arcade Learning Environment | Automation support | docs/conf.py | 66 | bot | autoclass_content = "both" |
| Arcade Learning Environment | Automation support | docs/environments/atari_57.html | 495 | bot | <a href="../robotank"> |
| Godot RL Agents | Keyboard/mouse APIs | examples/sb3_imitation.py | 239 | keyboard | except (KeyboardInterrupt, ConnectionError, ConnectionResetError): |
| Godot RL Agents | Keyboard/mouse APIs | examples/stable_baselines3_contrib_lstm/stable_baselines3_contrib_lstm_example.py | 259 | keyboard | except (KeyboardInterrupt, ConnectionError, ConnectionResetError): |
| Godot RL Agents | Save-state support | examples/clean_rl_gru_ppo/clean_rl_ppo_gru_discrete_actions_example.py | 167 | load_state | new_agent.load_state_dict(agent_state_dict) |
| Godot RL Agents | Windows support | godot_rl/core/godot_env.py | 111 | WIN32 | "win32": ".exe", |
| Godot RL Agents | Windows support | godot_rl/download_utils/download_godot_editor.py | 42 | WIN32 | elif platform == "win32" or platform == "win64": |
| Godot RL Agents | Linux support | godot_rl/core/godot_env.py | 108 | linux | "linux": ".x86_64", |
| Godot RL Agents | Linux support | godot_rl/download_utils/download_godot_editor.py | 29 | linux | LINUX_FILENAME = f"Godot_v{VERSION}-{NAME}_linux.x86_64.zip" |
| Godot RL Agents | macOS support | godot_rl/core/godot_env.py | 15 | macOS | from godot_rl.core.utils import ActionSpaceProcessor, convert_macos_path |
| Godot RL Agents | macOS support | godot_rl/core/utils.py | 16 | macOS | def convert_macos_path(env_path): |
| Godot RL Agents | Plugin architecture | examples/sb3_imitation.py | 145 | plugin | f"Loaded trajectories from {file_path}, found {len(data)} recorded trajectories (GDRL plugin records 1 " |
| Godot RL Agents | Plugin architecture | godot_rl/core/godot_env.py | 215 | plugin | # Kept for backward compatibility if the plugin doesn't send info. |
| Godot RL Agents | Headless mode | godot_rl/core/godot_env.py | 314 | headless | launch_cmd.append("--headless") |
| Godot RL Agents | Automation support | examples/sb3_imitation.py | 108 | bot | # and extension used for both |
| Godot RL Agents | Automation support | examples/stable_baselines3_example.py | 143 | bot | # and extension used for both |
| Gymnasium | Frame capture | gymnasium/envs/mujoco/mujoco_rendering.py | 306 | readPixels | mujoco.mjr_readPixels(rgb_arr, depth_arr, self.viewport, self.con) |
| Gymnasium | Screenshot APIs | gymnasium/envs/mujoco/mujoco_rendering.py | 546 | screenshot | # Capture screenshot |
| Gymnasium | Keyboard/mouse APIs | docs/_static/css/copybutton.css | 6 | mouse | /* Keep the native button discoverable without a mouse, including on touch. */ |
| Gymnasium | Keyboard/mouse APIs | gymnasium/envs/mujoco/mujoco_rendering.py | 442 | keyboard | 7. Poll events like mouse clicks or keyboard input. |
| Gymnasium | Save-state support | docs/tutorials/training_agents/frozenlake_q_learning.py | 54 | state_size | state_size: int  # Number of possible states |
| Gymnasium | Save-state support | docs/tutorials/training_agents/vector_a2c.py | 692 | load_state | agent.actor.load_state_dict(torch.load(actor_weights_path)) |
| Gymnasium | Replay support | gymnasium/core.py | 116 | replay | Users commonly keep the data from every timestep, most obviously in a replay or rollout buffer, so each |
| Gymnasium | Replay support | gymnasium/utils/passive_env_checker.py | 229 | replay | Users commonly keep the data from every timestep, most obviously in a replay or rollout buffer, |
| Gymnasium | Linux support | docs/tutorials/training_agents/frozenlake_q_learning.py | 465 | X11 | # \|States actions histogram 11x11 map\| \|Q-values 11x11 map\| |
| Gymnasium | iOS support | docs/tutorials/training_agents/action_masking_taxi.py | 284 | ios | # 4. **Practical applicability**: in real-world scenarios, action masking prevents agents from taking actions that |
| Gymnasium | Plugin architecture | gymnasium/__init__.py | 30 | plugin | # necessary for `envs.__init__` which registers all gymnasium environments and loads plugins |
| Gymnasium | Plugin architecture | gymnasium/envs/__init__.py | 1 | plugin | """Registers the internal gym envs then loads the env plugins for module using the entry point.""" |
| Gymnasium | Headless mode | tests/envs/test_rendering.py | 12 | headless | which is unnecessary and can fail in headless CI environments. |
| Gymnasium | Automation support | docs/_scripts/gen_envs_display.py | 26 | bot | "acrobot", |
| Gymnasium | Automation support | docs/_scripts/gen_gifs.py | 63 | bot | "Acrobot", |
| Malmo | Frame capture | Minecraft/src/main/java/com/microsoft/Malmo/MissionHandlers/ColourMapProducerImplementation.java | 24 | glReadPixels | import static org.lwjgl.opengl.GL11.glReadPixels; |
| Malmo | Frame capture | Minecraft/src/main/java/com/microsoft/Malmo/MissionHandlers/DepthProducerImplementation.java | 5 | glReadPixels | import static org.lwjgl.opengl.GL11.glReadPixels; |
| Malmo | Video output access | .travis/ci_macosx.sh | 11 | ffmpeg | brew install boost-python ffmpeg swig xerces-c doxygen |
| Malmo | Video output access | Malmo/src/PosixFrameWriter.cpp | 48 | ffmpeg | this->ffmpeg_path = search_path(); |
| Malmo | Keyboard/mouse APIs | Malmo/samples/Python_examples/ALE_HAC.py | 53 | keyboard | os.system('xset r off') # Nasty, but we need to turn off keyboard auto-repeat to track key states. |
| Malmo | Keyboard/mouse APIs | Malmo/samples/Python_examples/CMakeLists.txt | 38 | mouse | mouse_steering_test.py |
| Malmo | Replay support | Malmo/samples/Python_examples/build_test.py | 262 | replay | self.replay_mask = [] |
| Malmo | Replay support | Minecraft/src/main/java/com/microsoft/Malmo/MissionHandlers/BuildBattleDecoratorImplementation.java | 121 | replay | updateAndScorePlayerVolume(world, false); |
| Malmo | Multiplayer interfaces | Minecraft/src/main/java/com/microsoft/Malmo/Client/ClientStateMachine.java | 44 | multiplayer | import net.minecraft.client.multiplayer.WorldClient; |
| Malmo | Multiplayer interfaces | Minecraft/src/main/java/com/microsoft/Malmo/Utils/TextureHelper.java | 31 | multiplayer | import net.minecraft.client.multiplayer.WorldClient; |
| Malmo | Windows support | CMakeLists.txt | 217 | _WIN32 | set( CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -D_WIN32_WINNT=0x0501" ) |
| Malmo | Windows support | Malmo/samples/CSharp_examples/CMakeLists.txt | 28 | WIN32 | if( WIN32 ) |
| Malmo | Linux support | .travis/ci_ubuntu14.04.sh | 36 | linux | wget http://www.codesynthesis.com/download/xsd/4.0/linux-gnu/x86_64/xsd_4.0.0-1_amd64.deb |
| Malmo | Linux support | CMakeLists.txt | 146 | pthread | set(CMAKE_THREAD_PREFER_PTHREAD TRUE) |
| Malmo | macOS support | .travis/ci_macosx.sh | 5 | macOS | # This script is used for our continuous integration tests and installs from scratch on MacOSX. |
| Malmo | macOS support | CMakeLists.txt | 232 | macOS | set( CMAKE_MACOSX_RPATH ON ) |
| Malmo | iOS support | CMakeLists.txt | 141 | ios | find_package( Boost COMPONENTS chrono date_time filesystem iostreams program_options ${BOOST_PYTHON_NAME} regex system thread REQUIRED ) |
| Malmo | iOS support | Malmo/samples/Cpp_examples/run_mission.cpp | 28 | ios | #include <iostream> |
| Malmo | Plugin architecture | Malmo/samples/Java_examples/JavaExamples_run_mission.java | 33 | LoadLibrary | System.loadLibrary("MalmoJava"); // attempts to load MalmoJava.dll (on Windows) or libMalmoJava.so (on Linux) |
| Malmo | Plugin architecture | Malmo/samples/Python_examples/overclock_test.py | 194 | plugin | print("\t\t-Dfml.coreMods.load=com.microsoft.Malmo.OverclockingPlugin") |
| Malmo | Headless mode | Malmo/src/WindowsFrameWriter.cpp | 186 | no_window | CREATE_NO_WINDOW, // creation flags |
| Malmo | Headless mode | scripts/malmo_build.sh | 175 | headless | # Extra dependency needed for running headless: |
| Malmo | Automation support | .travis/ci_macosx.sh | 14 | bot | # mono and CodeSynthesis XSD both contain 'xsd' executables and we want the CodeSynthesis |
| Malmo | Automation support | Malmo/samples/Python_examples/agent_visibility_test.py | 294 | bot | # (At the moment all background pixels have both red and green values set to 255, so all we need to do is remove |
| MineDojo | Frame capture | minedojo/sim/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/MissionHandlers/ColourMapProducerImplementation.java | 24 | glReadPixels | import static org.lwjgl.opengl.GL11.glReadPixels; |
| MineDojo | Frame capture | minedojo/sim/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/MissionHandlers/DepthProducerImplementation.java | 5 | glReadPixels | import static org.lwjgl.opengl.GL11.glReadPixels; |
| MineDojo | Screenshot APIs | minedojo/data/wiki_dataset.py | 32 | screenshot | dict_keys(['metadata', 'tables', 'images', 'sprites', 'texts', 'screenshot']) |
| MineDojo | Screenshot APIs | minedojo/sim/mc_meta/mc.py | 474 | screenshot | # '60': 'screenshot', |
| MineDojo | Keyboard/mouse APIs | minedojo/sim/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/Client/ClientStateMachine.java | 1931 | mouse | // Make sure we have mouse control: |
| MineDojo | Keyboard/mouse APIs | minedojo/sim/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/Client/FakeKeyboard.java | 8 | keyboard | public class FakeKeyboard { |
| MineDojo | Replay support | minedojo/sim/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/MissionHandlers/BuildBattleDecoratorImplementation.java | 121 | replay | updateAndScorePlayerVolume(world, false); |
| MineDojo | Replay support | minedojo/sim/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/Utils/CraftingHelper.java | 414 | replay | net.minecraftforge.fml.common.FMLCommonHandler.instance().firePlayerCraftingEvent(player, stack, craftMatrix); |
| MineDojo | Debugging APIs | minedojo/sim/bridge/mc_instance/instance.py | 320 | debugger | attached debugger. |
| MineDojo | Debugging APIs | minedojo/sim/bridge/mc_instance/manager.py | 226 | debugger | with an attached debugger. The port is set in the instance, so that other instances can |
| MineDojo | Multiplayer interfaces | minedojo/sim/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/Client/ClientStateMachine.java | 44 | multiplayer | import net.minecraft.client.multiplayer.ThreadLanServerPing; |
| MineDojo | Multiplayer interfaces | minedojo/sim/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/Client/MalmoEnvServer.java | 31 | multiplayer | import net.minecraft.client.multiplayer.ServerData; |
| MineDojo | Windows support | minedojo/sim/Malmo/Minecraft/CMakeLists.txt | 20 | MSVC | if( MSVC ) |
| MineDojo | Linux support | minedojo/sim/Malmo/doc/CMakeLists.txt | 24 | linux | install_linux.md |
| MineDojo | Linux support | minedojo/sim/bridge/mc_instance/instance.py | 389 | linux | if "linux" in str(sys.platform) or sys.platform == "darwin" |
| MineDojo | macOS support | minedojo/sim/Malmo/Minecraft/launch_minecraft_in_background.py | 80 | darwin | elif sys.platform == "darwin": |
| MineDojo | macOS support | minedojo/sim/Malmo/doc/CMakeLists.txt | 25 | macOS | install_macosx.md |
| MineDojo | iOS support | minedojo/sim/handlers/agent/actions/keyboard.py | 147 | ios | #         """Combines the keymaps from both dealios. |
| MineDojo | Plugin architecture | minedojo/sim/Malmo/Minecraft/build.gradle | 39 | plugin | plugins { |
| MineDojo | Plugin architecture | minedojo/sim/Malmo/Minecraft/launchClient.sh | 121 | plugin | cmd="java -Dfml.coreMods.load=com.microsoft.Malmo.OverclockingPlugin -Xmx2G -Dfile.encoding=UTF-8 -Duser.country=US -Duser.language=en -Duser.variant -jar ../build/libs/MalmoMod-0… |
| MineDojo | Headless mode | minedojo/sim/Malmo/Minecraft/launchClient.sh | 125 | headless | if [ "$MINEDOJO_HEADLESS" == "1" ]; then |
| MineDojo | Automation support | minedojo/sim/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/Client/ClientStateMachine.java | 1589 | bot | // We need to make sure that both the client and server have paused, |
| MineDojo | Automation support | minedojo/sim/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/MissionHandlers/AbsoluteMovementCommandsImplementation.java | 90 | bot | Event event = new CommandForWheeledRobotNavigationImplementation.ResetPitchAndYawEvent(this.setYaw, this.rotationYaw, this.setPitch, this.rotationPitch); |
| MineRL | Frame capture | minerl/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/MissionHandlers/ColourMapProducerImplementation.java | 24 | glReadPixels | import static org.lwjgl.opengl.GL11.glReadPixels; |
| MineRL | Frame capture | minerl/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/MissionHandlers/DepthProducerImplementation.java | 5 | glReadPixels | import static org.lwjgl.opengl.GL11.glReadPixels; |
| MineRL | Screenshot APIs | minerl/herobraine/hero/mc.py | 485 | screenshot | # '60': 'screenshot', |
| MineRL | Screenshot APIs | scripts/env_pics.py | 2 | screenshot | Sanity check script that makes screenshots for every BASALT env and for several seeds. |
| MineRL | Keyboard/mouse APIs | minerl/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/Client/ClientStateMachine.java | 1897 | mouse | // Make sure we have mouse control: |
| MineRL | Keyboard/mouse APIs | minerl/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/Client/FakeKeyboard.java | 8 | keyboard | public class FakeKeyboard { |
| MineRL | Replay support | minerl/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/MissionHandlers/BuildBattleDecoratorImplementation.java | 121 | replay | updateAndScorePlayerVolume(world, false); |
| MineRL | Replay support | minerl/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/Utils/CraftingHelper.java | 416 | replay | net.minecraftforge.fml.common.FMLCommonHandler.instance().firePlayerCraftingEvent(player, stack, craftMatrix); |
| MineRL | Multiplayer interfaces | minerl/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/Client/ClientStateMachine.java | 43 | multiplayer | import net.minecraft.client.multiplayer.ThreadLanServerPing; |
| MineRL | Multiplayer interfaces | minerl/Malmo/Minecraft/src/main/java/com/microsoft/Malmo/Client/MalmoEnvServer.java | 31 | multiplayer | import net.minecraft.client.multiplayer.ServerData; |
| MineRL | Windows support | minerl/Malmo/Minecraft/CMakeLists.txt | 20 | MSVC | if( MSVC ) |
| MineRL | Linux support | minerl/Malmo/Minecraft/launchClient.sh | 118 | linux | if [ $(uname) == 'Linux' ]; then |
| MineRL | Linux support | minerl/Malmo/doc/CMakeLists.txt | 24 | linux | install_linux.md |
| MineRL | macOS support | minerl/Malmo/Minecraft/launch_minecraft_in_background.py | 63 | darwin | elif sys.platform == 'darwin': |
| MineRL | macOS support | minerl/Malmo/doc/CMakeLists.txt | 25 | macOS | install_macosx.md |
| MineRL | iOS support | minerl/herobraine/hero/handlers/agent/actions/keyboard.py | 144 | ios | #         """Combines the keymaps from both dealios. |
| MineRL | Plugin architecture | minerl/Malmo/Minecraft/build.gradle | 27 | plugin | plugins { |
| MineRL | Plugin architecture | minerl/Malmo/Minecraft/launchClient.sh | 113 | plugin | cmd="java -Dfml.coreMods.load=com.microsoft.Malmo.OverclockingPlugin -Xmx2G -Dfile.encoding=UTF-8 -Duser.country=US -Duser.language=en -Duser.variant -jar ../build/libs/MalmoMod-0… |
| MineRL | Automation support | docs/source/_static/custom.css | 5 | bot | margin-bottom: 24px; |
| MineRL | Automation support | docs/source/conf.py | 69 | bot | # 'prev_next_buttons_location': 'bottom', |
| MiniGrid | Keyboard/mouse APIs | tests/test_scripts.py | 43 | keyboard | class FakeRandomKeyboardEvent: |
| MiniGrid | iOS support | minigrid/envs/babyai/core/roomgrid_level.py | 182 | ios | # TODO: either relax this a bit or make the bot handle this super corner-y scenarios |
| MiniGrid | iOS support | minigrid/envs/doorkey.py | 16 | ios | useful to experiment with curiosity or curriculum learning. |
| MiniGrid | Automation support | docs/_scripts/gen_policy_gifs.py | 171 | bot | # The agent looks up from the bottom center of its partial view. |
| MiniGrid | Automation support | docs/conf.py | 92 | bot | # Files copied verbatim to the build root (robots.txt, llms.txt) |
| NetHack Learning Environment | Screenshot APIs | win/win32/mhmain.c | 36 | screenshot | static char *nh_compose_ascii_screenshot(); |
| NetHack Learning Environment | Input injection | win/win32/mhmain.c | 803 | sendInput | SendInput(i_pos, input, sizeof(input[0])); |
| NetHack Learning Environment | Keyboard/mouse APIs | include/extern.h | 1151 | mouse | E void FDECL(lock_mouse_cursor, (Boolean)); |
| NetHack Learning Environment | Keyboard/mouse APIs | include/flag.h | 417 | keyboard | boolean wc2_softkeyboard;   /* use software keyboard */ |
| NetHack Learning Environment | Game state access | include/extern.h | 2218 | savestate | E void NDECL(savestateinlock); |
| NetHack Learning Environment | Game state access | src/do.c | 1200 | savestate | savestateinlock(); |
| NetHack Learning Environment | Save-state support | include/extern.h | 2218 | savestate | E void NDECL(savestateinlock); |
| NetHack Learning Environment | Save-state support | include/nleobs.h | 7 | state_size | #define NLE_PROGRAM_STATE_SIZE 6 |
| NetHack Learning Environment | Replay support | src/cmd.c | 324 | replay | * replaying a previous command. |
| NetHack Learning Environment | Replay support | util/makedefs.c | 377 | movie | that 1984 movie; some attribute it to Confucius */ |
| NetHack Learning Environment | Debugging APIs | include/macwin.h | 71 | debugger | Bitfield(hasDebugger, 1); |
| NetHack Learning Environment | Debugging APIs | include/sp_lev.h | 481 | breakpoint | struct opvar *breakpoint; |
| NetHack Learning Environment | Multiplayer interfaces | include/patchlevel.h | 194 | coop | *  message recall window extensions (by Christian Cooper) |
| NetHack Learning Environment | Multiplayer interfaces | src/mhitu.c | 1520 | coop | verbalize("Doc, I can't help you unless you cooperate."); |
| NetHack Learning Environment | WebAssembly support | third_party/pybind11/tools/FindPythonLibsNew.cmake | 184 | EMSCRIPTEN | # This should be skipped for (non-Apple) cross-compiles (like EMSCRIPTEN) |
| NetHack Learning Environment | Android support | third_party/deboost.context/CMakeLists.txt | 30 | android | elseif (ANDROID) |
| NetHack Learning Environment | Android support | third_party/deboost.context/cmake/ios.toolchain.cmake | 92 | android | #   iOS environment.  Thanks to the android-cmake project for providing the |
| NetHack Learning Environment | Windows support | CMakeLists.txt | 22 | MSVC | if(MSVC) |
| NetHack Learning Environment | Windows support | DEVEL/gitinfo.pl | 19 | WIN32 | if($^O eq "MSWin32"){ |
| NetHack Learning Environment | Linux support | include/config.h | 51 | X11 | /* #define X11_GRAPHICS */   /* X11 interface */ |
| NetHack Learning Environment | Linux support | include/config1.h | 140 | __linux__ | #if defined(__linux__) && defined(__GNUC__) && !defined(_GNU_SOURCE) |
| NetHack Learning Environment | macOS support | include/config.h | 16 | macOS | *              MacOSX uses the UNIX configuration, not the old MAC one. |
| NetHack Learning Environment | macOS support | include/config1.h | 36 | __APPLE__ | #if defined(__APPLE__) && defined(__MACH__) |
| NetHack Learning Environment | iOS support | CMakeLists.txt | 10 | Xcode | set(CMAKE_XCODE_ATTRIBUTE_DEBUG_INFORMATION_FORMAT "dwarf-with-dsym") |
| NetHack Learning Environment | iOS support | include/def_os2.h | 48 | ios | #define VioSetCurPos VIO16SETCURPOS |
| NetHack Learning Environment | Plugin architecture | CMakeLists.txt | 125 | dlopen | # dlopen wrapper library |
| NetHack Learning Environment | Plugin architecture | include/nledl.h | 2 | dlopen | * Wrapper for dlopen. |
| NetHack Learning Environment | Headless mode | src/mondata.c | 370 | headless | constriction of the arteries in the neck, so all headless |
| NetHack Learning Environment | Headless mode | src/uhitm.c | 506 | headless | /* could be headless monster or worm tail */ |
| NetHack Learning Environment | Automation support | include/botl.h | 1 | bot | /* NetHack 3.6  botl.h  $NHDT-Date: 1554591222 2019/04/06 22:53:42 $  $NHDT-Branch: NetHack-3.6.2-beta01 $:$NHDT-Revision: 1.24 $ */ |
| NetHack Learning Environment | Automation support | include/config.h | 318 | bot | /* # define INTERNAL_COMP */ /* defines both ZEROCOMP and RLECOMP */ |
| OpenAI Gym | Frame capture | gym/envs/mujoco/mujoco_rendering.py | 126 | readPixels | mujoco.mjr_readPixels(rgb_arr, depth_arr, rect, self.con) |
| OpenAI Gym | Screenshot APIs | gym/envs/mujoco/mujoco_rendering.py | 331 | screenshot | # Capture screenshot |
| OpenAI Gym | Keyboard/mouse APIs | gym/envs/box2d/lunar_lander.py | 94 | keyboard | <!-- python examples/agents/keyboard_agent.py LunarLander-v2 --> |
| OpenAI Gym | Keyboard/mouse APIs | gym/envs/mujoco/mujoco_rendering.py | 269 | mouse | self._last_mouse_x = 0 |
| OpenAI Gym | Replay support | gym/utils/save_video.py | 9 | movie | from moviepy.video.io.ImageSequenceClip import ImageSequenceClip |
| OpenAI Gym | Replay support | gym/wrappers/monitoring/video_recorder.py | 12 | movie | """VideoRecorder renders a nice movie of a rollout, frame by frame. |
| OpenAI Gym | Linux support | gym/__init__.py | 24 | linux | # Initializing pygame initializes audio connections through SDL. SDL uses alsa by default on all Linux systems |
| OpenAI Gym | Plugin architecture | gym/envs/__init__.py | 1 | plugin | from gym.envs.registration import load_env_plugins as _load_env_plugins |
| OpenAI Gym | Plugin architecture | gym/envs/registration.py | 266 | plugin | def load_env_plugins(entry_point: str = "gym.envs") -> None: |
| OpenAI Gym | Automation support | gym/envs/__init__.py | 46 | bot | id="Acrobot-v1", |
| OpenAI Gym | Automation support | gym/envs/box2d/bipedal_walker.py | 104 | bot | This is a simple 4-joint walker robot environment. |
| OpenAI Retro | Frame capture | cores/gba/include/mgba-util/png-io.h | 44 | readPixels | bool PNGReadPixels(png_structp png, png_infop info, void* pixels, unsigned width, unsigned height, unsigned stride); |
| OpenAI Retro | Frame capture | cores/gba/src/core/serialize.c | 282 | readPixels | success = success && PNGReadPixels(png, info, pixels, width, height, width); |
| OpenAI Retro | Screenshot APIs | cores/gba/CMakeLists.txt | 1005 | screenshot | message(STATUS "	Screenshot/advanced savestate support: ${USE_PNG}") |
| OpenAI Retro | Screenshot APIs | cores/gba/include/mgba/core/config.h | 52 | screenshot | char* screenshotPath; |
| OpenAI Retro | Video output access | cores/gba/.travis-deps.sh | 13 | libavformat | libavutil-dev libavformat-dev libavresample-dev libswscale-dev |
| OpenAI Retro | Video output access | cores/gba/CMakeLists.txt | 425 | libavformat | find_feature(USE_FFMPEG "libavcodec;libavformat;libavresample;libavutil;libswscale") |
| OpenAI Retro | Input injection | cores/atari2600/libretro.cxx | 123 | retro_set_controller_port_device | void retro_set_controller_port_device(unsigned port, unsigned device) |
| OpenAI Retro | Input injection | cores/atari2600/libretro.h | 828 | retro_set_controller_port_device | * retro_set_controller_port_device(). |
| OpenAI Retro | Controller APIs | cores/atari2600/stella/src/emucore/Genesis.cxx | 48 | gamepad | // Analog pin 5 corresponds to button 'C' on the gamepad, and corresponds |
| OpenAI Retro | Controller APIs | cores/gba/src/platform/qt/CMakeLists.txt | 86 | gamepad | GamepadAxisEvent.cpp |
| OpenAI Retro | Keyboard/mouse APIs | cores/atari2600/libretro.h | 90 | keyboard | * such as a joypad (with/without analog), mouse, keyboard, lightgun |
| OpenAI Retro | Keyboard/mouse APIs | cores/atari2600/stella/src/common/MouseControl.cxx | 17 | mouse | // $Id: MouseControl.cxx 2838 2014-01-17 23:34:03Z stephena $ |
| OpenAI Retro | Memory inspection | cores/gba/src/debugger/gdb-stub.c | 279 | readMemory | static void _readMemory(struct GDBStub* stub, const char* message) { |
| OpenAI Retro | Memory inspection | cores/gba/src/third-party/libpng/contrib/libtests/pngvalid.c | 688 | read_memory | store_pool         read_memory_pool; |
| OpenAI Retro | Game state access | cores/atari2600/libretro.cxx | 129 | retro_serialize | size_t retro_serialize_size(void) |
| OpenAI Retro | Game state access | cores/atari2600/libretro.h | 987 | retro_serialize | * supported. retro_serialize() will initially fail; retro_unserialize() |
| OpenAI Retro | Save-state support | cores/atari2600/libretro.cxx | 132 | savestate | if(!stateManager.saveState(state)) |
| OpenAI Retro | Save-state support | cores/atari2600/libretro.h | 1245 | savestate | * (e.g. savestates), it should use the path for the first ROM to do so. */ |
| OpenAI Retro | Replay support | CMakeLists.txt | 226 | movie | src/movie.cpp |
| OpenAI Retro | Replay support | cores/atari2600/stella/src/emucore/StateManager.cxx | 34 | movie | #define MOVIE_HEADER "03030000movie" |
| OpenAI Retro | Scripting interfaces | cores/gba/CMakeLists.txt | 32 | scripting | set(ENABLE_SCRIPTING ON CACHE BOOL "Whether or not to enable scripting support") |
| OpenAI Retro | Scripting interfaces | cores/gba/include/mgba/core/scripting.h | 6 | scripting | #ifndef M_SCRIPTING_H |
| OpenAI Retro | Debugging APIs | cores/atari2600/stella/src/debugger/CartDebug.cxx | 27 | debugger | #include "Debugger.hxx" |
| OpenAI Retro | Debugging APIs | cores/atari2600/stella/src/debugger/CpuDebug.cxx | 24 | debugger | #include "Debugger.hxx" |
| OpenAI Retro | Multiplayer interfaces | cores/atari2600/libretro.h | 983 | netplay | * implement frame-sensitive frontend features such as netplay or |
| OpenAI Retro | Multiplayer interfaces | cores/gb/libgambatte/libretro/libretro.h | 619 | coop | * Mostly useful in cooperation with SET_SUPPORT_NO_GAME as assets can |
| OpenAI Retro | WebAssembly support | cores/atari2600/Makefile | 273 | EMSCRIPTEN | # emscripten |
| OpenAI Retro | WebAssembly support | cores/pce/Makefile | 210 | EMSCRIPTEN | # Emscripten |
| OpenAI Retro | Android support | cores/gb/libgambatte/libretro/jni/Android.mk | 10 | android | LOCAL_CXXFLAGS += -DANDROID_ARM |
| OpenAI Retro | Android support | cores/gba/src/third-party/libpng/contrib/arm-neon/android-ndk.c | 1 | android | /* contrib/arm-neon/android-ndk.c |
| OpenAI Retro | Windows support | CMakeLists.txt | 37 | WIN32 | if(WIN32 OR BUILD_MANYLINUX) |
| OpenAI Retro | Windows support | cores/atari2600/Makefile | 113 | WIN32 | CC = $(CELL_SDK)/host-win32/ppu/bin/ppu-lv2-gcc.exe |
| OpenAI Retro | Linux support | CMakeLists.txt | 29 | linux | option(BUILD_MANYLINUX "Should use static libraries compatible with manylinux1" OFF) |
| OpenAI Retro | Linux support | cores/atari2600/Makefile | 161 | __linux__ | DEFINES := -DSWITCH=1 -U__linux__ -U__linux -DRARCH_INTERNAL |
| OpenAI Retro | macOS support | CMakeLists.txt | 18 | macOS | set(CMAKE_MACOSX_DEPLOYMENT_TARGET 10.7) |
| OpenAI Retro | macOS support | cores/atari2600/Makefile | 68 | macOS | fpic += -mmacosx-version-min=10.1 |
| OpenAI Retro | iOS support | cores/atari2600/Makefile | 77 | Xcode | IOSSDK := $(shell xcodebuild -version -sdk iphoneos Path) |
| OpenAI Retro | iOS support | cores/atari2600/libretro.h | 505 | ios | * content such as BIOSes, configuration data, etc. |
| OpenAI Retro | Plugin architecture | cores/atari2600/Makefile | 253 | plugin | -flto=4 -fwhole-program -fuse-linker-plugin \ |
| OpenAI Retro | Plugin architecture | cores/atari2600/libretro.h | 1265 | dlsym | * libretro entry points (static linking or dlsym). |
| OpenAI Retro | Headless mode | cores/gba/src/third-party/lzma/Compiler.h | 10 | no_window | #define RPC_NO_WINDOWS_H |
| OpenAI Retro | Headless mode | cores/gba/src/third-party/zlib/contrib/amd64/amd64-match.S | 187 | headless | jl	LookaheadLess |
| OpenAI Retro | Automation support | cores/atari2600/libretro-common/include/compat/msvc.h | 56 | bot | #undef UNICODE /* Do not bother with UNICODE at this time. */ |
| OpenAI Retro | Automation support | cores/atari2600/libretro.h | 150 | bot | * and 0x7fff corresponds to the far right/bottom of the screen. |
| PettingZoo | Video output access | docs/_scripts/generate_gif_image.py | 53 | ffmpeg | ffmpeg_command = ["convert", f"frames/{name}/*.png", f"gifs/{name}.gif"] |
| PettingZoo | Keyboard/mouse APIs | docs/_static/css/copybutton.css | 6 | mouse | /* Keep the native button discoverable without a mouse, including on touch. */ |
| PettingZoo | Keyboard/mouse APIs | pettingzoo/butterfly/cooperative_pong/manual_policy.py | 53 | keyboard | This will move the paddle based on keyboard input. |
| PettingZoo | Game state access | pettingzoo/classic/hanabi/hanabi.py | 497 | game_state | if not hasattr(self.hanabi_env, "game_state"): |
| PettingZoo | Game state access | pettingzoo/classic/hanabi/rendering.py | 4 | game_state | ``pyspiel`` state (``str(game_state)``), whose format is defined by the Hanabi |
| PettingZoo | Save-state support | tutorials/AgileRL/agilerl_dqn_curriculum.py | 677 | load_state | opp.actor.load_state_dict(pop[0].actor.state_dict()) |
| PettingZoo | Save-state support | tutorials/Tianshou/3_cli_and_logging.py | 129 | load_state | agent_learn.load_state_dict(torch.load(args.resume_path)) |
| PettingZoo | Replay support | pettingzoo/classic/go/go_base.py | 89 | replay | def replay_position(position, result): |
| PettingZoo | Replay support | pettingzoo/utils/wrappers/frame_skip.py | 26 | replay | When an agent acts, its action is replayed on the agent's next |
| PettingZoo | Multiplayer interfaces | docs/_scripts/gen_envs_display.py | 12 | coop | "entombed_cooperative", |
| PettingZoo | Multiplayer interfaces | pettingzoo/atari/all_modules.py | 8 | coop | entombed_cooperative_v3, |
| PettingZoo | Linux support | pettingzoo/__init__.py | 27 | linux | # Initializing pygame initializes audio connections through SDL. SDL uses alsa by default on all Linux systems |
| PettingZoo | Linux support | pettingzoo/butterfly/knights_archers_zombies/knights_archers_zombies.py | 113 | X11 | As a result, setting `obs_method='vector-masked'` results in the observation being a (N+1)x11 vector. |
| PettingZoo | Headless mode | pettingzoo/classic/hanabi/rendering.py | 164 | headless | # convert_alpha() needs a video mode; skip it for headless |
| PettingZoo | Automation support | docs/code_examples/aec_rps.py | 221 | bot | # no rewards are allocated until both players give an action |
| PettingZoo | Automation support | docs/conf.py | 72 | bot | autoclass_content = "both" |
| SerpentAI | Video output access | serpent/machine_learning/object_recognition/object_recognizers/luminoth_object_recognizer.py | 82 | ffmpeg | # Attempt to make a video if FFMPEG is in PATH |
| SerpentAI | Input injection | serpent/input_controllers/native_win32_input_controller.py | 242 | sendInput | ctypes.windll.user32.SendInput(1, ctypes.pointer(x), ctypes.sizeof(x)) |
| SerpentAI | Keyboard/mouse APIs | serpent/dashboard/cefbrowser/cefbrowser.py | 32 | keyboard | from .cefkeyboard import CEFKeyboardManager |
| SerpentAI | Keyboard/mouse APIs | serpent/dashboard/cefbrowser/cefkeyboard.py | 4 | keyboard | Cef Keyboard Manager. |
| SerpentAI | Game state access | serpent/environment.py | 20 | game_state | self.game_state = dict() |
| SerpentAI | Save-state support | serpent/machine_learning/reinforcement_learning/agents/ppo_agent.py | 130 | state_size | self.actor_critic.state_size |
| SerpentAI | Save-state support | serpent/machine_learning/reinforcement_learning/ppo/cnn_base.py | 57 | state_size | def state_size(self): |
| SerpentAI | Replay support | serpent/game_agent.py | 453 | record_input | input_recorder_command = "serpent record_inputs" |
| SerpentAI | Replay support | serpent/machine_learning/reinforcement_learning/agents/rainbow_dqn_agent.py | 30 | replay | from serpent.machine_learning.reinforcement_learning.rainbow_dqn.replay_memory import ReplayMemory |
| SerpentAI | Debugging APIs | serpent/game_agent.py | 34 | debugger | from serpent.visual_debugger.visual_debugger import VisualDebugger |
| SerpentAI | Debugging APIs | serpent/game_frame_buffer.py | 1 | debugger | from serpent.visual_debugger.visual_debugger import VisualDebugger |
| SerpentAI | Windows support | pyproject.toml | 73 | WIN32 | { url = "https://download.pytorch.org/whl/cu101/torch-1.5.0%2Bcu101-cp38-cp38-win_amd64.whl", markers = "sys_platform == 'win32'" }, |
| SerpentAI | Windows support | serpent/dashboard/dashboard_app.py | 6 | WIN32 | import win32api |
| SerpentAI | Linux support | cli.py | 18 | linux | is_linux, |
| SerpentAI | Linux support | pyproject.toml | 74 | linux | { url = "https://download.pytorch.org/whl/cu101/torch-1.5.0%2Bcu101-cp38-cp38-linux_x86_64.whl", markers = "sys_platform == 'linux'" }, |
| SerpentAI | iOS support | serpent/environment.py | 200 | ios | coordinates = self.input_controller.ratios_to_coordinates(value, screen_region=screen_region) |
| SerpentAI | iOS support | serpent/input_controller.py | 206 | ios | def ratios_to_coordinates(self, ratios, screen_region=None): |
| SerpentAI | Plugin architecture | cli.py | 62 | plugin | data_path.joinpath("plugins/games").mkdir(parents=True, exist_ok=True) |
| SerpentAI | Plugin architecture | pyproject.toml | 32 | plugin | "serpent/templates/SerpentGameAgentPlugin/plugin.py", |
| SerpentAI | Automation support | pyproject.toml | 4 | bot | description = "Game Agent Development Kit. Helping you create AIs / Bots that learn to play any game you own!" |
| SerpentAI | Automation support | tests/unit/test_random_agent.py | 55 | bot | def test_random_agent_should_generate_valid_actions_for_both_input_control_types(self): |
| Stable-Baselines3 | Video output access | pyproject.toml | 69 | ffmpeg | # Require ffmpeg |
| Stable-Baselines3 | Video output access | stable_baselines3/common/vec_env/vec_video_recorder.py | 16 | ffmpeg | It requires ffmpeg or avconv to be installed on the machine. |
| Stable-Baselines3 | Keyboard/mouse APIs | stable_baselines3/common/vec_env/subproc_vec_env.py | 75 | keyboard | except KeyboardInterrupt: |
| Stable-Baselines3 | Save-state support | stable_baselines3/common/base_class.py | 630 | load_state | attr.load_state_dict(params[name])  # type: ignore[arg-type] |
| Stable-Baselines3 | Save-state support | stable_baselines3/common/policies.py | 187 | load_state | model.load_state_dict(saved_variables["state_dict"]) |
| Stable-Baselines3 | Replay support | setup.py | 117 | replay | # Checking memory taken by replay buffer |
| Stable-Baselines3 | Replay support | stable_baselines3/__init__.py | 7 | replay | from stable_baselines3.her.her_replay_buffer import HerReplayBuffer |
| Stable-Baselines3 | Headless mode | Dockerfile | 21 | headless | # Use headless version for docker |
| Stable-Baselines3 | Headless mode | stable_baselines3/common/env_checker.py | 449 | headless | :param headless: Whether to disable render modes |
| Stable-Baselines3 | Automation support | stable_baselines3/common/buffers.py | 204 | bot | # there is a bug if both optimize_memory_usage and handle_timeout_termination are true |
| Stable-Baselines3 | Automation support | stable_baselines3/common/envs/bit_flipping_env.py | 121 | bot | raise ValueError("Cannot use both discrete and image observation spaces") |
| Unity ML-Agents | Frame capture | com.unity.ml-agents/Runtime/Sensors/CameraSensor.cs | 161 | readPixels | texture2D.ReadPixels(new Rect(0, 0, texture2D.width, texture2D.height), 0, 0); |
| Unity ML-Agents | Frame capture | com.unity.ml-agents/Runtime/Sensors/RenderTextureSensor.cs | 114 | readPixels | texture2D.ReadPixels(new Rect(0, 0, texture2D.width, texture2D.height), 0, 0); |
| Unity ML-Agents | Controller APIs | Project/Assets/ML-Agents/Examples/DungeonEscape/Scripts/PushAgentEscape.cs | 13 | GameController | private DungeonEscapeEnvController m_GameController; |
| Unity ML-Agents | Controller APIs | Project/Assets/ML-Agents/Examples/PushBlockWithInput/Scripts/PushBlockActions.cs | 118 | gamepad | ""name"": ""gamepad_move"", |
| Unity ML-Agents | Keyboard/mouse APIs | Project/Assets/ML-Agents/Examples/PushBlockWithInput/Scripts/PushBlockActions.cs | 134 | keyboard | ""groups"": ""Keyboard"", |
| Unity ML-Agents | Keyboard/mouse APIs | Project/Assets/ML-Agents/Examples/SharedAssets/Scripts/FlyCamera.cs | 56 | keyboard | // Keyboard commands |
| Unity ML-Agents | Save-state support | ml-agents/mlagents/trainers/learn.py | 161 | save_state | GlobalTrainingStatus.save_state(os.path.join(output_dir, TRAINING_STATUS_FILE_NAME)) |
| Unity ML-Agents | Save-state support | ml-agents/mlagents/trainers/model_saver/torch_model_saver.py | 102 | load_state | missing_keys, unexpected_keys = mod.load_state_dict( |
| Unity ML-Agents | Replay support | ml-agents/mlagents/trainers/sac/optimizer_torch.py | 35 | replay | save_replay_buffer: bool = False |
| Unity ML-Agents | Replay support | ml-agents/mlagents/trainers/sac/trainer.py | 83 | replay | self.checkpoint_replay_buffer = self.hyperparameters.save_replay_buffer |
| Unity ML-Agents | Scripting interfaces | com.unity.ml-agents/Editor/Input/InputActuatorComponentEditor.cs | 8 | scripting | [UnityEngine.Scripting.APIUpdating.MovedFrom("Unity.MLAgents.Extensions.Editor.Input")] |
| Unity ML-Agents | Scripting interfaces | com.unity.ml-agents/Editor/RigidBodySensorComponentEditor.cs | 9 | scripting | [UnityEngine.Scripting.APIUpdating.MovedFrom("Unity.MLAgents.Extensions.Editor")] |
| Unity ML-Agents | Debugging APIs | com.unity.ml-agents/Runtime/Grpc/CommunicatorObjects/AgentAction.cs | 46 | debugger | [global::System.Diagnostics.DebuggerNonUserCodeAttribute] |
| Unity ML-Agents | Debugging APIs | com.unity.ml-agents/Runtime/Grpc/CommunicatorObjects/AgentInfo.cs | 50 | debugger | [global::System.Diagnostics.DebuggerNonUserCodeAttribute] |
| Unity ML-Agents | Windows support | ml-agents/setup.py | 75 | WIN32 | 'pypiwin32==223;platform_system=="Windows"', |
| Unity ML-Agents | Windows support | ml-agents-envs/mlagents_envs/env_utils.py | 15 | WIN32 | returns the platform of the operating system : linux, darwin or win32 |
| Unity ML-Agents | Linux support | Dockerfile | 17 | linux | ENV LD_LIBRARY_PATH=/usr/lib/x86_64-linux-gnu:$LD_LIBRARY_PATH |
| Unity ML-Agents | Linux support | Project/Assets/ML-Agents/Examples/Basic/Scripts/BasicController.cs | 33 | linux | // for Standalone platforms (i.e. Windows, Linux, or Mac) |
| Unity ML-Agents | macOS support | .yamato/generated-scripts/infrastructure-instability-detection-mac.sh | 17 | macOS | curl -fs "https://artifactory-slo.bf.unity3d.com/artifactory/automation-and-tooling/infrastructure-instability-detection/standalone/1.2.2/macos.zip" --output "infrastructure_insta… |
| Unity ML-Agents | macOS support | Tools/ci/Settings/MLAgentsSettings.cs | 21 | macOS | PackJobOptions = new PackJobOptions() { Dependencies = new List<Dependency>() { new Dependency("com.unity.ml-agents-pack", "sign_macos") } } |
| Unity ML-Agents | iOS support | com.unity.ml-agents/Runtime/Agent.cs | 728 | ios | /// for information about mixing reward signals from curiosity and Generative Adversarial |
| Unity ML-Agents | iOS support | com.unity.ml-agents/Runtime/Analytics/Events.cs | 208 | ios | Curiosity = 1 << 2, |
| Unity ML-Agents | Plugin architecture | com.unity.ml-agents/Plugins/IL2CPP.DL.Stubs.c | 4 | dlopen | void * dlopen(const char *filename, int flags) { |
| Unity ML-Agents | Plugin architecture | com.unity.ml-agents/Runtime/Communicator/GrpcNativeLoader.cs | 13 | dlopen | /// it P/Invokes dlopen/dlsym from "libdl.so". That unversioned name only exists when glibc dev |
| Unity ML-Agents | Headless mode | ml-agents-envs/mlagents_envs/rpc_communicator.py | 119 | headless | "\t If you're running on a headless server without graphics support, turn off display " |
| Unity ML-Agents | Automation support | .yamato/generated-scripts/infrastructure-instability-detection-linux.sh | 17 | automation | curl -fs "https://artifactory-slo.bf.unity3d.com/artifactory/automation-and-tooling/infrastructure-instability-detection/standalone/1.2.2/ubuntu.zip" --output "infrastructure_inst… |
| Unity ML-Agents | Automation support | .yamato/generated-scripts/infrastructure-instability-detection-mac.sh | 17 | automation | curl -fs "https://artifactory-slo.bf.unity3d.com/artifactory/automation-and-tooling/infrastructure-instability-detection/standalone/1.2.2/macos.zip" --output "infrastructure_insta… |
| ViZDoom | Screenshot APIs | src/vizdoom/src/d_event.h | 75 | screenshot | ga_screenshot, |
| ViZDoom | Screenshot APIs | src/vizdoom/src/doomtype.h | 146 | screenshot | // Screenshot buffer image data types |
| ViZDoom | Controller APIs | src/vizdoom/src/c_bind.cpp | 146 | gamepad | "lstickright","lstickleft","lstickdown","lstickup",			// Gamepad axis-based buttons |
| ViZDoom | Controller APIs | src/vizdoom/src/m_joy.cpp | 221 | gamepad | // you only have one button pressed. For DirectInput gamepads, there is |
| ViZDoom | Keyboard/mouse APIs | examples/cpp/DeltaButtons.cpp | 49 | mouse | // Delta buttons in spectator modes correspond to mouse movements. |
| ViZDoom | Keyboard/mouse APIs | examples/python/buildin_reward_functions.py | 45 | mouse | # Enables freelook (mouse look) in the engine |
| ViZDoom | Memory inspection | src/vizdoom/src/win32/i_crash.cpp | 380 | readMemory | // SafeReadMemory |
| ViZDoom | Game state access | examples/python/learning_pytorch.py | 348 | game_state | game_state = game.get_state() |
| ViZDoom | Game state access | examples/python/learning_tensorflow.py | 316 | game_state | game_state = game.get_state() |
| ViZDoom | Save-state support | examples/python/learning_pytorch.py | 262 | load_state | self.target_net.load_state_dict(self.q_net.state_dict()) |
| ViZDoom | Save-state support | src/vizdoom/bzip2/decompress.c | 41 | save_state | { retVal = rrr; goto save_state_and_return; }; |
| ViZDoom | Replay support | examples/python/learning_pytorch.py | 27 | replay | replay_memory_size = 10000 |
| ViZDoom | Replay support | examples/python/learning_tensorflow.py | 30 | replay | replay_memory_size = 10000 |
| ViZDoom | Scripting interfaces | examples/python/buildin_reward_functions.py | 5 | scripting | # Note that more complex rewards specific to a scenario can be programmed using ACS scripting language |
| ViZDoom | Scripting interfaces | src/vizdoom/src/actor.h | 281 | scripting | /*					= 0x00000002,	   reserved for use by scripting branch */ |
| ViZDoom | Debugging APIs | src/vizdoom/dumb/src/it/read669.c | 29 | breakpoint | static int it_669_read_pattern(IT_PATTERN *pattern, DUMBFILE *f, int tempo, int breakpoint, unsigned char *buffer, int * used_channels) |
| ViZDoom | Debugging APIs | src/vizdoom/game-music-emu/gme/Hes_Cpu.cpp | 150 | debugger | if ( count == 1844 ) Debugger(); |
| ViZDoom | Multiplayer interfaces | examples/cpp/CIG.cpp | 25 | multiplayer | game->addGameArgs("-join 127.0.0.1");   // Connect to a host for a multiplayer game. |
| ViZDoom | Multiplayer interfaces | examples/cpp/CIGBots.cpp | 24 | multiplayer | // Start multiplayer game only with Your AI (with options that will be used in the competition, details in CIGHost example). |
| ViZDoom | WebAssembly support | src/lib_python/pybind11/tests/exo_planet_c_api.cpp | 6 | EMSCRIPTEN | #if defined(_MSC_VER) \|\| defined(__EMSCRIPTEN__) |
| ViZDoom | WebAssembly support | src/lib_python/pybind11/tests/test_async.py | 10 | EMSCRIPTEN | if sys.platform.startswith("emscripten"): |
| ViZDoom | Android support | src/lib_python/pybind11/pybind11/setup_helpers.py | 463 | android | # capabilities but lack semaphores, such as AWS Lambda and Android Termux. |
| ViZDoom | Android support | src/lib_python/pybind11/tests/env.py | 9 | android | ANDROID = sys.platform.startswith("android") |
| ViZDoom | Windows support | CMakeLists.txt | 67 | _WIN32 | macro(get_WIN32_WINNT version) |
| ViZDoom | Windows support | cmake_modules/CreateLaunchers.cmake | 71 | WIN32 | if(WIN32) |
| ViZDoom | Linux support | examples/python/audio_buffer.py | 31 | linux | # It is installed by default on many Linux desktop distros. |
| ViZDoom | Linux support | pyproject.toml | 41 | linux | [tool.cibuildwheel.linux] |
| ViZDoom | macOS support | CMakeLists.txt | 84 | macOS | message(STATUS "macOS detected, setting up macOS specific options") |
| ViZDoom | macOS support | cmake_modules/FindOpenAL.cmake | 13 | macOS | their headers in ``AL/`` and macOS uses the convention ``<OpenAL/al.h>``. |
| ViZDoom | iOS support | CMakeLists.txt | 125 | ios | find_package(Boost 1.89 COMPONENTS filesystem thread date_time chrono regex iostreams REQUIRED) |
| ViZDoom | iOS support | examples/cpp/Basic.cpp | 2 | ios | #include <iostream> |
| ViZDoom | Plugin architecture | scripts/repair_macos_wheel.py | 155 | dlopen | # These dlopen() dependencies need explicit bundling and architecture |
| ViZDoom | Plugin architecture | src/lib_python/pybind11/include/pybind11/detail/common.h | 338 | plugin | #define PYBIND11_PLUGIN_DECL(name)                                                                \ |
| ViZDoom | Headless mode | src/vizdoom/lzma/C/Compiler.h | 10 | no_window | #define RPC_NO_WINDOWS_H |
| ViZDoom | Automation support | docs/conf.py | 66 | bot | autoclass_content = "both" |
| ViZDoom | Automation support | examples/cpp/CIGBots.cpp | 9 | bot | std::cout << "\n\nCIG BOTS EXAMPLE\n\n"; |
| YOLOv5 | Screenshot APIs | classify/predict.py | 9 | screenshot | screen                          # screenshot |
| YOLOv5 | Screenshot APIs | detect.py | 9 | screenshot | screen                          # screenshot |
| YOLOv5 | Save-state support | hubconf.py | 96 | load_state | model.load_state_dict(csd, strict=False)  # load |
| YOLOv5 | Save-state support | segment/train.py | 180 | load_state | model.load_state_dict(csd, strict=False)  # load |
| YOLOv5 | Linux support | classify/predict.py | 166 | linux | if platform.system() == "Linux" and p not in windows: |
| YOLOv5 | Linux support | detect.py | 286 | linux | if platform.system() == "Linux" and p not in windows: |
| YOLOv5 | macOS support | benchmarks.py | 104 | macOS | assert i != 5 or platform.system() == "Darwin", "inference only supported on macOS>=10.13"  # CoreML |
| YOLOv5 | macOS support | classify/predict.py | 23 | macOS | yolov5s-cls.mlpackage          # CoreML (macOS-only) |
| YOLOv5 | iOS support | export.py | 94 | ios | class iOSModel(torch.nn.Module): |
| YOLOv5 | iOS support | utils/augmentations.py | 101 | ios | ratio = r, r  # width, height ratios |
| YOLOv5 | Automation support | export.py | 238 | bot | string) and the TorchScript model (as a torch.jit.ScriptModule). If the export fails, both elements of the |
| YOLOv5 | Automation support | hubconf.py | 107 | bot | LOGGER.setLevel(prev_level)  # restore on both paths, LOGGER is shared with ultralytics |


