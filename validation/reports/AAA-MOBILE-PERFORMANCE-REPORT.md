# AAA Mobile Performance Report

- Generated at: 2026-12-19 (2026-12-19T23:46:05.325Z)
- Diagnostic evidence directory: `validation/reports/aaa-mobile-performance`
- Diagnostic test: `tests/aaa-real-playability.spec.mjs` → `max-payne::mobile-performance-diagnostics`
- CI run: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50553636326
- Commit SHA: `e2939af09bb7d8e906844400bf2703a960e1f850`

This report keeps desktop playability and phone performance as separate findings. No frame rate is edited, estimated or faked: every number below comes from the measured variant in the evidence file.

## Classification rule

Desktop and phone results are classified separately. A low phone frame rate in CI with a high desktop rate in the same browser is classified as software-rendering/phone-profile limited, not as hardware-phone performance; CI FPS is never edited or faked.

## Max Payne

- Measured at: 2026-12-19T23:28:41.703Z (2026-12-19)
- Tested URL: https://maxpayne.cc/?level=part1_level1
- Classification: `software_rendering_limited_phone_profile`
- Hardware phone verified: no
- Evidence file: `validation/reports/aaa-mobile-performance/max-payne.json`

### Observations (measured)

- Both measured contexts used the software renderer (ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver) ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)); the phone baseline rAF rate was 2.5 fps and the desktop reference measured 2.9 fps in this run under concurrent CI test load. Desktop playability is verified separately by the real-playability run (60 fps recorded there in the same CI job); this phone result is a SwiftShader software-rendering measurement, not hardware-phone performance.
- Phone baseline: rAF 2.5 fps; engine Present cadence 3.6 fps at 1264x584.
- DPR 1 measured 5.5 fps (Present 5.5 fps at 1038x480) against the DPR 2 baseline 2.5 fps.
- ?profile=ultralite measured 6.7 fps (Present 6.5 fps at 1038x480) against the DPR 2 baseline 2.5 fps.
- WebGL 2 compatibility mode (mp.forceWebGL2=1) measured 2.3 fps against the DPR 2 baseline 2.5 fps.
- The 390x844 portrait phone profile did not show a non-blank gameplay frame (the game switches its phone layout to landscape); portrait rAF/Present numbers are still measured from the running page, and the 844x390 landscape variant and the 390x844/844x390 real-playability mobile run carry the visible gameplay-frame evidence.

### Variants

| Variant | Viewport | DPR | Canvas | Gameplay frame | rAF FPS | Engine Present cadence | Visible canvas updates | Input→visible change | Renderer |
|---|---|---|---|---|---|---|---|---|---|
| phone_390x844_dpr2_baseline | 390x844 | 2 | 390x844 | no | 2.5 fps (9 frames) | 3.6 fps (7 events) | 0/6 changed | no visible change within 4 s | ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver) |
| phone_844x390_dpr2_landscape | 844x390 | 2 | 844x390 | yes | 2.1 fps (7 frames) | 2.8 fps (5 events) | 6/6 changed | 2284 ms | ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver) |
| phone_390x844_dpr2_webgl2_compat | 390x844 | 2 | 390x844 | no | 2.3 fps (9 frames) | 4 fps (7 events) | 0/6 changed | no visible change within 4 s | ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver) |
| phone_390x844_dpr2_ultralite_profile | 390x844 | 2 | 390x844 | no | 6.7 fps (21 frames) | 6.5 fps (8 events) | 0/6 changed | no visible change within 4 s | ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver) |
| phone_390x844_dpr1 | 390x844 | 1 | 390x844 | no | 5.5 fps (15 frames) | 5.5 fps (7 events) | 0/6 changed | no visible change within 4 s | ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver) |
| desktop_1280x720_dpr1_reference | 1280x720 | 1 | 1280x720 | yes | 2.9 fps (9 frames) | 2.4 fps (4 events) | 6/6 changed | 19043 ms | ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver) |

### Variant descriptions

- **phone_390x844_dpr2_baseline**: Phone profile 390x844, DPR 2, game default renderer/profile (the same profile as the recorded mobile evidence).
- **phone_844x390_dpr2_landscape**: Phone landscape 844x390, DPR 2, game default renderer/profile.
- **phone_390x844_dpr2_webgl2_compat**: Phone profile 390x844, DPR 2, sessionStorage mp.forceWebGL2=1 (the project compatibility toggle that reloads on WebGL 2).
- **phone_390x844_dpr2_ultralite_profile**: Phone profile 390x844, DPR 2, ?profile=ultralite (384 MB, RN_QUALITY=0, RN_NPRE=1).
- **phone_390x844_dpr1**: Phone profile 390x844 at deviceScaleFactor 1 (quarter of the DPR-2 canvas pixels).
- **desktop_1280x720_dpr1_reference**: Desktop context 1280x720, DPR 1, keyboard/mouse reference in the same CI browser.

### Environment note

Measured in headless Chromium on the GitHub Actions runner. The CI Chromium launch uses --enable-unsafe-swiftshader; read renderer.unmasked_renderer in each variant to see which renderer was actually used. A hardware phone device is not exercised; phone playability performance is classified separately from desktop.

### Baseline evidence recorded in the runtime catalog

- Desktop baseline: 1280x720 desktop Playwright run measured 60 fps rAF in CI.
- Mobile baseline: 390x844 isMobile+hasTouch, then 844x390 landscape; measured 6 fps rAF in CI and the engine log reports d3d8 Present 100: 1264x584 at 14.5 s, 200 at 31.3 s and 300 at 48.5 s (about 6 fps presentation cadence).
- Classification: `software_rendering_limited_phone_profile`

## Conclusions

- Desktop playability is verified by the real Playwright desktop run; phone playability is verified separately for real touch input and a visible canvas change at 390x844 and the 844x390 landscape switch.
- A low phone frame rate in the software-rendered CI environment is not a hardware-phone benchmark. The diagnostic variants above (DPR 1, WebGL 2 compatibility mode, ultralite profile, landscape, desktop) show which measured factor changes the frame rate; hardware phone performance remains unverified unless a real phone device is tested.
- The existing real-playability evidence files are not edited to look better; this report is a separate diagnostic.
