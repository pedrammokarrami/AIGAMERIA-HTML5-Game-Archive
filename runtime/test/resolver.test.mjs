import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveRuntime, systemMatches } from '../core/compatibility-resolver.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('resolver recommends only evidence-backed runtimes for Linux x64 NES', async () => {
  const catalog = JSON.parse(await fs.readFile(path.join(ROOT, 'runtime/catalog/runtime-catalog.json'), 'utf8'));
  const result = resolveRuntime({
    catalog,
    request: {
      system: 'NES',
      environment: { os: 'linux', arch: 'x86_64', browser: false },
      requirements: { require_runtime_verified: true, require_keyboard: true },
    },
  });
  assert.equal(result.selected_runtime_id, 'libretro-libretro-fceumm');
  assert.equal(result.selected_status, 'RECOMMENDED_RUNTIME_VERIFIED');
  assert.equal(result.launchable, true);
  assert.equal(result.environment_support, 'SUPPORTED_BY_CATALOG_CANDIDATES');
  assert.ok(result.candidates.length >= 1);
  const selected = result.candidates.find((candidate) => candidate.runtime_id === result.selected_runtime_id);
  assert.equal(selected.runtime_verified_here, true);
  assert.equal(selected.blockers.length, 0);
  assert.equal(selected.license.classification, 'APPROVED_WITH_RESTRICTIONS');
  assert.ok(selected.evidence.project_metadata.endsWith('/AIGAMERIA-SOURCE.json'));
  assert.ok(selected.known_limitations.some((line) => /browser/i.test(line)));
});

test('resolver does not invent browser execution and reports unavailable Switch route', async () => {
  const catalog = JSON.parse(await fs.readFile(path.join(ROOT, 'runtime/catalog/runtime-catalog.json'), 'utf8'));
  const browser = resolveRuntime({
    catalog,
    request: {
      system: 'NES',
      environment: { os: 'linux', arch: 'x86_64', browser: true, wasm: true, webgl: true },
      requirements: { require_runtime_verified: true },
    },
  });
  assert.equal(browser.selected_runtime_id, 'libretro-libretro-fceumm');
  assert.equal(browser.selected_status, 'NO_BROWSER_ADAPTER');
  assert.equal(browser.launchable, false);
  assert.ok(browser.environment_support.includes('NO_VERIFIED_BROWSER_ADAPTER'));
  assert.ok(browser.blockers_for_selected.includes('NO_BROWSER_ADAPTER_IMPLEMENTED'));

  const switchResult = resolveRuntime({
    catalog,
    request: {
      system: 'Nintendo Switch',
      environment: { os: 'linux', arch: 'x86_64', browser: false },
      requirements: { require_runtime_verified: true },
    },
  });
  assert.ok(switchResult.selected_runtime_id);
  assert.equal(switchResult.selected_status, 'ADAPTER_NOT_IMPLEMENTED');
  assert.equal(switchResult.launchable, false);
  assert.ok(switchResult.system_matching_runtime_count >= 1);
  assert.ok(switchResult.candidates.some((candidate) => candidate.runtime_id === 'diasurgical-devilutionx'));
  assert.equal(switchResult.environment_support, 'SUPPORTED_BY_CATALOG_CANDIDATES');
});

test('resolver handles untested platforms, licenses, firmware blockers and invalid input honestly', async () => {
  const catalog = JSON.parse(await fs.readFile(path.join(ROOT, 'runtime/catalog/runtime-catalog.json'), 'utf8'));
  const windows = resolveRuntime({
    catalog,
    request: {
      system: 'NES',
      environment: { os: 'windows', arch: 'x86_64', browser: false },
      requirements: { require_runtime_verified: true },
    },
  });
  assert.equal(windows.selected_runtime_id, 'libretro-libretro-fceumm');
  assert.equal(windows.selected_status, 'PLATFORM_NOT_RUNTIME_TESTED');
  assert.equal(windows.launchable, false);
  assert.ok(windows.blockers_for_selected.includes('REQUIRED_PLATFORM_NOT_RUNTIME_TESTED'));

  const needsFirmware = catalog.runtimes.find((runtime) => runtime.requirements.firmware_requirement === 'USER_SUPPLIED' && runtime.adapter.implemented && runtime.supported_systems.length > 0);
  if (needsFirmware) {
    const firmwareResult = resolveRuntime({
      catalog,
      request: {
        system: needsFirmware.supported_systems[0],
        environment: { os: 'linux', arch: 'x86_64', browser: false },
        requirements: { has_firmware: false },
      },
    });
    const candidate = firmwareResult.candidates.find((item) => item.runtime_id === needsFirmware.runtime_id);
    assert.ok(candidate);
    assert.ok(candidate.blockers.includes('USER_FIRMWARE_REQUIRED'));
    assert.ok(['FIRMWARE_REQUIRED', 'CORE_BUILD_NOT_VERIFIED'].includes(candidate.status));
  }

  assert.equal(systemMatches('PlayStation', ['PlayStation 1']), true);
  assert.equal(systemMatches('Game Boy', ['Game Boy Advance']), false);
  assert.throws(() => resolveRuntime({ catalog, request: { system: '', environment: { os: 'linux', arch: 'x86_64' } } }), /system/i);
  assert.throws(() => resolveRuntime({ catalog, request: { system: 'NES', environment: { os: 'plan9', arch: 'x86_64' } } }), /environment\.os/i);
  assert.throws(() => resolveRuntime({ catalog, request: { system: 'NES', environment: { os: 'linux', arch: 'x86_64' }, requirements: { shell: true } } }), /Unknown requirement/i);
});
