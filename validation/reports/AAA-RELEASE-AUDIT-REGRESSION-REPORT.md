# AAA Release Audit & Regression Report — PR #11

- Generated at: 2026-12-20 (2026-12-20T00:15:10.193Z)
- Repository: `pedrammokarrami/AIGAMERIA-HTML5-Game-Archive`
- PR: #11 (`mission/aaa-real-playability-2026-12-19` → `mission/aaa-graphics-discovery-2026-12-19`), head commit branch `mission/aaa-real-playability-2026-12-19`
- Tested code commit SHA (run): `98067f1e90fd6dc07b04df9c0e62cda8ab92f336`
- HEAD commit at report generation: `98067f1e90fd6dc07b04df9c0e62cda8ab92f336`
- Base reference used for scope diff: `origin/mission/aaa-graphics-discovery-2026-12-19` at `7ce39762a90cba486b694e93ff82ea1144220412`; merge base: `7ce39762a90cba486b694e93ff82ea1144220412`
- CI run: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50556328571
- Runtime API: `api/v1/aaa-runtime.json`
- Machine-readable runtime catalogue: `catalog/aaa-runtime.json`
- Playwright results: `validation/reports/playwright-results.json`
- Real-playability evidence: `validation/reports/aaa-evidence/<game_id>.json`
- Mobile QA evidence: `validation/reports/aaa-mobile-qa/<game_id>.json`
- Mobile performance diagnostics: `validation/reports/aaa-mobile-performance/max-payne.json`

## Final verdict

**READY FOR HUMAN MERGE REVIEW**

No blocking findings: all real-playability runtime specs, runtime shell specs, mobile QA files and mobile performance diagnostics are present and green, with no duplicate AAA discovery ports and no unexpected files in the committed PR scope.

This audit does not merge, deploy, modify `main` or close PR #10. Merge remains a human decision.

## PR scope

- Committed files changed vs the base merge base: 63
- Scope by prefix: .github/workflows (1), README.md (1), api/v1 (12), catalog/aaa-discovery.json (1), catalog/aaa-runtime.json (1), catalog/games.json (1), docs/AAA-GRAPHICS-DISCOVERY.md (1), docs/AAA-REAL-PLAYABILITY.md (1), package.json (1), runtime/catalog.js (1), runtime/index.html (1), runtime/index.js (1), runtime/player.css (1), runtime/player.html (1), runtime/player.js (1), runtime/shell.js (1), scripts/aaa-apply-verification.mjs (1), scripts/apply-aaa-discovery.mjs (1), scripts/build-aaa-report.mjs (1), scripts/build-aaa-runtime.mjs (1), scripts/build-catalog.mjs (1), tests/aaa-real-playability.spec.mjs (1), tests/games.spec.mjs (1), validation/aaa-discovery.json (1), validation/aaa-verification.json (1), validation/broken-links.json (1), validation/catalog-validation.json (1), validation/duplicate-report.json (1), validation/probes.json (1), validation/reports (23)
- Unexpected files outside the audit scope: none
- Accidental scope expansion — `validation/probes.json` (and the matching generic retry support in `tests/games.spec.mjs`): changed (the existing Astray WebGL probe now holds each arrow key for 1500 ms (`key_hold_ms`), waits 5000 ms after click and input (`post_click_wait_ms`, `post_input_wait_ms`), and retries up to 3 times (`attempts`, `retry_wait_ms`) with the matching generic support in the probe runner; this is kept and documented as a deliberate, unrelated test-stability change so a slow SwiftShader frame still sees held-key movement, not a game feature change).
- `validation/reports/aaa-evidence/quake*.json` changes are regenerated evidence/timestamps from rerunning the existing Quake/Quake II tests, not source changes to those games.
- The existing Astray WebGL probe under SwiftShader was stabilized by longer post-click/post-input waits, retry attempts and the generic `attempts`/`retry_wait_ms` support in `tests/games.spec.mjs`; the real Max Payne input check also retries up to 3 attempts with longer waits under CI load. Neither change invents an effect: the probe still requires a real visible change.
- Existing PR #10 (`mission/aaa-graphics-discovery-2026-12-19`) and `main` are not modified by this audit branch.

## Catalog duplicate audit

- Catalog games: 152
- Catalog web ports: 166
- Web ports by verification status: NEEDS_ASSETS 68, EXTERNAL_ONLY 45, UNVERIFIED 36, PLAYABLE 13, BROKEN 3, UNAVAILABLE 1
- AAA discovery-managed web ports: 114
- Duplicate AAA discovery ports: none. Every `aaa_discovery_id` appears at most once inside its game.
- Discovery merge totals recorded by `validation/aaa-discovery.json`: matched existing games 123, new web ports added 0, updated existing web ports 114, stale web ports removed 3, stale web ports replaced 0.
- Duplicate cleanup: the stale discovery ports for `unreal-tournament`, `unreal-tournament-2004` and `prince-of-persia` are removed in place when the verified route is already linked; discovery-managed matched ports are updated in place instead of appending a second port.

## Test and evidence results

| Suite | Total | Passed | Failed | Skipped |
|---|---:|---:|---:|---:|
| Real playability | 5 | 5 | 0 | 0 |
| Runtime shell | 4 | 4 | 0 | 0 |

The mobile QA and mobile performance diagnostics are separate Playwright tests (`<game_id>::mobile-qa-360x800`, `runtime-shell::mobile-qa-viewports`, `max-payne::mobile-performance-diagnostics`); their files are listed below and their pass/fail status is read from the evidence files and the run result above. The CI run result is the authoritative pass/fail for these tests.

## Runtime status, persistence and performance

| Game | Effective status | Desktop | Mobile | Persistence status | Mobile QA | Mobile performance |
|---|---|---|---|---|---|---|
| Max Payne | `PLAYABLE_VERIFIED` | passed | passed | supported_not_verified | passed | software_rendering_limited_phone_profile |
| Max Payne 2: The Fall of Max Payne | `PLAYABLE_VERIFIED` | passed | passed | supported_not_verified | passed | not applicable |
| Unreal Tournament | `PLAYABLE_VERIFIED` | passed | passed | supported_not_verified | passed | not applicable |
| Unreal Tournament 2004 | `PLAYABLE_VERIFIED` | passed | passed | supported_not_verified | passed | not applicable |
| Prince of Persia | `PLAYABLE_VERIFIED` | passed | passed | verified | passed | not applicable |

- Persistence status counts: supported_not_verified 4, verified 1. Unsupported capabilities are documented in each evidence file and are not claimed as verified.
- Mobile QA counts: 5/5 runtime QA files passed (found 5); shell QA: present.
- Max Payne mobile performance classification: `software_rendering_limited_phone_profile`; hardware phone verified: no; diagnostic evidence: `validation/reports/aaa-mobile-performance/max-payne.json`.

## Legal audit

- Full legal status report: `validation/reports/AAA-LEGAL-STATUS-REPORT.md` (generated from `catalog/aaa-runtime.json` `legal_audit`).
- Max Payne 1/2: MIT licences verified from the projects' LICENSE files; original game data remains proprietary and is served from maxpayne.cc / maxpayne2.cc. Max Payne 2 project notes (2026-12-09) report that the Load menu item does not restore saves yet; F9 quickload was tested and the actual result is recorded.
- PrinceJS: Unlicense verified (GitHub API `spdx_id: "Unlicense"`, fork of ultrabolido/PrinceJS, pushed 2024-08-05); original MS-DOS assets/trademarks remain with their rights holders; saves are URL parameters only.
- Unreal Tournament / UT2004: no repository licence detected for unrealcollection.games — kept explicitly `UNVERIFIED`; third-party notices cover engine/component licences; Unreal Engine and game content belong to Epic Games and their authors; non-commercial fan projects.
- No ROM, ISO, BIOS file, game data, cover or copyrighted screenshot is stored in this repository; Playwright screenshots stay in test artifacts only.
- Unverified fan projects stay explicitly UNVERIFIED; no game files were downloaded into the repository.

## Exact commit and run references

- Tested code commit SHA: `98067f1e90fd6dc07b04df9c0e62cda8ab92f336`
- HEAD commit at report generation: `98067f1e90fd6dc07b04df9c0e62cda8ab92f336`
- CI run: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50556328571
- PR: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/pull/11

## Deliverables

- Machine-readable runtime manifest: `catalog/aaa-runtime.json` and `api/v1/aaa-runtime.json`
- `runtime/catalog.js` and the shell pages `runtime/index.html` / `runtime/player.html` driven by it
- Playwright evidence: `validation/reports/aaa-evidence/<game_id>.json`, `validation/reports/playwright-results.json`
- Mobile QA evidence: `validation/reports/aaa-mobile-qa/<game_id>.json`, `validation/reports/AAA-MOBILE-QA-REPORT.md`
- Mobile performance report: `validation/reports/AAA-MOBILE-PERFORMANCE-REPORT.md`, `validation/reports/aaa-mobile-performance/max-payne.json`
- Legal status report: `validation/reports/AAA-LEGAL-STATUS-REPORT.md`
- Regression and release audit report: `validation/reports/AAA-RELEASE-AUDIT-REGRESSION-REPORT.md`
- Real playability report: `validation/reports/AAA-REAL-PLAYABILITY-REPORT.md`

## Limitations and honesty notes

- CI runs headless Chromium on Ubuntu with software WebGL/SwiftShader unless a GPU is available; measured FPS in CI is not desktop or phone hardware performance.
- Real phones/tablets were not tested; phone profiles are Playwright mobile emulation (isMobile + hasTouch + touch dispatch).
- Mobile playability and mobile performance are classified separately: a verified touch/canvas mobile run does not imply a good phone frame rate.
- An in-game save/restore is only called verified when the real save artefact persisted and the restore produced a visible non-blank game frame in the same run; every other case is reported as supported_not_verified, attempted_no_supported_path or not_tested.
- External sites can change or disappear; the evidence files are authoritative for the run recorded above.
