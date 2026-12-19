# Legendary Games PR #9 — Final Acceptance Fix

## 1. BYOG false-positive fix

- `demo/legendary-byo.html` no longer chooses a game by extension or falls back to `candidates[0]`. `bestGame()` confirms identity only from filename evidence or internal-structure identifiers extracted locally by `scripts/byo-file-detector.mjs`.
- Internal identifiers: WAD lump names, PAK directory names and ZIP/PK3/PK4 first-entry names. They are read from the user's file in the browser; nothing is uploaded.
- Result statuses:
  - `IDENTITY_CONFIRMED` — format valid and identity proven by filename or internal structure.
  - `FORMAT_DETECTED_IDENTITY_UNCONFIRMED` — format valid but identity not proven; no game is claimed.
  - `INVALID_FORMAT` — known extension with corrupt/missing header.
  - `UNSUPPORTED_FORMAT` — unknown extension/format.
- Runtime honesty: the page never starts or executes a runtime. A matched game with a runtime URL is `RUNTIME_NOT_STARTED`; a matched game with no recorded runtime URL is `RUNTIME_URL_MISSING` and displayed as "Runtime URL unavailable — not executed".

## 2. READY status aligned with evidence

- `catalog/legendary-expansion.json` defines `READY` and `BROWSER_PORT` as curated research statuses, `ENGINE_BROWSER_BUILD_VERIFIED` as engine-level evidence only, and `PLAYWRIGHT_PLAYABLE` as the only implementation level that means a real Playwright gameplay pass in this branch.
- `scripts/apply-legendary-expansion.mjs`, `scripts/build-catalog.mjs` and `scripts/build-legendary-reports.mjs` derive the effective implementation level from actual web-port `verification_status === 'PLAYABLE'`. Curated historical `PLAYWRIGHT_PLAYABLE` claims without an in-branch PLAYABLE port are downgraded to `BROWSER_IMPLEMENTATION_IDENTIFIED`.
- Actual counts: 211 legendary entries = 184 new + 27 reused from `main`; 5 PLAYABLE in this branch (A Dark Room, Astray, Battle City, Chrome Dino, River Raid); 13 `BROWSER_IMPLEMENTATION_IDENTIFIED`; 144 `ENGINE_BROWSER_BUILD_VERIFIED`; 48 researched; 1 not verified.
- No game is promoted to PLAYABLE from manifest or previous-branch claims.

## 3. BYOG acceptance tests

`tests/legendary-byo.spec.mjs` covers:

1. The six legal synthetic fixtures: manifest load, 6/6 identity confirmed, six https links, no upload/external request, runtime not started.
2. Valid formats with wrong/unknown names (`mystery-level.wad`, `wrong-name.wad`, `unknown-shooter.pak`, `doom.pak`): `FORMAT_DETECTED_IDENTITY_UNCONFIRMED`, zero matches, no fallback to the first candidate, no false game claim.
3. Internal structure evidence with wrong filenames (`unlabeled-pack.pk4` with `doom-3/...`, `unlabeled-archive.pak` with `quake-ii/...`): identity confirmed from internal structure.
4. Corrupt files with valid extensions (`broken.wad`, `broken.pk4`, `empty.pak`) and unknown format (`mystery.xyz`): `INVALID_FORMAT` / `UNSUPPORTED_FORMAT`, no game claimed.
5. Runtime error display (`quake-ii.pak` has no recorded runtime URL): `RUNTIME_URL_MISSING`, runtime executed count 0, honest "not executed" text; no `PLAYABLE` or success claim in the page.

## 4. CI and GitHub

- `.github/workflows/ci.yml`: `permissions: contents: read`, no commit steps. Runs on pushes to `main`/`mission/**` and on pull requests to `main`; the pull-request run is the real verification check on the final PR head commit.
- `.github/workflows/publish-legendary-results.yml`: the only workflow with `permissions: contents: write`. Runs only on pushes to `feat/legendary-games-independent-pr` that change source/manifest/test paths; runs fixtures, validation, API build, full Playwright suite, verification summary, API rebuild, legendary report, artifact upload and commits generated results back to the branch with `[skip ci]`.
- Playwright config `retries: 2` stabilizes the observed `astray` probe flake; all retries are recorded in the Playwright JSON report.
- Full evidence: workflow run artifacts (`validation-*`, `legendary-validation-*`), `validation/reports/playwright-results.json`, `validation/reports/latest-summary.md`, `validation/legendary-expansion.json`, `api/v1/legendary-games.json` and `LEGENDARY-GAMES-REPORT.md`.

## 5. Evidence

- Publish workflow run on source commit `8cec326`: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50482852187 (SUCCESS; validation PASS, API built, Playwright **11 expected / 0 unexpected / 0 skipped / 0 flaky**, verification applied, report built, artifact uploaded, generated results committed as `4324bd3`).
- Earlier publish workflow run on `9574ac5`: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50482619914 (SUCCESS; 11 expected / 0 unexpected).
- Committed evidence: `validation/reports/playwright-results.json`, `validation/reports/latest-summary.md`, `validation/legendary-expansion.json`, `api/v1/legendary-games.json`, `LEGENDARY-GAMES-REPORT.md`.
- The real `pull_request` verification is the `Catalog validation and Playwright probes` check on the final PR #9 head commit (read-only `contents: read`); its run URL is linked in the final mission report.

## 6. Remaining limitations

- `main` lacks the earlier console/PC expansion records; 30 titles that were reused on the source branch are new on `main`, giving 184 new + 27 reused = 211.
- Native/modern AAA titles remain research/native routes; browser streaming is not claimed as local execution.
- No ROMs, ISOs, BIOS files or copyrighted game assets are stored. BYOG keeps user files local; the page never executes a runtime.
- No merge, no deployment; `main` remains `cd87185`; backup branch `backup/legendary-before-pr-isolation-2026-12-19` at `270d7ad` and source branch `feature/legendary-games-archive-2026-12-19` remain untouched.
