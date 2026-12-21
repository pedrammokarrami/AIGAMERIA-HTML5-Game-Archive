# AIGAMERIA — Universal Runtime Layer: real execution report

Written 2026-12-21T18:21:55.232Z. Branch `feat/universal-runtime-integration`. `main` untouched, never merged, never deployed.

Every status below comes from the evidence this run wrote (`runtimes/evidence/universal-runtime-evidence.json`) and the screenshots next to it.

| profile | device | browser | status | PASS | PARTIAL | BLOCKED | FAIL | why |
|---|---|---|---|---|---|---|---|---|
| desktop-chromium | real desktop browser | 159.0.8154.58 | **FAIL** | 0 | 0 | 0 | 6 | games PASS 0, PARTIAL 0, BLOCKED 0, FAIL 6 |
| android-chrome-pixel7 | emulated device profile, not a physical device | 131.0.6778.33 | **FAIL** | 0 | 0 | 0 | 6 | games PASS 0, PARTIAL 0, BLOCKED 0, FAIL 6 |
| iphone-safari-13 | emulated device profile, not a physical device |  | **BLOCKED** | 0 | 0 | 0 | 0 | the browser could not run the layer: browserType.launch:  |

## Runtime libraries loaded from this repository

| profile | library | ready | global | version | licence | error |
|---|---|---|---|---|---|---|
| desktop-chromium | nostalgist | yes | Nostalgist | 0.23.0 | MIT |  |
| desktop-chromium | ruffle | yes | RufflePlayer | 0.8.0 | MIT OR Apache-2.0 |  |
| desktop-chromium | emulatorjs | yes | Nostalgist | stable CDN | GPL-3.0 |  |
| desktop-chromium | js-dos | yes | Dos | 8.5.4 | GPL-2.0 (npm package licence) |  |
| android-chrome-pixel7 | nostalgist | yes | Nostalgist | 0.23.0 | MIT |  |
| android-chrome-pixel7 | ruffle | yes | RufflePlayer | 0.8.0 | MIT OR Apache-2.0 |  |
| android-chrome-pixel7 | emulatorjs | yes | Nostalgist | stable CDN | GPL-3.0 |  |
| android-chrome-pixel7 | js-dos | yes | Dos | 8.5.4 | GPL-2.0 (npm package licence) |  |

## Per-game adapter contract

| profile | game | status | boot ms | frame | input changed | fullscreen | slot saved → loaded | reasons |
|---|---|---|---|---|---|---|---|---|
| desktop-chromium | a-dark-room | **FAIL** | 569 | https://adarkroom.doublespeakgames.com/ | observed | entered | no → no () | page.click: Timeout 30000ms exceeded. |
| desktop-chromium | hextris | **FAIL** | 307 | chrome-error://chromewebdata/ | observed | not run | no → no () | page.click: Timeout 30000ms exceeded. |
| desktop-chromium | astray | **FAIL** | 1011 | https://wwwtyro.github.io/Astray/ | observed | not run | no → no () | page.click: Timeout 30000ms exceeded. |
| desktop-chromium | chrome-dino | **FAIL** | 1368 | https://chromedino.com/ | observed | not run | no → no () | page.click: Timeout 30000ms exceeded. |
| desktop-chromium | battle-city | **FAIL** | 577 | https://battle-city.berrry.app/ | observed | not run | no → no () | page.click: Timeout 30000ms exceeded. |
| desktop-chromium | river-raid | **FAIL** | 299 | https://plicerin.github.io/riverraid-rom-port/ | observed | not run | no → no () | page.click: Timeout 30000ms exceeded. |
| android-chrome-pixel7 | a-dark-room | **FAIL** | 428 | https://adarkroom.doublespeakgames.com/mobileWarning.html | observed | entered | no → no () | page.click: Timeout 30000ms exceeded. |
| android-chrome-pixel7 | hextris | **FAIL** | 20 | chrome-error://chromewebdata/ | unchanged | not run | no → no () | page.click: Timeout 30000ms exceeded. |
| android-chrome-pixel7 | astray | **FAIL** | 332 | https://wwwtyro.github.io/Astray/ | observed | not run | no → no () | page.click: Timeout 30000ms exceeded. |
| android-chrome-pixel7 | chrome-dino | **FAIL** | 1244 | https://chromedino.com/ | observed | not run | no → no () | page.click: Timeout 30000ms exceeded. |
| android-chrome-pixel7 | battle-city | **FAIL** | 647 | https://battle-city.berrry.app/ | unchanged | not run | no → no () | page.click: Timeout 30000ms exceeded. |
| android-chrome-pixel7 | river-raid | **FAIL** | 150 | https://plicerin.github.io/riverraid-rom-port/ | observed | not run | no → no () | page.click: Timeout 30000ms exceeded. |

## Error recovery

- desktop-chromium: missing runtime reported an error; remount recovered: yes
- android-chrome-pixel7: missing runtime reported an error; remount recovered: yes
- iphone-safari-13: missing runtime reported an error; remount recovered: no

## Limitations

- The Pixel 7 and iPhone 13 profiles are Playwright device profiles, not physical phones.
- The six games are the archive's own verified external pages (Chromium probes, run 50051604149, 2026-12-17); the layer mounts and boots them, it does not copy them.
- EmulatorJS is stored as its loader only (its data/ folder and the visitor's ROM are not included); Nostalgist, Ruffle and js-dos are official downloaded builds with their own licences.
- OpenSA is a separate build (see opensa repo); this layer lists it and does not claim it playable until its own boot and a legal GTA SA folder are verified.
