# Build Compatibility Matrix

Generated 2026-12-18T01:00:21.086Z. Import date 2026-12-18.

Lightweight build probes run on temporary copies of imported snapshots. No generated echo of binaries or build artifacts is committed. A failed probe means this runner/toolchain could not build the snapshot; it does not prove the source is unusable on a properly provisioned machine.

## Tool versions on the probe runner

| Tool | Version |
| --- | --- |
| node | v22.24.0 |
| python3 | Python 3.14.4 |
| cmake | cmake version 4.5.1 |
| make | GNU Make 4.4.1 |
| git | git version 2.56.1 |
| gcc | gcc (Ubuntu 15.2.0-16ubuntu1) 15.2.0 |
| bash | GNU bash, version 5.3.9(1)-release (x86_64-pc-linux-gnu) |


## Summary

| Metric | Count |
| --- | --- |
| Probes attempted | 8 |
| BUILD_VERIFIED (passed) | 8 |
| Partially buildable | 0 |
| Not buildable (failed) | 0 |
| Configured probes skipped (not imported) | 6 |
| Imported projects without a build probe | 93 |


## Probes

| Project | Local source | Probe | Status | Stages | Duration | Log | Failure / note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **FCEUmm libretro core** | [source](source-vault/emulator-cores/libretro/libretro__libretro-fceumm/) | shell (C/C++) | PASSED | build-libretro-core:0 | 14s | [libretro-libretro-fceumm.log](source-vault/source-manifests/build-logs/libretro-libretro-fceumm.log) | All configured stages completed successfully. |
| **Gambatte libretro core** | [source](source-vault/emulator-cores/libretro/libretro__gambatte-libretro/) | shell (C/C++) | PASSED | build-libretro-core:0 | 6s | [libretro-gambatte-libretro.log](source-vault/source-manifests/build-logs/libretro-gambatte-libretro.log) | All configured stages completed successfully. |
| **ProSystem libretro core** | [source](source-vault/emulator-cores/libretro/libretro__prosystem-libretro/) | shell (C/C++) | PASSED | build-libretro-core:0 | 1s | [libretro-prosystem-libretro.log](source-vault/source-manifests/build-logs/libretro-prosystem-libretro.log) | All configured stages completed successfully. |
| **Nestopia libretro core** | [source](source-vault/emulator-cores/libretro/libretro__nestopia/) | shell (C/C++) | PASSED | build-libretro-core:0 | 22s | [libretro-nestopia.log](source-vault/source-manifests/build-logs/libretro-nestopia.log) | All configured stages completed successfully. |
| **SDL** | [source](source-vault/multi-system/controllers/libsdl-org__SDL/) | shell (C) | PASSED | configure:0<br>build:0 | 65s | [libsdl-org-sdl.log](source-vault/source-manifests/build-logs/libsdl-org-sdl.log) | All configured stages completed successfully. |
| **Gymnasium** | [source](source-vault/ai-gaming/reinforcement-learning/Farama-Foundation__Gymnasium/) | python (Python) | PASSED | install:0<br>import:0 | 7s | [farama-gymnasium.log](source-vault/source-manifests/build-logs/farama-gymnasium.log) | All configured stages completed successfully. |
| **PettingZoo** | [source](source-vault/ai-gaming/reinforcement-learning/Farama-Foundation__PettingZoo/) | python (Python) | PASSED | install:0<br>import:0 | 7s | [farama-pettingzoo.log](source-vault/source-manifests/build-logs/farama-pettingzoo.log) | All configured stages completed successfully. |
| **MiniGrid** | [source](source-vault/ai-gaming/reinforcement-learning/Farama-Foundation__MiniGrid/) | python (Python) | PASSED | install:0<br>import:0 | 7s | [farama-minigrid.log](source-vault/source-manifests/build-logs/farama-minigrid.log) | All configured stages completed successfully. |


## Configured probes skipped

| Repository | Reason |
| --- | --- |
| [libretro/stella2014-libretro](https://github.com/libretro/stella2014-libretro) | No imported metadata; project was not imported. |
| [BoboTiG/python-mss](https://github.com/BoboTiG/python-mss) | No imported metadata; project was not imported. |
| [asweigart/pyautogui](https://github.com/asweigart/pyautogui) | No imported metadata; project was not imported. |
| [moses-palmer/pynput](https://github.com/moses-palmer/pynput) | No imported metadata; project was not imported. |
| [boppreh/keyboard](https://github.com/boppreh/keyboard) | No imported metadata; project was not imported. |
| [raysan5/raylib](https://github.com/raysan5/raylib) | No imported metadata; project was not imported. |


## Not build-tested

93 imported snapshots have no configured lightweight build probe. Their per-project build status is `NOT_PROBED` unless otherwise recorded. Heavy native emulator builds are intentionally outside the default workflow.

