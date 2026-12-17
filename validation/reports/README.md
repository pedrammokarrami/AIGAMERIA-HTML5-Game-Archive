# Validation reports

These files are produced by real GitHub Actions runs, never hand-filled:

- `playwright-results.json` - Playwright JSON reporter output.
- `latest-summary.json` - test outcomes, status updates and catalog counts for the latest run.
- `latest-summary.md` - the same summary as a readable table; it is also copied to the GitHub Actions job summary.
- `screenshots/` - failure screenshots when a probe fails; these are uploaded with the workflow artifact and are not committed when they contain game art.

How to inspect a run:

1. Open the repository's [Actions tab](https://github.com/pedrammokarrami/AIGAMERIA-HTML5-Game-Archive/actions).
2. Open the workflow run for the relevant commit.
3. Read the job log (`Catalog validation and Playwright probes`) and the job summary.
4. Download the artifact `validation-<run_id>-<attempt>` for the full report, Playwright JSON and test-result files.

The verification policy is strict: a passing probe is the only thing that can change a web port from `UNVERIFIED` to `PLAYABLE` or `PARTIALLY_PLAYABLE`. A failed probe never becomes `PLAYABLE`.

The files checked into the repository may be placeholders until the first successful workflow run replaces them.
