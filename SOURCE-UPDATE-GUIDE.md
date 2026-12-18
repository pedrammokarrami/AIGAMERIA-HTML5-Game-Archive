# Source Vault Update Guide

This vault is reproducible. Upstream source is stored as shallow snapshots (with submodules fetched where possible), not as submodule pointers. Each project keeps its upstream commit SHA and provenance in `AIGAMERIA-SOURCE.json` and in the root manifest.

## Commands

```bash
npm run vault:discover   # search GitHub for discovery candidates (best-effort; does not import)
npm run vault:import     # import new candidates and update unmodified snapshots
npm run vault:verify     # check local hashes, metadata and forbidden files
npm run vault:build      # run lightweight build probes on temporary copies
npm run vault:reports    # regenerate SOURCE-IMPORT-MANIFEST.json and all root reports
npm run vault:all        # import + build + reports
```

Import one repository without changing the catalog:

```bash
node scripts/source-vault/import.mjs --update --repo owner/name
```

Add a new curated candidate:

```bash
node scripts/source-vault/add-repository.mjs --repo owner/name --bucket emulators --subdir nintendo --kind standalone_emulator --title "Project Name" --platforms "NES, Famicom" --notes "What it does. What user files it needs."
```

## Import policy

- Upstream repository size guard: 1500000 KB (GitHub API size).
- Single snapshot limit: 477 MB; total source budget: 3.73 GB.
- Files larger than 19.07 MB are excluded by policy.
- Commercial ROMs, ISOs, BIOS/firmware dumps, keys, prebuilt binaries, archives and generated dependency/cache directories are excluded; exclusions are recorded per project.
- Git history is not copied; exact commit provenance is recorded instead. This keeps the vault usable and bounded.
- Submodules are fetched initially where technically possible. Missing submodules, LFS pointers and tarball fallbacks are recorded in `source_completeness_status` and `known_limitations`.
- License review is not a selection gate. LICENSE/NOTICE files are preserved verbatim. Missing/unclear SPDX information is `UNVERIFIED`.
- Existing snapshots are never overwritten automatically if their local content hash changed. The updater records `LOCAL_MODIFICATIONS_PRESENT_SKIP_UPDATE` instead.

## How updates work

1. `discover.mjs` queries GitHub search and writes `source-vault/discovery-results.json`. Search results are candidates only, not auto-imports.
2. `import.mjs` resolves each catalog repository through the GitHub API; missing repositories and deferred candidates are recorded honestly.
3. If the recorded commit SHA equals the current default-branch SHA and the directory exists, the snapshot is left unchanged.
4. If the SHA changed, the local content hash is checked. A mismatch stops the update. Otherwise the new commit is cloned to a temporary staging directory, exclusions and metadata are rebuilt, and the old snapshot is replaced.
5. `verify-integrity.mjs` recomputes hashes and checks that no forbidden asset/generated files or `.git` metadata are present.
6. `build-probes.mjs` copies selected snapshots to temporary directories, runs configured lightweight build probes, records exact commands/exit codes/logs and updates per-project build status.
7. `generate-reports.mjs` rewrites the root manifest and reports from local metadata + build results + discovery results. Counts are generated, not hand-written.

## GitHub Actions

- Workflow: `.github/workflows/source-vault.yml`. It triggers on pushes to `feature/source-vault-*` when the catalog/config/scripts/workflow change.
- Job 1 runs discovery, import, integrity verification and report generation, then commits snapshots with `[skip ci]`.
- Job 2 runs lightweight build probes on the fresh commit, regenerates reports and commits the build results.
- Existing catalog CI is skipped on `[source-vault]` infrastructure commits; source-vault commits use `[skip ci]` to avoid recursive runs.

## Separation and legal notes

- Upstream files are untouched. AIGAMERIA-specific metadata lives only in `AIGAMERIA-SOURCE.json` inside each snapshot and in `source-manifests/`.
- No commercial ROMs/BIOS/firmware/game assets are intentionally stored. Follow each project's BYO instructions for user-owned game files.
- This is a private development/research source vault, not a claim that every imported project is commercially redistributable. Review licenses and notices before redistribution.
- Never claim a browser-playable route from source presence alone. AIGAMERIA playability claims still require real execution evidence.

## Current counts

| Metric | Value |
| --- | --- |
| Imported source repositories | 105 |
| Build-verified | 2 |
| Partially buildable | 0 |
| Not buildable | 3 |
| Extracted source storage | 3.72 GB |
| Manifest | [SOURCE-IMPORT-MANIFEST.json](SOURCE-IMPORT-MANIFEST.json) |


