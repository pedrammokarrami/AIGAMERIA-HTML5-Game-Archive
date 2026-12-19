import { readJson, writeJson, todayUTC, unique } from './lib.mjs';
import {
  executionStatusFromPorts,
  playabilityClassForStatus,
  playabilityClassForGame,
} from './catalog-metrics.mjs';

// AIGAMERIA PC & Retro Gaming Expansion merge.
//
// catalog/pc-expansion.json is the only handwritten source for the new PC/retro
// games and probes. This script merges it idempotently into catalog/games.json
// and validation/probes.json. It never promotes a web port: every new port
// starts as NEEDS_COMPATIBILITY_TEST, and only a real Playwright run through
// scripts/apply-verification.mjs may promote it.
//
// Existing game records keep their verification status on every rerun.

const DATE = '2026-12-18';
const METADATA_SOURCE = 'pc expansion research 2026-12-18';

const [expansion, gamesData, probesData] = await Promise.all([
  readJson('catalog/pc-expansion.json'),
  readJson('catalog/games.json'),
  readJson('validation/probes.json'),
]);

const commonNotes = Array.isArray(expansion.common_notes) ? expansion.common_notes : [];
const expansionIds = new Set((expansion.games || []).map((spec) => spec.id));
const probeSpecIds = new Set((expansion.games || [])
  .filter((spec) => Array.isArray(spec.probe_keys) && spec.probe_keys.length > 0)
  .map((spec) => spec.id));
probesData.probes = (probesData.probes || []).filter((probe) => !expansionIds.has(probe.game_id) || probeSpecIds.has(probe.game_id));
const games = gamesData.games;
const gamesById = new Map(games.map((game) => [game.id, game]));
const addedGames = [];
const existingGames = [];
const probeSummaries = [];

function portNameFor(spec) {
  if (spec.port_name) return spec.port_name;
  return /js13kgames\.com/i.test(spec.source_url || '')
    ? 'Official js13kGames browser build'
    : 'Official author browser build';
}

function buildPort(spec) {
  return {
    name: portNameFor(spec),
    source_url: spec.source_url,
    source_repository: spec.source_repository ?? null,
    technology: spec.technology,
    engine: spec.engine ?? null,
    launch_url: spec.launch_url,
    launch_method: 'external',
    iframe_supported: null,
    controller_support: spec.controller_support ?? ['keyboard'],
    keyboard_support: spec.keyboard_support ?? null,
    gamepad_support: null,
    touch_support: spec.touch_support ?? null,
    fullscreen_supported: null,
    mobile_support: spec.mobile_support ?? null,
    desktop_support: true,
    requires_internet: true,
    license: spec.license,
    legal_status: spec.legal_status,
    asset_requirements: [],
    verification_status: 'NEEDS_COMPATIBILITY_TEST',
    last_verified: null,
    known_issues: [],
    test_report: null,
    web_port_release_year: null,
    notes: unique([...commonNotes, ...(spec.notes || [])]),
    playability_class: 'NEEDS_COMPATIBILITY_TEST',
    pc_expansion_kind: 'new_pc_retro_browser_game',
  };
}

function buildGame(spec) {
  const port = buildPort(spec);
  const repositories = unique([spec.source_repository, ...(spec.source_repositories || [])].filter(Boolean));
  const game = {
    id: spec.id,
    title: spec.title,
    aliases: spec.aliases ?? [],
    developer: spec.developer ?? null,
    publisher: spec.publisher ?? null,
    original_release_year: spec.release_year ?? null,
    genre: spec.genres,
    original_platform: 'browser-html5',
    platform_releases: [
      {
        platform: 'browser-html5',
        release_year: spec.release_year ?? null,
        is_original: true,
        region: null,
        notes: spec.release_year
          ? 'Browser-native release; no console ROM is involved.'
          : 'Browser-native release; exact first release date is not independently established.',
      },
    ],
    web_ports: [port],
    artwork: [],
    legal_status: spec.legal_status,
    notes: unique([...commonNotes, ...(spec.notes || [])]),
    description: spec.description ?? null,
    cover_image_source: null,
    gameplay_screenshot_sources: [],
    graphics_type: spec.graphics_type ?? '2D',
    graphics_type_source: 'curated',
    execution_status: 'NEEDS_COMPATIBILITY_TEST',
    emulator_requirements: [
      {
        name: port.name,
        engine: port.engine,
        emulator_id: null,
        core_id: null,
        status: 'NEEDS_COMPATIBILITY_TEST',
      },
    ],
    required_user_assets: [],
    bios_requirements: [],
    supported_file_formats: [],
    controller_support: port.controller_support,
    save_support: null,
    browser_compatibility: null,
    source_repositories: repositories,
    license_information: {
      game: spec.legal_status,
      web_ports: [spec.license],
      metadata_source: 'pc expansion license review 2026-12-18; repository license verified, in-page asset credits not independently audited',
    },
    verification_date: null,
    verification_evidence: [],
    known_issues: [],
    metadata_source: METADATA_SOURCE,
    source_refs: [],
    playability_class: 'NEEDS_COMPATIBILITY_TEST',
  };
  game.execution_status = executionStatusFromPorts(game.web_ports);
  game.playability_class = playabilityClassForGame(game);
  for (const entry of game.web_ports) {
    entry.playability_class = playabilityClassForStatus(entry.verification_status);
  }
  return game;
}

function buildProbe(spec, game) {
  const portIndex = game.web_ports.findIndex((port) => port.launch_url === spec.launch_url || port.source_url === spec.source_url);
  if (portIndex < 0) throw new Error(`No web port matches ${spec.launch_url} for ${spec.id}`);
  const port = game.web_ports[portIndex];
  const keys = unique([...(spec.probe_keys || []), '1', 'KeyZ', 'KeyX']);
  return {
    game_id: spec.id,
    port_index: portIndex,
    url: port.launch_url || port.source_url,
    classification_on_pass: 'PLAYABLE',
    surface_selectors: ['canvas'],
    surface_min: { width: 90, height: 80 },
    allow_loading_overlay: Boolean(spec.allow_loading_overlay),
    ...(typeof spec.wait_until === 'string' && ['domcontentloaded', 'load', 'networkidle'].includes(spec.wait_until)
      ? { wait_until: spec.wait_until }
      : {}),
    ...(spec.reload_on_blank ? { reload_on_blank: true } : {}),
    ...(Number.isInteger(spec.test_timeout_ms) ? { test_timeout_ms: spec.test_timeout_ms } : {}),
    ...(Number.isInteger(spec.visual_retries) ? { visual_retries: spec.visual_retries } : {}),
    ...(spec.mobile_check === false ? { mobile_check: false } : {}),
    ...(Array.isArray(spec.allowed_page_errors) && spec.allowed_page_errors.length > 0
      ? { allowed_page_errors: spec.allowed_page_errors }
      : {}),
    ...(Array.isArray(spec.pre_surface_click_texts) && spec.pre_surface_click_texts.length > 0
      ? { pre_surface_click_texts: spec.pre_surface_click_texts, pre_surface_click_wait_ms: 1500 }
      : {}),
    input: {
      click_surface_first: true,
      keys,
      expect_effect: true,
      post_click_wait_ms: 1200,
      post_input_wait_ms: 2000,
    },
    partial_note: null,
    notes: [
      spec.probe_note ||
        'Browser-native PC/retro entry. The probe requires a visible non-blank Canvas, no fatal page error, and a visible surface change after real click and keyboard input.',
    ],
  };
}

function syncExpansionMetadata(game, spec) {
  const port = (game.web_ports || [])[0] || null;
  if (port && spec.license) {
    port.license = spec.license;
    port.notes = unique([...(port.notes || []), ...commonNotes, ...(spec.notes || [])]);
  }
  if (spec.legal_status) game.legal_status = spec.legal_status;
  game.notes = unique([...(game.notes || []), ...commonNotes, ...(spec.notes || [])]);
  game.source_repositories = unique([
    ...(game.source_repositories || []),
    spec.source_repository,
    ...(spec.source_repositories || []),
  ].filter(Boolean));
  game.license_information = {
    ...(game.license_information || {}),
    game: spec.legal_status || game.legal_status,
    web_ports: [spec.license || port?.license || (game.license_information?.web_ports || [])[0] || 'UNVERIFIED'],
    metadata_source: 'pc expansion license audit 2026-12-19; repository code license verified; asset exceptions documented in PC-GAME-LICENSE-AUDIT.md',
  };
}

for (const spec of expansion.games || []) {
  let game = gamesById.get(spec.id);
  if (!game) {
    game = buildGame(spec);
    games.push(game);
    gamesById.set(game.id, game);
    addedGames.push({ id: game.id, title: game.title, launch_url: spec.launch_url });
  } else {
    syncExpansionMetadata(game, spec);
    existingGames.push({ id: game.id, title: game.title });
  }
}

const existingProbeIndex = new Map(probesData.probes.map((probe, index) => [`${probe.game_id}::${probe.port_index}`, index]));
for (const spec of expansion.games || []) {
  if (!Array.isArray(spec.probe_keys) || spec.probe_keys.length === 0) continue;
  const game = gamesById.get(spec.id);
  if (!game) throw new Error(`No game matches probe spec ${spec.id}`);
  const probe = buildProbe(spec, game);
  const title = `${probe.game_id}::${probe.port_index}`;
  if (existingProbeIndex.has(title)) {
    probesData.probes[existingProbeIndex.get(title)] = probe;
  } else {
    probesData.probes.push(probe);
    existingProbeIndex.set(title, probesData.probes.length - 1);
  }
  probeSummaries.push({ game_id: probe.game_id, port_index: probe.port_index, url: probe.url, port_name: game.web_ports[probe.port_index].name });
}

await writeJson('catalog/games.json', {
  schema_version: '1.0.0',
  description: 'Canonical game records. One record is one game; alternate console releases live in platform_releases and alternate browser implementations live in web_ports. Unknown facts are null. verification_status is overwritten only from real Playwright test results; see validation/probes.json and validation/reports/. Extended fields are additive for backward compatibility. playability_class is the additive seven-value playability taxonomy; legacy verification_status values remain intact and are mapped explicitly.',
  games,
});
await writeJson('validation/probes.json', probesData);

const mergeSummary = {
  schema_version: '1.0.0',
  generated_at: todayUTC(),
  date: DATE,
  source: 'catalog/pc-expansion.json',
  script: 'scripts/apply-pc-expansion.mjs',
  added_games: addedGames,
  existing_games: existingGames,
  probes: probeSummaries,
  counts: {
    specs: (expansion.games || []).length,
    added_games: addedGames.length,
    existing_games: existingGames.length,
    probes: probeSummaries.length,
    total_games_after_merge: games.length,
    total_probes_after_merge: probesData.probes.length,
  },
  note: 'New games and ports start as NEEDS_COMPATIBILITY_TEST. Only real Playwright probe results applied by scripts/apply-verification.mjs may promote them to PLAYABLE; failures are recorded as BROKEN.',
};
await writeJson('validation/pc-expansion-merge.json', mergeSummary);

console.log(JSON.stringify(mergeSummary.counts, null, 2));
