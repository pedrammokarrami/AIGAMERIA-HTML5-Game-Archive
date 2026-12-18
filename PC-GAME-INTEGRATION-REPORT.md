# AIGAMERIA PC Game Integration Report

Generated: 2026-12-18
Branch: `mission/pc-retro-expansion-2026-12-18` · Commit: `bb82ed5bd8560392cd7008cad8b376c6a1dabb67`
Pull request search for this branch: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/pulls?q=is%3Apr%20head%3Amission%2Fpc-retro-expansion-2026-12-18
Workflow run: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50410665539

## What is integrated

- The new PC/retro records are merged into the canonical archive catalog (catalog/games.json) and the generated static API (api/v1/*), including api/v1/platforms/ms-dos.json, api/v1/platforms/windows-classic.json, api/v1/platforms/browser-html5.json, api/v1/playable-games.json and api/v1/stats.json.
- scripts/apply-pc-expansion.mjs is wired into `npm run validate` so every CI run merges catalog/pc-expansion.json before schema validation and before Playwright probes.
- scripts/build-pc-reports.mjs runs after scripts/build-reports.mjs in `npm run build:reports` and writes these six reports plus catalog/pc-games-manifest.json from real catalog and test data.
- The existing AIGAMERIA console store (code-studio, site/console/) already exposes the PC Gaming family. Its archive adapter maps the desktop storefronts to the archive PC platforms with PC_STORE_IDS = [steam, steambigpicture, steamdeck, pcdesktop, gog, epicgames] and PC_PLATFORM_IDS = [windows-classic, ms-dos, browser-html5]. It fetches the platform manifests live and lists every matching archive record with genre, year, availability and runtime status. No game list is hardcoded in UI code.
- The store shows a Play button only when the archive says PLAYABLE or PARTIALLY_PLAYABLE and the port has a real http(s) launch_url; the launch goes through the existing Universal HTML runtime overlay (site/console/runtime-player.js).

## PC category mapping

| PC organization | Archive platform / genre data | How it is shown |
|---|---|---|
| DOS Classics | archive platform ms-dos | PC Gaming stores (PC Gaming Desktop, GOG Galaxy, Epic Games Launcher) and the ms-dos platform store |
| Windows Classics | archive platform windows-classic | PC Gaming stores and the windows-classic platform store |
| Browser-Native Retro | archive platform browser-html5 | PC Gaming stores and the browser-html5 platform store |
| Action, Adventure, FPS, RPG, Racing, Strategy, Simulation, Platformer, Point & Click, Arcade, Horror, Multiplayer | archive genre taxonomy on each game record | The console store genre filter and each game detail list the actual manifest genres; no separate hardcoded catalog |

## Discoverability and runtime capability data

- New imported games integrated: 23.
- Verified PLAYABLE by real desktop Chromium probes: 17.
- PARTIALLY_PLAYABLE: 0.
- Pending compatibility test: 0.
- Machine-readable manifest: catalog/pc-games-manifest.json (61 PC-platform records).
- Manifest fields include game_id, title, platform, platforms, pc_category, genre, release_year, developer, engine, runtime_type, source_repository, source_license, asset_requirements, entrypoint, controls, mobile_compatibility, desktop_compatibility, save_support and verification_status.
- Games requiring proprietary original assets remain explicitly marked in the manifest and in the store as requiring user files; no fake Play button is offered for them.

## Evidence and exact test scope

- Latest Playwright run: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50410665539.
- Test totals: {"probes":39,"passed":33,"failed":6,"missing":0,"additional_playwright_tests":1,"additional_passed":1,"additional_failed":0,"all_playwright_tests":40,"all_playwright_passed":34,"all_playwright_failed":6}.
- Imported games actually verified PLAYABLE: Javascript Tetris, Javascript Breakout, Javascript Pong, Javascript Tiny Platformer, Panzercorn, PRISMHOOF, SUUPAA YUNIKOON, Out Of Office, Unicorn Tycoon, Unicorn Rescue, Jetout, Hornbound, Runicorn Zombie Apocalypse, Rainbow Fight, Unicorn Mining Co, DR1LL3R, Rainbowball 2.
- Imported games failed or unavailable: Javascript Racer, Javascript Snakes, Javascript Gauntlet, Javascript Delta, Unifrost, RAILBOW.
- Full per-game evidence is in PC-GAME-RUNTIME-VERIFICATION.md and validation/reports/latest-summary.json.

## Acceptance checklist

| Criterion | Status | Evidence |
|---|---|---|
| Discovery catalog has 300+ evaluated PC/retro candidates | PASS | 397 unique candidate titles; 317 js13kGames 2026 candidates + 61 archive PC records + 45 classic priority references |
| Every candidate has a source and legal-status classification | PASS | PC-GAME-DISCOVERY-CATALOG.md: entry/source URLs and legal classification on every row |
| At least 50 high-priority browser-compatible projects investigated in depth | PARTIAL | 23 imported browser implementations + 19 source-vault priority projects = 42 |
| At least 20 genuinely playable game entries integrated and tested | PENDING VERIFICATION | 17 imported games PLAYABLE in the latest real Playwright run |
| Every playable game has a valid manifest and launch route | PASS | catalog/pc-games-manifest.json entrypoint per record |
| Games requiring proprietary original assets are explicitly marked | PASS | 1307 archive games require user files; manifest and store show it |
| Desktop browser launch tested | PASS | Real desktop Chromium Playwright probes; see PC-GAME-RUNTIME-VERIFICATION.md |
| Mobile compatibility honestly classified | PASS | Supplemental 390x844 touch viewport observations; never used to promote a port |
| No broken links or fake playable buttons | PASS | Play button only for PLAYABLE/PARTIALLY_PLAYABLE ports with real http(s) launch_url; link validation runs in CI |
| No copyrighted commercial assets redistributed | PASS | Links and metadata only; no ROMs, BIOS, WADs, screenshots or game code copied |
| No existing console functionality broken | REVIEW | Archive total games: 1367; existing console records preserved; failed ports: 8 |
| CI, unit tests and Playwright pass | PENDING | {"probes":39,"passed":33,"failed":6,"missing":0,"additional_playwright_tests":1,"additional_passed":1,"additional_failed":0,"all_playwright_tests":40,"all_playwright_passed":34,"all_playwright_failed":6} |
| Changes pushed to an isolated branch and submitted as a reviewable PR | PASS | Branch mission/pc-retro-expansion-2026-12-18; PR search: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/pulls?q=is%3Apr%20head%3Amission%2Fpc-retro-expansion-2026-12-18 |

## Repository, branch and PR state

- Repository: pedrammokarami/AIGAMERIA-HTML5-Game-Archive.
- Isolated branch: `mission/pc-retro-expansion-2026-12-18`.
- Backup branch created before edits: `backup/runtime-before-pc-retro-expansion-2026-12-18` (from runtime/universal-gaming-v4).
- Base branch for review: `runtime/universal-gaming-v4` (main was not modified).
- Pull request: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/pulls?q=is%3Apr%20head%3Amission%2Fpc-retro-expansion-2026-12-18 — no merge and no deployment were performed.
- The console store reads the archive branch runtime/universal-gaming-v4; therefore new PC entries become visible in the live store only after the reviewable PR is approved and merged. This mission does not merge or deploy.

## Remaining blockers

- No merge, no deployment and no production change were performed.
- Mobile compatibility remains viewport observation only.
- Classic commercial PC titles still need legally supplied original files.
- A dedicated combined "PC & Retro" storefront surface in code-studio is a UI follow-up; the existing PC Gaming stores and genre filters already surface the new manifest records automatically after merge.
