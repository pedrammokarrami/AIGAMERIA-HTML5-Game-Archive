# PlayStation Web Emulator (PlayStation Web Launcher)

PlayStation Web Emulator is a Chromebook-first desktop/laptop web launcher UI for running PlayStation emulation cores (PS1, PS2, PSP, PS3) via modular WebAssembly/JS adapters. This repository provides a premium dark glassmorphism UI, library management, controller handling, and a build tool to produce a single-file release.

IMPORTANT: This project does NOT include emulator cores, BIOS, or any copyrighted game files. You must obtain cores/BIOS and games legally.

## Features
- Premium dark "glass" UI styled for Chromebooks and desktop browsers
- Console selection: PS1 / PS2 / PSP / PS3
- Game library (data/games.js) — easy to add games
- File picker / drag & drop support architecture for user game files
- Player screen with canvas + controls
- Keyboard and Gamepad API support, control remapping
- Favorites and Recently Played (local storage)
- Settings placeholder and emulator core management UI
- Build script to produce a single-file HTML (dist/PlayStation-Emulator.html)

## Supported environments
- Chrome on ChromeOS (prioritized)
- Chrome, Edge, Firefox (desktop)
- macOS, Windows, Linux laptops/desktops
- Note: Browser support for File System Access API varies

## Quick start (development)
1. Clone the repo:
   git clone https://github.com/roccohebert687-cloud/playstation-web-emulator.git
2. Serve it (recommended using a local static server):
   npm install -g http-server
   npm run start
3. Open http://localhost:8080

## Dist (single-file) build
This repository includes a ready-to-go single-file build at `dist/PlayStation-Emulator.html` that inlines the UI and app logic. It intentionally keeps emulator WASM cores external to avoid massive bundles and licensing issues.

To rebuild the single-file HTML locally:
```
npm run build
```
Then open `dist/PlayStation-Emulator.html` via a local static server (not file://) or upload it to a web host.

## Adding games (local)
Edit `data/games.js` and add entries in the format:
```
{
  id: "vice-city-stories",
  title: "Grand Theft Auto: Vice City Stories",
  file: null, // set to null to require file picker per user
  cover: "assets/covers/vcs.jpg",
  year: 2006,
  genre: "Action / Adventure"
}
```
Do not add copyrighted files to the repo.

## Adding a CDN game library (recommended for bundled releases)
You can host legal homebrew/demo ISOs and cover images on a CDN and point the app to them. The app includes `data/games-cdn.js` as a manifest of CDN-hosted games; it merges CDN entries into the runtime library automatically.

Follow these steps to add a CDN-backed library:

1) Host your game files and covers
- Use S3 + CloudFront, Cloudflare R2, GitHub Releases, or another static host you control.
- Ensure CORS is enabled for GET requests (Access-Control-Allow-Origin: *), otherwise browsers will block cross-origin fetches.
- If possible, enable Range requests for large files (helpful for streaming/seeking within ISOs).

2) Prepare a CSV manifest
Create a CSV with the header (exact column names):
```
id,title,system,file,cover,year,genre
```
Example rows:
```
demo-psp-1,Demo PSP Homebrew 1,PSP,https://cdn.example.com/psp/demo-psp-1.iso,https://cdn.example.com/covers/psp/demo1.jpg,2005,Action
demo-ps1-1,Demo PS1 Homebrew 1,PS1,https://cdn.example.com/ps1/demo-ps1-1.iso,https://cdn.example.com/covers/ps1/demo1.jpg,1998,Demo
```

3) Generate `data/games-cdn.js` from CSV (provided script)
This repo includes a helper script at `build/make-cdn-manifest.js`. Run it locally:
```
node build/make-cdn-manifest.js path/to/your-games.csv
```
The script will produce `data/games-cdn.js` (and overwrite if exists). `data/games-cdn.js` contains a `cdnGames` object grouped by system and merges at runtime into `games`.

4) Commit and build
After verifying `data/games-cdn.js`:
```
git add data/games-cdn.js
git commit -m "Add CDN game manifest"
npm run build
```
Now `dist/PlayStation-Emulator.html` will include the CDN manifest and the app will display CDN games in its library at runtime.

5) Optional: use absolute URLs or signed URLs
- Use absolute HTTPS URLs in the CSV. If you need access control, use short-lived signed URLs in the `file` column.

## CSV format details
- `system` should be one of: PS1, PS2, PSP, PS3
- `file` should be an absolute HTTPS URL to the binary (or a data: URL for embedded small demos)
- `cover` should be an absolute HTTPS URL to a JPEG/PNG/SVG image
- `id` must be unique within the library

## Sample `build/make-cdn-manifest.js` usage
After you run the script it writes `data/games-cdn.js`. The app will merge CDN entries and show them in the library without further code changes.

## Loading game files at runtime
- For CDN-hosted games, the emulator core will need to fetch the binary. The exact behavior depends on the core adapter. Some cores support streaming or range requests; others require the whole file loaded by the app.
- If a `file` is `null` in `data/games.js`, the UI will prompt the user to pick a local file using the file picker.

## Emulator cores
This project expects adapter-style cores. A core should register itself with:
```
registerCore('PSP', adapter);
```
Where `adapter` exposes `name` and `init({canvas,file})` returning a session object with control methods.

You can load a core from the UI via the "Load core" button which loads a JS module provided by the user (for security, the user must pick the file).

Do NOT distribute proprietary cores here. Consult each core's license and follow legal instructions.

## Building the single-file release
Run:
```
npm run build
```
This creates `dist/PlayStation-Emulator.html` with CSS/JS inlined and merges the CDN manifest into the application logic. Emulator cores (large WASM) are left external by default to avoid producing huge files; you can change `build/bundle.js` to inline additional files if desired and if you have legal right to distribute them.

## Controller mapping
- Keyboard mapping is stored in settings.
- Gamepad API is polled; the UI shows basic detection.
- Map buttons via the Controls module or add a remapping UI.

## Browser limitations & Security
- Browsers do not allow arbitrary local file access; the launcher cannot read local files without user consent.
- IndexedDB or File System Access API can store references to files only where the browser supports it.
- Performance depends on CPU/GPU, WASM core optimization, and browser threading.
- Some cores require Emscripten, SharedArrayBuffer, or special flags — consult the core documentation.

## Legal
- You are responsible for obtaining game ISOs and BIOS files legally.
- Do not upload copyrighted games/BIOS to this repo or your CDN unless you control the rights.
- This launcher is a UI and adapter framework, not a distribution of emulator cores or games.

## Roadmap
- Add drag & drop + persistent File System Access API integration for Chromium.
- Add full remapping UI with interactive capture.
- Provide recommended core adapters and instructions for popular open-source cores (links only).
- Add IndexedDB storage and import/export for library metadata.

If you'd like, I can:
- Add the CDN manifest to your hosted site and populate entries for you if you provide valid URLs.
- Inline small demo ISOs into the single-file build (you must confirm legal rights).
- Add a UI toggle to show/hide CDN games in the library and health-checks for CDN URLs.
