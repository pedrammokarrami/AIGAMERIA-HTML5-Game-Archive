# Contributing

Thanks for helping the archive stay accurate. The rule is simple: **a real test result and a real source beat a long list.**

## Non-negotiable rules

1. Do not copy a project, game, code, image, ROM, BIOS, asset or other third-party content without its license allowing it.
2. For every game, add its original source and its license status. Unknown values are `null` or `UNVERIFIED`; do not guess.
3. If only an online launch link is available, record the link. Do not download or copy the game into this repository.
4. Do not mark a game `PLAYABLE` without a passing Playwright test that checks the real page.
5. Deduplicate: one game entity, several `platform_releases` and/or several `web_ports`. A new browser port belongs in `web_ports`, not as a new game.
6. Do not put broken, dead or asset-only entries in `api/v1/playable-games.json`. They stay visible with their true status.
7. Do not add copyrighted ROMs or BIOS files. Ever.
8. Legal status and technical status are separate fields. Keep both honest.
9. Do not edit unrelated existing repositories; this project only changes its own files.
10. Never invent a test result, a count or a license. A failed test is useful information.

## Adding or changing a game

1. Search `catalog/games.json` for the title, aliases, developer, platform and launch URLs.
2. If the game exists, add the new console release to `platform_releases` or the new browser implementation to `web_ports`.
3. If it is a new game, add a record to `catalog/games.json` with:
   - a stable kebab-case `id`;
   - original title, aliases, developer, publisher;
   - `original_release_year` (or `null`);
   - `original_platform` and `platform_releases` (with exactly one `is_original: true`);
   - at least one `web_ports` entry;
   - `license`, `legal_status`, `asset_requirements` and honest `verification_status: UNVERIFIED` until tested.
4. Add or update the source in `catalog/sources.json` if the source is new.
5. Run:

   ```bash
   npm install
   npm run validate
   npm run validate:links
   npm run build:catalog
   ```

6. Add a probe to `validation/probes.json` only if the game can be checked automatically. A probe must include the surface selector, any real pre-surface clicks (`pre_surface_click_texts`), input actions and what a pass means. If it needs the user's files, use `classification_on_pass: PLAYABLE_WITH_USER_FILES` only when a real run with those legal files passes; otherwise keep the legacy `NEEDS_USER_ASSETS` / `NEEDS_COMPATIBILITY_TEST` status.
7. Run the real test:

   ```bash
   npx playwright install --with-deps chromium
   npm test
   npm run apply:verification
   npm run build:catalog
   ```

8. Do not hand-edit a status to `PLAYABLE`. The test result and `scripts/apply-verification.mjs` do that.

## Choosing a status

- `PLAYABLE`: a real Chromium probe passed all of the following: page loaded (no top-level 4xx/5xx), a visible game surface, no fatal page error, non-blank surface, loading overlay cleared, and an input effect (or a documented DOM effect).
- `PLAYABLE_WITH_USER_FILES`: a real Playwright run passed only after the user supplied the legal files listed in `asset_requirements`. It is separate from asset-free `PLAYABLE`; see `docs/PLAYABLE-WITH-USER-FILES.md`.
- `PARTIALLY_PLAYABLE`: real checks passed only for a documented subset. The probe note must say what was not verified (for example a lap, a login, a server-dependent mode or a full game session).
- `NEEDS_COMPATIBILITY_TEST`: a credible port or emulator route exists, but this specific game has not passed a per-game test. Legacy `NEEDS_USER_ASSETS`, `NEEDS_ASSETS`, `EXTERNAL_ONLY` and `UNVERIFIED` map here.
- `RESEARCH_ONLY`: research, metadata or an experimental implementation only; no per-game browser execution route is claimed.
- `EXTERNAL_ONLY`: the source website is the launch point. Link it; do not claim it was embedded or tested unless it was.
- `NEEDS_ASSETS` / `NEEDS_USER_ASSETS`: the build requires files the archive does not include. List the required files in `asset_requirements`.
- `BROKEN`: a real test failed. Record the error in `known_issues` and point `test_report` at the real report.
- `UNAVAILABLE`: the page or source is unavailable.
- `UNVERIFIED`: not tested yet. This is the correct starting status.

Every port and game also carries the additive seven-value `playability_class`. Do not hand-write it; `scripts/apply-playability-expansion.mjs` normalizes metadata and `scripts/apply-verification.mjs` updates it only from real Playwright results.

## Deduplication rules

A record is a game, not a port. Keep one entity when the same game has:

- multiple console releases -> multiple `platform_releases`;
- multiple browser implementations -> multiple `web_ports`;
- a remake/remaster/port -> a separate game only when its content and identity are genuinely distinct, or a clearly labeled `web_port` when it is a browser delivery of the same game.

The deduplication script checks normalized titles, aliases, overlapping platforms, launch URLs and source URLs. A shared launcher such as WebXash is explicitly recorded as an exception when it hosts more than one game; it is not two duplicate games.

## Commit style

Use small, meaningful commits, for example:

```text
feat: add Doom web-port record
fix: correct Atari 2600 release year
test: add 2048 Playwright probe
docs: record source license review
```

Do not commit secrets, tokens, ROMs, BIOS files or copyrighted game assets.
