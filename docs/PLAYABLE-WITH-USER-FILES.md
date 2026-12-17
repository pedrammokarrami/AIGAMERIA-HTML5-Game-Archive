# PLAYABLE_WITH_USER_FILES and BYO routes

`PLAYABLE_WITH_USER_FILES` is a real, conditional playability class. It means a browser game or emulator route passed a real Playwright execution after the user supplied the files listed in `asset_requirements`. It never means the files are bundled here, and it is not counted as asset-free `PLAYABLE`.

## When the class may be set

A web port may receive `verification_status: PLAYABLE_WITH_USER_FILES` only when all of these are true:

1. The port has a real `launch_url` and a documented `asset_requirements` array (ROM, ISO, BIOS, cartridge, WAD or other user files).
2. The port explains its `legal_status` and license; an emulator or front-end license is not treated as a license for commercial game files.
3. A probe in `validation/probes.json` has `classification_on_pass: PLAYABLE_WITH_USER_FILES`.
4. The real Playwright run loaded the user-supplied legal files and passed the surface, loading, input-effect and error checks.
5. `scripts/apply-verification.mjs` reads the passed Playwright JSON and records the status, `last_verified` and `test_report`.

The validator enforces the required fields for this class. A failed probe becomes `BROKEN`, never `PLAYABLE_WITH_USER_FILES`. Generic EmulatorJS routes that have never been tested keep the legacy `NEEDS_USER_ASSETS` value and map to `playability_class: NEEDS_COMPATIBILITY_TEST`.

## API support

- `api/v1/playable-with-user-files.json` lists only games with this class.
- `api/v1/playability.json` carries the seven-value taxonomy, legacy mapping and per-port evidence.
- `api/v1/user-file-requirements.json` groups routes by platform with required files, BIOS, emulator/core IDs and class counts.
- `api/v1/emulator-integration.json` reports route counts per emulator and core and does not turn infrastructure into a playable claim.
- `api/v1/playable-games.json` intentionally excludes this class so an asset-free filter never returns a files-required entry.

## Current honest status

In this review no emulator route has passed a Playwright run with legal user-supplied files. The `PLAYABLE_WITH_USER_FILES` count is therefore reported as zero unless a real run later proves otherwise. The local BYO import demo and its Playwright test use synthetic fixtures and prove only local format detection, not ROM compatibility.

## BYO route checks

The existing local detector in `scripts/byo-file-detector.mjs` and the demo in `demo/byo-import.html` remain local-only. No file is uploaded to GitHub, no external request is made for the selected file, and no ROM/BIOS is stored in the repository. For a real route test, the legal user files must be supplied by the user in the test environment and must never be committed.
