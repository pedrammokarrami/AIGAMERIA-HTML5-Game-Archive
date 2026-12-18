# AI Gaming Integration

Generated 2026-12-18T09:10:56.654Z. AI capabilities in the runtime catalog come from source-keyword evidence and are not runtime-verified. No AI agent is given unrestricted host access.

## Imported AI Gaming tools

| Project / repository | Source systems | Present source-evidence capabilities | Runtime adapter | AI status |
| --- | --- | --- | --- | --- |
| Gymnasium (Farama-Foundation/Gymnasium) | Python | frame_capture, screenshot_api, keyboard_mouse_api, save_state_support, replay_support, linux_support, ios_support, plugin_architecture, headless_mode, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| PettingZoo (Farama-Foundation/PettingZoo) | Python | video_output_access, keyboard_mouse_api, game_state_access, save_state_support, replay_support, multiplayer_interface, linux_support, headless_mode, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| MiniGrid (Farama-Foundation/Minigrid) | Python | keyboard_mouse_api, ios_support, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| Arcade Learning Environment (Farama-Foundation/Arcade-Learning-Environment) | Atari 2600, Python, C++ | keyboard_mouse_api, game_state_access, save_state_support, replay_support, debugging_api, multiplayer_interface, wasm_support, windows_support, linux_support, macos_support, ios_support, plugin_architecture, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| ViZDoom (Farama-Foundation/ViZDoom) | Doom, Python, C++ | screenshot_api, controller_api, keyboard_mouse_api, memory_inspection, game_state_access, save_state_support, replay_support, scripting, debugging_api, multiplayer_interface, wasm_support, android_support, windows_support, linux_support, macos_support, ios_support, plugin_architecture, headless_mode, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| Stable-Baselines3 (DLR-RM/stable-baselines3) | Python | video_output_access, keyboard_mouse_api, save_state_support, replay_support, headless_mode, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| OpenAI Retro (openai/retro) | Sega Genesis, NES, SNES, Game Boy, Python | frame_capture, screenshot_api, video_output_access, input_injection, controller_api, keyboard_mouse_api, memory_inspection, game_state_access, save_state_support, replay_support, scripting, debugging_api, multiplayer_interface, wasm_support, android_support, windows_support, linux_support, macos_support, ios_support, plugin_architecture, headless_mode, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| OpenAI Gym (openai/gym) | Python | frame_capture, screenshot_api, keyboard_mouse_api, replay_support, linux_support, plugin_architecture, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| Unity ML-Agents (Unity-Technologies/ml-agents) | Unity, Python | frame_capture, controller_api, keyboard_mouse_api, save_state_support, replay_support, scripting, debugging_api, windows_support, linux_support, macos_support, ios_support, plugin_architecture, headless_mode, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| MineRL (minerllabs/minerl) | Minecraft, Python | frame_capture, screenshot_api, keyboard_mouse_api, replay_support, multiplayer_interface, windows_support, linux_support, macos_support, ios_support, plugin_architecture, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| MineDojo (MineDojo/MineDojo) | Minecraft, Python | frame_capture, screenshot_api, keyboard_mouse_api, replay_support, debugging_api, multiplayer_interface, windows_support, linux_support, macos_support, ios_support, plugin_architecture, headless_mode, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| NetHack Learning Environment (facebookresearch/nle) | NetHack, Python | screenshot_api, input_injection, keyboard_mouse_api, game_state_access, save_state_support, replay_support, debugging_api, multiplayer_interface, wasm_support, android_support, windows_support, linux_support, macos_support, ios_support, plugin_architecture, headless_mode, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| Malmo (microsoft/malmo) | Minecraft, Python | frame_capture, video_output_access, keyboard_mouse_api, replay_support, multiplayer_interface, windows_support, linux_support, macos_support, ios_support, plugin_architecture, headless_mode, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| SerpentAI (SerpentAI/SerpentAI) | Windows, Python | video_output_access, input_injection, keyboard_mouse_api, game_state_access, save_state_support, replay_support, debugging_api, windows_support, linux_support, ios_support, plugin_architecture, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |
| Godot RL Agents (edbeeching/godot_rl_agents) | Godot, Python | keyboard_mouse_api, save_state_support, windows_support, linux_support, macos_support, plugin_architecture, headless_mode, automation_support | NOT_IMPLEMENTED | CAPABILITY_EVIDENCE_ONLY |


## Integration design

AI Gaming uses the same lifecycle boundary as interactive play: an agent may request only permission-controlled actions through the runtime adapter and isolated child session; it does not receive shell, filesystem or Unrestricted OS access. The intended action set is observation/frame callback, game-state/save-state access, input actions, reset/step, and save/load; each action must be listed in that runtime's capabilities and enabled by an explicit permission policy. The libretro host exposes frame callbacks, state serialization and input commands, but no AI agent runner is implemented or claimed in this slice.

## Capability sources

- AI Scripting/observation/input/state tools imported include Gymnasium, PettingZoo, MiniGrid, ViZDoom, Stable-Baselines3, OpenAI Retro/Gym, MineRL, MineDojo, Nethack LE, Malmo, SerpentAI, godot-rl, OpenCV, YOLOv5, mss, PyAutoGUI, pynput, keyboard, Playwright, Cheat Engine and scanmem (exact imported set in the catalog).
- Present capability declarations are source keyword evidence only; no RL environment loop, screen-recognition model or input automation agent was executed in this run.
- Raw screen capture or game state extraction must be explicitly authorized per session; no host screen or arbitrary process memory access is granted.

## Permission model (designed, not all implemented)

- `observe`: read video/audio callback metadata/state (counts available; pixel access requires a future adapter permission).
- `input`: only normalized actions declared in the input profile; host input command is already bounded.
- `state`: save/load only in the isolated user/game/runtime save namespace with size limits.
- `control`: pause/resume/reset/stop through lifecycle manager; no shell command execution.
- `filesystem`: only a validated game file at launch; no arbitrary host paths.

## Known risks and remaining work

AI-generated inputs and save files are untrusted data; core parsing can still fail on malicious game/state files. Frame pixels are currently discarded by the headless host, so a future observation adapter must expose bounded frame buffers and permissions. AI agents must not receive raw host credentials, shell access, unrestricted filesystem paths or unrestricted network access.

