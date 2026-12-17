# Test report

Generated: 2026-12-17

## Latest committed Playwright summary

- Run: Catalog validation and Playwright probes #14 (50093163799)
- Commit: 40c263d91b433e0be8c0ed778325824c9618f6b0
- Branch/ref: feature/universal-console-archive-expansion
- Probes: 6 total; 6 passed; 0 failed; 0 missing
- Additional Playwright tests: 1 total; 1 passed
- All Playwright tests: 7 total; 7 passed

## Probe results

| Game | Port | Test | Verification | Duration (ms) | URL |
|---|---|---|---|---|---|
| a-dark-room | 0 | passed | PLAYABLE | 3337 | https://adarkroom.doublespeakgames.com/ |
| hextris | 0 | passed | PLAYABLE | 5229 | https://hextris.io/ |
| astray | 0 | passed | PLAYABLE | 32326 | https://wwwtyro.github.io/Astray/ |
| chrome-dino | 0 | passed | PLAYABLE | 6345 | https://chromedino.com/ |
| battle-city | 0 | passed | PLAYABLE | 5454 | https://battle-city.berrry.app/ |
| river-raid | 0 | passed | PLAYABLE | 5677 | https://plicerin.github.io/riverraid-rom-port/ |

## Additional Playwright tests

| Test | Status | Duration (ms) | Error |
|---|---|---|---|
| BYO local file import detects synthetic fixtures without uploading | passed | 291 | — |

## Link validation

- URLs checked: 99
- OK: 93
- Non-OK: 6
- Classification: {"network_error":3,"ok":93,"blocked":3}
- No 404/410 dead link in this run: yes

### Non-OK links

| URL | Status | Classification | References |
|---|---|---|---|
| http://browserquest.mozilla.org/ | network error | network_error | game:browserquest:source_url, game:browserquest:source_url, game:browserquest:launch_url |
| https://chronodivide.com/ | 403 | blocked | game:red-alert-2:source_url, game:red-alert-2:source_url, game:red-alert-2:launch_url |
| https://hextris.io/ | network error | network_error | game:hextris:source_url, game:hextris:source_url, game:hextris:launch_url |
| https://olivers.tools/play/ | 403 | blocked | game:super-mario-64:source_url, game:super-mario-64:source_url, game:super-mario-64:launch_url |
| https://passer-by.com/pacman/ | 403 | blocked | game:pac-man:source_url, game:pac-man:source_url, game:pac-man:launch_url |
| https://play.freeciv.org/ | network error | network_error | game:freeciv:source_url, game:freeciv:source_url, game:freeciv:launch_url |

## Evidence files

- `validation/reports/playwright-results.json` — Playwright JSON reporter output.
- `validation/reports/latest-summary.json` and `.md` — committed summary from the latest successful application.
- `validation/broken-links.json` — external-link check report.
- `validation/catalog-validation.json` — catalog validation report.
- `validation/duplicate-report.json` — duplicate report.
- GitHub Actions artifacts contain the job reports and test-results; see the workflow run linked in the final report.

## Honesty note

A passing Playwright probe is the only evidence for PLAYABLE. A generic emulator route is not a per-game compatibility test. The BYO local-import test uses synthetic fixtures and proves only local file detection/import, not commercial ROM compatibility.
