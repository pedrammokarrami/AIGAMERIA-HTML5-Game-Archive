# AIGAMERIA PC & Retro Gaming Discovery Catalog

Generated: 2026-12-19
Branch: `feature/legendary-games-archive-2026-12-19` · Commit: `9f2ac1e531a3d664ccf24d4eb6a87fe951ad6640`
Run: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50474517956

## Counts

| Measure | Count |
|---|---|
| Unique candidate game titles evaluated | 514 |
| js13kGames 2026 discovery candidates (full public list snapshot) | 317 |
| Classic PC/retro priority research references | 45 |
| Archive PC-platform game records after merge | 194 |
| Source-vault projects indexed (joined catalog + manifest) | 179 |
| Source-vault PC/retro priority projects investigated | 59 |
| Imported PC/retro browser games | 23 |
| Imported games with an open or partial-open license classification | 23 |
| Imported games verified PLAYABLE by real Playwright probes | 21 |
| Imported games verified PARTIALLY_PLAYABLE | 0 |
| Imported games failed or unavailable in the latest run | 0 |
| Imported games still pending verification | 2 |

## Discovery method and rules

- The archive catalog was scanned for every record with an MS-DOS, Windows Classic or browser-HTML5 release; existing console records were preserved and never edited in this discovery pass.
- The full public js13kGames 2026 game list (317 entries) was captured from https://js13kgames.com/games on 2026-12-18. Every entry is an HTML5 browser game built for the 13 KB js13kGames 2026 competition; each entry has an official entry page, a source mirror at https://github.com/js13kGames/<slug> and a play page at https://play.js13kgames.com/<slug>/.
- In-depth investigation was performed for 23 legally reusable browser implementations: 8 MIT-licensed JavaScript games by Jake Gordon and 15 js13kGames 2026 entries whose js13kGames source mirrors have a clear repository license (MIT, Apache-2.0, CC0-1.0 or Zlib).
- The source-vault catalog and import manifest were joined by repository to inspect existing PC/retro engine reimplementations (OpenMW, OpenLara, OpenXcom, VCMI, fheroes2, DevilutionX, OpenRW, re3/reVC, OpenRCT2, OpenTTD, OpenRA, Daggerfall Unity, CorsixTH, Shipwright, sm64ex, oot, sm64, wasm-doom, js-dos and related projects).
- No browser-playable claim is made from a repository URL alone. A game is PLAYABLE only when its own Playwright probe in validation/probes.json passed and scripts/apply-verification.mjs recorded that result.
- No ROM, ISO, BIOS, WAD, copyrighted game asset, screenshot or game code is redistributed by this repository. Original commercial games need legally obtained user files for emulator routes.

## Classic PC priority titles evaluated (research references)

These are research references for the priority franchises named in the mission. They are not browser-playable claims unless a game record in the catalog has a passing probe. Commercial titles require legally obtained original files for any emulator route.

| Title | Year | PC platforms | Cluster | Legal classification | Source reference |
|---|---|---|---|---|---|
| Max Payne | 2001 | windows-classic | Action | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Max%20Payne%20%28video%20game%29 |
| Max Payne 2: The Fall of Max Payne | 2003 | windows-classic | Action | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Max%20Payne%202%20The%20Fall%20of%20Max%20Payne |
| Tomb Raider | 1996 | ms-dos, windows-classic | Adventure | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Tomb%20Raider%201996%20video%20game |
| Tomb Raider II | 1997 | windows-classic | Adventure | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Tomb%20Raider%20II |
| Tomb Raider III: Adventures of Lara Croft | 1998 | windows-classic | Adventure | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Tomb%20Raider%20III%20Adventures%20of%20Lara%20Croft |
| Tomb Raider: The Last Revelation | 1999 | windows-classic | Adventure | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Tomb%20Raider%20The%20Last%20Revelation |
| Tomb Raider: Chronicles | 2000 | windows-classic | Adventure | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Tomb%20Raider%20Chronicles |
| Tomb Raider: The Angel of Darkness | 2003 | windows-classic | Adventure | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Tomb%20Raider%20The%20Angel%20of%20Darkness |
| Prince of Persia | 1989 | ms-dos | Platformer | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Prince%20of%20Persia%201989%20video%20game |
| Prince of Persia 2: The Shadow and the Flame | 1993 | ms-dos | Platformer | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Prince%20of%20Persia%202%20The%20Shadow%20and%20the%20Flame |
| Commander Keen | 1990 | ms-dos | Platformer | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Commander%20Keen |
| Duke Nukem | 1991 | ms-dos | Platformer | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Duke%20Nukem%201991%20video%20game |
| Duke Nukem 3D | 1996 | ms-dos, windows-classic | FPS | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Duke%20Nukem%203D |
| Doom | 1993 | ms-dos | FPS | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Doom%201993%20video%20game |
| Doom II | 1994 | ms-dos | FPS | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Doom%20II |
| Quake | 1996 | ms-dos, windows-classic | FPS | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Quake%201996%20video%20game |
| Quake II | 1997 | windows-classic | FPS | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Quake%20II |
| Wolfenstein 3D | 1992 | ms-dos | FPS | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Wolfenstein%203D |
| Heretic | 1994 | ms-dos | FPS | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Heretic%201994%20video%20game |
| Hexen: Beyond Heretic | 1995 | ms-dos | FPS | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Hexen%20Beyond%20Heretic |
| Descent | 1995 | ms-dos | FPS | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Descent%201995%20video%20game |
| Unreal Tournament | 1999 | windows-classic | FPS | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Unreal%20Tournament%201999 |
| Half-Life | 1998 | windows-classic | FPS | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Half-Life%201998%20video%20game |
| Grand Theft Auto | 1997 | ms-dos, windows-classic | Action | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Grand%20Theft%20Auto%201997%20video%20game |
| Grand Theft Auto 2 | 1999 | windows-classic | Action | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Grand%20Theft%20Auto%202 |
| Jazz Jackrabbit | 1994 | ms-dos | Platformer | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Jazz%20Jackrabbit |
| Tyrian | 1995 | ms-dos | Shooter | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Tyrian%201995%20video%20game |
| One Must Fall: 2097 | 1994 | ms-dos | Fighting | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=One%20Must%20Fall%202097 |
| Transport Tycoon | 1994 | ms-dos, windows-classic | Strategy | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Transport%20Tycoon |
| RollerCoaster Tycoon | 1999 | windows-classic | Simulation | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=RollerCoaster%20Tycoon |
| SimCity | 1989 | ms-dos | Simulation | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=SimCity%201989%20video%20game |
| Theme Hospital | 1997 | ms-dos, windows-classic | Simulation | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Theme%20Hospital |
| Warcraft: Orcs & Humans | 1994 | ms-dos | Strategy | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Warcraft%20Orcs%20and%20Humans |
| Warcraft II: Tides of Darkness | 1995 | ms-dos, windows-classic | Strategy | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Warcraft%20II%20Tides%20of%20Darkness |
| Command & Conquer | 1995 | ms-dos, windows-classic | Strategy | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Command%20and%20Conquer%201995%20video%20game |
| Command & Conquer: Red Alert | 1996 | ms-dos, windows-classic | Strategy | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Command%20and%20Conquer%20Red%20Alert |
| Age of Empires | 1997 | windows-classic | Strategy | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Age%20of%20Empires%201997%20video%20game |
| Diablo | 1996 | windows-classic | RPG | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Diablo%201996%20video%20game |
| Fallout | 1997 | ms-dos, windows-classic | RPG | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Fallout%201997%20video%20game |
| Fallout 2 | 1998 | windows-classic | RPG | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Fallout%202 |
| Baldur's Gate | 1998 | windows-classic | RPG | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Baldur%27s%20Gate%201998%20video%20game |
| Heroes of Might and Magic II | 1996 | ms-dos, windows-classic | Strategy | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Heroes%20of%20Might%20and%20Magic%20II |
| Civilization | 1991 | ms-dos | Strategy | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=Civilization%201991%20video%20game |
| StarCraft | 1998 | windows-classic | Strategy | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=StarCraft%201998%20video%20game |
| SimCity 2000 | 1994 | ms-dos, windows-classic | Simulation | COMMERCIAL_REFERENCE_ONLY | https://en.wikipedia.org/wiki/Special:Search?search=SimCity%202000 |

## Archive PC-platform game records after merge

| Game ID | Title | Platforms | Playability class | Legal status | Web ports | Port statuses |
|---|---|---|---|---|---|---|
| 2048 | 2048 | browser-html5 | PLAYABLE | OPEN_LICENSE | 2 | Official web build: UNVERIFIED; w4-2048 (WASM-4 port): PLAYABLE |
| a-dark-room | A Dark Room | browser-html5 | PLAYABLE | OPEN_LICENSE | 1 | Official web build: PLAYABLE |
| hextris | Hextris | browser-html5 | PLAYABLE | UNVERIFIED | 1 | Official web build: PLAYABLE |
| hexgl | HexGL | browser-html5 | PLAYABLE | OPEN_LICENSE | 1 | Official HexGL build: PLAYABLE |
| astray | Astray | browser-html5 | PLAYABLE | OPEN_LICENSE | 1 | Official GitHub Pages build: PLAYABLE |
| floppy-bird | Floppy Bird | browser-html5 | PLAYABLE | OPEN_LICENSE | 2 | Project web build: UNAVAILABLE; GitHub Pages build: PLAYABLE |
| chrome-dino | Chrome Dino (T-Rex Runner) | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | t-rex-runner extracted port: PLAYABLE |
| freeciv | Freeciv | windows-classic | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | Freeciv-web: UNVERIFIED |
| browserquest | BrowserQuest | browser-html5 | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | Official BrowserQuest demo: UNVERIFIED |
| wolfenstein-3d | Wolfenstein 3D | ms-dos | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | DOS.Zone js-dos build: EXTERNAL_ONLY |
| doom | Doom | ms-dos | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 2 | Silent Space Marine multiplayer build: UNVERIFIED; wasm-doom source port: NEEDS_ASSETS |
| prince-of-persia | Prince of Persia | ms-dos | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | DOS.Zone js-dos build: EXTERNAL_ONLY |
| dune-ii | Dune II: The Building of a Dynasty | ms-dos | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | DOS.Zone js-dos build: EXTERNAL_ONLY |
| the-secret-of-monkey-island | The Secret of Monkey Island | ms-dos | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | DOS.Zone js-dos build: EXTERNAL_ONLY |
| day-of-the-tentacle | Day of the Tentacle | ms-dos | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | ClassicReload browser build: EXTERNAL_ONLY |
| duke-nukem-3d | Duke Nukem 3D | ms-dos | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | DOS.Zone js-dos build: EXTERNAL_ONLY |
| warcraft-ii | Warcraft II: Tides of Darkness | ms-dos | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | DOS.Zone js-dos build: EXTERNAL_ONLY |
| half-life | Half-Life | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | WebXash (Xash3D-FWGS browser build): NEEDS_ASSETS |
| counter-strike-1-6 | Counter-Strike 1.6 | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 2 | CSJS browser port: EXTERNAL_ONLY; WebXash (browser GoldSrc build): NEEDS_ASSETS |
| quake | Quake | ms-dos, windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | NetQuake.io: EXTERNAL_ONLY |
| quake-ii | Quake II | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | q2.pieter.com browser edition: EXTERNAL_ONLY |
| quake-iii-arena | Quake III Arena | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 2 | Q3JS: BROKEN; q3.pieter.com: EXTERNAL_ONLY |
| return-to-castle-wolfenstein | Return to Castle Wolfenstein | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | rtcw.pieter.com browser port: EXTERNAL_ONLY |
| red-alert-2 | Command & Conquer: Red Alert 2 | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | Chrono Divide: EXTERNAL_ONLY |
| grand-theft-auto-iii | Grand Theft Auto III | windows-classic, playstation-2 | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | wasmarcade.com/gta3: EXTERNAL_ONLY |
| the-simpsons-hit-and-run | The Simpsons: Hit & Run | windows-classic, playstation-2, xbox-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 2 | shar-wasm: UNVERIFIED; Vheissu Three.js reconstruction: NEEDS_ASSETS |
| need-for-speed-most-wanted | Need for Speed: Most Wanted | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | NFSMW Online: EXTERNAL_ONLY |
| lego-island | LEGO Island | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | isle.pizza: NEEDS_ASSETS |
| diablo | Diablo | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | DiabloWeb: NEEDS_ASSETS |
| minecraft-1-8-8 | Minecraft 1.8.8 | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EaglercraftX 1.8.8: EXTERNAL_ONLY |
| marble-blast-gold | Marble Blast Gold | windows-classic | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | MBHaxe: UNVERIFIED |
| the-binding-of-isaac-repentance-plus | The Binding of Isaac: Repentance+ | windows-classic | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | The Browsing of Isaac: UNVERIFIED |
| skifree-js | SkiFree | windows-classic | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Skifree.js GitHub Pages build: PLAYABLE |
| clumsy-bird | Clumsy Bird | browser-html5 | PLAYABLE | OPEN_LICENSE | 1 | Official GitHub Pages build: PLAYABLE |
| blockly-games-maze | Blockly Games: Maze | browser-html5 | PLAYABLE | OPEN_LICENSE | 1 | Official Blockly Games page (Maze): PLAYABLE |
| blockly-games-bird | Blockly Games: Bird | browser-html5 | PLAYABLE | OPEN_LICENSE | 1 | Official Blockly Games page (Bird): PLAYABLE |
| formula-1-wasm4 | Formula 1 (WASM-4) | browser-html5 | PLAYABLE | OPEN_LICENSE | 1 | Official GitHub Pages build: PLAYABLE |
| sapper-wasm4 | Sapper (WASM-4) | browser-html5 | PLAYABLE | OPEN_LICENSE | 1 | Official GitHub Pages build: PLAYABLE |
| javascript-racer | Javascript Racer | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official author browser build: PLAYABLE |
| javascript-tetris | Javascript Tetris | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official author browser build: PLAYABLE |
| javascript-breakout | Javascript Breakout | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official author browser build: PLAYABLE |
| javascript-pong | Javascript Pong | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official author browser build: PLAYABLE |
| javascript-snakes | Javascript Snakes | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official author browser build: PLAYABLE |
| javascript-gauntlet | Javascript Gauntlet | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official author browser build: PLAYABLE |
| javascript-delta | Javascript Delta | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official author browser build: PLAYABLE |
| javascript-tiny-platformer | Javascript Tiny Platformer | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official author browser build: PLAYABLE |
| js13k-2026-panzercorn | Panzercorn | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| js13k-2026-prismhoof | PRISMHOOF | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| js13k-2026-suupaa-yunikoon | SUUPAA YUNIKOON | browser-html5 | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: NEEDS_COMPATIBILITY_TEST |
| js13k-2026-unifrost | Unifrost | browser-html5 | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: NEEDS_COMPATIBILITY_TEST |
| js13k-2026-out-of-office | Out Of Office | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| js13k-2026-unicorn-tycoon | Unicorn Tycoon | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| js13k-2026-unicorn-rescue | Unicorn Rescue | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| js13k-2026-jetout | Jetout | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| js13k-2026-hornbound | Hornbound | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| js13k-2026-runicorn-zombie-apocalypse | Runicorn Zombie Apocalypse | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| js13k-2026-rainbow-fight | Rainbow Fight | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| js13k-2026-unicorn-mining-co | Unicorn Mining Co | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| js13k-2026-dr1ll3r | DR1LL3R | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| js13k-2026-railbow | RAILBOW | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| js13k-2026-rainbowball-2 | Rainbowball 2 | browser-html5 | PLAYABLE | PARTIAL_OPEN_LICENSE | 1 | Official js13kGames browser build: PLAYABLE |
| grand-theft-auto-2 | Grand Theft Auto 2 | windows-classic, playstation, dreamcast, game-boy-color | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | js-dos / EmulatorJS route: NEEDS_USER_ASSETS |
| grand-theft-auto-vice-city | Grand Theft Auto: Vice City | playstation-2, windows-classic, xbox-classic | RESEARCH_ONLY | UNVERIFIED | 1 | re3 / reVC WASM route: RESEARCH_ONLY |
| grand-theft-auto-san-andreas | Grand Theft Auto: San Andreas | playstation-2, windows-classic, xbox-classic | RESEARCH_ONLY | UNVERIFIED | 1 | re3-style browser build route: RESEARCH_ONLY |
| grand-theft-auto-iv | Grand Theft Auto IV | playstation-3, windows-classic, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | browser port / native streaming route: RESEARCH_ONLY |
| grand-theft-auto-v | Grand Theft Auto V | playstation-3, xbox-360, playstation-4, xbox-one, windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | browser streaming / native required route: RESEARCH_ONLY |
| nfs-1 | Road & Track Presents: The Need for Speed | ms-dos, playstation, sega-saturn | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | js-dos / EmulatorJS route: NEEDS_USER_ASSETS |
| nfs-2 | Need for Speed II | windows-classic, playstation | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | js-dos / EmulatorJS route: NEEDS_USER_ASSETS |
| nfs-hot-pursuit | Need for Speed III: Hot Pursuit | windows-classic, playstation | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS / DOSBox-WASM route: NEEDS_USER_ASSETS |
| nfs-porsche-unleashed | Need for Speed: Porsche Unleashed | windows-classic, playstation, game-boy-advance | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| nfs-underground | Need for Speed: Underground | playstation-2, windows-classic, gamecube, xbox-classic, game-boy-advance | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| nfs-underground-2 | Need for Speed: Underground 2 | playstation-2, windows-classic, gamecube, xbox-classic, game-boy-advance, nintendo-ds | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| nfs-carbon | Need for Speed: Carbon | windows-classic, playstation-2, gamecube, xbox-classic, xbox-360, wii, playstation-3, game-boy-advance, nintendo-ds | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| nfs-prostreet | Need for Speed: ProStreet | windows-classic, playstation-2, playstation-3, xbox-360, wii, nintendo-ds | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| nfs-undercover | Need for Speed: Undercover | windows-classic, playstation-2, playstation-3, xbox-360, wii, psp, nintendo-ds | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| nfs-hot-pursuit-2010 | Need for Speed: Hot Pursuit | windows-classic, playstation-3, xbox-360, wii | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| nfs-most-wanted-2012 | Need for Speed: Most Wanted (2012) | windows-classic, playstation-3, xbox-360 | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-98 | FIFA 98: Road to World Cup | playstation, windows-classic, nintendo-64, snes, mega-drive | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-99 | FIFA 99 | playstation, windows-classic, nintendo-64 | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-2000 | FIFA 2000 | playstation, windows-classic, nintendo-64 | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-2003 | FIFA Soccer 2003 | playstation-2, windows-classic, gamecube, xbox-classic, game-boy-advance | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-2004 | FIFA Soccer 2004 | playstation-2, windows-classic, gamecube, xbox-classic, game-boy-advance | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-06 | FIFA 06 | playstation-2, windows-classic, gamecube, xbox-classic, xbox-360, psp, nintendo-ds, game-boy-advance | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-08 | FIFA 08 | playstation-2, windows-classic, playstation-3, xbox-360, wii, psp, nintendo-ds | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-09 | FIFA 09 | playstation-2, windows-classic, playstation-3, xbox-360, wii, psp, nintendo-ds | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-10 | FIFA 10 | playstation-2, windows-classic, playstation-3, xbox-360, wii, psp, nintendo-ds | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-11 | FIFA 11 | playstation-2, windows-classic, playstation-3, xbox-360, wii, psp, nintendo-ds | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-12 | FIFA 12 | playstation-3, windows-classic, playstation-2, xbox-360, wii, psp, nintendo-3ds, playstation-vita | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-14 | FIFA 14 | playstation-3, windows-classic, playstation-2, xbox-360, playstation-4, xbox-one, psp, nintendo-3ds, playstation-vita | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-15 | FIFA 15 | playstation-4, windows-classic, playstation-3, xbox-360, xbox-one, wii, psp, nintendo-3ds, playstation-vita | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-16 | FIFA 16 | playstation-4, windows-classic, playstation-3, xbox-360, xbox-one, wii, nintendo-3ds, playstation-vita | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-17 | FIFA 17 | playstation-4, windows-classic, playstation-3, xbox-360, xbox-one, nintendo-switch | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-18 | FIFA 18 | playstation-4, windows-classic, playstation-3, xbox-360, xbox-one, nintendo-switch | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-19 | FIFA 19 | playstation-4, windows-classic, playstation-3, xbox-360, xbox-one, nintendo-switch | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-20 | FIFA 20 | playstation-4, windows-classic, xbox-one, nintendo-switch | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-21 | FIFA 21 | playstation-4, windows-classic, xbox-one, nintendo-switch | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-22 | FIFA 22 | playstation-4, windows-classic, xbox-one, nintendo-switch | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| fifa-23 | FIFA 23 | playstation-4, windows-classic, xbox-one, nintendo-switch | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| ea-sports-fc-24 | EA SPORTS FC 24 | playstation-4, windows-classic, xbox-one, nintendo-switch | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| ea-sports-fc-25 | EA SPORTS FC 25 | playstation-4, windows-classic, xbox-one, nintendo-switch | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| ea-sports-fc-26 | EA SPORTS FC 26 | playstation-4, windows-classic, xbox-one, nintendo-switch | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| pes-3 | Pro Evolution Soccer 3 | playstation-2, windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| pes-4 | Pro Evolution Soccer 4 | playstation-2, windows-classic, xbox-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| pes-5 | Pro Evolution Soccer 5 | playstation-2, windows-classic, xbox-classic, psp | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| pes-6 | Pro Evolution Soccer 6 | playstation-2, windows-classic, xbox-360, psp, nintendo-ds | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| pes-2013 | Pro Evolution Soccer 2013 | playstation-3, windows-classic, playstation-2, xbox-360, psp, nintendo-3ds | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| pes-2017 | Pro Evolution Soccer 2017 | playstation-4, windows-classic, playstation-3, xbox-360, xbox-one | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| counter-strike-1-5 | Counter-Strike 1.5 | windows-classic | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | Xash3D-FWGS WASM route: NEEDS_USER_ASSETS |
| counter-strike-condition-zero | Counter-Strike: Condition Zero | windows-classic | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | Xash3D-FWGS WASM route: NEEDS_USER_ASSETS |
| counter-strike-source | Counter-Strike: Source | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | Source engine WASM route: RESEARCH_ONLY |
| counter-strike-global-offensive | Counter-Strike: Global Offensive | windows-classic, playstation-3, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | Source engine WASM route: RESEARCH_ONLY |
| counter-strike-2 | Counter-Strike 2 | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | Source 2 WASM route: RESEARCH_ONLY |
| half-life-2 | Half-Life 2 | windows-classic, xbox-classic, playstation-3, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | Source engine WASM route: RESEARCH_ONLY |
| team-fortress-classic | Team Fortress Classic | windows-classic | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | Xash3D-FWGS WASM route: NEEDS_USER_ASSETS |
| unreal-tournament | Unreal Tournament | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS / Unreal WASM port route: NEEDS_USER_ASSETS |
| doom-ii | Doom II | ms-dos | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | wasm-doom / js-dos route: NEEDS_USER_ASSETS |
| doom-3 | Doom 3 | windows-classic, xbox-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | dhewm3 WASM candidate route: NEEDS_USER_ASSETS |
| call-of-duty | Call of Duty | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS / native route: NEEDS_USER_ASSETS |
| call-of-duty-2 | Call of Duty 2 | windows-classic, xbox-360 | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS / native route: NEEDS_USER_ASSETS |
| call-of-duty-4-modern-warfare | Call of Duty 4: Modern Warfare | windows-classic, playstation-3, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | browser streaming / native route: RESEARCH_ONLY |
| battlefield-1942 | Battlefield 1942 | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | browser streaming / native route: RESEARCH_ONLY |
| battlefield-2 | Battlefield 2 | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | browser streaming / native route: RESEARCH_ONLY |
| command-conquer | Command & Conquer | ms-dos, windows-classic, playstation, sega-saturn | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | OpenRA / js-dos route: NEEDS_USER_ASSETS |
| command-conquer-yuris-revenge | Command & Conquer: Yuri's Revenge | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | Chrono Divide browser recreation route: RESEARCH_ONLY |
| command-conquer-tiberian-sun | Command & Conquer: Tiberian Sun | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS / native route: NEEDS_USER_ASSETS |
| command-conquer-generals | Command & Conquer: Generals | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS / native route: NEEDS_USER_ASSETS |
| command-conquer-generals-zero-hour | Command & Conquer: Generals – Zero Hour | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS / native route: NEEDS_USER_ASSETS |
| command-conquer-3-tiberium-wars | Command & Conquer 3: Tiberium Wars | windows-classic, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| command-conquer-red-alert-3 | Command & Conquer: Red Alert 3 | windows-classic, xbox-360, playstation-3 | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| age-of-empires | Age of Empires | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | js-dos / EmulatorJS route: NEEDS_USER_ASSETS |
| age-of-empires-ii | Age of Empires II: The Age of Kings | windows-classic, playstation-2 | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | js-dos / EmulatorJS route: NEEDS_USER_ASSETS |
| age-of-empires-iii | Age of Empires III | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| warcraft-orcs-and-humans | Warcraft: Orcs & Humans | ms-dos | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | js-dos route: NEEDS_USER_ASSETS |
| warcraft-iii-reign-of-chaos | Warcraft III: Reign of Chaos | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | browser streaming / native route: RESEARCH_ONLY |
| starcraft | StarCraft | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | js-dos / EmulatorJS route: NEEDS_USER_ASSETS |
| starcraft-ii | StarCraft II: Wings of Liberty | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| stronghold | Stronghold | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| stronghold-crusader | Stronghold Crusader | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| empire-earth | Empire Earth | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| rise-of-nations | Rise of Nations | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| civilization | Sid Meier's Civilization | ms-dos, windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | js-dos route: NEEDS_USER_ASSETS |
| civilization-ii | Sid Meier's Civilization II | windows-classic, playstation | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | js-dos / EmulatorJS route: NEEDS_USER_ASSETS |
| civilization-iv | Sid Meier's Civilization IV | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| civilization-v | Sid Meier's Civilization V | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| age-of-mythology | Age of Mythology | windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | js-dos / EmulatorJS route: NEEDS_USER_ASSETS |
| heroes-of-might-and-magic-iii | Heroes of Might and Magic III: The Restoration of Erathia | windows-classic | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | VCMI / js-dos route: NEEDS_USER_ASSETS |
| tomb-raider-ii | Tomb Raider II | playstation, windows-classic | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | OpenLara WebGL/WASM route: NEEDS_USER_ASSETS |
| tomb-raider-the-last-revelation | Tomb Raider: The Last Revelation | playstation, windows-classic, dreamcast | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | OpenLara WebGL/WASM route: NEEDS_USER_ASSETS |
| tomb-raider-chronicles | Tomb Raider: Chronicles | playstation, windows-classic, dreamcast | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | OpenLara WebGL/WASM route: NEEDS_USER_ASSETS |
| tomb-raider-the-angel-of-darkness | Tomb Raider: The Angel of Darkness | playstation-2, windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | browser port / EmulatorJS route: RESEARCH_ONLY |
| tomb-raider-legend | Tomb Raider: Legend | playstation-2, windows-classic, xbox-classic, xbox-360, psp, nintendo-ds, game-boy-advance | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS / native route: NEEDS_USER_ASSETS |
| tomb-raider-anniversary | Tomb Raider: Anniversary | playstation-2, windows-classic, psp, wii, xbox-360 | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS / native route: NEEDS_USER_ASSETS |
| tomb-raider-underworld | Tomb Raider: Underworld | playstation-3, windows-classic, xbox-360, wii, nintendo-ds, playstation-2 | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| prince-of-persia-the-two-thrones | Prince of Persia: The Two Thrones | playstation-2, windows-classic, gamecube, xbox-classic, psp | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| assassins-creed | Assassin's Creed | playstation-3, windows-classic, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | browser streaming / native route: RESEARCH_ONLY |
| assassins-creed-ii | Assassin's Creed II | playstation-3, windows-classic, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | browser streaming / native route: RESEARCH_ONLY |
| assassins-creed-brotherhood | Assassin's Creed: Brotherhood | playstation-3, windows-classic, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | browser streaming / native route: RESEARCH_ONLY |
| assassins-creed-revelations | Assassin's Creed: Revelations | playstation-3, windows-classic, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | browser streaming / native route: RESEARCH_ONLY |
| resident-evil | Resident Evil | playstation, sega-saturn, windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| resident-evil-2 | Resident Evil 2 | playstation, nintendo-64, windows-classic, dreamcast | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| resident-evil-3-nemesis | Resident Evil 3: Nemesis | playstation, windows-classic, dreamcast | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| max-payne | Max Payne | windows-classic, playstation-2, xbox-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS / native route: NEEDS_USER_ASSETS |
| max-payne-2 | Max Payne 2: The Fall of Max Payne | windows-classic, playstation-2, xbox-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS / native route: NEEDS_USER_ASSETS |
| max-payne-3 | Max Payne 3 | windows-classic, playstation-3, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| mafia | Mafia: The City of Lost Heaven | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| mafia-ii | Mafia II | windows-classic, playstation-3, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| hitman-codename-47 | Hitman: Codename 47 | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| hitman-2-silent-assassin | Hitman 2: Silent Assassin | windows-classic, playstation-2, xbox-classic, gamecube | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| hitman-blood-money | Hitman: Blood Money | windows-classic, playstation-2, xbox-classic, xbox-360 | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| splinter-cell | Tom Clancy's Splinter Cell | xbox-classic, windows-classic, playstation-2, gamecube | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| far-cry | Far Cry | windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| just-cause | Just Cause | playstation-2, windows-classic, xbox-classic, xbox-360 | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| true-crime-streets-of-la | True Crime: Streets of LA | playstation-2, xbox-classic, gamecube, windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| the-saboteur | The Saboteur | windows-classic, playstation-3, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| prototype | Prototype | windows-classic, playstation-3, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| bully | Bully | playstation-2, xbox-classic, windows-classic, wii, xbox-360 | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| the-sims | The Sims | windows-classic, playstation-2, gamecube, xbox-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | js-dos / EmulatorJS route: NEEDS_USER_ASSETS |
| simcity-2000 | SimCity 2000 | ms-dos, windows-classic, playstation, sega-saturn, nintendo-64, game-boy-advance | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | js-dos / EmulatorJS route: NEEDS_USER_ASSETS |
| rollercoaster-tycoon | RollerCoaster Tycoon | windows-classic, xbox-classic | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | OpenRCT2 / js-dos route: NEEDS_USER_ASSETS |
| diablo-ii | Diablo II | windows-classic, playstation-2 | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| tony-hawks-pro-skater-2 | Tony Hawk's Pro Skater 2 | playstation, nintendo-64, dreamcast, game-boy-color, windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| portal | Portal | windows-classic, playstation-3, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| the-elder-scrolls-v-skyrim | The Elder Scrolls V: Skyrim | windows-classic, playstation-3, xbox-360 | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| dark-souls | Dark Souls | playstation-3, xbox-360, windows-classic | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| bioshock | BioShock | xbox-360, windows-classic, playstation-3 | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| mass-effect-2 | Mass Effect 2 | xbox-360, windows-classic, playstation-3 | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| batman-arkham-asylum | Batman: Arkham Asylum | xbox-360, windows-classic, playstation-3 | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| the-witcher-3-wild-hunt | The Witcher 3: Wild Hunt | windows-classic, playstation-4, xbox-one, nintendo-switch | RESEARCH_ONLY | UNVERIFIED | 1 | native / browser streaming route: RESEARCH_ONLY |
| morrowind | The Elder Scrolls III: Morrowind | windows-classic, xbox-classic | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | OpenMW route: NEEDS_USER_ASSETS |
| transport-tycoon-deluxe | Transport Tycoon Deluxe | ms-dos, windows-classic | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | OpenTTD route: NEEDS_USER_ASSETS |
| openrct2 | RollerCoaster Tycoon 2 | windows-classic | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | OpenRCT2 route: NEEDS_USER_ASSETS |
| heroes-of-might-and-magic-ii | Heroes of Might and Magic II | windows-classic, game-boy-color | NEEDS_COMPATIBILITY_TEST | PARTIAL_OPEN_LICENSE | 1 | fheroes2 route: NEEDS_USER_ASSETS |
| crazy-taxi | Crazy Taxi | arcade, dreamcast, playstation-2, gamecube, windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |
| road-rash | Road Rash | mega-drive, master-system, game-gear, playstation, sega-saturn, windows-classic | NEEDS_COMPATIBILITY_TEST | UNVERIFIED | 1 | EmulatorJS route: NEEDS_USER_ASSETS |

## Source-vault PC/retro priority projects investigated

These are existing source snapshots or catalog candidates. An imported source snapshot is still not a playable game unless a game record has a passing probe.

| Repository | Project | Bucket | Imported | License | License status |
|---|---|---|---|---|---|
| caiiiycuk/js-dos | js-dos | emulators | yes | UNVERIFIED | UNVERIFIED |
| nasomers/flycast-wasm | flycast-wasm | emulators | yes | GPL-2.0 | DETECTED |
| Mpcsj/ps1-web-emulator | ps1-web-emulator | emulators | no | MIT | UNVERIFIED |
| alvaro-zamorano/ps2web | ps2web | emulators | no | UNVERIFIED | UNVERIFIED |
| brayanspagnol/ps2-web | ps2-web | emulators | no | BSD-2-Clause | UNVERIFIED |
| snuri00/psp-web-recomp | psp-web-recomp | emulators | no | MIT | UNVERIFIED |
| ultimatejeeves/WebstationX | WebstationX | emulators | no | MIT | UNVERIFIED |
| rtmtree/rpcs3-wasm | rpcs3-wasm | emulators | no | GPL-2.0 | UNVERIFIED |
| dougchansan/wasm-dolphin | wasm-dolphin | emulators | no | GPL-2.0 | UNVERIFIED |
| L1games/Cube-Wasm | Cube-Wasm | emulators | no | GPL-3.0 | UNVERIFIED |
| timmysmathwork/playstation-web-emulator | PlayStation Web Emulator launcher | emulators | yes | MIT | DETECTED |
| ptitSeb/box64 | box64 | pc-compatibility | no | MIT | UNVERIFIED |
| ptitSeb/box86 | box86 | pc-compatibility | no | MIT | UNVERIFIED |
| wine-mirror/wine | Wine | pc-compatibility | no | UNVERIFIED | UNVERIFIED |
| ValveSoftware/Proton | Proton | pc-compatibility | no | UNVERIFIED | UNVERIFIED |
| doitsujin/dxvk | DXVK | pc-compatibility | no | Zlib | UNVERIFIED |
| HansKristian-Work/vkd3d-proton | VKD3D-Proton | pc-compatibility | no | LGPL-2.1 | UNVERIFIED |
| FEX-Emu/FEX | FEX | pc-compatibility | no | MIT | UNVERIFIED |
| OpenMW/openmw | OpenMW | game-engines | no | GPL-3.0 | UNVERIFIED |
| XProger/OpenLara | OpenLara | game-ports | no | BSD-2-Clause | UNVERIFIED |
| OpenXcom/OpenXcom | OpenXcom | game-ports | no | GPL-3.0 | UNVERIFIED |
| vcmi/vcmi | VCMI | game-ports | no | GPL-2.0 | UNVERIFIED |
| ihhub/fheroes2 | fheroes2 | game-ports | no | UNVERIFIED | UNVERIFIED |
| diasurgical/devilutionX | DevilutionX | game-ports | no | UNVERIFIED | UNVERIFIED |
| rwengine/openrw | OpenRW | game-ports | no | GPL-3.0 | UNVERIFIED |
| GTAmodding/re3 | re3 | game-ports | no | UNVERIFIED | UNVERIFIED |
| GTAmodding/reVC | reVC | game-ports | no | UNVERIFIED | UNVERIFIED |
| screeny05/openrw.js | openrw.js | game-ports | no | GPL-3.0 | UNVERIFIED |
| HarbourMasters/Shipwright | Ship of Harkinian (Shipwright) | game-ports | no | UNVERIFIED | UNVERIFIED |
| sm64pc/sm64ex | sm64ex | game-ports | no | UNVERIFIED | UNVERIFIED |
| zeldaret/oot | Ocarina of Time decompilation | game-engines | no | UNVERIFIED | UNVERIFIED |
| n64decomp/sm64 | Super Mario 64 decompilation | game-engines | no | CC0-1.0 | UNVERIFIED |
| OpenRCT2/OpenRCT2 | OpenRCT2 | game-engines | no | UNVERIFIED | UNVERIFIED |
| OpenTTD/OpenTTD | OpenTTD | game-engines | no | UNVERIFIED | UNVERIFIED |
| OpenRA/OpenRA | OpenRA | game-engines | no | GPL-3.0 | UNVERIFIED |
| DaggerfallWorkshop/DaggerfallUnity | Daggerfall Unity | game-engines | no | UNVERIFIED | UNVERIFIED |
| CorsixTH/CorsixTH | CorsixTH | game-engines | no | UNVERIFIED | UNVERIFIED |
| dk8827/ra-port | ra-port (Red Alert native port) | game-ports | no | UNVERIFIED | UNVERIFIED |
| shirai91/nx2android | nx2android | game-ports | no | UNVERIFIED | UNVERIFIED |
| Brandon04Gonzalez/p5r-android | p5r-android | game-ports | no | MIT | UNVERIFIED |
| khorne-hub/gu-native | gu-native | game-ports | no | UNVERIFIED | UNVERIFIED |
| PojavLauncherTeam/PojavLauncher | PojavLauncher | game-ports | no | LGPL-3.0 | UNVERIFIED |
| ZalithLauncher/ZalithLauncher | ZalithLauncher | game-ports | no | GPL-3.0 | UNVERIFIED |
| FCL-Team/FoldCraftLauncher | FoldCraftLauncher | game-ports | no | GPL-3.0 | UNVERIFIED |
| mcpelauncher/mcpelauncher-manifest | mcpelauncher-manifest | game-ports | no | UNVERIFIED | UNVERIFIED |
| uberspot/2048-android | 2048-android | game-ports | no | MIT | UNVERIFIED |
| colyseus/colyseus | Colyseus | game-engines | no | MIT | UNVERIFIED |
| geckosio/geckos.io | geckos.io | game-engines | no | UNVERIFIED | UNVERIFIED |
| socketio/socket.io | Socket.IO | game-engines | no | MIT | UNVERIFIED |
| lance-gg/lance | Lance | game-engines | no | Apache-2.0 | UNVERIFIED |
| godotengine/godot | Godot Engine | game-engines | no | MIT | UNVERIFIED |
| raysan5/raylib | raylib | game-engines | no | Zlib | UNVERIFIED |
| libgdx/libgdx | libGDX | game-engines | no | Apache-2.0 | UNVERIFIED |
| love2d/love | LÖVE | game-engines | no | UNVERIFIED | UNVERIFIED |
| pygame/pygame | pygame | game-engines | no | UNVERIFIED | UNVERIFIED |
| MonoGame/MonoGame | MonoGame | game-engines | no | UNVERIFIED | UNVERIFIED |
| fheroes2/fheroes2 | fheroes2 | game-ports | no | UNVERIFIED | UNVERIFIED |
| corsix/corsix-th | CorsixTH | game-engines | no | UNVERIFIED | UNVERIFIED |
| geckos.io/geckos.io | geckos.io | game-engines | no | UNVERIFIED | UNVERIFIED |

## js13kGames 2026 discovery candidates

Each row is a real entry on the official js13kGames 2026 game list. "Verified repo license" means the js13kGames source mirror license was read through GitHub metadata during this mission; it does not audit in-page asset credits. Legal classification UNVERIFIED means no repository license was checked for that entry.

| Title | Official entry page | Source mirror | Legal classification | Imported in this mission |
|---|---|---|---|---|
| Spectral Horn | https://js13kgames.com/games/spectral-horn | https://github.com/js13kGames/spectral-horn | UNVERIFIED (repository license not individually checked) | no |
| Panzercorn | https://js13kgames.com/games/panzercorn | https://github.com/js13kGames/panzercorn | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-panzercorn |
| HueCorn | https://js13kgames.com/games/huecorn | https://github.com/js13kGames/huecorn | UNVERIFIED (repository license not individually checked) | no |
| Gjallarhorn | https://js13kgames.com/games/gjallarhorn | https://github.com/js13kGames/gjallarhorn | UNVERIFIED (repository license not individually checked) | no |
| PRISMHOOF | https://js13kgames.com/games/prismhoof | https://github.com/js13kGames/prismhoof | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-prismhoof |
| At Both Ends | https://js13kgames.com/games/at-both-ends | https://github.com/js13kGames/at-both-ends | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Fireball | https://js13kgames.com/games/unicorn-fireball | https://github.com/js13kGames/unicorn-fireball | UNVERIFIED (repository license not individually checked) | no |
| SEVEN CUSHIONS | https://js13kgames.com/games/seven-cushions | https://github.com/js13kGames/seven-cushions | UNVERIFIED (repository license not individually checked) | no |
| Swinicorn | https://js13kgames.com/games/swinicorn | https://github.com/js13kGames/swinicorn | UNVERIFIED (repository license not individually checked) | no |
| SUUPAA YUNIKOON | https://js13kgames.com/games/suupaa-yunikoon | https://github.com/js13kGames/suupaa-yunikoon | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-suupaa-yunikoon |
| Rainbow Rescue | https://js13kgames.com/games/rainbow-rescue | https://github.com/js13kGames/rainbow-rescue | UNVERIFIED (repository license not individually checked) | no |
| Unifrost | https://js13kgames.com/games/unifrost | https://github.com/js13kGames/unifrost | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-unifrost |
| SP13KTRA | https://js13kgames.com/games/sp13ktra | https://github.com/js13kGames/sp13ktra | UNVERIFIED (repository license not individually checked) | no |
| UNICORNS, RAINBOWS 'N BACKFLIPS | https://js13kgames.com/games/unicorns-rainbows-n-backflips | https://github.com/js13kGames/unicorns-rainbows-n-backflips | UNVERIFIED (repository license not individually checked) | no |
| Out Of Office | https://js13kgames.com/games/out-of-office | https://github.com/js13kGames/out-of-office | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-out-of-office |
| Mean Unicorns Sing In Chiptune | https://js13kgames.com/games/mean-unicorns-sing-in-chiptune | https://github.com/js13kGames/mean-unicorns-sing-in-chiptune | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Tycoon | https://js13kgames.com/games/unicorn-tycoon | https://github.com/js13kGames/unicorn-tycoon | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-unicorn-tycoon |
| Cornelius & Uni | https://js13kgames.com/games/cornelius-uni | https://github.com/js13kGames/cornelius-uni | UNVERIFIED (repository license not individually checked) | no |
| Gallop of Color | https://js13kgames.com/games/gallop-of-color | https://github.com/js13kGames/gallop-of-color | UNVERIFIED (repository license not individually checked) | no |
| The Unicorn and the Foul Pattern | https://js13kgames.com/games/the-unicorn-and-the-foul-pattern | https://github.com/js13kGames/the-unicorn-and-the-foul-pattern | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Snap | https://js13kgames.com/games/unicorn-snap | https://github.com/js13kGames/unicorn-snap | UNVERIFIED (repository license not individually checked) | no |
| Poopicorn | https://js13kgames.com/games/poopicorn | https://github.com/js13kGames/poopicorn | UNVERIFIED (repository license not individually checked) | no |
| Unicorny and the Mystery of the Amazing Rainbow Crayons ... | https://js13kgames.com/games/unicorny-and-the-mystery-of-the-amazing-rainbow-crayons | https://github.com/js13kGames/unicorny-and-the-mystery-of-the-amazing-rainbow-crayons | UNVERIFIED (repository license not individually checked) | no |
| Glowbugs | https://js13kgames.com/games/glowbugs | https://github.com/js13kGames/glowbugs | UNVERIFIED (repository license not individually checked) | no |
| Off My Garden | https://js13kgames.com/games/off-my-garden | https://github.com/js13kGames/off-my-garden | UNVERIFIED (repository license not individually checked) | no |
| Hue Nicorn | https://js13kgames.com/games/hue-nicorn | https://github.com/js13kGames/hue-nicorn | UNVERIFIED (repository license not individually checked) | no |
| Newton's Unicorn | https://js13kgames.com/games/newtons-unicorn | https://github.com/js13kGames/newtons-unicorn | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Reins | https://js13kgames.com/games/rainbow-reins | https://github.com/js13kGames/rainbow-reins | UNVERIFIED (repository license not individually checked) | no |
| Poop n' Scoop | https://js13kgames.com/games/poop-n-scoop | https://github.com/js13kGames/poop-n-scoop | UNVERIFIED (repository license not individually checked) | no |
| PRISM | https://js13kgames.com/games/prism | https://github.com/js13kGames/prism | UNVERIFIED (repository license not individually checked) | no |
| Rune Mage Tower Defense | https://js13kgames.com/games/rune-mage-tower-defense | https://github.com/js13kGames/rune-mage-tower-defense | UNVERIFIED (repository license not individually checked) | no |
| 7 Huenicorns | https://js13kgames.com/games/7-huenicorns | https://github.com/js13kGames/7-huenicorns | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Rescue | https://js13kgames.com/games/unicorn-rescue | https://github.com/js13kGames/unicorn-rescue | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-unicorn-rescue |
| AFTERGLOW | https://js13kgames.com/games/afterglow | https://github.com/js13kGames/afterglow | UNVERIFIED (repository license not individually checked) | no |
| RAINWEAVER | https://js13kgames.com/games/rainweaver | https://github.com/js13kGames/rainweaver | UNVERIFIED (repository license not individually checked) | no |
| Jetout | https://js13kgames.com/games/jetout | https://github.com/js13kGames/jetout | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-jetout |
| STEAL THE RAINBOW | https://js13kgames.com/games/steal-the-rainbow | https://github.com/js13kGames/steal-the-rainbow | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Surfer | https://js13kgames.com/games/rainbow-surfer | https://github.com/js13kGames/rainbow-surfer | UNVERIFIED (repository license not individually checked) | no |
| Queenie's Playland | https://js13kgames.com/games/queenies-playland | https://github.com/js13kGames/queenies-playland | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Rumble | https://js13kgames.com/games/rainbow-rumble | https://github.com/js13kGames/rainbow-rumble | UNVERIFIED (repository license not individually checked) | no |
| Rune-icorn Duels | https://js13kgames.com/games/rune-icorn-duels | https://github.com/js13kGames/rune-icorn-duels | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Hunter | https://js13kgames.com/games/unicorn-hunter | https://github.com/js13kGames/unicorn-hunter | UNVERIFIED (repository license not individually checked) | no |
| Unicorn vs Nightmares | https://js13kgames.com/games/unicorn-vs-nightmares | https://github.com/js13kGames/unicorn-vs-nightmares | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Sky Cleaner | https://js13kgames.com/games/rainbow-sky-cleaner | https://github.com/js13kGames/rainbow-sky-cleaner | UNVERIFIED (repository license not individually checked) | no |
| Unicorns! | https://js13kgames.com/games/unicorns | https://github.com/js13kGames/unicorns | UNVERIFIED (repository license not individually checked) | no |
| Unicop | https://js13kgames.com/games/unicop | https://github.com/js13kGames/unicop | UNVERIFIED (repository license not individually checked) | no |
| PIANO JUMPER | https://js13kgames.com/games/piano-jumper | https://github.com/js13kGames/piano-jumper | UNVERIFIED (repository license not individually checked) | no |
| Errands of Iris | https://js13kgames.com/games/errands-of-iris | https://github.com/js13kGames/errands-of-iris | UNVERIFIED (repository license not individually checked) | no |
| Lemmicorns | https://js13kgames.com/games/lemmicorns | https://github.com/js13kGames/lemmicorns | UNVERIFIED (repository license not individually checked) | no |
| Hornbound | https://js13kgames.com/games/hornbound | https://github.com/js13kGames/hornbound | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-hornbound |
| Runicorn Zombie Apocalypse | https://js13kgames.com/games/runicorn-zombie-apocalypse | https://github.com/js13kGames/runicorn-zombie-apocalypse | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-runicorn-zombie-apocalypse |
| Cadence | https://js13kgames.com/games/cadence | https://github.com/js13kGames/cadence | UNVERIFIED (repository license not individually checked) | no |
| Rush to the Rainbow | https://js13kgames.com/games/rush-to-the-rainbow | https://github.com/js13kGames/rush-to-the-rainbow | UNVERIFIED (repository license not individually checked) | no |
| Wonderfulness is Mandatory | https://js13kgames.com/games/wonderfulness-is-mandatory | https://github.com/js13kGames/wonderfulness-is-mandatory | UNVERIFIED (repository license not individually checked) | no |
| The Covenant | https://js13kgames.com/games/the-covenant | https://github.com/js13kGames/the-covenant | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Fight | https://js13kgames.com/games/rainbow-fight | https://github.com/js13kGames/rainbow-fight | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-rainbow-fight |
| Unicorn Mining Co | https://js13kgames.com/games/unicorn-mining-co | https://github.com/js13kGames/unicorn-mining-co | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-unicorn-mining-co |
| Sleepy on Rainbow Road | https://js13kgames.com/games/sleepy-on-rainbow-road | https://github.com/js13kGames/sleepy-on-rainbow-road | UNVERIFIED (repository license not individually checked) | no |
| UniFind | https://js13kgames.com/games/unifind | https://github.com/js13kGames/unifind | UNVERIFIED (repository license not individually checked) | no |
| UnicX | https://js13kgames.com/games/unicx | https://github.com/js13kGames/unicx | UNVERIFIED (repository license not individually checked) | no |
| Color Alchemy | https://js13kgames.com/games/color-alchemy | https://github.com/js13kGames/color-alchemy | UNVERIFIED (repository license not individually checked) | no |
| The Horde | https://js13kgames.com/games/the-horde | https://github.com/js13kGames/the-horde | UNVERIFIED (repository license not individually checked) | no |
| DR1LL3R | https://js13kgames.com/games/dr1ll3r | https://github.com/js13kGames/dr1ll3r | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-dr1ll3r |
| Pegacorn Blood | https://js13kgames.com/games/pegacorn-blood | https://github.com/js13kGames/pegacorn-blood | UNVERIFIED (repository license not individually checked) | no |
| Slingshot Siege | https://js13kgames.com/games/slingshot-siege | https://github.com/js13kGames/slingshot-siege | UNVERIFIED (repository license not individually checked) | no |
| RAILBOW | https://js13kgames.com/games/railbow | https://github.com/js13kGames/railbow | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-railbow |
| UniRush | https://js13kgames.com/games/unirush | https://github.com/js13kGames/unirush | UNVERIFIED (repository license not individually checked) | no |
| Rainbow in the Dark | https://js13kgames.com/games/rainbow-in-the-dark | https://github.com/js13kGames/rainbow-in-the-dark | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Paparazzi | https://js13kgames.com/games/unicorn-paparazzi | https://github.com/js13kGames/unicorn-paparazzi | UNVERIFIED (repository license not individually checked) | no |
| Prism Break | https://js13kgames.com/games/prism-break | https://github.com/js13kGames/prism-break | UNVERIFIED (repository license not individually checked) | no |
| Rhythm Rainbow | https://js13kgames.com/games/rhythm-rainbow | https://github.com/js13kGames/rhythm-rainbow | UNVERIFIED (repository license not individually checked) | no |
| Uni-bite | https://js13kgames.com/games/uni-bite | https://github.com/js13kGames/uni-bite | UNVERIFIED (repository license not individually checked) | no |
| UniDrop | https://js13kgames.com/games/unidrop | https://github.com/js13kGames/unidrop | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Run | https://js13kgames.com/games/rainbow-run | https://github.com/js13kGames/rainbow-run | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Racers | https://js13kgames.com/games/rainbow-racers | https://github.com/js13kGames/rainbow-racers | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Slide | https://js13kgames.com/games/unicorn-slide | https://github.com/js13kGames/unicorn-slide | UNVERIFIED (repository license not individually checked) | no |
| Rainbowball 2 | https://js13kgames.com/games/rainbowball-2 | https://github.com/js13kGames/rainbowball-2 | PARTIAL_OPEN_LICENSE (repository license verified) | yes — js13k-2026-rainbowball-2 |
| Nimbo | https://js13kgames.com/games/nimbo | https://github.com/js13kGames/nimbo | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Ricochet | https://js13kgames.com/games/rainbow-ricochet | https://github.com/js13kGames/rainbow-ricochet | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Cream | https://js13kgames.com/games/rainbow-cream | https://github.com/js13kGames/rainbow-cream | UNVERIFIED (repository license not individually checked) | no |
| Prism Tiles | https://js13kgames.com/games/prism-tiles | https://github.com/js13kGames/prism-tiles | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Sticker Lab | https://js13kgames.com/games/unicorn-sticker-lab | https://github.com/js13kGames/unicorn-sticker-lab | UNVERIFIED (repository license not individually checked) | no |
| Unicorpse | https://js13kgames.com/games/unicorpse | https://github.com/js13kGames/unicorpse | UNVERIFIED (repository license not individually checked) | no |
| RollerBow | https://js13kgames.com/games/rollerbow | https://github.com/js13kGames/rollerbow | UNVERIFIED (repository license not individually checked) | no |
| HORN | https://js13kgames.com/games/horn | https://github.com/js13kGames/horn | UNVERIFIED (repository license not individually checked) | no |
| Sunshine Golf Classic | https://js13kgames.com/games/sunshine-golf-classic | https://github.com/js13kGames/sunshine-golf-classic | UNVERIFIED (repository license not individually checked) | no |
| Roygbiv | https://js13kgames.com/games/roygbiv | https://github.com/js13kGames/roygbiv | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Prism Escape | https://js13kgames.com/games/unicorn-prism-escape | https://github.com/js13kGames/unicorn-prism-escape | UNVERIFIED (repository license not individually checked) | no |
| PRISM REBOUND | https://js13kgames.com/games/prism-rebound | https://github.com/js13kGames/prism-rebound | UNVERIFIED (repository license not individually checked) | no |
| Rainbowhoof | https://js13kgames.com/games/rainbowhoof | https://github.com/js13kGames/rainbowhoof | UNVERIFIED (repository license not individually checked) | no |
| Bloomfront | https://js13kgames.com/games/bloomfront | https://github.com/js13kGames/bloomfront | UNVERIFIED (repository license not individually checked) | no |
| Prismatica | https://js13kgames.com/games/prismatica | https://github.com/js13kGames/prismatica | UNVERIFIED (repository license not individually checked) | no |
| HoofBeat | https://js13kgames.com/games/hoofbeat | https://github.com/js13kGames/hoofbeat | UNVERIFIED (repository license not individually checked) | no |
| Arre's Climb | https://js13kgames.com/games/arres-climb | https://github.com/js13kGames/arres-climb | UNVERIFIED (repository license not individually checked) | no |
| Technicolor Tilt | https://js13kgames.com/games/technicolor-tilt | https://github.com/js13kGames/technicolor-tilt | UNVERIFIED (repository license not individually checked) | no |
| Clawnicorn | https://js13kgames.com/games/clawnicorn | https://github.com/js13kGames/clawnicorn | UNVERIFIED (repository license not individually checked) | no |
| Chester | https://js13kgames.com/games/chester | https://github.com/js13kGames/chester | UNVERIFIED (repository license not individually checked) | no |
| Prismatic Prey | https://js13kgames.com/games/prismatic-prey | https://github.com/js13kGames/prismatic-prey | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Tower | https://js13kgames.com/games/rainbow-tower | https://github.com/js13kGames/rainbow-tower | UNVERIFIED (repository license not individually checked) | no |
| Uni-Ark | https://js13kgames.com/games/uni-ark | https://github.com/js13kGames/uni-ark | UNVERIFIED (repository license not individually checked) | no |
| Mobius Trip | https://js13kgames.com/games/mobius-trip | https://github.com/js13kGames/mobius-trip | UNVERIFIED (repository license not individually checked) | no |
| Prism Paddock | https://js13kgames.com/games/prism-paddock | https://github.com/js13kGames/prism-paddock | UNVERIFIED (repository license not individually checked) | no |
| Rino Finding Love | https://js13kgames.com/games/rino-finding-love | https://github.com/js13kGames/rino-finding-love | UNVERIFIED (repository license not individually checked) | no |
| Hooves of Hope | https://js13kgames.com/games/hooves-of-hope | https://github.com/js13kGames/hooves-of-hope | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Rush | https://js13kgames.com/games/rainbow-rush | https://github.com/js13kGames/rainbow-rush | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Storm | https://js13kgames.com/games/unicorn-storm | https://github.com/js13kGames/unicorn-storm | UNVERIFIED (repository license not individually checked) | no |
| Prism Stampede | https://js13kgames.com/games/prism-stampede | https://github.com/js13kGames/prism-stampede | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Escape | https://js13kgames.com/games/unicorn-escape | https://github.com/js13kGames/unicorn-escape | UNVERIFIED (repository license not individually checked) | no |
| The Sunshine Policy | https://js13kgames.com/games/the-sunshine-policy | https://github.com/js13kGames/the-sunshine-policy | UNVERIFIED (repository license not individually checked) | no |
| The Rainbow is Right There | https://js13kgames.com/games/the-rainbow-is-right-there | https://github.com/js13kGames/the-rainbow-is-right-there | UNVERIFIED (repository license not individually checked) | no |
| Unicorn VR Missions | https://js13kgames.com/games/unicorn-vr-missions | https://github.com/js13kGames/unicorn-vr-missions | UNVERIFIED (repository license not individually checked) | no |
| Uniphony | https://js13kgames.com/games/uniphony | https://github.com/js13kGames/uniphony | UNVERIFIED (repository license not individually checked) | no |
| A Tale of Two Unicorns | https://js13kgames.com/games/a-tale-of-two-unicorns | https://github.com/js13kGames/a-tale-of-two-unicorns | UNVERIFIED (repository license not individually checked) | no |
| Chroma Echo | https://js13kgames.com/games/chroma-echo | https://github.com/js13kGames/chroma-echo | UNVERIFIED (repository license not individually checked) | no |
| Glitter & Gunfire | https://js13kgames.com/games/glitter-gunfire | https://github.com/js13kGames/glitter-gunfire | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Vale | https://js13kgames.com/games/rainbow-vale | https://github.com/js13kGames/rainbow-vale | UNVERIFIED (repository license not individually checked) | no |
| Unicorn's Dream | https://js13kgames.com/games/unicorns-dream | https://github.com/js13kGames/unicorns-dream | UNVERIFIED (repository license not individually checked) | no |
| Slop Cannon Fodder | https://js13kgames.com/games/slop-cannon-fodder | https://github.com/js13kGames/slop-cannon-fodder | UNVERIFIED (repository license not individually checked) | no |
| Kindness TD | https://js13kgames.com/games/kindness-td | https://github.com/js13kGames/kindness-td | UNVERIFIED (repository license not individually checked) | no |
| PRISMEMBER | https://js13kgames.com/games/prismember | https://github.com/js13kGames/prismember | UNVERIFIED (repository license not individually checked) | no |
| Stretchicorn | https://js13kgames.com/games/stretchicorn | https://github.com/js13kGames/stretchicorn | UNVERIFIED (repository license not individually checked) | no |
| Horns of Dominion | https://js13kgames.com/games/horns-of-dominion | https://github.com/js13kGames/horns-of-dominion | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Frontier | https://js13kgames.com/games/rainbow-frontier | https://github.com/js13kGames/rainbow-frontier | UNVERIFIED (repository license not individually checked) | no |
| One Long Night | https://js13kgames.com/games/one-long-night | https://github.com/js13kGames/one-long-night | UNVERIFIED (repository license not individually checked) | no |
| Two Trick Unicorn | https://js13kgames.com/games/two-trick-unicorn | https://github.com/js13kGames/two-trick-unicorn | UNVERIFIED (repository license not individually checked) | no |
| DYE HARD | https://js13kgames.com/games/dye-hard | https://github.com/js13kGames/dye-hard | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Comet and the Last Unicorn | https://js13kgames.com/games/rainbow-comet-and-the-last-unicorn | https://github.com/js13kGames/rainbow-comet-and-the-last-unicorn | UNVERIFIED (repository license not individually checked) | no |
| Last Unicorn | https://js13kgames.com/games/last-unicorn | https://github.com/js13kGames/last-unicorn | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Speed | https://js13kgames.com/games/rainbow-speed | https://github.com/js13kGames/rainbow-speed | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Doesn't Show at Night | https://js13kgames.com/games/rainbow-doesnt-show-at-night | https://github.com/js13kGames/rainbow-doesnt-show-at-night | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Survivors | https://js13kgames.com/games/rainbow-survivors | https://github.com/js13kGames/rainbow-survivors | UNVERIFIED (repository license not individually checked) | no |
| MISSION: DARKWHITE | https://js13kgames.com/games/mission-darkwhite | https://github.com/js13kGames/mission-darkwhite | UNVERIFIED (repository license not individually checked) | no |
| The Seventh Color | https://js13kgames.com/games/the-seventh-color | https://github.com/js13kGames/the-seventh-color | UNVERIFIED (repository license not individually checked) | no |
| Sunwake Rush | https://js13kgames.com/games/sunwake-rush | https://github.com/js13kGames/sunwake-rush | UNVERIFIED (repository license not individually checked) | no |
| Glyphicorn | https://js13kgames.com/games/glyphicorn | https://github.com/js13kGames/glyphicorn | UNVERIFIED (repository license not individually checked) | no |
| MawLight | https://js13kgames.com/games/mawlight | https://github.com/js13kGames/mawlight | UNVERIFIED (repository license not individually checked) | no |
| The Fast and the Furious: Unicorn Drift | https://js13kgames.com/games/the-fast-and-the-furious-unicorn-drift | https://github.com/js13kGames/the-fast-and-the-furious-unicorn-drift | UNVERIFIED (repository license not individually checked) | no |
| Unicorn vs Gnomes | https://js13kgames.com/games/unicorn-vs-gnomes | https://github.com/js13kGames/unicorn-vs-gnomes | UNVERIFIED (repository license not individually checked) | no |
| Prism Bound | https://js13kgames.com/games/prism-bound | https://github.com/js13kGames/prism-bound | UNVERIFIED (repository license not individually checked) | no |
| Rainwormhole | https://js13kgames.com/games/rainwormhole | https://github.com/js13kGames/rainwormhole | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Hockey | https://js13kgames.com/games/unicorn-hockey | https://github.com/js13kGames/unicorn-hockey | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Rockets | https://js13kgames.com/games/rainbow-rockets | https://github.com/js13kGames/rainbow-rockets | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Claw | https://js13kgames.com/games/rainbow-claw | https://github.com/js13kGames/rainbow-claw | UNVERIFIED (repository license not individually checked) | no |
| Release the Rainbow | https://js13kgames.com/games/release-the-rainbow | https://github.com/js13kGames/release-the-rainbow | UNVERIFIED (repository license not individually checked) | no |
| Get My Horn Back | https://js13kgames.com/games/get-my-horn-back | https://github.com/js13kGames/get-my-horn-back | UNVERIFIED (repository license not individually checked) | no |
| Prism Rush | https://js13kgames.com/games/prism-rush | https://github.com/js13kGames/prism-rush | UNVERIFIED (repository license not individually checked) | no |
| Starlight's Rainbow Race | https://js13kgames.com/games/starlights-rainbow-race | https://github.com/js13kGames/starlights-rainbow-race | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Depths | https://js13kgames.com/games/rainbow-depths | https://github.com/js13kGames/rainbow-depths | UNVERIFIED (repository license not individually checked) | no |
| Shattered Prism | https://js13kgames.com/games/shattered-prism | https://github.com/js13kGames/shattered-prism | UNVERIFIED (repository license not individually checked) | no |
| Rainicorn Sky Dash | https://js13kgames.com/games/rainicorn-sky-dash | https://github.com/js13kGames/rainicorn-sky-dash | UNVERIFIED (repository license not individually checked) | no |
| Up, Up, Unicorn! | https://js13kgames.com/games/up-up-unicorn | https://github.com/js13kGames/up-up-unicorn | UNVERIFIED (repository license not individually checked) | no |
| Lumyora | https://js13kgames.com/games/lumyora | https://github.com/js13kGames/lumyora | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Reveal | https://js13kgames.com/games/rainbow-reveal | https://github.com/js13kGames/rainbow-reveal | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Launcher | https://js13kgames.com/games/unicorn-launcher | https://github.com/js13kGames/unicorn-launcher | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Kingdoms | https://js13kgames.com/games/unicorn-kingdoms | https://github.com/js13kGames/unicorn-kingdoms | UNVERIFIED (repository license not individually checked) | no |
| Save The Unicorns! | https://js13kgames.com/games/save-the-unicorns | https://github.com/js13kGames/save-the-unicorns | UNVERIFIED (repository license not individually checked) | no |
| Sunshine and Rainbows | https://js13kgames.com/games/sunshine-and-rainbows | https://github.com/js13kGames/sunshine-and-rainbows | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Runner! | https://js13kgames.com/games/rainbow-runner | https://github.com/js13kGames/rainbow-runner | UNVERIFIED (repository license not individually checked) | no |
| Prism Drift | https://js13kgames.com/games/prism-drift | https://github.com/js13kGames/prism-drift | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Rampage | https://js13kgames.com/games/rainbow-rampage | https://github.com/js13kGames/rainbow-rampage | UNVERIFIED (repository license not individually checked) | no |
| PRANCE | https://js13kgames.com/games/prance | https://github.com/js13kGames/prance | UNVERIFIED (repository license not individually checked) | no |
| Oh Unicorn! | https://js13kgames.com/games/oh-unicorn | https://github.com/js13kGames/oh-unicorn | UNVERIFIED (repository license not individually checked) | no |
| Emoji High School | https://js13kgames.com/games/emoji-high-school | https://github.com/js13kGames/emoji-high-school | UNVERIFIED (repository license not individually checked) | no |
| BLADE:13 - PRISM BREAK | https://js13kgames.com/games/blade-13-prism-break | https://github.com/js13kGames/blade-13-prism-break | UNVERIFIED (repository license not individually checked) | no |
| Pony Pinball Tower | https://js13kgames.com/games/pony-pinball-tower | https://github.com/js13kGames/pony-pinball-tower | UNVERIFIED (repository license not individually checked) | no |
| Princess and the Kirin | https://js13kgames.com/games/princess-and-the-kirin | https://github.com/js13kGames/princess-and-the-kirin | UNVERIFIED (repository license not individually checked) | no |
| Phantasmaku | https://js13kgames.com/games/phantasmaku | https://github.com/js13kGames/phantasmaku | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Castle Defense | https://js13kgames.com/games/unicorn-castle-defense | https://github.com/js13kGames/unicorn-castle-defense | UNVERIFIED (repository license not individually checked) | no |
| PRISM HORN | https://js13kgames.com/games/prism-horn | https://github.com/js13kGames/prism-horn | UNVERIFIED (repository license not individually checked) | no |
| Space Game 5: Revenge Of Unicorn | https://js13kgames.com/games/space-game-5-revenge-of-unicorn | https://github.com/js13kGames/space-game-5-revenge-of-unicorn | UNVERIFIED (repository license not individually checked) | no |
| Narwhals of the Rainbow Sea | https://js13kgames.com/games/narwhals-of-the-rainbow-sea | https://github.com/js13kGames/narwhals-of-the-rainbow-sea | UNVERIFIED (repository license not individually checked) | no |
| PrismFall | https://js13kgames.com/games/prismfall | https://github.com/js13kGames/prismfall | UNVERIFIED (repository license not individually checked) | no |
| The Last Unicorn | https://js13kgames.com/games/the-last-unicorn | https://github.com/js13kGames/the-last-unicorn | UNVERIFIED (repository license not individually checked) | no |
| UNICORN FLIP | https://js13kgames.com/games/unicorn-flip | https://github.com/js13kGames/unicorn-flip | UNVERIFIED (repository license not individually checked) | no |
| Clopital | https://js13kgames.com/games/clopital | https://github.com/js13kGames/clopital | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Reboot | https://js13kgames.com/games/rainbow-reboot | https://github.com/js13kGames/rainbow-reboot | UNVERIFIED (repository license not individually checked) | no |
| Just Below the Surface | https://js13kgames.com/games/just-below-the-surface | https://github.com/js13kGames/just-below-the-surface | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Factory | https://js13kgames.com/games/unicorn-factory | https://github.com/js13kGames/unicorn-factory | UNVERIFIED (repository license not individually checked) | no |
| Iris | https://js13kgames.com/games/iris | https://github.com/js13kGames/iris | UNVERIFIED (repository license not individually checked) | no |
| Upcorn | https://js13kgames.com/games/upcorn | https://github.com/js13kGames/upcorn | UNVERIFIED (repository license not individually checked) | no |
| Colorless City | https://js13kgames.com/games/colorless-city | https://github.com/js13kGames/colorless-city | UNVERIFIED (repository license not individually checked) | no |
| UNxR | https://js13kgames.com/games/unxr | https://github.com/js13kGames/unxr | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Unicorn Sky Runner | https://js13kgames.com/games/rainbow-unicorn-sky-runner | https://github.com/js13kGames/rainbow-unicorn-sky-runner | UNVERIFIED (repository license not individually checked) | no |
| Leaps of Legend | https://js13kgames.com/games/leaps-of-legend | https://github.com/js13kGames/leaps-of-legend | UNVERIFIED (repository license not individually checked) | no |
| Orange Ember | https://js13kgames.com/games/orange-ember | https://github.com/js13kGames/orange-ember | UNVERIFIED (repository license not individually checked) | no |
| RGBeat | https://js13kgames.com/games/rgbeat | https://github.com/js13kGames/rgbeat | UNVERIFIED (repository license not individually checked) | no |
| Chromlins | https://js13kgames.com/games/chromlins | https://github.com/js13kGames/chromlins | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Sugarworld: Sugarwind | https://js13kgames.com/games/unicorn-sugarworld-sugarwind | https://github.com/js13kGames/unicorn-sugarworld-sugarwind | UNVERIFIED (repository license not individually checked) | no |
| General Thick Bickies Victory Parade | https://js13kgames.com/games/general-thick-bickies-victory-parade | https://github.com/js13kGames/general-thick-bickies-victory-parade | UNVERIFIED (repository license not individually checked) | no |
| One Flew Over the Unicorn's Forest | https://js13kgames.com/games/one-flew-over-the-unicorns-forest | https://github.com/js13kGames/one-flew-over-the-unicorns-forest | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Trotters | https://js13kgames.com/games/rainbow-trotters | https://github.com/js13kGames/rainbow-trotters | UNVERIFIED (repository license not individually checked) | no |
| Over the Rainbow | https://js13kgames.com/games/over-the-rainbow | https://github.com/js13kGames/over-the-rainbow | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Sugarworld: Apocalypse | https://js13kgames.com/games/unicorn-sugarworld-apocalypse | https://github.com/js13kGames/unicorn-sugarworld-apocalypse | UNVERIFIED (repository license not individually checked) | no |
| PRISM RUN | https://js13kgames.com/games/prism-run | https://github.com/js13kGames/prism-run | UNVERIFIED (repository license not individually checked) | no |
| Empire of Sugar | https://js13kgames.com/games/empire-of-sugar | https://github.com/js13kGames/empire-of-sugar | UNVERIFIED (repository license not individually checked) | no |
| Tribute Unicorn Attack | https://js13kgames.com/games/tribute-unicorn-attack | https://github.com/js13kGames/tribute-unicorn-attack | UNVERIFIED (repository license not individually checked) | no |
| Mane Course | https://js13kgames.com/games/mane-course | https://github.com/js13kGames/mane-course | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Sugarworld: Rainbow Tiles | https://js13kgames.com/games/unicorn-sugarworld-rainbow-tiles | https://github.com/js13kGames/unicorn-sugarworld-rainbow-tiles | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Gallop | https://js13kgames.com/games/rainbow-gallop | https://github.com/js13kGames/rainbow-gallop | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Road: Safety Car | https://js13kgames.com/games/rainbow-road-safety-car | https://github.com/js13kGames/rainbow-road-safety-car | UNVERIFIED (repository license not individually checked) | no |
| RVNBOW N THE DVRK | https://js13kgames.com/games/rvnbow-n-the-dvrk | https://github.com/js13kGames/rvnbow-n-the-dvrk | UNVERIFIED (repository license not individually checked) | no |
| Chromatic Crawl | https://js13kgames.com/games/chromatic-crawl | https://github.com/js13kGames/chromatic-crawl | UNVERIFIED (repository license not individually checked) | no |
| Beyond the Rainbow | https://js13kgames.com/games/beyond-the-rainbow | https://github.com/js13kGames/beyond-the-rainbow | UNVERIFIED (repository license not individually checked) | no |
| PRISMHORN | https://js13kgames.com/games/prismhorn | https://github.com/js13kGames/prismhorn | UNVERIFIED (repository license not individually checked) | no |
| Kaziranga Unbound | https://js13kgames.com/games/kaziranga-unbound | https://github.com/js13kGames/kaziranga-unbound | UNVERIFIED (repository license not individually checked) | no |
| Unicorns and Rainbows | https://js13kgames.com/games/unicorns-and-rainbows | https://github.com/js13kGames/unicorns-and-rainbows | UNVERIFIED (repository license not individually checked) | no |
| U6S+R6S | https://js13kgames.com/games/u6sr6s | https://github.com/js13kGames/u6sr6s | UNVERIFIED (repository license not individually checked) | no |
| Frabjous Monsters | https://js13kgames.com/games/frabjous-monsters | https://github.com/js13kGames/frabjous-monsters | UNVERIFIED (repository license not individually checked) | no |
| 30s Shooter | https://js13kgames.com/games/30s-shooter | https://github.com/js13kGames/30s-shooter | UNVERIFIED (repository license not individually checked) | no |
| Mane Quest | https://js13kgames.com/games/mane-quest | https://github.com/js13kGames/mane-quest | UNVERIFIED (repository license not individually checked) | no |
| Garrulus | https://js13kgames.com/games/garrulus | https://github.com/js13kGames/garrulus | UNVERIFIED (repository license not individually checked) | no |
| Mins & Max Vs. Unicorp | https://js13kgames.com/games/mins-max-vs-unicorp | https://github.com/js13kGames/mins-max-vs-unicorp | UNVERIFIED (repository license not individually checked) | no |
| SPECTRUM GULCH | https://js13kgames.com/games/spectrum-gulch | https://github.com/js13kGames/spectrum-gulch | UNVERIFIED (repository license not individually checked) | no |
| Unicorn in the clouds | https://js13kgames.com/games/unicorn-in-the-clouds | https://github.com/js13kGames/unicorn-in-the-clouds | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Resurrection | https://js13kgames.com/games/unicorn-resurrection | https://github.com/js13kGames/unicorn-resurrection | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Stampede | https://js13kgames.com/games/rainbow-stampede | https://github.com/js13kGames/rainbow-stampede | UNVERIFIED (repository license not individually checked) | no |
| Fallen Rainbow | https://js13kgames.com/games/fallen-rainbow | https://github.com/js13kGames/fallen-rainbow | UNVERIFIED (repository license not individually checked) | no |
| Unicorn NOIR | https://js13kgames.com/games/unicorn-noir | https://github.com/js13kGames/unicorn-noir | UNVERIFIED (repository license not individually checked) | no |
| Froopyland Rick and Beth | https://js13kgames.com/games/froopyland-rick-and-beth | https://github.com/js13kGames/froopyland-rick-and-beth | UNVERIFIED (repository license not individually checked) | no |
| Carry Quest | https://js13kgames.com/games/carry-quest | https://github.com/js13kGames/carry-quest | UNVERIFIED (repository license not individually checked) | no |
| Unicalypse | https://js13kgames.com/games/unicalypse | https://github.com/js13kGames/unicalypse | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Balance | https://js13kgames.com/games/rainbow-balance | https://github.com/js13kGames/rainbow-balance | UNVERIFIED (repository license not individually checked) | no |
| Unicorn VS. DR.MAD | https://js13kgames.com/games/unicorn-vs-drmad | https://github.com/js13kGames/unicorn-vs-drmad | UNVERIFIED (repository license not individually checked) | no |
| Flock, Stock and Two Sparkling Horns | https://js13kgames.com/games/flock-stock-and-two-sparkling-horns | https://github.com/js13kGames/flock-stock-and-two-sparkling-horns | UNVERIFIED (repository license not individually checked) | no |
| The Stolen Rainbow | https://js13kgames.com/games/the-stolen-rainbow | https://github.com/js13kGames/the-stolen-rainbow | UNVERIFIED (repository license not individually checked) | no |
| Prism Stand | https://js13kgames.com/games/prism-stand | https://github.com/js13kGames/prism-stand | UNVERIFIED (repository license not individually checked) | no |
| RainbowTail | https://js13kgames.com/games/rainbowtail | https://github.com/js13kGames/rainbowtail | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Rainbow Race | https://js13kgames.com/games/unicorn-rainbow-race | https://github.com/js13kGames/unicorn-rainbow-race | UNVERIFIED (repository license not individually checked) | no |
| Prism Pour | https://js13kgames.com/games/prism-pour | https://github.com/js13kGames/prism-pour | UNVERIFIED (repository license not individually checked) | no |
| Spectrum Stampede | https://js13kgames.com/games/spectrum-stampede | https://github.com/js13kGames/spectrum-stampede | UNVERIFIED (repository license not individually checked) | no |
| UniRico | https://js13kgames.com/games/unirico | https://github.com/js13kGames/unirico | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Ascent | https://js13kgames.com/games/unicorn-ascent | https://github.com/js13kGames/unicorn-ascent | UNVERIFIED (repository license not individually checked) | no |
| Collect the Rainbow | https://js13kgames.com/games/collect-the-rainbow | https://github.com/js13kGames/collect-the-rainbow | UNVERIFIED (repository license not individually checked) | no |
| Match3 | https://js13kgames.com/games/match3 | https://github.com/js13kGames/match3 | UNVERIFIED (repository license not individually checked) | no |
| Neon Hoofline | https://js13kgames.com/games/neon-hoofline | https://github.com/js13kGames/neon-hoofline | UNVERIFIED (repository license not individually checked) | no |
| Random Duel Rainbow | https://js13kgames.com/games/random-duel-rainbow | https://github.com/js13kGames/random-duel-rainbow | UNVERIFIED (repository license not individually checked) | no |
| UniBlocks | https://js13kgames.com/games/uniblocks | https://github.com/js13kGames/uniblocks | UNVERIFIED (repository license not individually checked) | no |
| Vespera The Somber | https://js13kgames.com/games/vespera-the-somber | https://github.com/js13kGames/vespera-the-somber | UNVERIFIED (repository license not individually checked) | no |
| Hoof Over Hue | https://js13kgames.com/games/hoof-over-hue | https://github.com/js13kGames/hoof-over-hue | UNVERIFIED (repository license not individually checked) | no |
| OMG HOW MANY UNICORNS ARE THERE? THERE ARE ONE MILLION UNICORNS | https://js13kgames.com/games/omg-how-many-unicorns-are-there-there-are-one-million-unicorns | https://github.com/js13kGames/omg-how-many-unicorns-are-there-there-are-one-million-unicorns | UNVERIFIED (repository license not individually checked) | no |
| The Crypt: Containment Protocol 7 | https://js13kgames.com/games/the-crypt-containment-protocol-7 | https://github.com/js13kGames/the-crypt-containment-protocol-7 | UNVERIFIED (repository license not individually checked) | no |
| Run For Your Life | https://js13kgames.com/games/run-for-your-life | https://github.com/js13kGames/run-for-your-life | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Sugarworld: Deathball | https://js13kgames.com/games/unicorn-sugarworld-deathball | https://github.com/js13kGames/unicorn-sugarworld-deathball | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Invasion | https://js13kgames.com/games/unicorn-invasion | https://github.com/js13kGames/unicorn-invasion | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Savior | https://js13kgames.com/games/unicorn-savior | https://github.com/js13kGames/unicorn-savior | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Defense | https://js13kgames.com/games/rainbow-defense | https://github.com/js13kGames/rainbow-defense | UNVERIFIED (repository license not individually checked) | no |
| Unicube | https://js13kgames.com/games/unicube | https://github.com/js13kGames/unicube | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Dash Runner | https://js13kgames.com/games/rainbow-dash-runner | https://github.com/js13kGames/rainbow-dash-runner | UNVERIFIED (repository license not individually checked) | no |
| The Unicorn's Trial | https://js13kgames.com/games/the-unicorns-trial | https://github.com/js13kGames/the-unicorns-trial | UNVERIFIED (repository license not individually checked) | no |
| HOOFBEATS | https://js13kgames.com/games/hoofbeats | https://github.com/js13kGames/hoofbeats | UNVERIFIED (repository license not individually checked) | no |
| SevenFold | https://js13kgames.com/games/sevenfold | https://github.com/js13kGames/sevenfold | UNVERIFIED (repository license not individually checked) | no |
| Gothicorn | https://js13kgames.com/games/gothicorn | https://github.com/js13kGames/gothicorn | UNVERIFIED (repository license not individually checked) | no |
| Cloudclimb | https://js13kgames.com/games/cloudclimb | https://github.com/js13kGames/cloudclimb | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Merge | https://js13kgames.com/games/rainbow-merge | https://github.com/js13kGames/rainbow-merge | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Guardian | https://js13kgames.com/games/rainbow-guardian | https://github.com/js13kGames/rainbow-guardian | UNVERIFIED (repository license not individually checked) | no |
| Horns of War | https://js13kgames.com/games/horns-of-war | https://github.com/js13kGames/horns-of-war | UNVERIFIED (repository license not individually checked) | no |
| Chroma Last Unicorn | https://js13kgames.com/games/chroma-last-unicorn | https://github.com/js13kGames/chroma-last-unicorn | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Meadows | https://js13kgames.com/games/unicorn-meadows | https://github.com/js13kGames/unicorn-meadows | UNVERIFIED (repository license not individually checked) | no |
| Endless Rainbow Qix | https://js13kgames.com/games/endless-rainbow-qix | https://github.com/js13kGames/endless-rainbow-qix | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Assault | https://js13kgames.com/games/rainbow-assault | https://github.com/js13kGames/rainbow-assault | UNVERIFIED (repository license not individually checked) | no |
| Rainbow BBQ | https://js13kgames.com/games/rainbow-bbq | https://github.com/js13kGames/rainbow-bbq | UNVERIFIED (repository license not individually checked) | no |
| Rainbow GP | https://js13kgames.com/games/rainbow-gp | https://github.com/js13kGames/rainbow-gp | UNVERIFIED (repository license not individually checked) | no |
| Stab the Rainbow | https://js13kgames.com/games/stab-the-rainbow | https://github.com/js13kGames/stab-the-rainbow | UNVERIFIED (repository license not individually checked) | no |
| Color Thief | https://js13kgames.com/games/color-thief | https://github.com/js13kGames/color-thief | UNVERIFIED (repository license not individually checked) | no |
| Arcobaleno - Learn Italian | https://js13kgames.com/games/arcobaleno-learn-italian | https://github.com/js13kGames/arcobaleno-learn-italian | UNVERIFIED (repository license not individually checked) | no |
| Uniwax | https://js13kgames.com/games/uniwax | https://github.com/js13kGames/uniwax | UNVERIFIED (repository license not individually checked) | no |
| Spectrum Sprites: No Rules Raceway | https://js13kgames.com/games/spectrum-sprites-no-rules-raceway | https://github.com/js13kGames/spectrum-sprites-no-rules-raceway | UNVERIFIED (repository license not individually checked) | no |
| Prism Pony: Rainbow Rush | https://js13kgames.com/games/prism-pony-rainbow-rush | https://github.com/js13kGames/prism-pony-rainbow-rush | UNVERIFIED (repository license not individually checked) | no |
| Beyond The Mountain | https://js13kgames.com/games/beyond-the-mountain | https://github.com/js13kGames/beyond-the-mountain | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Taxist Hunt | https://js13kgames.com/games/unicorn-taxist-hunt | https://github.com/js13kGames/unicorn-taxist-hunt | UNVERIFIED (repository license not individually checked) | no |
| Oh No My Rainbow! | https://js13kgames.com/games/oh-no-my-rainbow | https://github.com/js13kGames/oh-no-my-rainbow | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Hunt | https://js13kgames.com/games/unicorn-hunt | https://github.com/js13kGames/unicorn-hunt | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Knight | https://js13kgames.com/games/rainbow-knight | https://github.com/js13kGames/rainbow-knight | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Rainbow Blaster | https://js13kgames.com/games/unicorn-rainbow-blaster | https://github.com/js13kGames/unicorn-rainbow-blaster | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Hoof | https://js13kgames.com/games/rainbow-hoof | https://github.com/js13kGames/rainbow-hoof | UNVERIFIED (repository license not individually checked) | no |
| The Unicorn Bridge | https://js13kgames.com/games/the-unicorn-bridge | https://github.com/js13kGames/the-unicorn-bridge | UNVERIFIED (repository license not individually checked) | no |
| Spectrum Sprites | https://js13kgames.com/games/spectrum-sprites | https://github.com/js13kGames/spectrum-sprites | UNVERIFIED (repository license not individually checked) | no |
| Reduce Speed Now | https://js13kgames.com/games/reduce-speed-now | https://github.com/js13kGames/reduce-speed-now | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Sugarworld: Looking Up | https://js13kgames.com/games/unicorn-sugarworld-looking-up | https://github.com/js13kGames/unicorn-sugarworld-looking-up | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Bounce | https://js13kgames.com/games/unicorn-bounce | https://github.com/js13kGames/unicorn-bounce | UNVERIFIED (repository license not individually checked) | no |
| The Hills Are Alive | https://js13kgames.com/games/the-hills-are-alive | https://github.com/js13kGames/the-hills-are-alive | UNVERIFIED (repository license not individually checked) | no |
| F1NAL L3VEL | https://js13kgames.com/games/f1nal-l3vel | https://github.com/js13kGames/f1nal-l3vel | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Unicorn Run | https://js13kgames.com/games/rainbow-unicorn-run | https://github.com/js13kGames/rainbow-unicorn-run | UNVERIFIED (repository license not individually checked) | no |
| The Unicorn Mines : Rainbow | https://js13kgames.com/games/the-unicorn-mines-rainbow | https://github.com/js13kGames/the-unicorn-mines-rainbow | UNVERIFIED (repository license not individually checked) | no |
| Paint the World | https://js13kgames.com/games/paint-the-world | https://github.com/js13kGames/paint-the-world | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Maze | https://js13kgames.com/games/rainbow-maze | https://github.com/js13kGames/rainbow-maze | UNVERIFIED (repository license not individually checked) | no |
| Rainblast Unicorn | https://js13kgames.com/games/rainblast-unicorn | https://github.com/js13kGames/rainblast-unicorn | UNVERIFIED (repository license not individually checked) | no |
| My Little Armageddon | https://js13kgames.com/games/my-little-armageddon | https://github.com/js13kGames/my-little-armageddon | UNVERIFIED (repository license not individually checked) | no |
| Sir Hue | https://js13kgames.com/games/sir-hue | https://github.com/js13kGames/sir-hue | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Unicorn Color Chain | https://js13kgames.com/games/rainbow-unicorn-color-chain | https://github.com/js13kGames/rainbow-unicorn-color-chain | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Renegades | https://js13kgames.com/games/rainbow-renegades | https://github.com/js13kGames/rainbow-renegades | UNVERIFIED (repository license not individually checked) | no |
| Unicorn & Rainbow Space Dodger | https://js13kgames.com/games/unicorn-rainbow-space-dodger | https://github.com/js13kGames/unicorn-rainbow-space-dodger | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Refrain | https://js13kgames.com/games/rainbow-refrain | https://github.com/js13kGames/rainbow-refrain | UNVERIFIED (repository license not individually checked) | no |
| UniDungeCorn | https://js13kgames.com/games/unidungecorn | https://github.com/js13kGames/unidungecorn | UNVERIFIED (repository license not individually checked) | no |
| Spectrum Sprites: PRISMSEED | https://js13kgames.com/games/spectrum-sprites-prismseed | https://github.com/js13kGames/spectrum-sprites-prismseed | UNVERIFIED (repository license not individually checked) | no |
| Goblin and Unicorns | https://js13kgames.com/games/goblin-and-unicorns | https://github.com/js13kGames/goblin-and-unicorns | UNVERIFIED (repository license not individually checked) | no |
| Lepricons Rush | https://js13kgames.com/games/lepricons-rush | https://github.com/js13kGames/lepricons-rush | UNVERIFIED (repository license not individually checked) | no |
| UNICORN RAINBOW STRIKER - 5V5 ARCADE | https://js13kgames.com/games/unicorn-rainbow-striker-5v5-arcade | https://github.com/js13kGames/unicorn-rainbow-striker-5v5-arcade | UNVERIFIED (repository license not individually checked) | no |
| Ponies' Song | https://js13kgames.com/games/ponies-song | https://github.com/js13kGames/ponies-song | UNVERIFIED (repository license not individually checked) | no |
| Unicorn Stampede | https://js13kgames.com/games/unicorn-stampede | https://github.com/js13kGames/unicorn-stampede | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Hurdles | https://js13kgames.com/games/rainbow-hurdles | https://github.com/js13kGames/rainbow-hurdles | UNVERIFIED (repository license not individually checked) | no |
| Yednorosh | https://js13kgames.com/games/yednorosh | https://github.com/js13kGames/yednorosh | UNVERIFIED (repository license not individually checked) | no |
| Unicorns Sitter | https://js13kgames.com/games/unicorns-sitter | https://github.com/js13kGames/unicorns-sitter | UNVERIFIED (repository license not individually checked) | no |
| Rainboom | https://js13kgames.com/games/rainboom | https://github.com/js13kGames/rainboom | UNVERIFIED (repository license not individually checked) | no |
| THE LAST RAINBOW | https://js13kgames.com/games/the-last-rainbow | https://github.com/js13kGames/the-last-rainbow | UNVERIFIED (repository license not individually checked) | no |
| Grayfall | https://js13kgames.com/games/grayfall | https://github.com/js13kGames/grayfall | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Gauntlet | https://js13kgames.com/games/rainbow-gauntlet | https://github.com/js13kGames/rainbow-gauntlet | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Dash | https://js13kgames.com/games/rainbow-dash | https://github.com/js13kGames/rainbow-dash | UNVERIFIED (repository license not individually checked) | no |
| WORD5 | https://js13kgames.com/games/word5 | https://github.com/js13kGames/word5 | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Ranch | https://js13kgames.com/games/rainbow-ranch | https://github.com/js13kGames/rainbow-ranch | UNVERIFIED (repository license not individually checked) | no |
| Evanescent | https://js13kgames.com/games/evanescent | https://github.com/js13kGames/evanescent | UNVERIFIED (repository license not individually checked) | no |
| Donut Tree | https://js13kgames.com/games/donut-tree | https://github.com/js13kGames/donut-tree | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Six 7 | https://js13kgames.com/games/rainbow-six-7 | https://github.com/js13kGames/rainbow-six-7 | UNVERIFIED (repository license not individually checked) | no |
| Bernard the Unicorn Slime (Saves the Rainbows) | https://js13kgames.com/games/bernard-the-unicorn-slime-saves-the-rainbows | https://github.com/js13kGames/bernard-the-unicorn-slime-saves-the-rainbows | UNVERIFIED (repository license not individually checked) | no |
| Aurelius' 7 Trials | https://js13kgames.com/games/aurelius-7-trials | https://github.com/js13kGames/aurelius-7-trials | UNVERIFIED (repository license not individually checked) | no |
| Rainbow Unicorn Blaster | https://js13kgames.com/games/rainbow-unicorn-blaster | https://github.com/js13kGames/rainbow-unicorn-blaster | UNVERIFIED (repository license not individually checked) | no |
| Seven Deaths of the Meadow | https://js13kgames.com/games/seven-deaths-of-the-meadow | https://github.com/js13kGames/seven-deaths-of-the-meadow | UNVERIFIED (repository license not individually checked) | no |

## Remaining blockers

- Existing commercial PC titles in the archive (for example Doom, Quake, Duke Nukem 3D, Prince of Persia, Warcraft II, Red Alert 2, Tomb Raider, Diablo and Half-Life) still need user-supplied original game files or an external hosted build before they can pass a browser probe.
- The source-vault engine reimplementations (OpenMW, OpenLara, OpenXcom, VCMI, fheroes2, DevilutionX, OpenRW, re3/reVC, OpenRCT2, OpenTTD, OpenRA, Daggerfall Unity, CorsixTH and similar) are not claimed as browser-playable in this pass; they remain researched sources for future browser adapters.
- js13kGames entries without a checked repository license are cataloged as UNVERIFIED candidates, not imported as legally cleared sources.
