# Game metadata

The canonical per-game metadata lives in [`catalog/games.json`](../../catalog/games.json). It is deliberately kept in one machine-readable file so AIGAMERIA can fetch and filter it without depending on the UI or an emulator.

Each game record contains:

- identity: `id`, `title`, `aliases`, `developer`, `publisher`;
- time: `original_release_year`, `platform_releases[].release_year`, `web_ports[].web_port_release_year`;
- classification: `genre`, `original_platform`, `platform_releases`;
- browser implementations: `web_ports` with source, technology, engine, launch, controller/device flags, license, legal status, asset requirements, verification status, last verified date, known issues and test report;
- `artwork` (kept empty unless a licensed artwork URL is added) and `notes`.

Derived metadata is generated into:

- `api/v1/games.json`
- `api/v1/platforms/{platform-id}.json`
- `api/v1/search-index.json`
- `api/v1/playable-games.json`
- `api/v1/stats.json`

Do not add a separate hand-written metadata file that can drift from `catalog/games.json`; if a human-readable sheet is needed, generate it from the canonical JSON.
