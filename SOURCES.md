# Sources research

Reviewed: **2026-12-17**

This file records what each source actually is, what it covers, how it runs in a browser, what it needs and what its license status is. It is a research log, not a claim that every game on a source is browser-playable or redistributable.

## Required source review

### 1. EmulatorJS

- URL: <https://emulatorjs.org/>
- Repository: <https://github.com/EmulatorJS/EmulatorJS>
- License: **GPL-3.0** (GitHub API, 2026-12-17).
- Coverage: a web front-end for RetroArch. Its repository topics include Atari Lynx, Atari 2600/7800, Nintendo DS, Game Boy, Nintendo 64, NES, PlayStation, Sega CD, Sega Mega Drive, Sega Saturn, SNES and Virtual Boy.
- Runs in a browser: yes; WebAssembly/JavaScript front-end.
- Official game source: no. It is an emulator/frontend, not a source of legal ROMs.
- iframe/page: it can be hosted or embedded by an integrator; it is not a standalone game page.
- ROM/BIOS/external files: required for games; not bundled.
- License of games: not granted by the GPL front-end license.
- AIGAMERIA suitability: optional emulator layer behind the catalog, not a game source and not a ROM source.

### 2. webЯcade

- URL: <https://www.webrcade.com/>
- Repository: <https://github.com/webrcade/webrcade>
- License: **Apache-2.0** (GitHub API, 2026-12-17).
- Coverage: feed-driven retro gaming through RetroArch/libretro cores, depending on the feed.
- Runs in a browser: yes; JavaScript/WebAssembly PWA-style front-end.
- Official game source: no. It is a launcher/front-end.
- iframe/page: web app/PWA; game feeds supply content.
- ROM/BIOS/external files: required; not supplied by the front-end project.
- License of games: separate from the Apache-2.0 front-end.
- AIGAMERIA suitability: optional emulator/feed layer.

### 3. WebRetro

- URL: <https://binbashbanana.github.io/webretro/>
- Repository found: <https://github.com/BinBashBanana/webretro>
- License: **MIT** (GitHub API, 2026-12-17).
- Coverage: "RetroArch in your browser"; libretro WASM cores.
- Runs in a browser: yes; static GitHub Pages site.
- Official game source: no; emulator front-end.
- iframe/page: static page; can be linked or embedded by a host.
- ROM/BIOS/external files: required for games; not bundled.
- License of games: not granted by the front-end license.
- Note: the original mission's name "WebRetro" matched the BinBashBanana repository. The GitHub API path `ethanaobrien/webretro` returned 404 on 2026-12-17, so it is not treated as a valid source.
- AIGAMERIA suitability: optional emulator layer.

### 4. Nostalgist.js

- URL: <https://nostalgist.js.org/>
- Repository: <https://github.com/arianrhodsandlot/nostalgist>
- License: **MIT** (GitHub API, 2026-12-17).
- Coverage: a JavaScript library for running RetroArch-based emulators in the browser; its topics list NES, SNES, Game Boy/GBC/GBA, Sega Mega Drive, Atari 2600 and Virtual Boy.
- Runs in a browser: yes; JavaScript/WebAssembly library.
- Official game source: no.
- iframe/page: mounts an emulator into a host page; not a game archive.
- ROM/BIOS/external files: required; not bundled.
- License of games: separate.
- AIGAMERIA suitability: optional integration library for a future player.

### 5. js-dos

- URL: <https://js-dos.com/>
- Repository: <https://github.com/caiiiycuk/js-dos>
- License: **unclear in this review**. GitHub API returned `license: null` on 2026-12-17; raw `LICENSE`, `LICENSE.md` and `LICENSE.txt` checks on the `8.xx` branch returned 404.
- Coverage: DOS and Windows 9x programs in the browser via DOSBox/DOSBox-X; its README describes 3Dfx/WebGL rendering, IPX/WebRTC networking, Windows 95/98 support, and says DOS.Zone has 1900+ DOS games.
- Runs in a browser: yes; WebAssembly/JavaScript.
- Official game source: no; emulator/frontend.
- iframe/page: Player API/editor API and bundles; DOS.Zone is its community portal.
- ROM/BIOS/external files: required; js-dos does not make game rights available.
- AIGAMERIA suitability: optional DOS emulator layer, pending a clear license review before redistribution of js-dos itself.

### 6. v86

- URL: <https://copy.sh/v86/>
- Repository: <https://github.com/copy/v86>
- License: **BSD-2-Clause** (GitHub API, 2026-12-17).
- Coverage: x86 PC emulation (DOS, Windows 95/98, Linux, BSD) in the browser.
- Runs in a browser: yes; WebAssembly/JavaScript.
- Official game source: no; emulator.
- iframe/page: hosted emulator page; disk images are separate.
- ROM/BIOS/external files: OS disk images required; not game ROMs.
- AIGAMERIA suitability: limited optional emulator layer, not a game source.

### 7. OpenLara

- URL: <http://xproger.info/projects/OpenLara/>
- Repository: <https://github.com/XProger/OpenLara>
- License: **BSD-2-Clause** for the engine (GitHub API, 2026-12-17).
- Coverage: classic Tomb Raider engine reimplementation; WebGL browser build.
- Runs in a browser: yes; JavaScript/WebGL.
- Official game source: no; a fan engine reimplementation.
- iframe/page: web build linked from `xproger.info`; source on GitHub.
- ROM/BIOS/external files: the curated list says the web demo includes a demo level; retail Tomb Raider data remains proprietary.
- License of games: the BSD engine license does not grant rights to original Tomb Raider assets or trademarks.
- AIGAMERIA suitability: an engine/demo link, with legal status kept `PARTIAL_OPEN_LICENSE`.

### 8. DOS.Zone

- URL: <https://dos.zone/>
- License: **unclear** for the site and per-game content; no site-wide open license was established in this review.
- Coverage: a community portal with 1900+ DOS games using js-dos, per the js-dos README.
- Runs in a browser: yes; per-game js-dos pages.
- Official game source: no; portal.
- iframe/page: external game pages.
- ROM/BIOS/external files: each page supplies its own content; rights vary by game.
- AIGAMERIA suitability: external-link source only. The archive links to game pages and does not copy content.
- Used for: Wolfenstein 3D, Prince of Persia, Dune II, The Secret of Monkey Island, Duke Nukem 3D and Warcraft II in this catalog.

### 9. ClassicReload

- URL: <https://classicreload.com/>
- License: **unclear** for the site and per-game content.
- Coverage: DOS and Windows classics in the browser.
- Runs in a browser: yes; external pages.
- Official game source: no.
- iframe/page: external game pages.
- ROM/BIOS/external files: content varies by game; the source page does not document the runtime uniformly.
- AIGAMERIA suitability: external-link source only.
- Used for: Day of the Tentacle in this catalog.

### 10. PlayClassic.games

- URL: <https://playclassic.games/>
- License: **unclear** for the site and per-game content.
- Coverage: DOS game archive with browser pages.
- Runs in a browser: yes; external pages.
- Official game source: no.
- iframe/page: external game pages.
- ROM/BIOS/external files: content varies.
- AIGAMERIA suitability: external-link source only. No game is copied.
- Used for: discovery research; the first catalog uses DOS.Zone and ClassicReload for the linked DOS entries.

### 11. EmuOS / Emupedia

- URL: <https://emupedia.net/>
- License: **unclear** for the site and bundled apps.
- Coverage: a simulated classic Windows desktop preloaded with games and apps, per the curated list.
- Runs in a browser: yes; portal/desktop experience.
- Official game source: no.
- iframe/page: portal; not a clean per-game deep-link API.
- ROM/BIOS/external files: varies by app/game.
- AIGAMERIA suitability: discovery portal only; not represented as a game entry.

### 12. Awesome Browser Game Ports

- URL: <https://github.com/bitburner/Awesome-Browser-Game-Ports>
- License: GitHub API returned `license: null` on 2026-12-17. The README itself has a CC0 notice and says the underlying repository code is MIT, but GitHub does not detect a license file. This review records the source license as **unclear** so it is not overstated.
- Coverage: curated browser ports, source ports, emulator libraries, open-source games and browser game libraries.
- Runs in a browser: not applicable; it is a list of links.
- Official game source: no.
- iframe/page: links only.
- ROM/BIOS/external files: each entry marks whether it plays instantly or requires assets.
- AIGAMERIA suitability: discovery source. It informed the browser-native and DOS entries and the "instant vs assets" distinction.

### 13. Awesome Decomp Games (SubmitGame)

- URL: <https://github.com/SubmitGame/awesome-decomp-games>
- License: **CC0-1.0** (GitHub API, 2026-12-17).
- Coverage: 3,548 projects covering 3,428 games (as of the reviewed date); decompilations, static recompilations, source ports, engine remakes, browser ports and more.
- Runs in a browser: not applicable; it is a list.
- Official game source: no; it explicitly says it only links to source code and project pages and does not host or link to ROMs/ISOs.
- iframe/page: links only.
- ROM/BIOS/external files: most projects need files from a copy of the game the user owns.
- AIGAMERIA suitability: primary discovery source for browser ports and static recompilations. It informed the browser-port entries, including the "needs your game files" labels.

### 14. Awesome Rebuilt Games (no7z)

- URL: <https://github.com/no7z/awesome-rebuilt-games>
- License: **CC-BY-4.0** (GitHub API, 2026-12-17).
- Coverage: 244 decompiled, recompiled, reimplemented and ported games with preview and play/build links.
- Runs in a browser: not applicable; it is a list.
- Official game source: no.
- iframe/page: links only.
- ROM/BIOS/external files: varies; many entries need original game assets.
- AIGAMERIA suitability: discovery source. It informed the N64 WebGPU web forks, PSP Web Recomp, OpenLara, MBHaxe, The Browsing of Isaac and browser ports such as Crash Bash Online, Tekken 5, SSX 3 and Formula One 06.

## Additional sources discovered during research

### 15. Awesome Recompiled Games (recompindex)

- URL: <https://github.com/recompindex/awesome-recompiled-games>
- License: GitHub API returned **NOASSERTION** on 2026-12-17.
- Coverage: recompiled and decompiled games, native PC ports, browser builds and recompilation tools.
- Runs in a browser: not applicable; it is a list.
- Official game source: no.
- iframe/page: links only.
- AIGAMERIA suitability: discovery only; its own license is not clear enough to treat as a licensed asset source.

### Metadata verification source: GitHub REST API

GitHub API responses were used on 2026-12-17 to verify repository license SPDX IDs, archive status, homepage URLs, descriptions and dates for EmulatorJS, webЯcade, WebRetro, Nostalgist.js, js-dos, v86, OpenLara, 2048, A Dark Room, Hextris, HexGL, Astray, Floppy Bird, T-Rex Runner, Battle City, The Browsing of Isaac, PSP Web Recomp, MBHaxe, Freeciv-web, BrowserQuest, Sonic-The-Hedgehog-Arcade-Game, mohrt/mastersystem, mumuy/pacman and River Raid ROM Port. This is metadata verification, not a claim that the game data is licensed by the repository code license.

## Project-by-project notes that affected catalog decisions

| Source/project | What was verified | How it appears in the catalog |
|---|---|---|
| 2048 (`gabrielecirulli/2048`) | MIT; official site `play2048.co`; homepage in GitHub API | Game with one HTML5 web port and a 2014 original release year |
| A Dark Room (`doublespeakgames/adarkroom`) | MPL-2.0; GitHub API | Game with one HTML5 web port |
| Hextris (`Hextris/hextris`) | SPDX `NOASSERTION`; GitHub API | `legal_status: UNVERIFIED`; not counted as a clear-license game |
| HexGL (`BKcore/HexGL`) | MIT; homepage `hexgl.bkcore.com` | Game with one WebGL web port |
| Astray (`wwwtyro/Astray`) | Unlicense; homepage `wwwtyro.github.io/Astray` | Game with one WebGL web port |
| Floppy Bird (`nebez/floppybird`) | Apache-2.0; GitHub Pages enabled | Separate game, not merged with Flappy Bird |
| T-Rex Runner (`wayou/t-rex-runner`) | BSD-3-Clause; homepage `chromedino.com` | Chrome Dino record; legal status `PARTIAL_OPEN_LICENSE` because the name/art belong to Google |
| Battle City (`vgrichina/battlecity`) | No detected license; description: reverse engineering + browser reimplementation | `legal_status: UNVERIFIED`; source is linked, not copied |
| The Browsing of Isaac (`chiikabu/the-browsing-of-isaac`) | GPL-3.0; homepage `tboi.online`; description: Repentance+ recompiled to WebAssembly | Game-level legal status `PARTIAL_OPEN_LICENSE`; original game assets remain separate |
| PSP Web Recomp (`snuri00/psp-web-recomp`) | MIT; description: PSP games in browser via WebAssembly, HLE kernel and WebGL2 | PSP game record with `NEEDS_ASSETS` |
| MBHaxe (`RandomityGuy/MBHaxe`) | MIT; description: optimized port of Marble Blast Gold; Web support | Game-level legal status `PARTIAL_OPEN_LICENSE` |
| Freeciv-web (`freeciv/freeciv-web`) | SPDX `NOASSERTION`; HTML5/WebGL strategy game | Browser port with `legal_status: PARTIAL_OPEN_LICENSE` |
| BrowserQuest (`mozilla/BrowserQuest`) | Repository archived; description starts `DEPRECATED`; SPDX `NOASSERTION` | Kept `UNVERIFIED`; archived/deprecated notice recorded as a known issue |
| `mohrt/mastersystem` | MIT; GitHub Pages enabled; TypeScript Master System/Game Gear emulator | Sonic the Hedgehog (Master System) web port requires an owned ROM |
| `mumuy/pacman` | MIT; homepage `passer-by.com/pacman`; HTML5/Canvas | Pac-Man browser port; game-level legal status remains `UNVERIFIED` |
| `Plicerin/riverraid-rom-port` | GitHub Pages enabled; no detected license; description: instruction-by-instruction 1982 Atari 2600 port verified against a 6502 core | River Raid record; `UNVERIFIED` legal status; source is linked, not copied |
| `Icheka/Sonic-The-Hedgehog-Arcade-Game` | AGPL-3.0; GitHub Pages; JavaScript/HTML5 fan game | Not merged with the 1991 Sega game; not used as a substitute for the Master System record |
| `mohrt/mastersystem` and `Plicerin/riverraid-rom-port` | GitHub Pages enabled | Launch URLs could be verified as real hosted paths; later CI probes determine availability |

## License and content cautions

- A repository's code license is not a license for the original commercial game's art, music, trademark or ROM.
- `license: UNVERIFIED` means this review did not establish a license; it is not an accusation.
- `legal_status: UNVERIFIED` on a game record means the total legal picture (game data + port + site) was not established, even if an engine or port has an open license.
- No game, ROM, BIOS, asset or screenshot of a third-party game is copied into this repository.
- Links are to public project pages or browser pages. Their availability is checked separately and is allowed to change over time.

## Sources reviewed: totals used in the final report

- Sources reviewed: **15**.
- Sources with a clear license for their own code/list at review time: **8**:
  EmulatorJS (GPL-3.0), webЯcade (Apache-2.0), WebRetro (MIT), Nostalgist.js (MIT), v86 (BSD-2-Clause), OpenLara (BSD-2-Clause), Awesome Decomp Games (CC0-1.0), Awesome Rebuilt Games (CC-BY-4.0).
- Sources with an unclear license: **7**:
  js-dos, DOS.Zone, ClassicReload, PlayClassic.games, EmuOS/Emupedia, Awesome Browser Game Ports, Awesome Recompiled Games.
