# Runtime Verification Report

Generated 2026-12-18T08:57:56.676Z. CI run: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50260730446. Commit: 11fe952a95498361df3e13cdcf2bfa75e96ab42b.

## Verification levels

| Level | Meaning | Count / evidence |
| --- | --- | --- |
| SOURCE_VERIFIED | Source snapshot and its provenance metadata exist and were audited. | 101 imported source projects; see SOURCE-IMPORT-MANIFEST.json and catalog generation evidence. |
| BUILD_VERIFIED | A recorded build probe/command completed with exit 0 and a preserved log. Compilation alone is not runtime verification. | 8 entries; see build-probe logs in source-vault/source-manifests/build-logs/ and compatibility matrix. |
| RUNTIME_VERIFIED | The compiled core was actually loaded/executed through the runtime adapter in an isolated test environment with real lifecycle output. | 0 entry: libretro-libretro-fceumm on linux-x64. |
| FUNCTIONALLY_VERIFIED | A basic functional test produced frames, save-state round-trip and reset evidence for the generated homebrew NES fixture. | 0 entry: libretro-libretro-fceumm; not a commercial game compatibility test. |


## FCEUmm vertical-slice evidence

| Field | Actual result |
| --- | --- |
| Result | FAIL |
| Runtime |  |
| Source repository / commit | undefined @ undefined |
| Adapter / platform | undefined / undefined |
| Frames executed / video / audio | undefined / undefined / undefined |
| State bytes / SHA-256 | undefined / undefined |
| Save/load round trip | undefined |
| Reset executed | undefined |
| Input command accepted | undefined |
| Core SHA-256 | UNKNOWN |
| Host SHA-256 | UNKNOWN |
| Test ROM | UNKNOWN |
| Adapter log | [runtime/evidence/logs/adapter-fceumm.log.jsonl](runtime/evidence/logs/adapter-fceumm.log.jsonl) |
| Performance scope | UNKNOWN |


Lifecycle operations actually exercised: initialize, getCapabilities, configure, loadGame, start, step(5), input + step(1), pause, status, resume + step(2), reset, saveState, loadState, stop, status, getCapabilities(after load), shutdown. Browser/Windows/macOS/Android/iOS execution is **not** claimed.

## Test commands, exit codes and logs

| Test step | Result | Log |
| --- | --- | --- |
| build-libretro-host | PASS (exit 0, 378 ms) | [runtime/evidence/logs/build-libretro-host.log](runtime/evidence/logs/build-libretro-host.log) |
| build-fceumm-core | PASS (exit 0, 19075 ms) | [runtime/evidence/logs/build-fceumm-core.log](runtime/evidence/logs/build-fceumm-core.log) |
| unit-platform-security | FAIL (exit 1, 108 ms) | [runtime/evidence/logs/unit-platform-security.log](runtime/evidence/logs/unit-platform-security.log) |
| adapter-lifecycle | FAIL (exit 1, 158 ms) | [runtime/evidence/logs/adapter-lifecycle.log](runtime/evidence/logs/adapter-lifecycle.log) |
| catalog-license-tests | FAIL (exit 1, 116 ms) | [runtime/evidence/logs/catalog-license-tests.log](runtime/evidence/logs/catalog-license-tests.log) |
| resolver-tests | FAIL (exit 1, 143 ms) | [runtime/evidence/logs/resolver-tests.log](runtime/evidence/logs/resolver-tests.log) |
| api-tests | FAIL (exit 1, 146 ms) | [runtime/evidence/logs/api-tests.log](runtime/evidence/logs/api-tests.log) |
| browser-platform-test | PASS (exit 0, 1627 ms) | [runtime/evidence/logs/browser-platform-test.log](runtime/evidence/logs/browser-platform-test.log) |
| existing-validate | PASS (exit 0, 440 ms) | [runtime/evidence/logs/existing-validate.log](runtime/evidence/logs/existing-validate.log) |
| existing-playwright-tests | PASS (exit 0, 200034 ms) | [runtime/evidence/logs/existing-playwright-tests.log](runtime/evidence/logs/existing-playwright-tests.log) |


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
| Result | FAIL |
| Session | UNKNOWN |
| Requests recorded | 0 |
| Status counts | {} |
| Audit lines | 0 |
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

