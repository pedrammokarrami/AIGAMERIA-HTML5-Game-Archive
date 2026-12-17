# Bring Your Own ROM / ISO / BIOS architecture

The archive never hosts, downloads or distributes commercial ROMs, BIOS files, ISOs, CHDs, game assets or proprietary binaries. A game requiring the user's own legally obtained files is a valid catalog entry and is classified **NEEDS_USER_ASSETS** (legacy) / **NEEDS_COMPATIBILITY_TEST** until a real run with those files passes. After such a real Playwright pass it can become **PLAYABLE_WITH_USER_FILES**, which is separate from asset-free **PLAYABLE**; see [`PLAYABLE-WITH-USER-FILES.md`](PLAYABLE-WITH-USER-FILES.md) and [`api/v1/user-file-requirements.json`](../api/v1/user-file-requirements.json).

## Local-only import flow

1. The user chooses or drags files into a player page.
2. The browser reads files with `File`/`FileReader` or `File.arrayBuffer()`.
3. `scripts/byo-file-detector.mjs` detects the extension and available magic bytes.
4. The player maps the detected console/format to a compatible core from `catalog/cores.json`.
5. The user selects the core/platform when the format is ambiguous (for example `.bin`, generic `.iso`, or an archive).
6. The emulator receives the local bytes. The archive never uploads them.

The demo at `demo/byo-import.html` implements steps 1–4 for the synthetic legal fixtures in `byo-fixtures/`. It is a format check, not a compatibility promise.

## Formats

| Format | Detection | Required files / note |
|---|---|---|
| NES `.nes` | iNES `NES\x1a` header | User ROM; FDS needs Famicom Disk System BIOS |
| SNES `.sfc` / `.smc` | Extension; header not fully parsed | User ROM |
| Game Boy `.gb` / `.gbc` | Extension | User ROM |
| GBA `.gba` | Extension | User ROM |
| Nintendo DS `.nds` | Extension | User ROM; BIOS/firmware may be required by the core |
| Nintendo 64 `.z64` / `.n64` / `.v64` | N64 byte-order magic | User ROM |
| Mega Drive `.md` / `.gen` | Extension | User ROM |
| Sega 32X `.32x` | Extension | User ROM; 32X BIOS may be required |
| Master System `.sms`, Game Gear `.gg` | Extension | User ROM |
| PC Engine `.pce` | Extension | User ROM; CD BIOS for CD images |
| Atari 2600 `.a26` | Extension | User ROM |
| PlayStation `.pbp` | `\x00PBP` magic | May convert from a user disc image |
| Generic disc `.iso` | `CD001` at `0x8001` | Console must be chosen manually if ambiguous |
| `.bin` / `.cue` | Extension / CUE text | Pair BIN with CUE; console must be chosen |
| `.chd` | `MComprHD` magic | User CHD; console must be chosen |
| `.zip` | `PK\x03\x04` | Archive only; extract when a core cannot read it directly |
| BIOS | User-provided; not auto-detected by the demo | BIOS names/requirements come from the selected core |

Format support is core-specific. Do not assume every core accepts every extension.

## File privacy and security

- Files remain in the browser. No upload endpoint is used.
- Do not send ROM/BIOS/ISO files to analytics, issue trackers, GitHub or external servers.
- Do not ask users to make private files public.
- If a future player persists a library, use the File System Access API or IndexedDB only with explicit permission and a clear local-only notice.
- Do not log file contents or file names into remote telemetry.
- Never download or bundle copyrighted BIOS/ROM files.

## Emulator integration

- Prefer existing open-source cores (FCEUmm, Nestopia, Snes9x, Gambatte, mGBA, melonDS, DeSmuME, Mupen64Plus-Next, PCSX-ReARMed, Mednafen Saturn/PCE, FBNeo, Genesis Plus GX, PicoDrive, Stella, ProSystem, Handy).
- A game requiring a ROM/BIOS is `NEEDS_USER_ASSETS`; its specific compatibility remains `NEEDS_COMPATIBILITY_TEST` until a real game-specific test passes.
- Do not mark a generic emulator route as `PLAYABLE`.
- Game-specific static recompilation frameworks such as PSP Web Recomp are separate routes and need a per-game build.

## SharedArrayBuffer and COOP/COEP

Some WASM cores need `SharedArrayBuffer`, which requires cross-origin isolation:

```text
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Resource-Policy: same-origin
```

`_headers` is provided for Netlify/Cloudflare Pages-style hosts. GitHub Pages does not support custom response headers; a future AIGAMERIA player that needs SharedArrayBuffer must be hosted behind a reverse proxy or a host that supports those headers, or provide a compatible same-origin worker setup. See `docs/COOP-COEP.md`.

## Tests

- `tests/byo-import.spec.mjs` runs the local import page through Playwright with synthetic fixtures from `byo-fixtures/`.
- The fixtures are zero-filled/generated files, not copyrighted game content.
- The test verifies local file input, detection output, and that no upload/GitHub/raw request is made.
- It does not claim that any commercial ROM/game is compatible or playable.
