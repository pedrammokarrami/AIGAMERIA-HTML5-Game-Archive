# AIGAMERIA Universal Gaming Source Vault

This directory contains locally stored upstream source snapshots for open-source gaming technology: console and multi-system emulators, libretro cores, PC compatibility layers, game source ports, engines, modding infrastructure and AI Gaming observation/control tools.

Unlike a list of links, every imported project here has real source files and its own `AIGAMERIA-SOURCE.json` provenance record. The catalog system catalog and its browser-gaming playability claims remain separate; this vault is for technology reuse and future AIGAMERIA AI Gaming work.

## Read first

- [Source vault index](../SOURCE-VAULT-INDEX.md)
- [Manifest](../SOURCE-IMPORT-MANIFEST.json)
- [Source health report](../SOURCE-HEALTH-REPORT.md)
- [Build compatibility matrix](../BUILD-COMPATIBILITY-MATRIX.md)
- [Update guide](../SOURCE-UPDATE-GUIDE.md)
- [Discovery log](../DISCOVERED-PROJECTS.md)

## Structure

```text
source-vault/
├── emulators/                 # standalone and browser-WASM emulator snapshots
│   ├── nintendo/
│   ├── sony/
│   ├── sega/
│   ├── xbox/
│   ├── atari/
│   ├── arcade/
│   ├── browser-wasm/
│   ├── dos/
│   └── other/
├── multi-system/              # frontends, frameworks, controller/libretro glue
├── emulator-cores/
│   ├── libretro/              # real libretro cores + libretro-common API
│   └── standalone-cores/
├── pc-compatibility/          # wine, proton, dxvk, box64, fex, other
├── game-ports/                # pc-ports, android-ports, browser-ports, console-ports
├── game-engines/              # open-source, reimplementations, reverse-engineered, browser multiplayer
├── modding/                   # mod loaders, patching, modifications, tools
├── ai-gaming/                 # observation, input automation, game state, RL, vision, testing
├── source-manifests/          # generated import/build/integrity reports and logs
├── build-scripts/             # pointer to reproducible scripts
└── documentation/             # pointer to required reports
```

## Policy summary

- Upstream source is imported as a shallow snapshot with exact commit provenance, not as a bare submodule pointer. Submodules are fetched initially where technically possible; missing submodules and LFS pointers are recorded.
- Upstream LICENSE/NOTICE files and copyright headers are preserved. Missing/unclear license information is recorded as `UNVERIFIED`; it is not a rejection, and it is not a claim of commercial reusability.
- Commercial ROMs, BIOS/firmware dumps, encryption keys, game images, prebuilt binaries and generated dependency/cache folders are excluded. BYO game-file projects remain BYO.
- Updates refuse to overwrite locally modified snapshots. Local content hashes are recorded per project.
- Build statuses are honest: `BUILD_VERIFIED` only when a real probe passed; `PARTIALLY_BUILDABLE` only when an earlier stage passed and a later stage failed; heavy builds are source-only.
- AI integration scores are literal source-keyword evidence only and are not runtime-verified.
- Counts and reports are generated from local metadata; never hand-edit generated totals.

## Add, import, verify

```bash
npm run vault:discover
npm run vault:import
npm run vault:verify
npm run vault:build
npm run vault:reports
```

See [SOURCE-UPDATE-GUIDE.md](../SOURCE-UPDATE-GUIDE.md) for the full workflow, policy limits and GitHub Actions behavior.
