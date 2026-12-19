# AIGAMERIA — Legendary Games Archive Report

Generated: 2026-12-19

- Repository: `pedrammokarrami/AIGAMERIA-HTML5-Game-Archive`
- Feature branch: `feat/legendary-games-independent-pr` (isolated PR based on `main`)
- Curated source manifest: `catalog/legendary-expansion.json`
- Generated API: `api/v1/legendary-games.json`
- Machine-readable summary: `validation/legendary-expansion.json`

## Policy

- Quality over quantity: the manifest prioritizes legendary franchises and nostalgic classics, not random HTML5 mini-games.
- No duplicate game record: existing records are matched by id, title or alias and reused; their working web ports and verification statuses are preserved.
- No ROMs, ISOs, BIOS files, executables, soundtracks or copyrighted game assets are stored in this repository.
- Only a real Playwright pass may promote a port to PLAYABLE. A page opening is not enough.
- `READY` and `BROWSER_PORT` are curated research statuses, not PLAYABLE claims. `ENGINE_BROWSER_BUILD_VERIFIED` is engine-level evidence only. PLAYABLE means a web port has verification_status PLAYABLE from a real Playwright probe in this branch.
- This isolated PR is based on `main`; new game records keep the legacy verification taxonomy and are never promoted to PLAYABLE without a real probe in this branch.
- BYOG means the user selects their legally obtained files locally; the files are validated in the browser and never uploaded. The page never guesses a game from an extension alone, and it never claims a runtime executed.

## Counts

| Measure | Count |
| --- | ---: |
| Curated legendary entries | **211** |
| New game records added | 184 |
| Existing records reused (no duplicate) | 27 |
| Legendary games now in catalog | **211** |
| PLAYABLE in this branch (real Playwright pass on a web port) | **5** |
| READY (curated research status, not PLAYABLE by itself) | **14** |
| READY_WITH_USER_FILES (curated; engine-level evidence only) | **29** |
| BROWSER_PORT (curated research status, not PLAYABLE by itself) | **4** |
| EMULATOR_REQUIRED | **116** |
| NATIVE_REQUIRED | **0** |
| RESEARCH_REQUIRED | **48** |
| BLOCKED | **0** |
| BYOG-supported legendary games | **165** |
| Implementation: Playwright gameplay passed in this branch | 5 |
| Implementation: browser build/port identified, not Playwright-verified here | 13 |
| Implementation: engine-level browser build verified (not a gameplay pass) | 144 |
| Implementation: researched candidate | 48 |
| Implementation: not verified | 1 |

## Status breakdown

| Legendary status | Games |
|---|---|
| EMULATOR_REQUIRED | 116 |
| RESEARCH_REQUIRED | 48 |
| READY_WITH_USER_FILES | 29 |
| READY | 14 |
| BROWSER_PORT | 4 |

## THE LEGENDARY GAMES WE CAN ACTUALLY PLAY RIGHT NOW

Only games in the legendary collection whose existing web port has a real passing Playwright result are listed here.

| Game ID | Title | Legendary status | Platform | Runtime | Evidence |
|---|---|---|---|---|---|
| a-dark-room | A Dark Room | READY | browser-html5 | Browser-native HTML5/JavaScript | validation/reports/playwright-results.json |
| astray | Astray | READY | browser-html5 | Browser-native WebGL | validation/reports/playwright-results.json |
| battle-city | Battle City | BROWSER_PORT | nes | vgrichina browser reimplementation | validation/reports/playwright-results.json |
| chrome-dino | Chrome Dino (T-Rex Runner) | READY | browser-html5 | t-rex-runner extracted port | validation/reports/playwright-results.json |
| river-raid | River Raid | BROWSER_PORT | atari-2600 | Plicerin ROM port | validation/reports/playwright-results.json |

## Franchises

| Franchise | Games |
|---|---|
| FIFA | 25 |
| Need for Speed | 12 |
| Command & Conquer | 9 |
| Grand Theft Auto | 9 |
| Tomb Raider | 9 |
| Counter-Strike | 6 |
| Pro Evolution Soccer | 6 |
| Prince of Persia | 4 |
| Civilization | 4 |
| Assassin's Creed | 4 |
| Doom | 3 |
| Warcraft | 3 |
| Quake | 3 |
| EA Sports FC | 3 |
| Winning Eleven | 3 |
| Call of Duty | 3 |
| Age of Empires | 3 |
| Resident Evil | 3 |
| Max Payne | 3 |
| Hitman | 3 |
| Flappy-style | 2 |
| Wolfenstein | 2 |
| Half-Life | 2 |
| Diablo | 2 |
| Battlefield | 2 |
| StarCraft | 2 |
| Stronghold | 2 |
| Heroes of Might and Magic | 2 |
| Mafia | 2 |
| RollerCoaster Tycoon | 2 |
| The Elder Scrolls | 2 |
| 2048 | 1 |
| A Dark Room | 1 |
| HexGL | 1 |
| Astray | 1 |
| Chrome Dino | 1 |
| Minecraft | 1 |
| Battle City | 1 |
| Sonic | 1 |
| River Raid | 1 |
| Pac-Man | 1 |
| Halo | 1 |
| Team Fortress | 1 |
| Unreal | 1 |
| Medal of Honor | 1 |
| Empire Earth | 1 |
| Rise of Nations | 1 |
| Age of Mythology | 1 |
| Silent Hill | 1 |
| Metal Gear | 1 |
| God of War | 1 |
| Devil May Cry | 1 |
| Splinter Cell | 1 |
| Far Cry | 1 |
| Just Cause | 1 |
| True Crime | 1 |
| The Saboteur | 1 |
| Prototype | 1 |
| Bully | 1 |
| Terraria | 1 |
| The Sims | 1 |
| SimCity | 1 |
| Crash Bandicoot | 1 |
| Spyro | 1 |
| Tekken | 1 |
| Street Fighter | 1 |
| Mortal Kombat | 1 |
| Metal Slug | 1 |
| Contra | 1 |
| Super Mario | 1 |
| Pokémon | 1 |
| Final Fantasy | 1 |
| Gran Turismo | 1 |
| Burnout | 1 |
| Tony Hawk | 1 |
| Tetris | 1 |
| Breakout | 1 |
| Pong | 1 |
| Snake | 1 |
| Gauntlet | 1 |
| OutRun-style racer | 1 |
| SkiFree | 1 |
| Minesweeper-style | 1 |
| Space Invaders | 1 |
| Asteroids | 1 |
| Donkey Kong | 1 |
| The Legend of Zelda | 1 |
| Metroid | 1 |
| Castlevania | 1 |
| Mega Man | 1 |
| Chrono | 1 |
| Portal | 1 |
| Dark Souls | 1 |
| BioShock | 1 |
| Mass Effect | 1 |
| Batman | 1 |
| The Witcher | 1 |
| Transport Tycoon | 1 |
| Driver | 1 |
| Crazy Taxi | 1 |
| Road Rash | 1 |
| Midnight Club | 1 |

## Platforms and stores

Every game is mapped to its real platform releases. The Console Stores project reads the archive platform files, so a PlayStation/PS2/PC/Nintendo store picks up its own records without being rewritten.

| Platform ID | Games |
|---|---|
| windows-classic | 154 |
| playstation-2 | 53 |
| xbox-360 | 51 |
| playstation-3 | 41 |
| playstation | 37 |
| xbox-classic | 32 |
| psp | 20 |
| gamecube | 19 |
| playstation-4 | 17 |
| xbox-one | 17 |
| nintendo-ds | 16 |
| browser-html5 | 15 |
| wii | 15 |
| ms-dos | 14 |
| game-boy-advance | 14 |
| nintendo-switch | 12 |
| arcade | 11 |
| nes | 9 |
| snes | 9 |
| game-boy | 8 |
| sega-saturn | 7 |
| dreamcast | 7 |
| game-boy-color | 7 |
| nintendo-64 | 7 |
| nintendo-3ds | 7 |
| mega-drive | 6 |
| playstation-vita | 6 |
| atari-2600 | 3 |
| master-system | 2 |
| game-gear | 2 |
| wii-u | 1 |
| pc-engine | 1 |
| cps1 | 1 |
| neo-geo | 1 |
| atari-7800 | 1 |

## BYOG games

These games expose a browser engine/runtime and document the files the user supplies locally. The local BYOG page validates format and identity without uploading. The compatible runtime receives the user's files on the user's device; this archive never starts or executes a runtime in the page.

- Identity is claimed only from filename evidence or internal-structure identifiers (WAD lumps, PAK directory names, ZIP/PK3/PK4 first-entry names). There is no fallback to the first candidate for a format.
- A valid format without proven identity is reported as `FORMAT_DETECTED_IDENTITY_UNCONFIRMED`; a corrupt file with a known extension is `INVALID_FORMAT`; an unknown extension is `UNSUPPORTED_FORMAT`.
- Runtime status is always honest: `RUNTIME_NOT_STARTED` means the page only validated the file; `RUNTIME_URL_MISSING` means the matched game has no recorded runtime URL and cannot be launched from here. Neither is a gameplay pass.

| Game ID | Title | Supported local formats | Runtime | Runtime URL |
|---|---|---|---|---|
| wolfenstein-3d | Wolfenstein 3D | wl6 | js-dos | https://js-dos.com/ |
| doom | Doom | wad | wasm-doom / js-dos | https://js-dos.com/ |
| prince-of-persia | Prince of Persia | — | js-dos / EmulatorJS | https://js-dos.com/ |
| warcraft-ii | Warcraft II: Tides of Darkness | mpq | js-dos | https://js-dos.com/ |
| half-life | Half-Life | pak, wad | Xash3D-FWGS WASM | https://x8bitrain.github.io/webXash/ |
| counter-strike-1-6 | Counter-Strike 1.6 | pak, wad | Xash3D-FWGS WASM | https://x8bitrain.github.io/webXash/ |
| quake | Quake | pak | NetQuake / js-dos | https://js-dos.com/ |
| quake-ii | Quake II | pak | FTE/Q2 browser build | — |
| quake-iii-arena | Quake III Arena | pk3 | ioquake3 WASM / Q3JS | https://q3js.com/ |
| return-to-castle-wolfenstein | Return to Castle Wolfenstein | pk3 | iortcw + Wwasm | — |
| grand-theft-auto-iii | Grand Theft Auto III | — | re3 / OpenRW WASM | — |
| need-for-speed-most-wanted | Need for Speed: Most Wanted | — | NFSMW Online / EmulatorJS | https://emulatorjs.org/ |
| diablo | Diablo | mpq | DevilutionX | https://d07riv.github.io/diabloweb/ |
| minecraft-1-8-8 | Minecraft 1.8.8 | — | EaglercraftX browser build | — |
| tomb-raider | Tomb Raider | phd, tr2 | OpenLara WebGL/WASM | https://github.com/XProger/OpenLara |
| sonic-the-hedgehog-sms | Sonic the Hedgehog | — | EmulatorJS | https://emulatorjs.org/ |
| grand-theft-auto | Grand Theft Auto | — | js-dos / EmulatorJS | https://js-dos.com/ |
| grand-theft-auto-2 | Grand Theft Auto 2 | — | js-dos / EmulatorJS | https://js-dos.com/ |
| grand-theft-auto-vice-city | Grand Theft Auto: Vice City | — | re3 / reVC WASM | — |
| grand-theft-auto-san-andreas | Grand Theft Auto: San Andreas | — | re3-style browser build | — |
| grand-theft-auto-liberty-city-stories | Grand Theft Auto: Liberty City Stories | — | EmulatorJS | https://emulatorjs.org/ |
| grand-theft-auto-vice-city-stories | Grand Theft Auto: Vice City Stories | — | EmulatorJS | https://emulatorjs.org/ |
| grand-theft-auto-iv | Grand Theft Auto IV | — | browser port / native streaming | — |
| nfs-1 | Road & Track Presents: The Need for Speed | — | js-dos / EmulatorJS | https://js-dos.com/ |
| nfs-2 | Need for Speed II | — | js-dos / EmulatorJS | https://js-dos.com/ |
| nfs-hot-pursuit | Need for Speed III: Hot Pursuit | — | EmulatorJS / DOSBox-WASM | https://emulatorjs.org/ |
| nfs-porsche-unleashed | Need for Speed: Porsche Unleashed | — | EmulatorJS | https://emulatorjs.org/ |
| nfs-underground | Need for Speed: Underground | — | EmulatorJS | https://emulatorjs.org/ |
| nfs-underground-2 | Need for Speed: Underground 2 | — | EmulatorJS | https://emulatorjs.org/ |
| nfs-carbon | Need for Speed: Carbon | — | EmulatorJS | https://emulatorjs.org/ |
| nfs-prostreet | Need for Speed: ProStreet | — | EmulatorJS | https://emulatorjs.org/ |
| nfs-undercover | Need for Speed: Undercover | — | EmulatorJS | https://emulatorjs.org/ |
| nfs-hot-pursuit-2010 | Need for Speed: Hot Pursuit | — | EmulatorJS | https://emulatorjs.org/ |
| nfs-most-wanted-2012 | Need for Speed: Most Wanted (2012) | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-98 | FIFA 98: Road to World Cup | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-99 | FIFA 99 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-2000 | FIFA 2000 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-2002 | FIFA Soccer 2002 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-2003 | FIFA Soccer 2003 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-2004 | FIFA Soccer 2004 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-2005 | FIFA Soccer 2005 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-06 | FIFA 06 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-07 | FIFA Soccer 07 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-08 | FIFA 08 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-09 | FIFA 09 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-10 | FIFA 10 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-11 | FIFA 11 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-12 | FIFA 12 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-13 | FIFA Soccer 13 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-14 | FIFA 14 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-15 | FIFA 15 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-16 | FIFA 16 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-17 | FIFA 17 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-18 | FIFA 18 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-19 | FIFA 19 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-20 | FIFA 20 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-21 | FIFA 21 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-22 | FIFA 22 | — | EmulatorJS | https://emulatorjs.org/ |
| fifa-23 | FIFA 23 | — | EmulatorJS | https://emulatorjs.org/ |
| ea-sports-fc-24 | EA SPORTS FC 24 | — | EmulatorJS | https://emulatorjs.org/ |
| ea-sports-fc-25 | EA SPORTS FC 25 | — | EmulatorJS | https://emulatorjs.org/ |
| ea-sports-fc-26 | EA SPORTS FC 26 | — | EmulatorJS | https://emulatorjs.org/ |
| pes-3 | Pro Evolution Soccer 3 | — | EmulatorJS | https://emulatorjs.org/ |
| pes-4 | Pro Evolution Soccer 4 | — | EmulatorJS | https://emulatorjs.org/ |
| pes-5 | Pro Evolution Soccer 5 | — | EmulatorJS | https://emulatorjs.org/ |
| pes-6 | Pro Evolution Soccer 6 | — | EmulatorJS | https://emulatorjs.org/ |
| pes-2013 | Pro Evolution Soccer 2013 | — | EmulatorJS | https://emulatorjs.org/ |
| pes-2017 | Pro Evolution Soccer 2017 | — | EmulatorJS | https://emulatorjs.org/ |
| winning-eleven-3 | Winning Eleven 3: Final Evolution | — | EmulatorJS | https://emulatorjs.org/ |
| winning-eleven-5 | World Soccer: Winning Eleven 5 | — | EmulatorJS | https://emulatorjs.org/ |
| winning-eleven-6 | World Soccer: Winning Eleven 6 | — | EmulatorJS | https://emulatorjs.org/ |
| counter-strike-1-5 | Counter-Strike 1.5 | pak, wad | Xash3D-FWGS WASM | https://x8bitrain.github.io/webXash/ |
| counter-strike-condition-zero | Counter-Strike: Condition Zero | pak, wad | Xash3D-FWGS WASM | https://x8bitrain.github.io/webXash/ |
| counter-strike-source | Counter-Strike: Source | — | Source engine WASM | — |
| counter-strike-global-offensive | Counter-Strike: Global Offensive | — | Source engine WASM | — |
| half-life-2 | Half-Life 2 | vpk, pak | Source engine WASM | — |
| team-fortress-classic | Team Fortress Classic | pak, wad | Xash3D-FWGS WASM | https://x8bitrain.github.io/webXash/ |
| unreal-tournament | Unreal Tournament | — | EmulatorJS / Unreal WASM port | https://emulatorjs.org/ |
| doom-ii | Doom II | wad | wasm-doom / js-dos | https://js-dos.com/ |
| doom-3 | Doom 3 | pk4 | dhewm3 WASM candidate | https://github.com/dhewm/dhewm3 |
| medal-of-honor | Medal of Honor | — | EmulatorJS | https://emulatorjs.org/ |
| call-of-duty | Call of Duty | — | EmulatorJS / native | https://emulatorjs.org/ |
| call-of-duty-2 | Call of Duty 2 | — | EmulatorJS / native | https://emulatorjs.org/ |
| battlefield-1942 | Battlefield 1942 | — | browser streaming / native | — |
| battlefield-2 | Battlefield 2 | — | browser streaming / native | — |
| command-conquer | Command & Conquer | — | OpenRA / js-dos | https://js-dos.com/ |
| command-conquer-red-alert | Command & Conquer: Red Alert | — | OpenRA / js-dos | https://js-dos.com/ |
| command-conquer-tiberian-sun | Command & Conquer: Tiberian Sun | — | EmulatorJS / native | https://emulatorjs.org/ |
| command-conquer-generals | Command & Conquer: Generals | — | EmulatorJS / native | https://emulatorjs.org/ |
| command-conquer-generals-zero-hour | Command & Conquer: Generals – Zero Hour | — | EmulatorJS / native | https://emulatorjs.org/ |
| age-of-empires | Age of Empires | — | js-dos / EmulatorJS | https://js-dos.com/ |
| age-of-empires-ii | Age of Empires II: The Age of Kings | — | js-dos / EmulatorJS | https://js-dos.com/ |
| age-of-empires-iii | Age of Empires III | — | native / browser streaming | — |
| warcraft-orcs-and-humans | Warcraft: Orcs & Humans | mpq | js-dos | https://js-dos.com/ |
| starcraft | StarCraft | mpq | js-dos / EmulatorJS | https://js-dos.com/ |
| stronghold | Stronghold | — | native / browser streaming | — |
| stronghold-crusader | Stronghold Crusader | — | native / browser streaming | — |
| empire-earth | Empire Earth | — | native / browser streaming | — |
| rise-of-nations | Rise of Nations | — | native / browser streaming | — |
| civilization | Sid Meier's Civilization | — | js-dos | https://js-dos.com/ |
| civilization-ii | Sid Meier's Civilization II | — | js-dos / EmulatorJS | https://js-dos.com/ |
| civilization-iv | Sid Meier's Civilization IV | — | native / browser streaming | — |
| age-of-mythology | Age of Mythology | — | js-dos / EmulatorJS | https://js-dos.com/ |
| heroes-of-might-and-magic-iii | Heroes of Might and Magic III: The Restoration of Erathia | lod | VCMI / js-dos | https://js-dos.com/ |
| tomb-raider-ii | Tomb Raider II | tr2, tr3 | OpenLara WebGL/WASM | https://github.com/XProger/OpenLara |
| tomb-raider-iii | Tomb Raider III: Adventures of Lara Croft | tr3, tr4 | OpenLara WebGL/WASM | https://github.com/XProger/OpenLara |
| tomb-raider-the-last-revelation | Tomb Raider: The Last Revelation | tr4 | OpenLara WebGL/WASM | https://github.com/XProger/OpenLara |
| tomb-raider-chronicles | Tomb Raider: Chronicles | trc | OpenLara WebGL/WASM | https://github.com/XProger/OpenLara |
| tomb-raider-the-angel-of-darkness | Tomb Raider: The Angel of Darkness | — | browser port / EmulatorJS | https://emulatorjs.org/ |
| tomb-raider-legend | Tomb Raider: Legend | — | EmulatorJS / native | https://emulatorjs.org/ |
| tomb-raider-anniversary | Tomb Raider: Anniversary | — | EmulatorJS / native | https://emulatorjs.org/ |
| tomb-raider-underworld | Tomb Raider: Underworld | — | EmulatorJS | https://emulatorjs.org/ |
| prince-of-persia-the-sands-of-time | Prince of Persia: The Sands of Time | — | EmulatorJS | https://emulatorjs.org/ |
| prince-of-persia-warrior-within | Prince of Persia: Warrior Within | — | EmulatorJS | https://emulatorjs.org/ |
| prince-of-persia-the-two-thrones | Prince of Persia: The Two Thrones | — | EmulatorJS | https://emulatorjs.org/ |
| resident-evil | Resident Evil | — | EmulatorJS | https://emulatorjs.org/ |
| resident-evil-2 | Resident Evil 2 | — | EmulatorJS | https://emulatorjs.org/ |
| resident-evil-3-nemesis | Resident Evil 3: Nemesis | — | EmulatorJS | https://emulatorjs.org/ |
| silent-hill | Silent Hill | — | EmulatorJS | https://emulatorjs.org/ |
| metal-gear-solid | Metal Gear Solid | — | EmulatorJS | https://emulatorjs.org/ |
| god-of-war | God of War | — | EmulatorJS | https://emulatorjs.org/ |
| devil-may-cry | Devil May Cry | — | EmulatorJS | https://emulatorjs.org/ |
| max-payne | Max Payne | — | EmulatorJS / native | https://emulatorjs.org/ |
| max-payne-2 | Max Payne 2: The Fall of Max Payne | — | EmulatorJS / native | https://emulatorjs.org/ |
| mafia | Mafia: The City of Lost Heaven | — | native / browser streaming | — |
| hitman-codename-47 | Hitman: Codename 47 | — | native / browser streaming | — |
| hitman-2-silent-assassin | Hitman 2: Silent Assassin | — | EmulatorJS | https://emulatorjs.org/ |
| hitman-blood-money | Hitman: Blood Money | — | EmulatorJS | https://emulatorjs.org/ |
| splinter-cell | Tom Clancy's Splinter Cell | — | EmulatorJS | https://emulatorjs.org/ |
| just-cause | Just Cause | — | EmulatorJS | https://emulatorjs.org/ |
| true-crime-streets-of-la | True Crime: Streets of LA | — | EmulatorJS | https://emulatorjs.org/ |
| bully | Bully | — | EmulatorJS | https://emulatorjs.org/ |
| the-sims | The Sims | far | js-dos / EmulatorJS | https://js-dos.com/ |
| simcity-2000 | SimCity 2000 | — | js-dos / EmulatorJS | https://js-dos.com/ |
| rollercoaster-tycoon | RollerCoaster Tycoon | dat | OpenRCT2 / js-dos | https://js-dos.com/ |
| diablo-ii | Diablo II | mpq | native / browser streaming | — |
| crash-bandicoot | Crash Bandicoot | — | EmulatorJS | https://emulatorjs.org/ |
| spyro-the-dragon | Spyro the Dragon | — | EmulatorJS | https://emulatorjs.org/ |
| tekken-3 | Tekken 3 | — | EmulatorJS | https://emulatorjs.org/ |
| street-fighter-ii | Street Fighter II: The World Warrior | — | EmulatorJS | https://emulatorjs.org/ |
| mortal-kombat | Mortal Kombat | — | EmulatorJS | https://emulatorjs.org/ |
| metal-slug | Metal Slug: Super Vehicle-001 | — | EmulatorJS | https://emulatorjs.org/ |
| contra | Contra | — | EmulatorJS | https://emulatorjs.org/ |
| super-mario-bros | Super Mario Bros. | — | EmulatorJS | https://emulatorjs.org/ |
| pokemon-red-blue | Pokémon Red and Blue | — | EmulatorJS | https://emulatorjs.org/ |
| final-fantasy-vii | Final Fantasy VII | — | EmulatorJS | https://emulatorjs.org/ |
| gran-turismo | Gran Turismo | — | EmulatorJS | https://emulatorjs.org/ |
| burnout-3-takedown | Burnout 3: Takedown | — | EmulatorJS | https://emulatorjs.org/ |
| tony-hawks-pro-skater-2 | Tony Hawk's Pro Skater 2 | — | EmulatorJS | https://emulatorjs.org/ |
| space-invaders | Space Invaders | — | EmulatorJS | https://emulatorjs.org/ |
| asteroids | Asteroids | — | EmulatorJS | https://emulatorjs.org/ |
| donkey-kong | Donkey Kong | — | EmulatorJS | https://emulatorjs.org/ |
| the-legend-of-zelda | The Legend of Zelda | — | EmulatorJS | https://emulatorjs.org/ |
| metroid | Metroid | — | EmulatorJS | https://emulatorjs.org/ |
| castlevania | Castlevania | — | EmulatorJS | https://emulatorjs.org/ |
| mega-man-2 | Mega Man 2 | — | EmulatorJS | https://emulatorjs.org/ |
| chrono-trigger | Chrono Trigger | — | EmulatorJS | https://emulatorjs.org/ |
| morrowind | The Elder Scrolls III: Morrowind | — | OpenMW | https://openmw.org/ |
| transport-tycoon-deluxe | Transport Tycoon Deluxe | — | OpenTTD | https://www.openttd.org/ |
| openrct2 | RollerCoaster Tycoon 2 | dat | OpenRCT2 | https://openrct2.org/ |
| heroes-of-might-and-magic-ii | Heroes of Might and Magic II | agg | fheroes2 | https://github.com/ihhub/fheroes2 |
| driver | Driver | — | EmulatorJS | https://emulatorjs.org/ |
| crazy-taxi | Crazy Taxi | — | EmulatorJS | https://emulatorjs.org/ |
| road-rash | Road Rash | — | EmulatorJS | https://emulatorjs.org/ |
| midnight-club-3-dub-edition | Midnight Club 3: DUB Edition | — | EmulatorJS | https://emulatorjs.org/ |

## Implementation verification levels

| Verification level | Games |
|---|---|
| ENGINE_BROWSER_BUILD_VERIFIED | 144 |
| BROWSER_IMPLEMENTATION_RESEARCHED | 48 |
| BROWSER_IMPLEMENTATION_IDENTIFIED | 13 |
| PLAYWRIGHT_PLAYABLE | 5 |
| NOT_VERIFIED | 1 |

- `PLAYWRIGHT_PLAYABLE`: a real Playwright probe passed for the game's web port in this branch; this is the only implementation level counted as PLAYABLE.
- `BROWSER_IMPLEMENTATION_IDENTIFIED`: a browser build or port is identified by curated research, but it is not Playwright-verified in this branch; it is not PLAYABLE.
- `ENGINE_BROWSER_BUILD_VERIFIED`: engine/runtime-level browser evidence only; it is not a per-game gameplay pass and never PLAYABLE.
- `BROWSER_IMPLEMENTATION_RESEARCHED`: a browser port/engine candidate was researched; per-game gameplay verification is still required.
- `NOT_VERIFIED`: research or native-only candidate.

## Legal and asset requirements

- Original commercial ROMs, ISOs, game data, audio and trademarks remain with their owners.
- Engine/source licenses are recorded separately from original game data rights.
- `READY_WITH_USER_FILES` and `EMULATOR_REQUIRED` entries always state the required user files.
- External browser ports are linked, not redistributed; legal status is recorded honestly as OPEN_LICENSE, PARTIAL_OPEN_LICENSE or UNVERIFIED.
- Hextris remains a third-party mirror dependency in the broader archive; no new copyrighted assets were downloaded for this mission.

## Remaining blockers and honest gaps

- Fully playable legendary games are only those whose web port has verification_status PLAYABLE in this branch: **5**. The curated statuses READY (**14**) and BROWSER_PORT (**4**) are research statuses and are not PLAYABLE claims; ENGINE_BROWSER_BUILD_VERIFIED is engine-level evidence only.
- The source branch's 57 reused existing records rely on earlier console/PC expansion records that are not present on `main`. This isolated PR reuses only records that exist on `main` (27 reused, 184 new = 211); see `validation/legendary-expansion.json` for the exact split.
- The curated manifest contains 18 historical PLAYWRIGHT_PLAYABLE claims. In this branch only **5** are backed by a real Playwright pass on a web port; the other **13** are `BROWSER_IMPLEMENTATION_IDENTIFIED` and are never counted as PLAYABLE.
- Native-only or modern AAA entries (for example GTA IV/V, Skyrim, Dark Souls) remain RESEARCH_REQUIRED or NATIVE_REQUIRED; browser streaming is not claimed as local execution.
- The downloadable page does not run copyrighted game data on the server; BYOG keeps the user's files local. A matched game without a recorded runtime URL is shown as `RUNTIME_URL_MISSING` and is not launched.
