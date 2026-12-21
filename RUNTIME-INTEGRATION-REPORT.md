# AIGAMERIA — Universal Ready-Made Game Runtime Integration

Written 2026-12-21. Repository `pedrammokarrami/AIGAMERIA-HTML5-Game-Archive`.
Principle: **integrate existing working runtimes, do not build engines.**

## 1. Complete inventory of existing usable runtimes

Sources read in this phase (real evidence, not memory):

- `AIGAMERIA-HTML5-Game-Archive` (MIT, `main` @ `cd87185`, latest CI run
  `50051604149`, 2026-12-17): 48 games, 52 web ports, 15 reviewed sources;
  **6 PLAYABLE**, 0 partially playable, 21 `EXTERNAL_ONLY`, 13 `NEEDS_ASSETS`,
  3 `BROKEN`, 8 `UNVERIFIED`, 1 `UNAVAILABLE`; 3 platforms with a verified
  browser-playable game (NES, Atari 2600, Browser HTML5). Its CI has real
  Chromium probes for **A Dark Room**, **Hextris**, **Astray**, **Chrome Dino**,
  **Battle City**, **River Raid** (6 of 6 passed, commit `c0753fa`).
- `Avatarchik/opensa` (AGPL-3.0, v0.2.0, 2026-06-23, last push 2026-06-25):
  from-scratch TypeScript + three.js engine **compatible with RenderWare** —
  DFF/TXD/COL/IMG, IPL/IDE world streaming with LOD swap, frustum culling and
  fog; Rapier physics player, vehicles with embedded collision, character with
  `ped.ifp` animation, water, timecyc, weather, `map.zon`/`info.zon`/GXT
  districts, teleports, particles, effects, breakables, `tobj`, `2dfx`, debugger
  and viewers; game-build archives in ~50 MB content-hashed chunks, Cache
  Storage VFS, and a **local raw-install loader through the File System Access
  API** (nothing uploaded). No bundled game assets.
- `in0finite/SanAndreasUnity` (MIT, commit `f685c437`): Unity project, WebGL
  needs a `UNITY_LICENSE`; no licensed build exists yet (BUILD_BLOCKED).
- Prior local audits (from AIGAMERIA's other Phase 1/2 reports):
  `re3:SA` (re3:SA DMCA-blocked on GitHub 2021-09-29; re3 code MIT; PoU/no
  licence note for SA), `OpenRW` (GPL-3.0, GTA III desktop only),
  `gta-reversed` (no licence file), `wasmarcade.com/san-andreas` (closed
  recomp streaming its own ~5 GB).
- Known browser emulator runtimes named in the archive README: **EmulatorJS**,
  **webЯcade**, **WebRetro**, **Nostalgist.js**, **js-dos**, plus browser ports
  and browser-native HTML5 games.

## 2. Ready-to-use engines and emulators

| runtime | platforms | licence | status in this phase |
|---|---|---|---|
| Browser HTML5 / WebGL / WASM (the game's own build) | browser | per game | **ready** — 4 verified PLAYABLE games (real Chromium probes) |
| NES browser port (Battle City) | NES | per port | **ready** — 1 verified PLAYABLE game |
| Atari 2600 browser port (River Raid) | Atari 2600 | per port | **ready** — 1 verified PLAYABLE game |
| **OpenSA** | GTA San Andreas | AGPL-3.0 | **integration candidate** — browser engine with physics, player, vehicles, streaming; bring-your-own files |
| SanAndreasUnity | GTA San Andreas | MIT (+ submodule licence audit) | blocked on a Unity licence |
| EmulatorJS | NES/SNES/N64/GB/GBC/GBA/PS1/Saturn/Arcade | GPL-3.0 (cores: per core) | candidate for ROM games; not yet booted by us |
| js-dos | MS-DOS | check js-dos API version licence | candidate for DOS games |
| Ruffle | Flash | MIT/Apache-2.0 | candidate for SWF |
| webЯcade | retro consoles | GPL-3.0 | alternative if EmulatorJS does not fit |

## 3. Actual integration candidates

1. **OpenSA for GTA San Andreas** (the mission's Phase 3): vendor its source
   (40 MB repo, Nx/vite), build it unchanged, open it through the adapter's
   same-origin frame and point it at the visitor's own GTA SA folder through
   its File System Access API loader. No custom parser is developed any more.
2. **The archive's own verified browser games** for Browser HTML5, NES and Atari
   2600: open the game page in a same-origin iframe, which is already verified
   by the archive's CI.
3. **EmulatorJS / js-dos / Ruffle** as generic emulator adapters for ROM/disk
   games the visitor owns.

## 4. Projects that should be abandoned

- **AIGAMERIA's own `gta-sa-rw-formats.js` + `gta-sa-runtime.js`** (the custom
  RenderWare parser and GTA SA engine of Phases 1–3): abandoned as the engine
  per the universal mission; superseded by OpenSA. No further feature work.
- **SanAndreasUnity** as the primary path until `UNITY_LICENSE` exists.
- **re3:SA**, **OpenRW**, **gta-reversed** for the browser (desktop engines,
  no browser build; re3:SA DMCA-blocked; gta-reversed no licence).
- **wasmarcade.com/san-andreas** (closed recomp, streams its own 5 GB).
- Any further GTA III / Vice City custom-engine work until a browser runtime is
  chosen from the list above.

## 5. Working runtime integration architecture

One adapter contract in front of every runtime; each runtime keeps its own
architecture untouched (no rewriting):

```
Game Library / Console TV
        │ chooses a game record and its platform
        ▼
Runtime Registry (runtime-registry.json)
        │ picks the adapter for that platform
        ▼
GameRuntimeAdapter
  mount({ element, game, files, settings }) → Session
  Session: boot() · sendInput(event) · setFullscreen(bool)
           saveSlot(slot) · loadSlot(slot) · destroy()
  events: ready · error · save · input · exit
```

- **Host (AIGAMERIA)** owns: game record (from the archive's catalog/API),
  the **local** user files (File System Access API or a folder input; nothing
  uploaded), input mapping (keyboard, gamepad, touch), fullscreen, save slots in
  IndexedDB, error bar and the responsive frame.
- **Runtime adapters**:
  - `iframe-same-origin`: opens the game's/port's page (browser-native games,
    ports, OpenSA build) inside a same-origin frame; the page keeps its own
    stack, and `postMessage` carries input/save/ready/error.
  - `opensa`: the vendored OpenSA build, fed the visitor's own GTA SA folder
    locally, with its own vehicles, character, streaming and saves.
  - `emulatorjs` / `js-dos` / `ruffle`: the emulator's own loader with the
    visitor's ROM/disk; core and machine stay as they ship.
- **Launch flow**: game → adapter from the registry → if the runtime needs files,
  ask for the visitor's own folder (never uploaded) → boot in the frame →
  fullscreen and input bridge → save slots in IndexedDB → any error appears in the
  unified bar, never hidden.

## 6. Genuinely verified playable games (real probe evidence only)

From the archive's own CI (`validation/reports/latest-summary.json`, run
`50051604149`, 2026-12-17, commit `c0753fa`): **6 of 6 Chromium probes
passed** (game surface visible, non-blank, no fatal page error, input effect):

| platform | game | runtime | gate E |
|---|---|---|---|
| Browser HTML5 | A Dark Room | the game's own build | **verified** |
| Browser HTML5 | Hextris | the game's own build | **verified** |
| Browser HTML5 | Astray | the game's own build | **verified** |
| Browser HTML5 | Chrome Dino | the game's own build | **verified** |
| NES | Battle City (browser port) | browser port | **verified** |
| Atari 2600 | River Raid (browser port) | browser port | **verified** |

No verified OpenSA or EmulatorJS gameplay exists in this archive yet; OpenSA's
public demo (`opensa.cc`, community mod content) is not our own verification.

## 7. Phase gates (A source discovered · B source built · C runtime booted · D real game loaded · E actual gameplay verified)

| runtime | A | B | C | D | E |
|---|---|---|---|---|---|
| Browser HTML5 games | PASS | PASS | PASS | PASS | **PASS (4 games)** |
| NES / Atari 2600 browser ports | PASS | PASS | PASS | PASS | **PASS (2 games)** |
| OpenSA | PASS | NOT RUN (not built by us yet) | NOT RUN | NOT RUN | NOT RUN |
| SanAndreasUnity | PASS | BLOCKED (no `UNITY_LICENSE`) | BLOCKED | BLOCKED | BLOCKED |
| EmulatorJS / js-dos / Ruffle / webЯcade | PASS (source known) | NOT RUN | NOT RUN | NOT RUN | NOT RUN |
| re3:SA / OpenRW / gta-reversed | PASS | NOT RUN | NOT RUN | NOT RUN | NOT RUN (desktop only) |

## 8. Blockers and legal requirements

- **OpenSA (AGPL-3.0)**: building and vendoring its source is permitted; if a
  modified build is run as a network service its source must be offered to users.
  GTA San Andreas assets, names and trademarks belong to Rockstar/Take-Two and are
  **not** covered by the licence — the visitor supplies their own legal copy.
  (The repository's own `README` says it is an unofficial, non-commercial fan
  project, not affiliated with Rockstar.)
- **SanAndreasUnity**: a `UNITY_LICENSE` secret is needed before its WebGL build
  can run; MirrorLite, UnityStandardAssets, NavMeshes and UGameCoreUtilities
  carry no licence file and must be audited before distribution.
- **ROM/disk games (EmulatorJS, js-dos, Ruffle)**: the visitor must supply
  their own legally owned ROM/disk; the emulator's GPL licence never grants the
  game's assets.
- **Archive licences**: of its 15 reviewed sources, 8 have a clear licence and 7
  are unclear (`api/v1/stats.json`); games under `UNVERIFIED` legal status (38)
  cannot be presented as cleared for redistribution.
- **CI**: no real GTA SA files are in the repository, so the OpenSA real-game
  run stays **BLOCKED** until a legal folder is passed in (locally through the
  browser's folder picker).

## Git safety

- `main` untouched; backup branch kept
  (`backup/universal-runtime-before-2026-12-21`); changes on a dedicated branch
  `feat/universal-runtime-integration`. No deploy, no merge without approval.
- The local clone of this archive repository had no commits and the large (1.4 GB)
  remote fetch timed out (`libgit2 fetch failed`), so these files are the first
  commit of this branch; they add only `runtime-registry.json` and this report.
