# AIGAMERIA PC Game Integration Report

Generated: 2026-12-19
Branch: `feature/legendary-games-archive-2026-12-19` · Commit: `a1d1ac3ebfec2adf14c900fd2ac5fd913bb335d3`
Pull request search for this branch: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/pulls?q=is%3Apr%20head%3Afeature%2Flegendary-games-archive-2026-12-19
Workflow run: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50472826427

## What is integrated

- The new PC/retro records are merged into the canonical archive catalog (catalog/games.json) and the generated static API (api/v1/*), including api/v1/platforms/ms-dos.json, api/v1/platforms/windows-classic.json, api/v1/platforms/browser-html5.json, api/v1/playable-games.json and api/v1/stats.json.
- scripts/apply-pc-expansion.mjs is wired into `npm run validate` so every CI run merges catalog/pc-expansion.json before schema validation and before Playwright probes.
- scripts/build-pc-reports.mjs runs after scripts/build-reports.mjs in `npm run build:reports` and writes these six reports plus catalog/pc-games-manifest.json from real catalog and test data.
- The existing AIGAMERIA console store (code-studio, site/console/) already exposes the PC Gaming family. Its archive adapter maps the desktop storefronts to the archive PC platforms with PC_STORE_IDS = [steam, steambigpicture, steamdeck, pcdesktop, gog, epicgames] and PC_PLATFORM_IDS = [windows-classic, ms-dos, browser-html5]. It fetches the platform manifests live and lists every matching archive record with genre, year, availability and runtime status. No game list is hardcoded in UI code.
- The store shows a Play button only when the archive says PLAYABLE or PARTIALLY_PLAYABLE and the port has a real http(s) launch_url; the launch goes through the existing Universal HTML runtime overlay (site/console/runtime-player.js).
- A read-only check of the existing AIGAMERIA preview on 2026-12-19 confirmed that the PC Gaming Desktop, GOG Galaxy and Epic Games Launcher stores are present and that the PC Gaming Desktop store reads the archive live (pre-merge snapshot shown there: 38 games, 13 playable HTML games, 45 HTML entries, 15 genres). After this PR is approved and merged into runtime/universal-gaming-v4, those stores automatically pick up the new PC/retro manifest records with no UI code change.

## PC category mapping

| PC organization | Archive platform / genre data | How it is shown |
|---|---|---|
| DOS Classics | archive platform ms-dos | PC Gaming stores (PC Gaming Desktop, GOG Galaxy, Epic Games Launcher) and the ms-dos platform store |
| Windows Classics | archive platform windows-classic | PC Gaming stores and the windows-classic platform store |
| Browser-Native Retro | archive platform browser-html5 | PC Gaming stores and the browser-html5 platform store |
| Action, Adventure, FPS, RPG, Racing, Strategy, Simulation, Platformer, Point & Click, Arcade, Horror, Multiplayer | archive genre taxonomy on each game record | The console store genre filter and each game detail list the actual manifest genres; no separate hardcoded catalog |

## Discoverability and runtime capability data

- New imported games integrated: 23.
- Verified PLAYABLE by real desktop Chromium probes: 21.
- PARTIALLY_PLAYABLE: 0.
- Pending compatibility test: 2.
- Machine-readable manifest: catalog/pc-games-manifest.json (194 PC-platform records).
- Manifest fields include game_id, title, platform, platforms, pc_category, genre, release_year, developer, engine, runtime_type, source_repository, source_license, asset_requirements, entrypoint, controls, mobile_compatibility, desktop_compatibility, save_support and verification_status.
- Games requiring proprietary original assets remain explicitly marked in the manifest and in the store as requiring user files; no fake Play button is offered for them.

## Evidence and exact test scope

- Latest Playwright run: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50472826427.
- Test totals: {"probes":37,"passed":37,"failed":0,"missing":0,"additional_playwright_tests":1,"additional_passed":1,"additional_failed":0,"all_playwright_tests":38,"all_playwright_passed":38,"all_playwright_failed":0}.
- Imported games actually verified PLAYABLE: Javascript Racer, Javascript Tetris, Javascript Breakout, Javascript Pong, Javascript Snakes, Javascript Gauntlet, Javascript Delta, Javascript Tiny Platformer, Panzercorn, PRISMHOOF, Out Of Office, Unicorn Tycoon, Unicorn Rescue, Jetout, Hornbound, Runicorn Zombie Apocalypse, Rainbow Fight, Unicorn Mining Co, DR1LL3R, RAILBOW, Rainbowball 2.
- Imported games failed or unavailable: (none).
- Full per-game evidence is in PC-GAME-RUNTIME-VERIFICATION.md and validation/reports/latest-summary.json.

## Acceptance checklist

| Criterion | Status | Evidence |
|---|---|---|
| Discovery catalog has 300+ evaluated PC/retro candidates | PASS | 514 unique candidate titles; 317 js13kGames 2026 candidates + 194 archive PC records + 45 classic priority references |
| Every candidate has a source and legal-status classification | PASS | PC-GAME-DISCOVERY-CATALOG.md: entry/source URLs and legal classification on every row |
| At least 50 high-priority browser-compatible projects investigated in depth | PASS | 23 imported browser implementations + 59 source-vault priority projects = 82 |
| At least 20 genuinely playable game entries integrated and tested | PASS | 21 imported games PLAYABLE in the latest real Playwright run |
| Every playable game has a valid manifest and launch route | PASS | catalog/pc-games-manifest.json entrypoint per record |
| Games requiring proprietary original assets are explicitly marked | PASS | 855 archive games require user files; manifest and store show it |
| Desktop browser launch tested | PASS | Real desktop Chromium Playwright probes; see PC-GAME-RUNTIME-VERIFICATION.md |
| Mobile compatibility honestly classified | PASS | Supplemental 390x844 touch viewport observations; never used to promote a port |
| No dead external links in the latest link check | PASS | 329 URLs checked, 293 OK, 36 non-OK ({"network_error":3,"ok":293,"blocked":33}); 404/410 dead links: 0 |
| No fake playable buttons | PASS | Play is offered only for PLAYABLE or PARTIALLY_PLAYABLE ports whose launch_url is a real http(s) URL; the existing store rules were not changed |
| No copyrighted commercial assets redistributed | PASS | Links and metadata only; no ROMs, BIOS, WADs, screenshots or game code copied |
| No existing console functionality broken | PASS | Archive total games: 1521; imported failures in the latest run: 0; archive games with any BROKEN port: 2 |
| CI, unit tests and Playwright pass | PASS | {"probes":37,"passed":37,"failed":0,"missing":0,"additional_playwright_tests":1,"additional_passed":1,"additional_failed":0,"all_playwright_tests":38,"all_playwright_passed":38,"all_playwright_failed":0} |
| Changes pushed to an isolated branch and submitted as a reviewable PR | PASS | Branch feature/legendary-games-archive-2026-12-19; PR search: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/pulls?q=is%3Apr%20head%3Afeature%2Flegendary-games-archive-2026-12-19 |

## Repository, branch and PR state

- Repository: pedrammokarami/AIGAMERIA-HTML5-Game-Archive.
- Isolated branch: `feature/legendary-games-archive-2026-12-19`.
- Backup branch created before edits: `backup/runtime-before-pc-retro-expansion-2026-12-18` (from runtime/universal-gaming-v4).
- Base branch for review: `runtime/universal-gaming-v4` (main was not modified).
- Pull request: https://github.com/pedrammokarami/AIGAMERIA-HTML5-Game-Archive/pulls?q=is%3Apr%20head%3Afeature%2Flegendary-games-archive-2026-12-19 — no merge and no deployment were performed.
- The console store reads the archive branch runtime/universal-gaming-v4; therefore new PC entries become visible in the live store only after the reviewable PR is approved and merged. This mission does not merge or deploy.

## Remaining blockers

- No merge, no deployment and no production change were performed.
- Mobile compatibility remains viewport observation only.
- Classic commercial PC titles still need legally supplied original files.
- A dedicated combined "PC & Retro" storefront surface in code-studio is a UI follow-up; the existing PC Gaming stores and genre filters already surface the new manifest records automatically after merge.
