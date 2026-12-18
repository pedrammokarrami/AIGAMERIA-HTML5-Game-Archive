# Runtime Verification Report

Generated 2026-12-18T09:41:18.015Z. CI run: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50267804869. Commit: 49259ebda89cc5e90f6082ae7e7e7867952558fb.

## Verification levels

| Level | Meaning | Count / evidence |
| --- | --- | --- |
| SOURCE_VERIFIED | Source snapshot and its provenance metadata exist and were audited. | 101 imported source projects; see SOURCE-IMPORT-MANIFEST.json and catalog generation evidence. |
| BUILD_VERIFIED | A recorded build probe/command completed with exit 0 and a preserved log. Compilation alone is not runtime verification. | 8 entries; see build-probe logs in source-vault/source-manifests/build-logs/ and compatibility matrix. |
| RUNTIME_VERIFIED | The compiled core was actually loaded/executed through the runtime adapter in an isolated test environment with real lifecycle output. | 1 entry: libretro-libretro-fceumm on linux-x64. |
| FUNCTIONALLY_VERIFIED | A basic functional test produced frames, save-state round-trip and reset evidence for the generated homebrew NES fixture. | 1 entry: libretro-libretro-fceumm; not a commercial game compatibility test. |


## FCEUmm vertical-slice evidence

| Field | Actual result |
| --- | --- |
| Result | PASS |
| Runtime | libretro-libretro-fceumm |
| Source repository / commit | libretro/libretro-fceumm @ fb919fb6fa881aaa6279b765d480220579e5c606 |
| Adapter / platform | libretro-native-host / linux-x64 |
| Frames executed / video / audio | 9 / 9 / 7187 |
| State bytes / SHA-256 | 13758 / 4a0baf963ad7f0fb000b5aa2a12661d5e0c227b218fdfe319894e3fa54f05dfa |
| Save/load round trip | true |
| Reset executed | true |
| Input command accepted | true |
| Core SHA-256 | 13959b4aa589df49180c41c179e8a0bbe3ccc0cb70279ec5ebb7fbe9c3e9939d |
| Host SHA-256 | a06898225878ad04b023c2794400e11b825212d92b4ce46eca8332cdef9fca07 |
| Test ROM | AIGAMERIA-generated iNES header + 16 KiB PRG + 8 KiB CHR homebrew test fixture (SEI/CLD/JMP loop); no commercial ROM. |
| Adapter log | [runtime/evidence/logs/adapter-fceumm.log.jsonl](runtime/evidence/logs/adapter-fceumm.log.jsonl) |
| Performance scope | Generated homebrew NES test fixture in an isolated native libretro host; not a game benchmark or mobile performance claim. |


Lifecycle operations actually exercised: initialize, getCapabilities, configure, loadGame, start, step(5), input + step(1), pause, status, resume + step(2), reset, saveState, loadState, stop, status, getCapabilities(after load), shutdown. Browser/Windows/macOS/Android/iOS execution is **not** claimed.

## Test commands, exit codes and logs

| Test step | Result | Log |
| --- | --- | --- |
| build-libretro-host | PASS (exit 0, 534 ms) | [runtime/evidence/logs/build-libretro-host.log](runtime/evidence/logs/build-libretro-host.log) |
| build-fceumm-core | PASS (exit 0, 16091 ms) | [runtime/evidence/logs/build-fceumm-core.log](runtime/evidence/logs/build-fceumm-core.log) |
| unit-platform-security | PASS (exit 0, 89 ms) | [runtime/evidence/logs/unit-platform-security.log](runtime/evidence/logs/unit-platform-security.log) |
| adapter-lifecycle | PASS (exit 0, 127 ms) | [runtime/evidence/logs/adapter-lifecycle.log](runtime/evidence/logs/adapter-lifecycle.log) |
| catalog-license-tests | PASS (exit 0, 103 ms) | [runtime/evidence/logs/catalog-license-tests.log](runtime/evidence/logs/catalog-license-tests.log) |
| resolver-tests | PASS (exit 0, 120 ms) | [runtime/evidence/logs/resolver-tests.log](runtime/evidence/logs/resolver-tests.log) |
| api-tests | PASS (exit 0, 303 ms) | [runtime/evidence/logs/api-tests.log](runtime/evidence/logs/api-tests.log) |
| browser-platform-test | PASS (exit 0, 1327 ms) | [runtime/evidence/logs/browser-platform-test.log](runtime/evidence/logs/browser-platform-test.log) |
| existing-validate | PASS (exit 0, 359 ms) | [runtime/evidence/logs/existing-validate.log](runtime/evidence/logs/existing-validate.log) |
| existing-playwright-tests | PASS (exit 0, 165995 ms) | [runtime/evidence/logs/existing-playwright-tests.log](runtime/evidence/logs/existing-playwright-tests.log) |


Orchestrator command: `node runtime/scripts/run-runtime-verification.mjs`. Machine-readable run: [verification-run.json](runtime/evidence/verification-run.json). Native host compiler command: `gcc -O2 -Wall -Wextra -std=c11 -o runtime/.build/libretro-host runtime/native/libretro-host.c -ldl` (exit recorded above). FCEUmm build: `make -C source-vault/emulator-cores/libretro/libretro__libretro-fceumm -f Makefile.libretro -j2 platform=unix` (exit recorded above).

## Browser platform detection evidence

| Field | Actual result |
| --- | --- |
| Result | PASS |
| Browser | chrome 160.0.8195.19 |
| OS detected | linux |
| Architecture detected | x86_64 |
| WASM / WebGL / WebGPU / SharedArrayBuffer | true / true / true / false |
| Browser console emulation claimed | false |
| Evidence | [browser-platform-detection.json](runtime/evidence/browser-platform-detection.json) |


## API test evidence

| Field | Actual result |
| --- | --- |
| Result | PASS |
| Session | c14d0f2b-0e63-4771-8fac-031d605ab5b7 |
| Requests recorded | 26 |
| Status counts | {"200":16,"201":2,"400":4,"401":1,"403":1,"404":1,"405":1} |
| Audit lines | 42 |
| Audit log | [api-audit.log.jsonl](runtime/evidence/logs/api-audit.log.jsonl) |
| Evidence | [api-test-results.json](runtime/evidence/api-test-results.json) |


## Not build-tested and skipped

- Build-verified projects: 8. Build not tested in this run: 93. The source-vault build probe report records 8 passed, 0 failed and 6 configured probes skipped because those projects were not imported; see [BUILD-COMPATIBILITY-MATRIX.md](BUILD-COMPATIBILITY-MATRIX.md).
- No project is marked RUNTIME_VERIFIED or FUNCTIONALLY_VERIFIED from compilation alone.
- The existing Playwright suite is run in CI with its own logs; see the `existing-playwright-tests` row above and the preserved log.

## Limitations of this verification run

- Only Linux x64 native execution of FCEUmm is runtime-verified.
- The test ROM is AIGAMERIA-generated homebrew; no commercial game compatibility claim.
- Audio/video callbacks are counted headlessly; visual/audio correctness is not judged.
- Prlimit/resource policy is applied when available; container-level sandboxing/seccomp is not implemented.
- Browser platform detection is verified, but browser emulator execution is not.
- Other imported cores/engines/ports need per-project runtime adapters and platform tests.

