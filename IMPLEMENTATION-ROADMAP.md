# Implementation Roadmap

Generated 2026-12-18T09:41:18.015Z. This is an implementation and verification plan, not a claim that all listed work is complete. The source vault remains intact; no game catalog data/homepage was redesigned and no production deployment was made.

## Completed vertical slice

- Generated runtime catalog from 101 actual imported source projects with 30 UNVERIFIED-license investigations and 6 honest platform strategies.
- Implemented platform detection (Node + browser), compatibility resolver, adapter interface, libretro native host adapter, lifecycle manager, save isolation, input abstraction, guarded HTTP API and audit logs.
- Built and executed FCEUmm through the adapter on Linux x64 with a generated homebrew NES test fixture; real frames, state round-trip and reset were recorded.
- Preserved existing catalog routes/data and ran existing validation/tests with logs (see verification report).

## Prioritized verification plan

### 1. Stable emulator cores

Stable libretro cores with build verification first (FCEUmm already runtime-verified; next: Gambatte, ProSystem, Nestopia, then remaining libretro cores).

Priority examples from the imported catalog: libretro-libretro-gambatte, libretro-prosystem-libretro, libretro-nestopia, libretro-beetle-psx-libretro, libretro-genesis-plus-gx, libretro-fbneo.

### 2. Browser/WebAssembly emulators

Define a real browser/WASM adapter, verify COOP/COEP + SharedArrayBuffer and a booted test, then mark browser execution. No browser playability is claimed yet.

Priority examples from the imported catalog: EmulatorJS, webretro, webЯcade, Nostalgist, TabStationToo, rpcs3-wasm.

### 3. Popular console systems

Add standalone/console adapters and platform builds; verify with generated/homebrew test fixtures and user-supplied firmware where required.

Priority examples from the imported catalog: Dolphin, Cemu, PCSX2, PPSSPP, DuckStation, melonDS, mGBA, xemu, Xenia.

### 4. PC compatibility layers

Verify Windows application/game execution paths in isolated images; document Wine/Proton/DXVK/VKD3D-Proton/Box64/Box86/FEX architecture and license obligations.

Priority examples from the imported catalog: Wine, Proton, DXVK, VKD3D-Proton, Box64, Box86, FEX.

### 5. Game ports

Add per-port process adapters and BYO game-file validation; test with user-supplied/open test data and document missing assets.

Priority examples from the imported catalog: OpenLara, OpenXcom, VCMI, fheroes2, DevilutionX, OpenRW, Shipwright, sm64ex.

### 6. Game engines

Add engine/reimplementation build+boot tests, scripting/plugin capability checks and BYO data boundaries.

Priority examples from the imported catalog: OpenMW, OpenRCT2, OpenTTD, OpenRA, raylib, libGDX, LÖVE, MonoGame.

### 7. AI gaming environments

Connect observation/state/input adapters under explicit permissions; test a real environment loop with frame/state/action evidence and no unrestricted host access.

Priority examples from the imported catalog: Gymnasium, PettingZoo, MiniGrid, ViZDoom, Stable-Baselines3, OpenAI Retro, MineRL, MineDojo.

### 8. Modding projects

Define safe mod discovery/load policies, per-game adapters and untrusted archive/plugin handling; verify with test games/user files.

Priority examples from the imported catalog: BepInEx, MelonLoader, MinecraftForge, Fabric Loader, NeoForge, Sodium, Iris, VulkanMod, PKHeX.

## Verification requirements for every future project

1. Read real upstream build instructions and record build system/dependencies.
2. Build in an isolated environment; preserve exact command, exit code and log.
3. Run a basic functional test where possible (generated/homebrew fixture or user-supplied file); record platform limitations.
4. Keep SOURCE_VERIFIED, BUILD_VERIFIED, RUNTIME_VERIFIED and FUNCTIONALLY_VERIFIED separate.
5. Update the generated catalog, license audit and compatibility matrix from evidence, never from descriptions.

## Known blockers / remaining work

- Only FCEUmm is runtime/functionally verified on Linux x64; 100 other source projects are not runtime-verified.
- Build-verified source projects: 8; not build-tested in this slice: 93.
- Browser execution adapter is not implemented; no browser playable claim.
- Switch/PS4/PS5/Xbox One/Series runtime routes remain unverified; no universal compatibility.
- AI Gaming tools are source evidence only; no AI agent loop or permission service yet.
- Optional runtime downloads/packages and dependency installation are designed but not implemented as a package manager; the source vault is not packaged into installations.
- Existing AIGAMERIA UI integration (game selection -> runtime selection -> launch) is specified but not wired into the homepage; no redesign performed.
- No production deployment; no merge of the source-vault PR.

