# AAA Mobile QA Report

- Generated at: 2026-12-20 (2026-12-20T00:15:10.193Z)
- Evidence directory: `validation/reports/aaa-mobile-qa`
- Test suite: `tests/aaa-real-playability.spec.mjs` (`runtime-shell::mobile-qa-viewports` and `<game_id>::mobile-qa-360x800`)
- CI run: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50556328571
- Commit SHA: `98067f1e90fd6dc07b04df9c0e62cda8ab92f336`

Two real phone profiles were tested with `isMobile` and `hasTouch`: 390x844 (with the 844x390 landscape switch for landscape-only games, part of the real-playability run) and 360x800 rotated to 800x360.

## Runtime shell at 390x844, 360x800 and 844x390 landscape

| Viewport | Index overflow | Player overflow | Cards | Browser back to index | Blocked-popup fallback | Launch history after reload | Page errors |
|---|---|---|---|---|---|---|---|
| 390x844 | none | none | 5 | yes | blocked state + fallback link | yes | 0 |
| 360x800 | none | none | 5 | yes | blocked state + fallback link | yes | 0 |
| 844x390 | none | none | 5 | yes | blocked state + fallback link | yes | 0 |

## Game pages at 360x800, rotated to 800x360

| Game | Runtime HTTP | Canvas visible | Canvas fits 360x800 | Touch dispatched | Visible touch change | Overflow 360x800 | Overflow 800x360 | Orientation rotated | Page errors | Evidence |
|---|---|---|---|---|---|---|---|---|---|---|
| Max Payne | — | yes | yes | yes | yes | none | none | yes | 0 | `validation/reports/aaa-mobile-qa/max-payne.json` |
| Max Payne 2: The Fall of Max Payne | — | yes | yes | yes | yes | none | none | yes | 0 | `validation/reports/aaa-mobile-qa/max-payne-2.json` |
| Unreal Tournament | — | no (launcher ready) | — | yes | no | none | none | yes | 0 | `validation/reports/aaa-mobile-qa/unreal-tournament.json` |
| Unreal Tournament 2004 | — | no (launcher ready) | — | yes | no | none | none | yes | 0 | `validation/reports/aaa-mobile-qa/unreal-tournament-2004.json` |
| Prince of Persia | — | yes | yes | yes | yes | none | none | yes | 0 | `validation/reports/aaa-mobile-qa/prince-of-persia.json` |

## Notes

- The runtime shell is tested in a real phone context at 390x844, 360x800 and 844x390: no horizontal overflow, popup launch in a new top-level tab, blocked-popup fallback link, browser back from player.html to index.html and localStorage launch-history persistence after reload.
- The real game mobile runs at 390x844 and the 844x390 landscape switch are in `validation/reports/aaa-evidence/<game_id>.json`; the 360x800 run above is a second phone viewport with real touch input and recorded canvas sizing.
- Unreal Tournament and Unreal Tournament 2004 are checked at the launcher page for 360x800 because their runtime URLs are the launcher pages; their real in-game touch run is the 390x844/844x390 evidence.
- Console errors on external game pages are recorded, not hidden; only fatal page errors fail a run.
