# Build Compatibility Matrix

Generated 2026-12-17T23:10:31.154Z. Import date 2026-12-17.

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
| BUILD_VERIFIED (passed) | 7 |
| Partially buildable | 0 |
| Not buildable (failed) | 1 |
| Configured probes skipped (not imported) | 6 |
| Imported projects without a build probe | 93 |


## Probes

| Project | Local source | Probe | Status | Stages | Duration | Log | Failure / note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **FCEUmm libretro core** | [source](source-vault/emulator-cores/libretro/libretro__libretro-fceumm/) | shell (C/C++) | PASSED | build-libretro-core:0 | 20s | [libretro-libretro-fceumm.log](source-vault/source-manifests/build-logs/libretro-libretro-fceumm.log) | All configured stages completed successfully. |
| **Gambatte libretro core** | [source](source-vault/emulator-cores/libretro/libretro__gambatte-libretro/) | shell (C/C++) | PASSED | build-libretro-core:0 | 9s | [libretro-gambatte-libretro.log](source-vault/source-manifests/build-logs/libretro-gambatte-libretro.log) | All configured stages completed successfully. |
| **ProSystem libretro core** | [source](source-vault/emulator-cores/libretro/libretro__prosystem-libretro/) | shell (C/C++) | PASSED | build-libretro-core:0 | 1s | [libretro-prosystem-libretro.log](source-vault/source-manifests/build-logs/libretro-prosystem-libretro.log) | All configured stages completed successfully. |
| **Nestopia libretro core** | [source](source-vault/emulator-cores/libretro/libretro__nestopia/) | shell (C/C++) | PASSED | build-libretro-core:0 | 33s | [libretro-nestopia.log](source-vault/source-manifests/build-logs/libretro-nestopia.log) | All configured stages completed successfully. |
| **SDL** | [source](source-vault/multi-system/controllers/libsdl-org__SDL/) | shell (C) | FAILED | configure:1 | 19s | [libsdl-org-sdl.log](source-vault/source-manifests/build-logs/libsdl-org-sdl.log) | Stage "configure" failed with exit code 1. |
| **Gymnasium** | [source](source-vault/ai-gaming/reinforcement-learning/Farama-Foundation__Gymnasium/) | python (Python) | PASSED | install:0<br>import:0 | 7s | [farama-gymnasium.log](source-vault/source-manifests/build-logs/farama-gymnasium.log) | All configured stages completed successfully. |
| **PettingZoo** | [source](source-vault/ai-gaming/reinforcement-learning/Farama-Foundation__PettingZoo/) | python (Python) | PASSED | install:0<br>import:0 | 7s | [farama-pettingzoo.log](source-vault/source-manifests/build-logs/farama-pettingzoo.log) | All configured stages completed successfully. |
| **MiniGrid** | [source](source-vault/ai-gaming/reinforcement-learning/Farama-Foundation__MiniGrid/) | python (Python) | PASSED | install:0<br>import:0 | 8s | [farama-minigrid.log](source-vault/source-manifests/build-logs/farama-minigrid.log) | All configured stages completed successfully. |


## Exact failure excerpts

### SDL — FAILED

- Repository: [libsdl-org/SDL](https://github.com/libsdl-org/SDL)
- Commit: `9123792e239e3a9ba45096e5d35c10d10ba78a55`
- Log: [source-vault/source-manifests/build-logs/libsdl-org-sdl.log](source-vault/source-manifests/build-logs/libsdl-org-sdl.log)
- Note: Stage "configure" failed with exit code 1.
- Failing stage: `configure` — command `cmake -S . -B build -DSDL_TEST_LIBRARY=OFF -DSDL_TESTS=OFF -DSDL_X11_XSCRNSAVER=OFF -DCMAKE_BUILD_TYPE=Release` — exit 1

```text
## configure (exit 1)
$ cmake -S . -B build -DSDL_TEST_LIBRARY=OFF -DSDL_TESTS=OFF -DSDL_X11_XSCRNSAVER=OFF -DCMAKE_BUILD_TYPE=Release
ng for gethostname - found
-- Looking for getpagesize
-- Looking for getpagesize - found
-- Looking for getresgid
-- Looking for getresgid - found
-- Looking for getresuid
-- Looking for getresuid - found
-- Looking for sigaction
-- Looking for sigaction - found
-- Looking for sigtimedwait
-- Looking for sigtimedwait - found
-- Looking for setjmp
-- Looking for setjmp - found
-- Looking for nanosleep
-- Looking for nanosleep - found
-- Looking for gmtime_r
-- Looking for gmtime_r - found
-- Looking for localtime_r
-- Looking for localtime_r - found
-- Looking for nl_langinfo
-- Looking for nl_langinfo - found
-- Looking for sysconf
-- Looking for sysconf - found
-- Looking for sysctlbyname
-- Looking for sysctlbyname - not found
-- Looking for getauxval
-- Looking for getauxval - found
-- Looking for elf_aux_info
-- Looking for elf_aux_info - not found
-- Looking for ppoll
-- Looking for ppoll - found
-- Looking for memfd_create
-- Looking for memfd_create - found
-- Looking for posix_fallocate
-- Looking for posix_fallocate - found
-- Looking for posix_spawn_file_actions_addchdir
-- Looking for posix_spawn_file_actions_addchdir - not found
-- Looking for posix_spawn_file_actions_addchdir_np
-- Looking for posix_spawn_file_actions_addchdir_np - found
-- Performing Test ICONV_IN_LIBC
-- Performing Test ICONV_IN_LIBC - Success
-- Performing Test ICONV_IN_LIBICONV
-- Performing Test ICONV_IN_LIBICONV - Failed
-- Performing Test HAVE_SA_SIGACTION
-- Performing Test HAVE_SA_SIGACTION - Success
-- Performing Test HAVE_ST_MTIM
-- Performing Test HAVE_ST_MTIM - Success
-- Looking …
```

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

