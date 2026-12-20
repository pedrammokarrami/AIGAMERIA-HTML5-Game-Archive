# AAA & High-Graphics Gaming Discovery Report

- Generated at: 2026-12-20 (2026-12-20T06:30:38.643Z)
- Source manifest: `catalog/aaa-discovery.json`
- Game catalog: `catalog/games.json`
- Machine-readable API: `api/v1/aaa-games.json`
- Verification overlay: `validation/aaa-verification.json`
- Real Playwright evidence: `validation/reports/aaa-evidence/<id>.json`
- Playwright results: `validation/reports/playwright-results.json`
- CI run: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50589796374
- Commit SHA: `6bff9fae057795dabfd37f89b65e55b1b492a0e4`

## Summary

| Metric | Count |
|---|---:|
| Discovered famous AAA / high-graphics games | 123 |
| Actual PLAYABLE_VERIFIED (passing real Playwright evidence) | 6 |
| BROWSER_PORT (browser route found, not verified by this mission) | 16 |
| ENGINE_AVAILABLE (open/source engine exists, no verified browser build) | 5 |
| BYOG_REQUIRED (needs the user's legally owned files) | 60 |
| CLOUD_ONLY (remote/cloud streaming only) | 24 |
| RESEARCH_REQUIRED (no verified browser execution route yet) | 12 |
| BLOCKED | 0 |
| Browser-executable routes recorded | 106 |
| Entries needing user-owned files | 78 |
| Entries with passing or recorded gameplay tests | 6 |
| High-graphics 3D entries (AAA_3D or 3D_HIGH) | 62 |
| Real Playwright evidence files present | 7 |
| Promoted from declared status by passing evidence | 6 |

The actual playable count is the number of entries whose `status` is `PLAYABLE_VERIFIED`, not the number of entries that mention a browser port or have a project link.

## Status definitions

| Status | Meaning |
|---|---|
| `PLAYABLE_VERIFIED` | A real Playwright run in this branch loaded the game runtime, drew a non-blank game surface, accepted real keyboard/mouse input and recorded visible gameplay change with no fatal page error. |
| `BROWSER_PORT` | A browser port exists and is linked, but this mission has not verified real gameplay with a passing Playwright run. |
| `ENGINE_AVAILABLE` | An open engine or source project exists for the game, but the game needs a build/source step or wrapper before it can run in a browser. |
| `BYOG_REQUIRED` | The browser route exists but needs the user's legally owned original ROM/ISO/BIOS/game data files. |
| `CLOUD_ONLY` | The game is only accessible through remote/cloud gaming streaming; it is not a local browser build. |
| `RESEARCH_REQUIRED` | Not enough evidence of a real browser execution route yet; listed as a research target. |
| `BLOCKED` | No viable legal browser execution route identified. |

## Declared vs effective status

| Status | Declared in manifest | Effective after evidence |
|---|---:|---:|
| `PLAYABLE_VERIFIED` | 0 | 6 |
| `BROWSER_PORT` | 22 | 16 |
| `ENGINE_AVAILABLE` | 5 | 5 |
| `BYOG_REQUIRED` | 60 | 60 |
| `CLOUD_ONLY` | 24 | 24 |
| `RESEARCH_REQUIRED` | 12 | 12 |
| `BLOCKED` | 0 | 0 |

Declared statuses are research classifications from the discovery manifest. Effective statuses additionally apply `validation/aaa-verification.json`, which only promotes an entry to `PLAYABLE_VERIFIED` when a real Playwright evidence file passed the canvas, input, visible-change and fatal-error checks.

## Graphics tier and platform coverage

| Graphics tier | Count |
|---|---:|
| 2D_CLASSIC | 21 |
| 3D_CLASSIC | 34 |
| 3D_HIGH | 8 |
| 3D_PRE_RENDERED | 5 |
| 3D_VOXEL | 1 |
| AAA_3D | 54 |

Franchises represented: Age of Empires (3), Age of Mythology (1), Assassin's Creed (4), Bully (1), Burnout (2), Command & Conquer (9), Counter-Strike (2), Crash Bandicoot (1), Devil May Cry (2), Diablo (1), Doom (1), Driver (1), FIFA (5), FlatOut (1), God of War (3), Grand Theft Auto (5), Half-Life (2), Halo (3), Mafia (1), Max Payne (2), Metal Gear (1), Midtown Madness (1), Minecraft (1), Mortal Kombat (4), NBA (2), NBA 2K (1), Need for Speed (4), Prince of Persia (6), Pro Evolution Soccer (4), Quake (3), Resident Evil (4), Silent Hill (1), Splinter Cell (6), Spyro (1), StarCraft (2), Street Fighter (4), Stronghold (2), Super Mario (1), Tekken (4), The Elder Scrolls (1), The Legend of Zelda (2), The Simpsons (1), Tomb Raider (8), TrackMania (1), Unreal (2), WWE (3), Warcraft (3).

Platforms referenced: `arcade` (12), `cps1` (1), `dreamcast` (8), `game-boy` (6), `game-boy-advance` (7), `game-boy-color` (1), `game-gear` (4), `gamecube` (17), `mega-drive` (7), `ms-dos` (7), `nintendo-3ds` (2), `nintendo-64` (6), `nintendo-ds` (9), `nintendo-switch` (2), `pc-engine` (1), `playstation` (24), `playstation-2` (43), `playstation-3` (23), `playstation-4` (9), `playstation-vita` (2), `psp` (11), `sega-saturn` (5), `snes` (7), `wii` (9), `wii-u` (3), `windows-classic` (95), `xbox-360` (33), `xbox-classic` (29), `xbox-one` (9).

Runtime strategies: `bring_your_own_game_files` (60), `browser_port` (16), `cloud_streaming` (24), `engine_or_source_build` (5), `research` (12), `verified_browser_play` (6).

Legal statuses: `PARTIAL_OPEN_LICENSE` (70), `UNVERIFIED` (53).

## Actually verified playable games

| Game | Declared | Verified at | Evidence | Legacy web port | Official source |
|---|---|---|---|---|---|
| Max Payne | `BROWSER_PORT` | 2026-12-20 | `validation/reports/aaa-evidence/max-payne.json` | `PLAYABLE` (AAA discovery: MaxPayne.cc (Max Payne static recompilation)) | https://github.com/Caliko06/maxpayne-re |
| Prince of Persia | `BROWSER_PORT` | 2026-12-20 | `validation/reports/aaa-evidence/prince-of-persia.json` | `PLAYABLE` (AAA discovery: PrinceJS (HTML5/JavaScript reimplementation of the MS-DOS version)) | https://github.com/oklemenz/PrinceJS |
| Quake | `BROWSER_PORT` | 2026-12-20 | `validation/reports/aaa-evidence/quake.json` | `PLAYABLE` (AAA discovery: Qwasm (GMH-Code)) | https://github.com/GMH-Code/Qwasm |
| Quake II | `BROWSER_PORT` | 2026-12-20 | `validation/reports/aaa-evidence/quake-ii.json` | `PLAYABLE` (AAA discovery: Qwasm2 (GMH-Code)) | https://github.com/GMH-Code/Qwasm2 |
| Unreal Tournament | `BROWSER_PORT` | 2026-12-20 | `validation/reports/aaa-evidence/unreal-tournament.json` | `PLAYABLE` (AAA discovery: Unreal Engine Web Ports — Unreal Tournament v436) | https://unrealcollection.games/ut99-436/ |
| Unreal Tournament 2004 | `BROWSER_PORT` | 2026-12-20 | `validation/reports/aaa-evidence/unreal-tournament-2004.json` | `PLAYABLE` (AAA discovery: Unreal Engine Web Ports — Unreal Tournament 2004 v3369) | https://unrealcollection.games/ut2004/ |

## Real Playwright verification targets

| Game | Test entry | Evidence status | Passed | Effective status | Failure |
|---|---|---|---|---|---|
| Max Payne | `max-payne::aaa` | passed | yes | `PLAYABLE_VERIFIED` | — |
| Max Payne 2: The Fall of Max Payne | `max-payne-2::aaa` | failed | no | `BROWSER_PORT` | desktop: No non-blank gameplay frame (at least 500 unique colours) appeared at https://maxpayne2.cc/?level=01_Survival |
| Prince of Persia | `prince-of-persia::aaa` | passed | yes | `PLAYABLE_VERIFIED` | — |
| Quake | `quake::aaa` | passed | yes | `PLAYABLE_VERIFIED` | — |
| Quake II | `quake-ii::aaa` | passed | yes | `PLAYABLE_VERIFIED` | — |
| Unreal Tournament | `unreal-tournament::aaa` | passed | yes | `PLAYABLE_VERIFIED` | — |
| Unreal Tournament 2004 | `unreal-tournament-2004::aaa` | passed | yes | `PLAYABLE_VERIFIED` | — |

A target passes only when the real Chromium test loads the page, clicks the age/start controls, waits for a visible canvas, observes a non-blank canvas, sends real mouse/keyboard input and observes a visible canvas change with no fatal page errors. A screenshot or page load alone never promotes a status.

Failed evidence in this run: max-payne-2 (`BROWSER_PORT`). Failed evidence is never hidden or counted as playable.

## Games worth implementing in AIGAMERIA next

These are the discovered entries with an existing browser port, an open/source engine, or a documented BYOG route that have not yet passed AAA Playwright verification. Cloud-only and research-only entries are not listed as directly implementable.

| Game | Effective status | Project | Engine | Requirements | Source |
|---|---|---|---|---|---|
| Counter-Strike: Source | `BROWSER_PORT` | PLAYCS.CC CS: Source browser client | Server-backed browser client (engine not verified) | Browser desktop/laptop; Live server list; cache for game data | https://playcs.cc/ |
| Doom 3 | `BROWSER_PORT` | D3Wasm / dhewm3 browser | id Tech 4 compiled to WebAssembly + WebGL (dhewm3 derivative) | Desktop browser with WebGL/WebGPU; Free Doom 3 demo data (about 400-485 MB) or own PK4 files; Large download | https://github.com/gabrielcuvillier/d3wasm |
| Grand Theft Auto III | `BROWSER_PORT` | WASM Arcade re3 browser port / GTA3-WASM | re3 compiled to WebAssembly + WebGL2; OPFS streamed assets | Desktop browser with WebGL 2 and hardware acceleration; Streamed assets cached in the browser | https://github.com/Antriksh1984/GTA3-WASM |
| Grand Theft Auto IV | `BROWSER_PORT` | WASM Arcade recomp + WebGPU | Recompilation compiled to WebAssembly with WebGPU | Desktop browser with WebGPU and WebAssembly; Large streamed/cached data | https://wasmarcade.com/gta4 |
| Grand Theft Auto V | `BROWSER_PORT` | WASM Arcade RAGE port | RAGE engine compiled to WebAssembly, WebGPU rendering | Desktop Chrome/Edge with WebGPU; 4 GB RAM minimum (8 GB+ recommended); about 600 MB before menu and 1 GB early data | https://wasmarcade.com/gta-5 |
| Grand Theft Auto: San Andreas | `BROWSER_PORT` | WASM Arcade recomp browser port | Recompilation compiled to WebAssembly; streamed assets | Desktop Chrome/Edge with WebAssembly JSPI and cross-origin isolation; WebGL 2 and hardware acceleration; About 5 GB streamed data; 8 GB free recommended | https://wasmarcade.com/san-andreas |
| Grand Theft Auto: Vice City | `BROWSER_PORT` | WASM Arcade reVC browser port | reVC compiled to WebAssembly + WebGL2; streamed assets | Chrome/Edge desktop with WebGL 2 and hardware acceleration; About 2 GB browser heap; iPhone/iPad Safari not supported | https://github.com/GTAmodding/reVC |
| Half-Life 2 | `BROWSER_PORT` | Half-Life 2 browser port (lucasigel.com) | Source engine compiled to WebAssembly + WebGL2 (Emscripten) | Desktop browser with WebAssembly and WebGL2; Stable connection for asset load | https://lucasigel.com/hl2 |
| Mafia: The City of Lost Heaven | `BROWSER_PORT` | Mafia browser build (streamed PC game) | WebAssembly streamed PC build (engine not stated) | Desktop browser with hardware acceleration; Keyboard and mouse; stable connection and browser storage; No touch layout | https://old-school-games.win/mafia |
| Max Payne 2: The Fall of Max Payne | `BROWSER_PORT` | MaxPayne2.cc (Max Payne 2 browser port) | Max Payne 2 PC v1.01 x86 -> WebAssembly static recompilation; browser layer for Windows and DirectX 8 | WebAssembly threads, SharedArrayBuffer and WebGPU or WebGL 2; Chrome or Safari; Firefox is not supported yet; Keyboard/mouse or gamepad; touch controls on phones/tablets; landscape on phones | https://github.com/Caliko06/max-payne-2-browser |
| Minecraft 1.8.8 | `BROWSER_PORT` | WASM Arcade EaglercraftX browser build | EaglercraftX WebAssembly Java runtime | Desktop browser with WebGL/WebAssembly; Streamed/cached assets | https://wasmarcade.com/minecraft |
| Need for Speed: Most Wanted | `BROWSER_PORT` | NFSMW Online / dezm0n web port | WebAssembly + WebGPU browser port/recompilation | Desktop browser with WebGPU and hardware acceleration; Stable connection and several GB of cache for streamed data | https://github.com/austynoconnor/most-wanted-web |
| Pro Evolution Soccer 2011 | `BROWSER_PORT` | WASM Arcade PSP recomp port | PSP recompiled to WebAssembly; streamed assets | Desktop browser with WebAssembly/WebGL and gamepad or keyboard; Streamed assets cached in browser | https://wasmarcade.com/pes-2011 |
| Quake III Arena | `BROWSER_PORT` | Q3JS (ioquake3 WebAssembly) | ioquake3 compiled to WebAssembly | Desktop browser with WebGL/WebSockets; Compatible game data/server | https://github.com/ioquake/ioq3 |
| The Simpsons: Hit & Run | `BROWSER_PORT` | WASM Arcade native WASM port | Native WASM recompilation with streamed assets | Desktop browser with WebAssembly/WebGL2; Streamed assets cached in browser | https://wasmarcade.com/simpsons |
| Tomb Raider | `BROWSER_PORT` | OpenLara | OpenLara engine (C++ -> WebAssembly/WebGL) | Built-in demo level in the browser build; Own .PHD/.PSX data for retail levels | https://github.com/XProger/OpenLara |
| Command & Conquer | `ENGINE_AVAILABLE` | OpenRA engine / js-dos DOS | OpenRA C# engine (native) or DOSBox-WASM | OpenRA build or DOS game files for js-dos; No official browser one-click route | https://github.com/OpenRA/OpenRA |
| Command & Conquer: Red Alert | `ENGINE_AVAILABLE` | OpenRA engine / js-dos DOS | OpenRA C# engine (native) or DOSBox-WASM | OpenRA build or DOS game files for js-dos; No official browser one-click route | https://github.com/OpenRA/OpenRA |
| The Elder Scrolls III: Morrowind | `ENGINE_AVAILABLE` | OpenMW engine | OpenMW C++ engine (native); browser build not verified | Own Morrowind game data; OpenMW build or compatible wrapper; no verified browser build | https://github.com/OpenMW/openmw |
| The Legend of Zelda: Majora's Mask | `ENGINE_AVAILABLE` | Zelda64Recomp / browser research | N64 recompilation; browser builds not verified | Own Majora's Mask ROM/game data; Native recompilation build; no verified browser port | https://github.com/Zelda64Recomp/Zelda64Recomp |
| The Legend of Zelda: Ocarina of Time | `ENGINE_AVAILABLE` | Ship of Harkinian / browser WASM research | N64 decompilation; browser builds not verified | Own Ocarina of Time ROM/game data; Native Ship of Harkinian build; no verified browser port | https://github.com/HarbourMasters/Shipwright |
| Bully | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 compiled to WebAssembly, WebGPU frontend | Own PS2 BIOS; Own Bully PS2 disc image; WebGPU-capable browser | https://github.com/TabStationToo/TabStationToo |
| Burnout 3: Takedown | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 compiled to WebAssembly, WebGPU frontend | Own PS2 BIOS; Own Burnout 3 PS2 disc image; WebGPU-capable browser | https://github.com/TabStationToo/TabStationToo |
| Command & Conquer: Red Alert 2 | `BYOG_REQUIRED` | Chrono Divide browser client | Chrono Divide custom WebGL engine | Import own Red Alert 2 installation files (.mix) into Chrono Divide; Desktop browser with WebGL | https://chronodivide.com/ |
| Command & Conquer: Yuri's Revenge | `BYOG_REQUIRED` | Chrono Divide browser client | Chrono Divide custom WebGL engine | Own Yuri's Revenge files; Chrono Divide compatibility reported for RA2/YR mods | https://chronodivide.com/ |
| Counter-Strike 1.6 | `BYOG_REQUIRED` | WebXash / Xash3D-FWGS WASM | Xash3D-FWGS compiled to WebAssembly | Own Counter-Strike 1.6 game files (valve and cstrike folders); WebAssembly-capable browser | https://github.com/FWGS/xash3d-fwgs |
| Crash Bandicoot | `BYOG_REQUIRED` | EmulatorJS (PS1 core) | PlayStation emulator (EmulatorJS) in WebAssembly | Own Crash Bandicoot PS1 disc image | https://github.com/EmulatorJS/EmulatorJS |
| Devil May Cry | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own Devil May Cry PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| Devil May Cry 3: Dante's Awakening | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own Devil May Cry 3 PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| Diablo | `BYOG_REQUIRED` | DevilutionX WebAssembly / diabloweb | DevilutionX compiled to WebAssembly | Own DIABDAT.MPQ from Diablo; Browser with WebAssembly | https://github.com/diasurgical/devilutionX |
| Driver | `BYOG_REQUIRED` | EmulatorJS (PS1 core) | PlayStation emulator (EmulatorJS) in WebAssembly | Own Driver PS1 disc image (cue/bin); EmulatorJS PS1 core in browser | https://github.com/EmulatorJS/EmulatorJS |
| FIFA 08 | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own FIFA 08 PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| FIFA 98: Road to World Cup | `BYOG_REQUIRED` | EmulatorJS (PS1 core) | PlayStation emulator (EmulatorJS) in WebAssembly | Own FIFA 98 PS1 disc image | https://github.com/EmulatorJS/EmulatorJS |
| FIFA Soccer 2002 | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own FIFA 2002 PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| God of War | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own God of War PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| God of War II | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own God of War II PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| God of War: Chains of Olympus | `BYOG_REQUIRED` | EmulatorJS (PSP core) | PPSSPP/PSP WebAssembly core | Own Chains of Olympus PSP ISO | https://github.com/EmulatorJS/EmulatorJS |
| Half-Life | `BYOG_REQUIRED` | WebXash / Xash3D-FWGS WASM | Xash3D-FWGS compiled to WebAssembly | Own Half-Life valve folder files; WebAssembly-capable browser | https://github.com/FWGS/xash3d-fwgs |
| Halo: Combat Evolved | `BYOG_REQUIRED` | OpenCE / Halo CE WebAssembly decompilation | OpenCE decompilation compiled to WebAssembly + WebGL2 | Own Halo Xbox XISO/disc files; Desktop browser with WebAssembly; not phone-friendly | https://github.com/andrewnakas/halo-cleanroom |
| Metal Gear Solid | `BYOG_REQUIRED` | EmulatorJS (PS1 core) | PlayStation emulator (EmulatorJS) in WebAssembly | Own Metal Gear Solid PS1 disc image | https://github.com/EmulatorJS/EmulatorJS |
| Mortal Kombat | `BYOG_REQUIRED` | EmulatorJS (arcade/core) | Arcade/console core in WebAssembly (EmulatorJS) | Own Mortal Kombat arcade ROM/console file | https://github.com/EmulatorJS/EmulatorJS |
| Mortal Kombat 4 | `BYOG_REQUIRED` | EmulatorJS (PS1/arcade core) | EmulatorJS in WebAssembly | Own Mortal Kombat 4 arcade ROM or PS1 disc image | https://github.com/EmulatorJS/EmulatorJS |
| Mortal Kombat II | `BYOG_REQUIRED` | EmulatorJS (arcade/core) | Arcade/console core in WebAssembly (EmulatorJS) | Own Mortal Kombat II arcade ROM/console file | https://github.com/EmulatorJS/EmulatorJS |
| NBA Jam: Tournament Edition | `BYOG_REQUIRED` | EmulatorJS (arcade/core) | Arcade/console core in WebAssembly (EmulatorJS) | Own NBA Jam TE ROM/arcade file | https://github.com/EmulatorJS/EmulatorJS |
| NBA Live 2003 | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own NBA Live 2003 disc image | https://github.com/TabStationToo/TabStationToo |
| Need for Speed: Carbon | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 compiled to WebAssembly, WebGPU frontend | Own PS2 BIOS; Own Need for Speed: Carbon PS2 disc image; WebGPU-capable browser | https://github.com/TabStationToo/TabStationToo |
| Need for Speed: Underground | `BYOG_REQUIRED` | nfsu1web (static recompilation) | x86 -> WebAssembly static recompilation, WebGPU | Own Need for Speed: Underground PC game files; WebGPU-capable desktop browser | https://github.com/yurasmetanka/nfsu1web |
| Need for Speed: Underground 2 | `BYOG_REQUIRED` | Underground 2 Revived / nfsu2-web | x86 -> C -> WebAssembly static recompilation, WebGPU | Own Need for Speed: Underground 2 PC game files; WebGPU and WebAssembly threads | https://github.com/th0mk/nfsu2-web |
| Prince of Persia: The Sands of Time | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own Sands of Time disc image | https://github.com/TabStationToo/TabStationToo |
| Prince of Persia: The Two Thrones | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own Two Thrones disc image | https://github.com/TabStationToo/TabStationToo |
| Prince of Persia: Warrior Within | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own Warrior Within disc image | https://github.com/TabStationToo/TabStationToo |
| Pro Evolution Soccer 3 | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own PES 3 PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| Pro Evolution Soccer 6 | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own PES 6 PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| Resident Evil | `BYOG_REQUIRED` | EmulatorJS (PS1 core) | PlayStation emulator (EmulatorJS) in WebAssembly | Own Resident Evil PS1 disc image (cue/bin) | https://github.com/EmulatorJS/EmulatorJS |
| Resident Evil 2 | `BYOG_REQUIRED` | EmulatorJS (PS1 core) | PlayStation emulator (EmulatorJS) in WebAssembly | Own Resident Evil 2 PS1 disc image (cue/bin) | https://github.com/EmulatorJS/EmulatorJS |
| Resident Evil 3: Nemesis | `BYOG_REQUIRED` | EmulatorJS (PS1 core) | PlayStation emulator (EmulatorJS) in WebAssembly | Own Resident Evil 3 PS1 disc image | https://github.com/EmulatorJS/EmulatorJS |
| Resident Evil: Code Veronica | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly (PS2 version) | Own PS2 BIOS; Own Code Veronica PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| Silent Hill | `BYOG_REQUIRED` | EmulatorJS (PS1 core) | PlayStation emulator (EmulatorJS) in WebAssembly | Own Silent Hill PS1 disc image | https://github.com/EmulatorJS/EmulatorJS |
| Spyro the Dragon | `BYOG_REQUIRED` | EmulatorJS (PS1 core) | PlayStation emulator (EmulatorJS) in WebAssembly | Own Spyro the Dragon PS1 disc image | https://github.com/EmulatorJS/EmulatorJS |
| Street Fighter Alpha 3 | `BYOG_REQUIRED` | EmulatorJS (PS1/arcade core) | EmulatorJS in WebAssembly | Own Alpha 3 arcade ROM or PS1 disc image | https://github.com/EmulatorJS/EmulatorJS |
| Street Fighter II: The World Warrior | `BYOG_REQUIRED` | EmulatorJS (arcade/core) | Arcade/console core in WebAssembly (EmulatorJS) | Own Street Fighter II arcade ROM/console file | https://github.com/EmulatorJS/EmulatorJS |
| Street Fighter III: 3rd Strike | `BYOG_REQUIRED` | EmulatorJS (CPS3/arcade core) | EmulatorJS in WebAssembly | Own 3rd Strike arcade ROM | https://github.com/EmulatorJS/EmulatorJS |
| Super Mario 64 | `BYOG_REQUIRED` | sm64js / sm64 WebAssembly decompilation ports | N64 decompilation to JavaScript/WebAssembly (WebGL) | Own Super Mario 64 ROM/game data; WebGL desktop browser | https://github.com/sm64js/sm64js |
| Tekken 2 | `BYOG_REQUIRED` | EmulatorJS (PS1 core) | PlayStation emulator (EmulatorJS) in WebAssembly | Own Tekken 2 PS1 disc image | https://github.com/EmulatorJS/EmulatorJS |
| Tekken 3 | `BYOG_REQUIRED` | EmulatorJS (PS1 core) | PlayStation emulator (EmulatorJS) in WebAssembly | Own Tekken 3 PS1 disc image | https://github.com/EmulatorJS/EmulatorJS |
| Tekken 5 | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own Tekken 5 PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| Tom Clancy's Splinter Cell | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own Splinter Cell PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| Tom Clancy's Splinter Cell: Chaos Theory | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own Chaos Theory PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| Tom Clancy's Splinter Cell: Double Agent | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own Double Agent PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| Tom Clancy's Splinter Cell: Pandora Tomorrow | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own Pandora Tomorrow PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| Tomb Raider II | `BYOG_REQUIRED` | OpenLara with user data | OpenLara WebGL/WebAssembly | Own Tomb Raider II level/data files; OpenLara compatible data | https://github.com/XProger/OpenLara |
| Tomb Raider III: Adventures of Lara Croft | `BYOG_REQUIRED` | OpenLara with user data | OpenLara WebGL/WebAssembly | Own Tomb Raider III data files | https://github.com/XProger/OpenLara |
| Tomb Raider: Anniversary | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own Anniversary disc image | https://github.com/TabStationToo/TabStationToo |
| Tomb Raider: Chronicles | `BYOG_REQUIRED` | OpenLara with user data | OpenLara WebGL/WebAssembly | Own Tomb Raider V data files | https://github.com/XProger/OpenLara |
| Tomb Raider: Legend | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own Legend PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| Tomb Raider: The Last Revelation | `BYOG_REQUIRED` | OpenLara with user data | OpenLara WebGL/WebAssembly | Own Tomb Raider IV data files | https://github.com/XProger/OpenLara |
| Ultimate Mortal Kombat 3 | `BYOG_REQUIRED` | EmulatorJS (arcade/core) | Arcade/console core in WebAssembly (EmulatorJS) | Own UMK3 arcade ROM/console file | https://github.com/EmulatorJS/EmulatorJS |
| Warcraft II: Tides of Darkness | `BYOG_REQUIRED` | js-dos / DOSBox-WASM | DOSBox-WASM in browser | Own Warcraft II DOS game files | https://github.com/js-dos/js-dos |
| Warcraft: Orcs & Humans | `BYOG_REQUIRED` | js-dos / DOSBox-WASM | DOSBox-WASM in browser | Own Warcraft: Orcs & Humans DOS game files | https://github.com/js-dos/js-dos |
| WWE SmackDown vs. Raw 2006 | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own SVR 2006 PS2 disc image | https://github.com/TabStationToo/TabStationToo |
| WWE SmackDown vs. Raw 2007 | `BYOG_REQUIRED` | TabStationToo (PCSX2 WASM) | PCSX2 WebAssembly | Own PS2 BIOS; Own SVR 2007 PS2 disc image | https://github.com/TabStationToo/TabStationToo |

## Not yet runnable / not yet verified (by status)

### BROWSER_PORT (16)

- Need for Speed: Most Wanted — https://github.com/austynoconnor/most-wanted-web
- Grand Theft Auto III — https://github.com/Antriksh1984/GTA3-WASM
- Grand Theft Auto: Vice City — https://github.com/GTAmodding/reVC
- Grand Theft Auto: San Andreas — https://wasmarcade.com/san-andreas
- Grand Theft Auto IV — https://wasmarcade.com/gta4
- Grand Theft Auto V — https://wasmarcade.com/gta-5
- Mafia: The City of Lost Heaven — https://old-school-games.win/mafia
- Max Payne 2: The Fall of Max Payne — https://github.com/Caliko06/max-payne-2-browser
- Tomb Raider — https://github.com/XProger/OpenLara
- Counter-Strike: Source — https://playcs.cc/
- Quake III Arena — https://github.com/ioquake/ioq3
- Half-Life 2 — https://lucasigel.com/hl2
- Doom 3 — https://github.com/gabrielcuvillier/d3wasm
- Pro Evolution Soccer 2011 — https://wasmarcade.com/pes-2011
- Minecraft 1.8.8 — https://wasmarcade.com/minecraft
- The Simpsons: Hit & Run — https://wasmarcade.com/simpsons

### ENGINE_AVAILABLE (5)

- Command & Conquer — https://github.com/OpenRA/OpenRA
- Command & Conquer: Red Alert — https://github.com/OpenRA/OpenRA
- The Elder Scrolls III: Morrowind — https://github.com/OpenMW/openmw
- The Legend of Zelda: Ocarina of Time — https://github.com/HarbourMasters/Shipwright
- The Legend of Zelda: Majora's Mask — https://github.com/Zelda64Recomp/Zelda64Recomp

### BYOG_REQUIRED (60)

- Need for Speed: Underground — https://github.com/yurasmetanka/nfsu1web
- Need for Speed: Underground 2 — https://github.com/th0mk/nfsu2-web
- Need for Speed: Carbon — https://github.com/TabStationToo/TabStationToo
- Burnout 3: Takedown — https://github.com/TabStationToo/TabStationToo
- Driver — https://github.com/EmulatorJS/EmulatorJS
- Bully — https://github.com/TabStationToo/TabStationToo
- Tomb Raider II — https://github.com/XProger/OpenLara
- Tomb Raider III: Adventures of Lara Croft — https://github.com/XProger/OpenLara
- Tomb Raider: The Last Revelation — https://github.com/XProger/OpenLara
- Tomb Raider: Chronicles — https://github.com/XProger/OpenLara
- Tomb Raider: Legend — https://github.com/TabStationToo/TabStationToo
- Tomb Raider: Anniversary — https://github.com/TabStationToo/TabStationToo
- Prince of Persia: The Sands of Time — https://github.com/TabStationToo/TabStationToo
- Prince of Persia: Warrior Within — https://github.com/TabStationToo/TabStationToo
- Prince of Persia: The Two Thrones — https://github.com/TabStationToo/TabStationToo
- Resident Evil — https://github.com/EmulatorJS/EmulatorJS
- Resident Evil 2 — https://github.com/EmulatorJS/EmulatorJS
- Resident Evil 3: Nemesis — https://github.com/EmulatorJS/EmulatorJS
- Resident Evil: Code Veronica — https://github.com/TabStationToo/TabStationToo
- Devil May Cry — https://github.com/TabStationToo/TabStationToo
- Devil May Cry 3: Dante's Awakening — https://github.com/TabStationToo/TabStationToo
- God of War — https://github.com/TabStationToo/TabStationToo
- God of War II — https://github.com/TabStationToo/TabStationToo
- God of War: Chains of Olympus — https://github.com/EmulatorJS/EmulatorJS
- Tom Clancy's Splinter Cell — https://github.com/TabStationToo/TabStationToo
- Tom Clancy's Splinter Cell: Pandora Tomorrow — https://github.com/TabStationToo/TabStationToo
- Tom Clancy's Splinter Cell: Chaos Theory — https://github.com/TabStationToo/TabStationToo
- Tom Clancy's Splinter Cell: Double Agent — https://github.com/TabStationToo/TabStationToo
- Counter-Strike 1.6 — https://github.com/FWGS/xash3d-fwgs
- Half-Life — https://github.com/FWGS/xash3d-fwgs
- Halo: Combat Evolved — https://github.com/andrewnakas/halo-cleanroom
- FIFA 98: Road to World Cup — https://github.com/EmulatorJS/EmulatorJS
- FIFA Soccer 2002 — https://github.com/TabStationToo/TabStationToo
- FIFA 08 — https://github.com/TabStationToo/TabStationToo
- Pro Evolution Soccer 3 — https://github.com/TabStationToo/TabStationToo
- Pro Evolution Soccer 6 — https://github.com/TabStationToo/TabStationToo
- NBA Live 2003 — https://github.com/TabStationToo/TabStationToo
- NBA Jam: Tournament Edition — https://github.com/EmulatorJS/EmulatorJS
- WWE SmackDown vs. Raw 2006 — https://github.com/TabStationToo/TabStationToo
- WWE SmackDown vs. Raw 2007 — https://github.com/TabStationToo/TabStationToo
- Tekken 2 — https://github.com/EmulatorJS/EmulatorJS
- Tekken 3 — https://github.com/EmulatorJS/EmulatorJS
- Tekken 5 — https://github.com/TabStationToo/TabStationToo
- Street Fighter II: The World Warrior — https://github.com/EmulatorJS/EmulatorJS
- Street Fighter Alpha 3 — https://github.com/EmulatorJS/EmulatorJS
- Street Fighter III: 3rd Strike — https://github.com/EmulatorJS/EmulatorJS
- Mortal Kombat — https://github.com/EmulatorJS/EmulatorJS
- Mortal Kombat II — https://github.com/EmulatorJS/EmulatorJS
- Ultimate Mortal Kombat 3 — https://github.com/EmulatorJS/EmulatorJS
- Mortal Kombat 4 — https://github.com/EmulatorJS/EmulatorJS
- Command & Conquer: Red Alert 2 — https://chronodivide.com/
- Command & Conquer: Yuri's Revenge — https://chronodivide.com/
- Warcraft: Orcs & Humans — https://github.com/js-dos/js-dos
- Warcraft II: Tides of Darkness — https://github.com/js-dos/js-dos
- Super Mario 64 — https://github.com/sm64js/sm64js
- Crash Bandicoot — https://github.com/EmulatorJS/EmulatorJS
- Spyro the Dragon — https://github.com/EmulatorJS/EmulatorJS
- Silent Hill — https://github.com/EmulatorJS/EmulatorJS
- Metal Gear Solid — https://github.com/EmulatorJS/EmulatorJS
- Diablo — https://github.com/diasurgical/devilutionX

### CLOUD_ONLY (24)

- Burnout Paradise — https://www.playstation.com/en-US/ps-plus/
- Tomb Raider: Underworld — https://www.playstation.com/en-US/ps-plus/
- Prince of Persia (2008) — https://www.playstation.com/en-US/ps-plus/
- Prince of Persia: The Forgotten Sands — https://www.playstation.com/en-US/ps-plus/
- Assassin's Creed — https://www.playstation.com/en-US/ps-plus/
- Assassin's Creed II — https://www.playstation.com/en-US/ps-plus/
- Assassin's Creed: Brotherhood — https://www.playstation.com/en-US/ps-plus/
- Assassin's Creed IV: Black Flag — https://www.playstation.com/en-US/ps-plus/
- Tom Clancy's Splinter Cell: Conviction — https://www.xbox.com/en-US/play
- Tom Clancy's Splinter Cell: Blacklist — https://www.xbox.com/en-US/play
- Halo 2 — https://www.xbox.com/en-US/play
- Halo 3 — https://www.xbox.com/en-US/play
- FIFA 14 — https://www.xbox.com/en-US/play
- FIFA 23 — https://www.xbox.com/en-US/play
- Pro Evolution Soccer 2017 — https://www.playstation.com/en-US/ps-plus/
- NBA 2K14 — https://www.xbox.com/en-US/play
- WWE 2K19 — https://www.xbox.com/en-US/play
- Tekken 7 — https://www.xbox.com/en-US/play
- Street Fighter IV — https://www.xbox.com/en-US/play
- Command & Conquer 3: Tiberium Wars — https://www.xbox.com/en-US/play
- Command & Conquer: Red Alert 3 — https://www.xbox.com/en-US/play
- Age of Empires II: The Age of Kings — https://www.xbox.com/en-US/play
- Age of Empires III — https://www.xbox.com/en-US/play
- StarCraft II: Wings of Liberty — https://www.xbox.com/en-US/play

### RESEARCH_REQUIRED (12)

- TrackMania Nations Forever — https://www.trackmania.com/
- FlatOut 2 — https://en.wikipedia.org/wiki/FlatOut_2
- Midtown Madness 2 — https://en.wikipedia.org/wiki/Midtown_Madness_2
- Command & Conquer: Tiberian Sun — https://github.com/OpenRA/OpenRA
- Command & Conquer: Generals — https://en.wikipedia.org/wiki/Command_%26_Conquer:_Generals
- Command & Conquer: Generals - Zero Hour — https://en.wikipedia.org/wiki/Command_%26_Conquer:_Generals
- Age of Empires — https://www.ageofempires.com/
- Age of Mythology — https://www.ageofempires.com/
- Warcraft III: Reign of Chaos — https://en.wikipedia.org/wiki/Warcraft_III:_Reign_of_Chaos
- StarCraft — https://en.wikipedia.org/wiki/StarCraft_(video_game)
- Stronghold — https://en.wikipedia.org/wiki/Stronghold_(2001_video_game)
- Stronghold Crusader — https://en.wikipedia.org/wiki/Stronghold_Crusader

## Full discovered catalog

| Game | Year | Tier | Declared | Effective | Browser executable | Needs user files | Controls | Source / media |
|---|---:|---|---|---|---|---|---|---|
| Need for Speed: Underground | 2003 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/yurasmetanka/nfsu1web |
| Need for Speed: Underground 2 | 2004 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/th0mk/nfsu2-web |
| Need for Speed: Most Wanted | 2005 | AAA_3D | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://github.com/austynoconnor/most-wanted-web |
| Need for Speed: Carbon | 2006 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Burnout 3: Takedown | 2004 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Burnout Paradise | 2008 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.playstation.com/en-US/ps-plus/ |
| TrackMania Nations Forever | 2008 | 3D_HIGH | `RESEARCH_REQUIRED` | `RESEARCH_REQUIRED` | no | yes | — | https://www.trackmania.com/ |
| FlatOut 2 | 2006 | 3D_HIGH | `RESEARCH_REQUIRED` | `RESEARCH_REQUIRED` | no | yes | — | https://en.wikipedia.org/wiki/FlatOut_2 |
| Midtown Madness 2 | 2000 | 3D_CLASSIC | `RESEARCH_REQUIRED` | `RESEARCH_REQUIRED` | no | yes | — | https://en.wikipedia.org/wiki/Midtown_Madness_2 |
| Grand Theft Auto III | 2001 | AAA_3D | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://github.com/Antriksh1984/GTA3-WASM |
| Grand Theft Auto: Vice City | 2002 | AAA_3D | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://github.com/GTAmodding/reVC |
| Grand Theft Auto: San Andreas | 2004 | AAA_3D | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://wasmarcade.com/san-andreas |
| Grand Theft Auto IV | 2008 | AAA_3D | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://wasmarcade.com/gta4 |
| Grand Theft Auto V | 2013 | AAA_3D | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://wasmarcade.com/gta-5 |
| Mafia: The City of Lost Heaven | 2002 | AAA_3D | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://old-school-games.win/mafia |
| Max Payne | 2001 | AAA_3D | `BROWSER_PORT` | `PLAYABLE_VERIFIED` | yes | no | keyboard, mouse, gamepad, touch | https://github.com/Caliko06/maxpayne-re |
| Max Payne 2: The Fall of Max Payne | 2003 | AAA_3D | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse, gamepad, touch | https://github.com/Caliko06/max-payne-2-browser |
| Driver | 1999 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Bully | 2006 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Tomb Raider | 1996 | 3D_CLASSIC | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://github.com/XProger/OpenLara |
| Tomb Raider II | 1997 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/XProger/OpenLara |
| Tomb Raider III: Adventures of Lara Croft | 1998 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/XProger/OpenLara |
| Tomb Raider: The Last Revelation | 1999 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/XProger/OpenLara |
| Tomb Raider: Chronicles | 2000 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/XProger/OpenLara |
| Tomb Raider: Legend | 2006 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Tomb Raider: Anniversary | 2007 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Tomb Raider: Underworld | 2008 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.playstation.com/en-US/ps-plus/ |
| Prince of Persia | 1989 | 2D_CLASSIC | `BROWSER_PORT` | `PLAYABLE_VERIFIED` | yes | no | keyboard, mouse, gamepad, touch | https://github.com/oklemenz/PrinceJS |
| Prince of Persia: The Sands of Time | 2003 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Prince of Persia: Warrior Within | 2004 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Prince of Persia: The Two Thrones | 2005 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Prince of Persia (2008) | 2008 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.playstation.com/en-US/ps-plus/ |
| Prince of Persia: The Forgotten Sands | 2010 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.playstation.com/en-US/ps-plus/ |
| Resident Evil | 1996 | 3D_PRE_RENDERED | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Resident Evil 2 | 1998 | 3D_PRE_RENDERED | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Resident Evil 3: Nemesis | 1999 | 3D_PRE_RENDERED | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Resident Evil: Code Veronica | 2000 | 3D_PRE_RENDERED | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Devil May Cry | 2001 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Devil May Cry 3: Dante's Awakening | 2005 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| God of War | 2005 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| God of War II | 2007 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| God of War: Chains of Olympus | 2008 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Assassin's Creed | 2007 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.playstation.com/en-US/ps-plus/ |
| Assassin's Creed II | 2009 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.playstation.com/en-US/ps-plus/ |
| Assassin's Creed: Brotherhood | 2010 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.playstation.com/en-US/ps-plus/ |
| Assassin's Creed IV: Black Flag | 2013 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.playstation.com/en-US/ps-plus/ |
| Tom Clancy's Splinter Cell | 2002 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Tom Clancy's Splinter Cell: Pandora Tomorrow | 2004 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Tom Clancy's Splinter Cell: Chaos Theory | 2005 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Tom Clancy's Splinter Cell: Double Agent | 2006 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Tom Clancy's Splinter Cell: Conviction | 2010 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| Tom Clancy's Splinter Cell: Blacklist | 2013 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| Counter-Strike 1.6 | 2003 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/FWGS/xash3d-fwgs |
| Counter-Strike: Source | 2004 | 3D_HIGH | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://playcs.cc/ |
| Quake | 1996 | 3D_CLASSIC | `BROWSER_PORT` | `PLAYABLE_VERIFIED` | yes | no | keyboard, mouse | https://github.com/GMH-Code/Qwasm |
| Quake II | 1997 | 3D_CLASSIC | `BROWSER_PORT` | `PLAYABLE_VERIFIED` | yes | no | keyboard, mouse | https://github.com/GMH-Code/Qwasm2 |
| Quake III Arena | 1999 | 3D_CLASSIC | `BROWSER_PORT` | `BROWSER_PORT` | yes | yes | keyboard, mouse | https://github.com/ioquake/ioq3 |
| Unreal Tournament | 1999 | 3D_CLASSIC | `BROWSER_PORT` | `PLAYABLE_VERIFIED` | yes | no | keyboard, mouse, gamepad, touch | https://unrealcollection.games/ut99-436/ |
| Unreal Tournament 2004 | 2004 | AAA_3D | `BROWSER_PORT` | `PLAYABLE_VERIFIED` | yes | no | keyboard, mouse, gamepad, touch | https://unrealcollection.games/ut2004/ |
| Half-Life | 1998 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/FWGS/xash3d-fwgs |
| Half-Life 2 | 2004 | AAA_3D | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://lucasigel.com/hl2 |
| Doom 3 | 2004 | AAA_3D | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://github.com/gabrielcuvillier/d3wasm |
| Halo: Combat Evolved | 2001 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/andrewnakas/halo-cleanroom |
| Halo 2 | 2004 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| Halo 3 | 2007 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| FIFA 98: Road to World Cup | 1997 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| FIFA Soccer 2002 | 2001 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| FIFA 08 | 2007 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| FIFA 14 | 2013 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| FIFA 23 | 2022 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| Pro Evolution Soccer 3 | 2003 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Pro Evolution Soccer 6 | 2006 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Pro Evolution Soccer 2011 | 2010 | AAA_3D | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse, gamepad | https://wasmarcade.com/pes-2011 |
| Pro Evolution Soccer 2017 | 2016 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.playstation.com/en-US/ps-plus/ |
| NBA Live 2003 | 2002 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| NBA Jam: Tournament Edition | 1993 | 2D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| NBA 2K14 | 2013 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| WWE SmackDown vs. Raw 2006 | 2005 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| WWE SmackDown vs. Raw 2007 | 2006 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| WWE 2K19 | 2018 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| Tekken 2 | 1995 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Tekken 3 | 1997 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Tekken 5 | 2004 | AAA_3D | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/TabStationToo/TabStationToo |
| Tekken 7 | 2015 | AAA_3D | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| Street Fighter II: The World Warrior | 1991 | 2D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Street Fighter Alpha 3 | 1998 | 2D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Street Fighter III: 3rd Strike | 1999 | 2D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Street Fighter IV | 2008 | 3D_HIGH | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| Mortal Kombat | 1992 | 2D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Mortal Kombat II | 1993 | 2D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Ultimate Mortal Kombat 3 | 1995 | 2D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Mortal Kombat 4 | 1997 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Command & Conquer | 1995 | 2D_CLASSIC | `ENGINE_AVAILABLE` | `ENGINE_AVAILABLE` | no | yes | — | https://github.com/OpenRA/OpenRA |
| Command & Conquer: Red Alert | 1996 | 2D_CLASSIC | `ENGINE_AVAILABLE` | `ENGINE_AVAILABLE` | no | yes | — | https://github.com/OpenRA/OpenRA |
| Command & Conquer: Red Alert 2 | 2000 | 2D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://chronodivide.com/ |
| Command & Conquer: Yuri's Revenge | 2001 | 2D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://chronodivide.com/ |
| Command & Conquer: Tiberian Sun | 1999 | 2D_CLASSIC | `RESEARCH_REQUIRED` | `RESEARCH_REQUIRED` | no | yes | — | https://github.com/OpenRA/OpenRA |
| Command & Conquer: Generals | 2003 | 3D_CLASSIC | `RESEARCH_REQUIRED` | `RESEARCH_REQUIRED` | no | yes | — | https://en.wikipedia.org/wiki/Command_%26_Conquer:_Generals |
| Command & Conquer: Generals - Zero Hour | 2003 | 3D_CLASSIC | `RESEARCH_REQUIRED` | `RESEARCH_REQUIRED` | no | yes | — | https://en.wikipedia.org/wiki/Command_%26_Conquer:_Generals |
| Command & Conquer 3: Tiberium Wars | 2007 | 3D_HIGH | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| Command & Conquer: Red Alert 3 | 2008 | 3D_HIGH | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| Age of Empires | 1997 | 2D_CLASSIC | `RESEARCH_REQUIRED` | `RESEARCH_REQUIRED` | no | yes | — | https://www.ageofempires.com/ |
| Age of Empires II: The Age of Kings | 1999 | 2D_CLASSIC | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| Age of Empires III | 2005 | 3D_HIGH | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| Age of Mythology | 2002 | 3D_CLASSIC | `RESEARCH_REQUIRED` | `RESEARCH_REQUIRED` | no | yes | — | https://www.ageofempires.com/ |
| Warcraft: Orcs & Humans | 1994 | 2D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/js-dos/js-dos |
| Warcraft II: Tides of Darkness | 1995 | 2D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/js-dos/js-dos |
| Warcraft III: Reign of Chaos | 2002 | 3D_CLASSIC | `RESEARCH_REQUIRED` | `RESEARCH_REQUIRED` | no | yes | — | https://en.wikipedia.org/wiki/Warcraft_III:_Reign_of_Chaos |
| StarCraft | 1998 | 2D_CLASSIC | `RESEARCH_REQUIRED` | `RESEARCH_REQUIRED` | no | yes | — | https://en.wikipedia.org/wiki/StarCraft_(video_game) |
| StarCraft II: Wings of Liberty | 2010 | 3D_HIGH | `CLOUD_ONLY` | `CLOUD_ONLY` | yes | no | keyboard, mouse | https://www.xbox.com/en-US/play |
| Stronghold | 2001 | 2D_CLASSIC | `RESEARCH_REQUIRED` | `RESEARCH_REQUIRED` | no | yes | — | https://en.wikipedia.org/wiki/Stronghold_(2001_video_game) |
| Stronghold Crusader | 2002 | 2D_CLASSIC | `RESEARCH_REQUIRED` | `RESEARCH_REQUIRED` | no | yes | — | https://en.wikipedia.org/wiki/Stronghold_Crusader |
| Super Mario 64 | 1996 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/sm64js/sm64js |
| Minecraft 1.8.8 | 2011 | 3D_VOXEL | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://wasmarcade.com/minecraft |
| The Simpsons: Hit & Run | 2003 | 3D_CLASSIC | `BROWSER_PORT` | `BROWSER_PORT` | yes | no | keyboard, mouse | https://wasmarcade.com/simpsons |
| Crash Bandicoot | 1996 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Spyro the Dragon | 1998 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Silent Hill | 1999 | 3D_PRE_RENDERED | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Metal Gear Solid | 1998 | 3D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/EmulatorJS/EmulatorJS |
| Diablo | 1996 | 2D_CLASSIC | `BYOG_REQUIRED` | `BYOG_REQUIRED` | yes | yes | keyboard, mouse | https://github.com/diasurgical/devilutionX |
| The Elder Scrolls III: Morrowind | 2002 | AAA_3D | `ENGINE_AVAILABLE` | `ENGINE_AVAILABLE` | no | yes | — | https://github.com/OpenMW/openmw |
| The Legend of Zelda: Ocarina of Time | 1998 | 3D_CLASSIC | `ENGINE_AVAILABLE` | `ENGINE_AVAILABLE` | no | yes | — | https://github.com/HarbourMasters/Shipwright |
| The Legend of Zelda: Majora's Mask | 2000 | 3D_CLASSIC | `ENGINE_AVAILABLE` | `ENGINE_AVAILABLE` | no | yes | — | https://github.com/Zelda64Recomp/Zelda64Recomp |

## Legal, asset and security boundaries

- No ROMs, ISOs, BIOS files, copyrighted game assets, covers or screenshots are stored in this repository. `cover_image_url` is `null`, and `media_url` / `screenshot_sources` are links to the official project or official game page.
- `BYOG_REQUIRED` entries need the user's own legally owned game files. Any future AIGAMERIA import must process those files locally and must not upload them to a server without a separate security review.
- `CLOUD_ONLY` entries are streaming services, not local browser builds. Their catalogue availability varies by region and subscription and is not verified by this mission.
- `legal_status` and `license` describe the port/engine or explicitly say `UNVERIFIED`; an open engine license never grants rights to original game data, names or trademarks.
- The existing archive never copies game data; `asset_requirements` lists what a user must supply.

## Verification evidence and limitations

- Real tests: `tests/games.spec.mjs` (existing catalog probes), `tests/aaa-playwright.spec.mjs` (AAA discovery verification targets) and `tests/aaa-real-playability.spec.mjs` (top-level runtime shell, desktop + mobile real-playability runs).
- Real-playability runtime layer: `catalog/aaa-runtime.json`, `runtime/index.html`, `runtime/player.html`, `api/v1/aaa-runtime.json` and `validation/reports/AAA-REAL-PLAYABILITY-REPORT.md`.
- Evidence files: `validation/reports/aaa-evidence/max-payne-2.json`, `validation/reports/aaa-evidence/max-payne.json`, `validation/reports/aaa-evidence/prince-of-persia.json`, `validation/reports/aaa-evidence/quake-ii.json`, `validation/reports/aaa-evidence/quake.json`, `validation/reports/aaa-evidence/unreal-tournament-2004.json`, `validation/reports/aaa-evidence/unreal-tournament.json`.
- Machine-readable counts: `api/v1/aaa-games.json` and `api/v1/stats.json`.
- Verification overlay totals: verify targets 7, evidence found 7, passed 6, failed 1, missing 116, promoted 6.
- Quake verification target: Qwasm auto-downloads the shareware `quake106.zip` and verifies shareware Episode 1; the full game still needs a user-supplied `PAK1.PAK`. Quake II verification target: Qwasm2 auto-downloads the `q2-314-demo-x86.exe` demo and verifies the first three demo levels; the full game still needs user-supplied PAK files.
- Existing `catalog/games.json` web-port statuses are preserved separately. A prior probe can still be `BROKEN` (for example an old Q3JS or OpenLara probe); this mission does not claim it was re-verified. `catalog_web_ports` in the API shows the underlying catalog status next to each discovery entry.
- This report is generated from the manifest, the built API and the real evidence overlay; it does not test anything by itself. `PLAYABLE_VERIFIED` is a claim only when `validation/aaa-verification.json` records passed evidence for that entry.
- There is no synthetic count growth: statuses are never promoted from a README, screenshot, demo link or project page alone.

## Sources

Every entry has an official project or source link in the table above and in `api/v1/aaa-games.json` (`source_repository`, `source_url`, `media_url`). Research notes are recorded in `catalog/aaa-discovery.json`.
