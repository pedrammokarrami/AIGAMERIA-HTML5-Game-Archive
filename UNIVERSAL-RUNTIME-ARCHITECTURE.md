# AIGAMERIA Universal Gaming Runtime Architecture

Generated 2026-12-18T09:10:56.654Z from the merged source vault. CI run: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50262915632 (commit 057d11d5ff2afde4fda760d5d3ff0f16e1628525).

## Purpose and scope

This is a modular runtime layer built on the 101 imported source-vault projects. It does not replace the existing AIGAMERIA catalog, routes, games or authentication. It adds a runtime catalog generated from real project metadata, a modular adapter interface, an evidence-based compatibility resolver, an isolated lifecycle manager and a guarded HTTP API.

The implemented vertical slice executes the **FCEUmm libretro core** through a native libretro host adapter on Linux x64 in an isolated child process. All other runtimes remain source references or non-integrated runtime entries until their own adapters and platform tests exist. No universal compatibility is claimed.

## Component status

| Component | Status | Implementation and evidence |
| --- | --- | --- |
| A. Runtime Registry | IMPLEMENTED | Generated from SOURCE-IMPORT-MANIFEST.json and per-project AIGAMERIA-SOURCE.json metadata: 101 runtime entries (20 libretro cores with an implemented adapter). |
| B. Platform Detection | IMPLEMENTED + TESTED DETECTION | Node detection plus browser/device detector (`runtime/core/platform-detector.mjs`, `runtime/client/platform-detect.mjs`). Browser detection executed in Chromium on Linux x64; no console execution is inferred. |
| C. Compatibility Resolver | IMPLEMENTED + TESTED | Scores candidates from system support, license policy, adapter availability, build evidence, platform verification, firmware and input rules. Browser execution is never inferred from native source. |
| D. Runtime Adapter Interface | IMPLEMENTED | Common 13-operation interface (`runtime/core/adapters/runtime-adapter.mjs`). Libretro core adapter implements all operations through a native isolated host; non-integrated projects expose no fake adapter. |
| E. Runtime Lifecycle Manager | IMPLEMENTED + TESTED | Installation, session initialization, launch, pause, resume, reset, stop, save/load, status, shutdown, error cleanup and audit log (`runtime/core/lifecycle-manager.mjs`). |
| F. Input Abstraction | IMPLEMENTED (ADAPTER PATH) | Normalized keyboard, touch, gamepad, Bluetooth-gamepad and virtual-control profiles/states (`runtime/core/input-abstraction.mjs`). The libretro host accepts input commands; physical controller/Bluetooth/touch devices are not hardware-tested. |
| G. Save Management | IMPLEMENTED + TESTED | Save paths isolated by user_id / game_id / runtime_id with strict slot names and state hashes (`runtime/core/save-manager.mjs`). FCEUmm save/load was executed in the adapter test. |


## Runtime data flow

```text
User selects game (existing AIGAMERIA flow)
  -> client platform detector supplies environment (os/arch/browser/features)
  -> POST /api/v1/runtime/resolve
  -> compatibility resolver reads generated runtime catalog + license policy evidence
  -> selected runtime_id or honest blocker
  -> POST /api/v1/runtime/install (core artifact + license enforcement)
  -> POST /api/v1/runtime/launch
  -> lifecycle manager creates isolated session
  -> libretro host child process loads core + user-supplied game file
  -> pause/resume/reset/save-state/load-state/stop + audited responses
```

## Source-vault to runtime mapping

| Metric | Value |
| --- | --- |
| Imported source projects inspected | 101 |
| Runtime entries generated | 101 |
| Implemented adapter entries | 20 |
| Build-verified entries | 8 |
| Runtime-verified entries | 1 |
| Functionally verified entries | 0 |
| License classes | APPROVED_WITH_RESTRICTIONS: 45; APPROVED: 38; REVIEW_REQUIRED: 18 |


## Storage and distribution

The 3.69 GB source vault is not packaged into a runtime installation. The runtime uses a generated catalog plus optional runtime downloads/packages. Each runtime entry records source commit, build status, license/obligations, firmware requirement, game-file requirement and adapter availability. Installation copies only the compiled core artifact for the requested runtime into a versioned directory keyed by source commit; logs and state are separated. Distribution must include required license notices and source-availability obligations. No commercial ROM/BIOS/firmware/game asset is bundled.

## Security boundary

The browser client only sends declared environment/requirements. The HTTP API requires bearer authentication on dynamic endpoints, validates every field, never builds a shell command from request text, resolves game/save paths inside fixed directories, limits body/process/time/session sizes, launches a separate child process with a minimal environment and writes audit logs without bearer tokens. See [RUNTIME-SECURITY-REPORT.md](RUNTIME-SECURITY-REPORT.md).

## Module map

- `runtime/catalog/runtime-catalog.json` — generated registry and availability evidence.
- `runtime/core/runtime-registry.mjs` — catalog loader/filter API.
- `runtime/core/platform-detector.mjs`, `runtime/client/platform-detect.mjs` — platform detection.
- `runtime/core/compatibility-resolver.mjs` — evidence-based selection.
- `runtime/core/adapters/runtime-adapter.mjs`, `runtime/core/adapters/libretro-core-adapter.mjs` — adapter interface + implemented libretro adapter.
- `runtime/core/lifecycle-manager.mjs`, `runtime/core/save-manager.mjs`, `runtime/core/input-abstraction.mjs` — lifecycle, saves and input.
- `runtime/core/server/http-server.mjs` — guarded API server.
- `runtime/core/security/*` — authentication, safe paths, archive guard.
- `runtime/native/libretro-host.c` — native libretro host protocol.
- `runtime/evidence/` — real logs, hashes and test evidence.

## Explicit limits of this vertical slice

- Only FCEUmm is runtime/functionally verified through the adapter, on Linux x64, using a generated homebrew NES test ROM.
- Browser, Windows, macOS, Android and iOS have detection/strategy coverage but no runtime-verified execution adapter here.
- The 3.69 GB source vault remains a source reference collection, not a preinstalled runtime distribution.
- AI Gaming capabilities in the runtime catalog are source-keyword evidence only; no AI agent has yet been given host access.

