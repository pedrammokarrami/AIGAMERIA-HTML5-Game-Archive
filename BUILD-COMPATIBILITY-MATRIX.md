# Build Compatibility Matrix

Generated 2026-12-17T23:04:24.820Z. Import date 2026-12-17.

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
| Probes attempted | 5 |
| BUILD_VERIFIED (passed) | 2 |
| Partially buildable | 0 |
| Not buildable (failed) | 3 |
| Configured probes skipped (not imported) | 9 |
| Imported projects without a build probe | 100 |


## Probes

| Project | Local source | Probe | Status | Stages | Duration | Log | Failure / note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **FCEUmm libretro core** | [source](source-vault/emulator-cores/libretro/libretro__libretro-fceumm/) | shell (C/C++) | PASSED | build-libretro-core:0 | 17s | [libretro-libretro-fceumm.log](source-vault/source-manifests/build-logs/libretro-libretro-fceumm.log) | All configured stages completed successfully. |
| **Gambatte libretro core** | [source](source-vault/emulator-cores/libretro/libretro__gambatte-libretro/) | shell (C/C++) | PASSED | build-libretro-core:0 | 5s | [libretro-gambatte-libretro.log](source-vault/source-manifests/build-logs/libretro-gambatte-libretro.log) | All configured stages completed successfully. |
| **ProSystem libretro core** | [source](source-vault/emulator-cores/libretro/libretro__prosystem-libretro/) | shell (C/C++) | FAILED | build-libretro-core:2 | 0s | [libretro-prosystem-libretro.log](source-vault/source-manifests/build-logs/libretro-prosystem-libretro.log) | Stage "build-libretro-core" failed with exit code 2. |
| **Nestopia libretro core** | [source](source-vault/emulator-cores/libretro/libretro__nestopia/) | shell (C/C++) | FAILED | build-libretro-core:2 | 0s | [libretro-nestopia.log](source-vault/source-manifests/build-logs/libretro-nestopia.log) | Stage "build-libretro-core" failed with exit code 2. |
| **SDL** | [source](source-vault/multi-system/controllers/libsdl-org__SDL/) | shell (C) | FAILED | configure:1 | 13s | [libsdl-org-sdl.log](source-vault/source-manifests/build-logs/libsdl-org-sdl.log) | Stage "configure" failed with exit code 1. |


## Exact failure excerpts

### ProSystem libretro core — FAILED

- Repository: [libretro/prosystem-libretro](https://github.com/libretro/prosystem-libretro)
- Commit: `8a88014287c7a01cd568067e5a557d0a2b2a051f`
- Log: [source-vault/source-manifests/build-logs/libretro-prosystem-libretro.log](source-vault/source-manifests/build-logs/libretro-prosystem-libretro.log)
- Note: Stage "build-libretro-core" failed with exit code 2.
- Failing stage: `build-libretro-core` — command `if [ -f Makefile.libretro ]; then make -f Makefile.libretro -j2 platform=unix; elif [ -f Makefile ]; then make -j2 platform=unix; else echo 'No Makefile found'; exit 2; fi` — exit 2

```text
## build-libretro-core (exit 2)
$ if [ -f Makefile.libretro ]; then make -f Makefile.libretro -j2 platform=unix; elif [ -f Makefile ]; then make -j2 platform=unix; else echo 'No Makefile found'; exit 2; fi
cc -c -ocore/libretro.o core/libretro.c -fsigned-char -O2 -DNDEBUG -fPIC  -Icore -Icore/../libretro-common/include    -D__LIBRETRO__ -Wall -Wno-sign-compare -Wno-unused-variable -Wno-unused-function -Wno-uninitialized -Wno-strict-aliasing -Wno-overflow -fno-strict-overflow

fatal: not a git repository (or any of the parent directories): .git
make: *** No rule to make target 'core/Bios.o', needed by 'prosystem_libretro.so'.  Stop.
make: *** Waiting for unfinished jobs....
core/libretro.c:20:10: fatal error: Bios.h: No such file or directory
   20 | #include "Bios.h"
      |          ^~~~~~~~
compilation terminated.
make: *** [Makefile:736: core/libretro.o] Error 1

```

### Nestopia libretro core — FAILED

- Repository: [libretro/nestopia](https://github.com/libretro/nestopia)
- Commit: `d071ee07c39b5501bb7de5122beae05e11649fc6`
- Log: [source-vault/source-manifests/build-logs/libretro-nestopia.log](source-vault/source-manifests/build-logs/libretro-nestopia.log)
- Note: Stage "build-libretro-core" failed with exit code 2.
- Failing stage: `build-libretro-core` — command `if [ -f Makefile.libretro ]; then make -f Makefile.libretro -j2 platform=unix; elif [ -f Makefile ]; then make -j2 platform=unix; else echo 'No Makefile found'; exit 2; fi` — exit 2

```text
## build-libretro-core (exit 2)
$ if [ -f Makefile.libretro ]; then make -f Makefile.libretro -j2 platform=unix; elif [ -f Makefile ]; then make -j2 platform=unix; else echo 'No Makefile found'; exit 2; fi
No Makefile found

```

### SDL — FAILED

- Repository: [libsdl-org/SDL](https://github.com/libsdl-org/SDL)
- Commit: `56831f824433098be1e598f885781d1751d53cfd`
- Log: [source-vault/source-manifests/build-logs/libsdl-org-sdl.log](source-vault/source-manifests/build-logs/libsdl-org-sdl.log)
- Note: Stage "configure" failed with exit code 1.
- Failing stage: `configure` — command `cmake -S . -B build -DSDL_TEST_LIBRARY=OFF -DSDL_TESTS=OFF -DCMAKE_BUILD_TYPE=Release` — exit 1

```text
## configure (exit 1)
$ cmake -S . -B build -DSDL_TEST_LIBRARY=OFF -DSDL_TESTS=OFF -DCMAKE_BUILD_TYPE=Release
hostname - found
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
-- Looking for dlopen…
```

## Configured probes skipped

| Repository | Reason |
| --- | --- |
| [libretro/stella2014-libretro](https://github.com/libretro/stella2014-libretro) | No imported metadata; project was not imported. |
| [Farama-Foundation/Gymnasium](https://github.com/Farama-Foundation/Gymnasium) | No imported metadata; project was not imported. |
| [Farama-Foundation/PettingZoo](https://github.com/Farama-Foundation/PettingZoo) | No imported metadata; project was not imported. |
| [Farama-Foundation/MiniGrid](https://github.com/Farama-Foundation/MiniGrid) | No imported metadata; project was not imported. |
| [python-mss/mss](https://github.com/python-mss/mss) | No imported metadata; project was not imported. |
| [asweigart/pyautogui](https://github.com/asweigart/pyautogui) | No imported metadata; project was not imported. |
| [moses-palmer/pynput](https://github.com/moses-palmer/pynput) | No imported metadata; project was not imported. |
| [boppreh/keyboard](https://github.com/boppreh/keyboard) | No imported metadata; project was not imported. |
| [raysan5/raylib](https://github.com/raysan5/raylib) | No imported metadata; project was not imported. |


## Not build-tested

100 imported snapshots have no configured lightweight build probe. Their per-project build status is `NOT_PROBED` unless otherwise recorded. Heavy native emulator builds are intentionally outside the default workflow.

