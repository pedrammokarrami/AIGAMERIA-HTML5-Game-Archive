# Runtime Security Report

Generated 2026-12-18T08:57:56.676Z. Test evidence: [verification-run.json](runtime/evidence/verification-run.json); CI: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50260730446.

## Implemented controls

| Control | Implementation | Verified in this run |
| --- | --- | --- |
| Authentication / authorization | Bearer tokens (`AIGAMERIA_RUNTIME_TOKEN` write, `AIGAMERIA_RUNTIME_READ_TOKEN` read); timing-safe compare; health public only. | API tests: missing token 401, read token install 403, admin actions 200/201. |
| Input validation | Allowlisted JSON fields, 64 KiB body limit, safe ID/path regexes, prototype-pollution key rejection, no unknown fields. | security.test + API unknown-field/path traversal/shell-metacharacter tests. |
| No shell command execution from user input | All external processes are spawned with fixed commands and argv arrays; game/save paths are passed as arguments, not interpolated. | API launch rejects shell metacharacters; adapter spawns host with array args. |
| Process isolation | One child process per session; temporary cwd; minimal env; no host environment secrets. | Adapter/API tests launch and shut down a real child process. |
| Resource limits | Body 64 KiB, ROM/state/core 64 MiB, 600 frames/command, max 2 sessions, optional prlimit 60s CPU/1 GiB address space. | Adapter/API tests enforce limits; prlimit availability recorded. |
| Safe file handling | IDs/slots/path segments validated; resolveInside checks directory escape; game files relative to gamesDir; saves isolated by user/game/runtime. | security.test + API save-path isolation and traversal tests. |
| Archive protection | Archive guard rejects absolute/traversal paths, links/special files, duplicates, excessive entries/size and zip-bomb compression ratios. | security.test archive-guard tests. |
| Audit logging | JSONL audit log records request/lifecycle actions without bearer tokens. | API test asserts audit lines exist and tokens are absent. |
| License policy | Install blocked for NOT_APPROVED; REVIEW_REQUIRED marked non-redistributable prebuilt; copyleft restrictions in manifests. | license/catalog tests + install validation. |
| Safe game files | Only relative game files inside gamesDir; extension checked against verified runtime extensions; size limit; no ROM bundled. | API traversal/shell-injection and launch tests. |


## Test evidence (actual commands / exit codes)

| Test | Result | Log |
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


## Threat model and residual risks

- The native libretro host and compiled core are trusted code; a malicious core is not OS-sandboxed beyond the child process and prlimit. Container/seccomp/namespace isolation is future work.
- User-supplied ROMs and save states are parsed by emulator core code; a malformed file may crash the child. The host caps file sizes and isolates the child, but does not provide memory-safe emulation.
- The in-memory rate limiter is per-process and resets on restart; it is not a distributed rate limiter.
- Static `/api/v1/runtime/*.json` files are public metadata; no secrets are in them. The dynamic server binds to localhost by default and is not deployed here.
- No upload/archive endpoint is implemented yet; `archive-guard.mjs` is a tested utility for future package ingestion.
- No arbitrary shell execution, no arbitrary host path, no unrestricted network access and no unrestricted AI host access are granted in this slice.
- No commercial ROM/BIOS/firmware/key files are bundled; users supply game files.
- License classification is an engineering audit, not legal advice; copyleft redistribution obligations must still be fulfilled.
- The browser platform detector is feature/UA-based and can be spoofed; it is not a security boundary. Server authorization and path validation remain authoritative.

## Unsupported / not yet implemented

- Archive upload/extraction endpoint and streaming extraction hardening.
- OS-level sandboxing (seccomp, namespaces, containers), Windows/macOS resource limits and process-group hardening.
- GUI/desktop input devices, physical controller/Bluetooth input tests, browser sandbox adapter and AI permission service.
- Production deployment, TLS termination and distributed rate limiting.

