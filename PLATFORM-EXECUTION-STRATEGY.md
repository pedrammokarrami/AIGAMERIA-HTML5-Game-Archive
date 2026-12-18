# Platform Execution Strategy

Generated 2026-12-18T08:57:56.676Z from actual platform strategies and runtime catalog evidence. CI run: https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions/runs/50260730446.

The runtime does not force one emulator architecture across platforms. It selects platform-specific strategies and only marks execution verified where logs exist.

## Windows

- Platform ID: `windows`
- Status: `PLATFORM_STRATEGY_DEFINED_RUNTIME_UNVERIFIED`
- Detection: process.platform=win32; browser user-agent Windows NT
- Priority order: native emulator builds → PC compatibility layers (Wine, Proton, DXVK, VKD3D-Proton) → Box64/Box86/FEX where applicable → browser WebAssembly fallback only when a browser adapter exists
- Implemented runtime adapters: NONE
- Runtime-verified: NO

Prefer native Windows emulator binaries; use compatibility layers only for Win32/D3D execution gaps. Browser execution is a separate adapter path and is not inferred from native source availability.

Source projects available (not runtime-verified by their presence): Wine, Proton, DXVK, VKD3D-Proton, Box64, Box86, FEX, multiple standalone emulators

Limitations:
- The native libretro host adapter was only executed on Linux x64 in this vertical slice.
- Windows application execution and PC game compatibility are not runtime-verified.
- No unrestricted JIT or native execution is promised in browsers.

## Linux

- Platform ID: `linux`
- Status: `RUNTIME_VERIFIED_FOR_FCEUMM_NES_CORE_ON_LINUX_X64`
- Detection: process.platform=linux; browser user-agent Linux
- Priority order: native Linux emulator builds → libretro core host → PC compatibility layers (Wine/Proton/DXVK, Box64/Box86/FEX on matching CPU) → browser WebAssembly only with a browser adapter
- Implemented runtime adapters: libretro-native-host
- Runtime-verified: yes

Run native source-built emulators and libretro cores directly. The vertical slice uses a native libretro core host with an isolated child process. ARM/x86 compatibility layers require a verified binary/runtime path before claiming success.

Source projects available (not runtime-verified by their presence): libretro cores, OpenLara, OpenXcom, VCMI, fheroes2, DevilutionX, OpenRW, Wine, Proton, DXVK, VKD3D-Proton, Box64, Box86, FEX

Limitations:
- Only the FCEUmm libretro core was executed through the adapter in this run.
- Other Linux source builds remain SOURCE_VERIFIED/BUILD_VERIFIED according to their own logs; they are not runtime-verified.
- ARM Linux, Wayland/headless desktop variations and GPU acceleration paths are not verified.

## macOS

- Platform ID: `macos`
- Status: `PLATFORM_STRATEGY_DEFINED_RUNTIME_UNVERIFIED`
- Detection: process.platform=darwin; browser user-agent Mac OS X
- Priority order: native macOS emulator builds → Apple Silicon native builds where source supports ARM64 → browser WebAssembly only with a browser adapter
- Implemented runtime adapters: NONE
- Runtime-verified: NO

Prefer native macOS binaries. Do not infer Apple Silicon capability from a Macintosh user agent; CPU architecture must be confirmed separately.

Source projects available (not runtime-verified by their presence): multiple source snapshots with macOS support evidence, SDL, OpenLara, OpenXcom, VCMI, fheroes2, DevilutionX, OpenRW, OpenTTD, OpenRCT2

Limitations:
- No macOS runtime execution log exists in this vertical slice.
- Apple Silicon vs Intel is not reliably detectable from browser user agents.
- Native arm64/x86_64 compatibility and notarization are unverified.

## Android

- Platform ID: `android`
- Status: `PLATFORM_STRATEGY_DEFINED_RUNTIME_UNVERIFIED`
- Detection: browser user-agent Android; Android runtime if embedded natively
- Priority order: Android-native emulator/port apps → source-built native libraries → browser WebAssembly only with a verified browser adapter
- Implemented runtime adapters: NONE
- Runtime-verified: NO

Use Android-native code paths and ARM support where verified. Browser/WebView execution, touch input, background lifecycle and JIT behavior must be tested on a real device/OEM before claiming runtime support.

Source projects available (not runtime-verified by their presence): PojavLauncher, ra-port, p5r-android, gu-native, ZalithLauncher, FoldCraftLauncher, Android source evidence in libretro cores

Limitations:
- Android native execution was not tested in this CI environment.
- ARM performance, thermal limits, storage permissions and touch controls are unverified.
- Browser/WebView JIT and SharedArrayBuffer behavior vary by browser and OEM.

## iOS

- Platform ID: `ios`
- Status: `PLATFORM_STRATEGY_DEFINED_RUNTIME_UNVERIFIED`
- Detection: browser user-agent iPhone/iPad/iPod
- Priority order: browser WebAssembly where permitted → App Store native wrappers only with confirmed signing/entitlements → JIT-dependent emulation only after per-version verification
- Implemented runtime adapters: NONE
- Runtime-verified: NO

Do not assume unrestricted JIT or native process execution on iOS. App Store rules, signing, sandboxing and browser JIT policy must be verified per target. iOS is a browser-detected environment only in this vertical slice, not an executed runtime.

Source projects available (not runtime-verified by their presence): browser-client source and projects with iOS capability evidence

Limitations:
- No iOS runtime execution log exists.
- JIT availability depends on browser/OS policy and is marked RESTRICTED_AND_UNVERIFIED.
- App Store distribution and native entitlement constraints are not audited.

## Browser / WebAssembly

- Platform ID: `browser`
- Status: `PLATFORM_STRATEGY_DEFINED_NO_VERIFIED_BROWSER_ADAPTER`
- Detection: navigator.userAgent; WebAssembly; WebGL; WebGPU; SharedArrayBuffer; crossOriginIsolated; touch/gamepad APIs
- Priority order: browser WebAssembly emulator with verified browser adapter → browser-native source port → external runtime only when explicitly linked
- Implemented runtime adapters: NONE
- Runtime-verified: NO

Prioritize real WebAssembly and browser-native execution. Browser availability must never be inferred from native libretro source or a native host binary. SharedArrayBuffer requires COOP/COEP cross-origin isolation. WebGPU/WebGL capabilities are detection inputs, not playability proof.

Source projects available (not runtime-verified by their presence): EmulatorJS, webretro, webЯcade, Nostalgist, openrw.js, ps1-web-emulator, TabStationToo, ps2-web, ps2web, psp-web-recomp, rpcs3-wasm

Limitations:
- The implemented runtime adapter is a native libretro host, not a browser runtime.
- No browser-hosted emulator has a verified execution log in this vertical slice.
- COOP/COEP + SharedArrayBuffer, audio unlock, input and mobile browser performance remain per-site tests.

## Detection evidence

Browser/device detection is implemented in `runtime/client/platform-detect.mjs` and normalized for the resolver. It reports OS family, browser, unknown architecture honestly when unavailable, WASM/WebGL/WebGPU/SharedArrayBuffer/touch/gamepad feature flags, PWA and iOS JIT limitations. It never claims native process execution inside a browser.

| Tested environment | Detected value |
| --- | --- |
| Result | PASS |
| Browser | chrome 160.0.8195.19 |
| OS / architecture | linux / x86_64 |
| WASM / WebGL / WebGPU / SharedArrayBuffer | true / true / true / false |
| Browser console emulation verified | false |


## Honest platform gaps

- **Linux x64:** FCEUmm native libretro host execution is runtime/functionally verified. Other Linux runtimes remain source/build references until adapted.
- **Windows:** native emulator/PC compatibility strategy is defined; no Windows runtime execution was logged here. Wine/Proton/DXVK/VKD3D/Box64/Box86/FEX are imported sources, not runtime-verified Windows game execution.
- **macOS / Apple Silicon:** native strategy defined; no macOS runtime run; Apple Silicon vs Intel is not inferable from browser UA.
- **Android:** Android-native ports/launchers are imported, but no Android execution/performance/licensing test ran here; ARM and touch behavior remain unverified.
- **iOS:** App Store/signing/JIT restrictions remain blockers; JIT is marked restricted/unverified; no iOS runtime execution.
- **Browser/WebAssembly:** detection works; actual browser emulator adapter is not implemented. EmulatorJS/webretro/webЯcade/Nostalgist/TabStationToo/rpcs3-wasm are source references and do not imply verified browser playability.

