# AAA and high-graphics discovery model

`catalog/aaa-discovery.json` is a curated research manifest for famous AAA, high-graphics and nostalgic PC/console titles. It records what kind of browser execution route exists for a title. It is separate from `catalog/games.json`; the merge script adds the discovery entries and browser routes to the catalog without replacing existing records.

## Statuses

A discovery entry has exactly one declared status:

- `PLAYABLE_VERIFIED`: a real Playwright run passed the canvas, input, visible-change and fatal-error checks. This status is effective only when `validation/aaa-verification.json` records passed evidence.
- `BROWSER_PORT`: a browser port or browser client is linked, but this mission has not verified gameplay with a passing Playwright run.
- `ENGINE_AVAILABLE`: an open or source engine exists, but the game needs a build or wrapper before it can run in a browser.
- `BYOG_REQUIRED`: a browser route exists but needs the user's legally owned ROM/ISO/BIOS/game data files.
- `CLOUD_ONLY`: the game is available only through remote/cloud streaming.
- `RESEARCH_REQUIRED`: there is not yet enough evidence of a real browser execution route.
- `BLOCKED`: no viable legal browser execution route has been identified.

The manifest status is a research classification, not a playable claim. A project link, README, screenshot or demo page alone never promotes a status.

## Merge and verification flow

1. `scripts/apply-aaa-discovery.mjs` validates the manifest, matches existing games by id or normalized title, appends a new browser port only when the route is not already linked, creates missing game records, and writes `catalog/games.json` plus `validation/aaa-discovery.json`.
2. `scripts/validate-games.mjs` validates the merged catalog. `scripts/deduplicate.mjs` checks duplicate game candidates, duplicate launch URLs and duplicate source URLs; shared infrastructure URLs (TabStationToo, EmulatorJS, js-dos, OpenRA, OpenLara, Chrono Divide, cloud portals and shared reference pages) are explicit exceptions in `sharedLauncherExceptions`.
3. `tests/aaa-playwright.spec.mjs` runs a real Chromium test for every manifest entry with a `verify` target. It clicks the age checkbox and start button, waits for the canvas, requires a non-blank canvas, sends real mouse clicks and keyboard input, and requires a visible canvas change with no fatal page errors. It writes `validation/reports/aaa-evidence/<id>.json`.
4. `scripts/aaa-apply-verification.mjs` reads the evidence and writes `validation/aaa-verification.json`. Only an entry with passing evidence becomes `PLAYABLE_VERIFIED`, and only its matching catalog web port becomes `PLAYABLE`. Failed evidence marks that port `BROKEN` in the workspace; missing evidence keeps the declared effective status.
5. `scripts/apply-verification.mjs` then updates the original probe ports and the committed Playwright summary.
6. `scripts/build-catalog.mjs` publishes `api/v1/aaa-games.json` and adds AAA counts to `api/v1/stats.json`.
7. `scripts/build-aaa-report.mjs` generates `validation/reports/AAA-GRAPHICS-DISCOVERY-REPORT.md` from the manifest, API and actual evidence overlay.

## API fields

`api/v1/aaa-games.json` contains the declared and effective status, graphics tier, graphics description, project, engine, source repository/URL, media URL (cover image URL is `null`), runtime strategy, controls, legal status/license, asset requirements, browser-executable and needs-user-files flags, gameplay-tested flag, evidence file/status and the underlying catalog web-port statuses.

Counts are exposed in `counts.by_status`, `by_declared_status`, `by_graphics_tier`, `by_franchise`, `by_platform`, `by_runtime_strategy`, `by_legal_status`, `browser_executable`, `needs_user_files`, `gameplay_tested` and `high_graphics_3d`.

## Legal and asset boundary

No ROMs, ISOs, BIOS files, game assets, covers or copyrighted screenshots are stored in this repository. `media_url` and `screenshot_sources` link to the official project or official game page. BYOG entries list the files a user must provide; any future AIGAMERIA import must process those files locally without uploading them to a server. Cloud-only routes are streaming services, not local browser builds.

## Real-playability runtime layer

`catalog/aaa-runtime.json`, `runtime/index.html`, `runtime/player.html` and `tests/aaa-real-playability.spec.mjs` add a separate top-level runtime shell for titles whose real browser runtime is opened in a new tab. The runtime layer computes `PLAYABLE_VERIFIED` only when desktop and mobile Playwright evidence passes for both the runtime shell launch and the game's real input/canvas change. See [AAA-REAL-PLAYABILITY.md](AAA-REAL-PLAYABILITY.md).
