# AIGAMERIA Universal Gaming Runtime

This directory contains the modular runtime vertical slice built on top of the 101 imported source-vault projects. It is additive to the existing catalog, games, routes and API; it does not redesign the homepage and does not deploy production.

## What is implemented

- Generated runtime registry from actual source-vault metadata (`runtime/catalog/runtime-catalog.json`).
- Node and browser device/platform detection (`runtime/core/platform-detector.mjs`, `runtime/client/platform-detect.mjs`).
- Evidence-based compatibility resolver (`runtime/core/compatibility-resolver.mjs`).
- Common runtime adapter interface and a native **libretro core host** adapter (`runtime/core/adapters/`).
- Isolated child-process lifecycle manager with install, launch, pause, resume, reset, stop, save/load state, status and shutdown.
- Input abstraction and isolated save-state paths.
- Guarded HTTP API (`runtime/core/server/http-server.mjs`) with bearer auth, strict validation, safe paths, rate limiting, resource limits and audit logging.
- Verified vertical slice: FCEUmm libretro core executed on Linux x64 with a generated homebrew NES test ROM.

## Honest limits

- Only **FCEUmm** is runtime/functionally verified through the adapter, on **Linux x64**, with a generated homebrew NES fixture. This is not a commercial game compatibility claim.
- Browser, Windows, macOS, Android and iOS have platform detection/strategy coverage but no runtime-verified execution adapter here.
- Browser console emulation is not claimed: the implemented adapter is a native libretro host, not a browser runtime.
- AI Gaming capabilities in the catalog are source-keyword evidence only; no AI agent has host access.
- The 3.69 GB source vault is not packaged into runtime installations. Installation copies only the selected compiled core artifact; game files remain user-supplied.

## Commands

```bash
npm install
npx playwright install --with-deps chromium
npm run runtime:catalog
npm run runtime:verify
npm run runtime:docs
```

The full verification run builds the native host and FCEUmm, runs unit/security/license/catalog/resolver/API/browser tests and existing checks, writes logs under `runtime/evidence/logs/` and regenerates the ten required root documents.

## Key documents

- [UNIVERSAL-RUNTIME-ARCHITECTURE.md](../UNIVERSAL-RUNTIME-ARCHITECTURE.md)
- [RUNTIME-COMPATIBILITY-MATRIX.md](../RUNTIME-COMPATIBILITY-MATRIX.md)
- [RUNTIME-LICENSE-AUDIT.md](../RUNTIME-LICENSE-AUDIT.md)
- [RUNTIME-VERIFICATION-REPORT.md](../RUNTIME-VERIFICATION-REPORT.md)
- [RUNTIME-API-SPECIFICATION.md](../RUNTIME-API-SPECIFICATION.md)
- [RUNTIME-ADAPTER-SPECIFICATION.md](../RUNTIME-ADAPTER-SPECIFICATION.md)
- [PLATFORM-EXECUTION-STRATEGY.md](../PLATFORM-EXECUTION-STRATEGY.md)
- [AI-GAMING-INTEGRATION.md](../AI-GAMING-INTEGRATION.md)
- [RUNTIME-SECURITY-REPORT.md](../RUNTIME-SECURITY-REPORT.md)
- [IMPLEMENTATION-ROADMAP.md](../IMPLEMENTATION-ROADMAP.md)
