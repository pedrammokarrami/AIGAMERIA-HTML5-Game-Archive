# Duplicate report

Generated: 2026-12-17

| Metric | Count |
|---|---|
| duplicate_game_candidates | 0 |
| near_duplicate_game_candidates | 6 |
| duplicate_web_port_candidates | 0 |
| shared_launcher_exceptions | 1 |
| shared_infrastructure_source_urls | 6 |
| duplicate_game_records_removed | 0 |
| duplicate_web_port_records_consolidated_under_one_game | 8 |
| multi_port_games | 8 |

## Shared launcher exceptions

- https://x8bitrain.github.io/webxash — games: counter-strike-1-6, half-life. WebXash is a shared GoldSrc browser launcher that can start both Half-Life and Counter-Strike 1.6; it is not two duplicate games.

## Multi-port games

- **2048** — 2 web ports: Official web build (UNVERIFIED); w4-2048 (WASM-4 port) (NEEDS_COMPATIBILITY_TEST)
- **Floppy Bird** — 2 web ports: Project web build (UNAVAILABLE); GitHub Pages build (NEEDS_COMPATIBILITY_TEST)
- **Doom** — 2 web ports: Silent Space Marine multiplayer build (UNVERIFIED); wasm-doom source port (NEEDS_ASSETS)
- **Counter-Strike 1.6** — 2 web ports: CSJS browser port (EXTERNAL_ONLY); WebXash (browser GoldSrc build) (NEEDS_ASSETS)
- **Quake III Arena** — 2 web ports: Q3JS (BROKEN); q3.pieter.com (EXTERNAL_ONLY)
- **The Simpsons: Hit & Run** — 2 web ports: shar-wasm (UNVERIFIED); Vheissu Three.js reconstruction (NEEDS_ASSETS)
- **Pac-Man** — 2 web ports: mumuy/pacman HTML5 (EXTERNAL_ONLY); Pacman Canvas (platzhersh) (NEEDS_COMPATIBILITY_TEST)
- **Choukaiten Sushi Striker: The Way of Sushido** — 2 web ports: No verified browser route (research only) (RESEARCH_ONLY); No verified browser route (research only) (RESEARCH_ONLY)

## Deduplication method

- Normalized titles and aliases, overlapping platform sets, launch URLs and source URLs are checked.
- One game entity can hold several `platform_releases` and several `web_ports`.
- The expansion groups generated records by normalized base title across source platforms and skips titles already present in the baseline 48.
- No duplicate game records were removed; 0 duplicate records remained in the final report.
