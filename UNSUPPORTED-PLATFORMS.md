# Unsupported and research-only platforms

Generated: 2026-12-17

## Explicitly unsupported / research

| Platform | Browser track | Reason |
|---|---|---|
| nintendo-arcade-classics | research_only | No independently verified browser-playable title is recorded for this line yet. |
| snes | research_only | Super Famicom released in Japan in 1990; North American SNES in 1991. |
| game-boy | research_only | No verified general browser/WASM route in this review. |
| game-boy-color | research_only | No verified general browser/WASM route in this review. |
| game-boy-advance | research_only | No verified general browser/WASM route in this review. |
| nintendo-ds | research_only | No verified general browser/WASM route in this review. |
| nintendo-3ds | research_only | Not marked browser-playable; the mission requires real browser evidence before any support claim. |
| playstation-vita | research_only | No verified browser-playable title in this archive. |
| playstation-3 | unsupported_research | Recorded as Unsupported / Research only; not a browser-playable console in this archive. |
| playstation-4 | unsupported_research | Recorded as Unsupported / Research only; not a browser-playable console in this archive. |
| sg-1000 | research_only | No verified general browser/WASM route in this review. |
| mega-drive | research_only | No browser-playable title is verified in this archive yet. |
| sega-cd | research_only | No verified general browser/WASM route in this review. |
| game-gear | research_only | No verified general browser/WASM route in this review. |
| sega-saturn | research_only | No verified browser-playable title in this archive. |
| atari-5200 | research_only | No verified general browser/WASM route in this review. |
| atari-7800 | research_only | Test-marketed in 1984; wide release in 1986. |
| atari-lynx | research_only | No verified general browser/WASM route in this review. |
| atari-jaguar | research_only | No verified browser-playable title in this archive. |
| xbox-360 | research_only | Sources list native recompilations; none are verified browser-playable in this archive. |
| mame | research_only | MAME first released in 1997. This is an emulator-defined grouping, not a console. No verified browser-playable title is recorded here yet. |
| neo-geo | research_only | No verified browser-playable title in this archive; browser emulation would require ROMs and a BIOS. |
| cps1 | research_only | No verified browser-playable title in this archive; ROMs are not included. |
| cps2 | research_only | No verified browser-playable title in this archive; ROMs are not included. |
| cps3 | research_only | No verified browser-playable title in this archive; ROMs are not included. |
| arcade-other | research_only | Grouping label for other coin-op hardware; no verified browser-playable title yet. |
| gamecube | research_only | No verified browser/WASM runtime in this review. Games are cataloged for console coverage; native Dolphin is not a browser emulator. |
| wii | research_only | No verified browser/WASM runtime in this review. |
| wii-u | research_only | No verified browser/WASM runtime in this review. |
| nintendo-switch | research_only | Hybrid console; no verified general browser/WASM runtime in this review. |
| dreamcast | research_only | Flycast and native emulation exist, but no verified general browser/WASM route was confirmed in this review. |
| xbox-one | unsupported_research | No verified browser-compatible emulator or general port in this review; research only. |
| xbox-series | unsupported_research | No verified browser-compatible emulator or general port in this review; research only. |

## Hard limits

- **PlayStation 3** and **PlayStation 4**: Unsupported / Research only. No browser emulator verified.
- **Xbox One** and **Xbox Series X/S**: Unsupported / Research only. No browser emulator verified.
- **Xbox 360**, **GameCube**, **Wii**, **Wii U**, **Nintendo 3DS**, **Nintendo Switch**, **PS Vita**, **Dreamcast**, **Sega Saturn**: research only until a real browser route is verified.
- **MAME / Neo Geo / CPS1 / CPS2 / CPS3 / other arcade**: only reusable core routes with user ROMs are recorded; no arcade system is claimed fully browser-playable.
- **PS2**: PCSX2 is native only in this review; WebstationX claims PSX/PS2 but was not verified. No general PS2 browser emulator is claimed.
- **PSP**: PSP Web Recomp is a per-game static recompilation framework, not a generic PSP emulator. Only the existing game-specific record is retained.
- **Sega 32X / PC Engine**: PicoDrive/Mednafen PCE routes are plausible via libretro, but no specific game was tested; treat as NEEDS_USER_ASSETS / NEEDS_COMPATIBILITY_TEST only if a matching game is added.

## What would change a status

- A real browser test with a playable surface, no fatal errors, input effect and, where applicable, a legal game-file fixture.
- A verified hosted launch URL or a verified self-host server with COOP/COEP when SharedArrayBuffer is required.
- An explicit license audit for the emulator/core and for the game assets.
