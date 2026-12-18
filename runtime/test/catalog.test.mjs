import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LICENSE_CLASSIFICATIONS } from '../core/license-policy.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

test('runtime catalog is generated from the actual 101 source-vault imports and license policy is enforced', async () => {
  const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'SOURCE-IMPORT-MANIFEST.json'), 'utf8'));
  const catalog = JSON.parse(await fs.readFile(path.join(ROOT, 'runtime/catalog/runtime-catalog.json'), 'utf8'));
  const manifestImported = manifest.projects.filter((project) => project.imported === true);
  assert.equal(manifestImported.length, 101);
  assert.equal(catalog.runtimes.length, manifestImported.length);
  assert.equal(catalog.counts.imported_source_projects, manifestImported.length);
  assert.equal(catalog.counts.runtime_entries, manifestImported.length);
  assert.equal(catalog.source_manifest.imported_count, manifestImported.length);
  assert.equal(catalog.policy.catalog_is_generated_from_actual_metadata, true);
  assert.equal(catalog.policy.no_hardcoded_runtime_availability, true);

  const manifestIds = new Set(manifestImported.map((project) => project.id));
  const catalogIds = new Set(catalog.runtimes.map((runtime) => runtime.runtime_id));
  for (const id of manifestIds) assert.ok(catalogIds.has(id), `missing runtime entry for ${id}`);

  let unverifiedUpstreamCount = 0;
  let unverifiedInvestigationCount = 0;
  for (const runtime of catalog.runtimes) {
    assert.ok(LICENSE_CLASSIFICATIONS.includes(runtime.license.classification));
    assert.ok(runtime.source.local_directory.startsWith('source-vault/'));
    assert.ok(runtime.source.upstream_commit_sha);
    assert.ok(runtime.evidence.project_metadata.endsWith('/AIGAMERIA-SOURCE.json'));
    if (runtime.verification.runtime_verified) assert.equal(runtime.adapter.implemented, true);
    if (!runtime.license.investigation) throw new Error(`Missing license investigation for ${runtime.runtime_id}`);
    const upstream = runtime.license.upstream_status;
    if (upstream === 'UNVERIFIED' || runtime.license.identifier === 'UNVERIFIED') {
      unverifiedUpstreamCount += 1;
      const audit = runtime.license.investigation;
      assert.ok(Array.isArray(audit.license_files_checked));
      assert.equal(audit.legal_advice, false);
      assert.ok(LICENSE_CLASSIFICATIONS.includes(audit.classification));
      unverifiedInvestigationCount += 1;
    }
    if (runtime.license.classification === 'APPROVED_WITH_RESTRICTIONS') {
      assert.ok(runtime.license.restrictions.obligations.length > 0);
      assert.equal(runtime.license.restrictions.redistribute_prebuilt, true);
    }
    if (runtime.license.classification === 'REVIEW_REQUIRED') {
      assert.equal(runtime.license.restrictions.redistribute_prebuilt, false);
    }
    if (runtime.license.classification === 'NOT_APPROVED') {
      assert.equal(runtime.license.restrictions.install_policy, 'BLOCKED');
    }
  }
  assert.equal(unverifiedUpstreamCount, 30);
  assert.equal(unverifiedInvestigationCount, 30);

  const fceumm = catalog.runtimes.find((runtime) => runtime.runtime_id === 'libretro-libretro-fceumm');
  assert.ok(fceumm);
  assert.equal(fceumm.source_repository, 'libretro/libretro-fceumm');
  assert.equal(fceumm.adapter.implemented, true);
  assert.equal(fceumm.adapter.id, 'libretro-native-host');
  assert.equal(fceumm.verification.build_verified, true);
  assert.equal(fceumm.verification.runtime_verified, true);
  assert.equal(fceumm.verification.functionally_verified, true);
  assert.ok(fceumm.verification.runtime_verified_platforms.includes('linux-x64'));
  assert.equal(fceumm.license.classification, 'APPROVED_WITH_RESTRICTIONS');
  assert.ok(fceumm.license.identifier.startsWith('GPL-2.0'));
  assert.ok(fceumm.adapter.operations.includes('saveState'));
  assert.ok(fceumm.adapter.operations.includes('reset'));
  assert.ok(fceumm.known_limitations.some((line) => /browser/i.test(line)));

  const staticCatalog = JSON.parse(await fs.readFile(path.join(ROOT, 'api/v1/runtime/catalog.json'), 'utf8'));
  assert.equal(staticCatalog.runtimes.length, manifestImported.length);
  const staticCompatibility = JSON.parse(await fs.readFile(path.join(ROOT, 'api/v1/runtime/compatibility.json'), 'utf8'));
  assert.equal(staticCompatibility.runtimes.length, manifestImported.length);
  const staticPlatforms = JSON.parse(await fs.readFile(path.join(ROOT, 'api/v1/runtime/platforms.json'), 'utf8'));
  assert.equal(staticPlatforms.platform_strategies.platforms.length, 6);
  const staticLicenses = JSON.parse(await fs.readFile(path.join(ROOT, 'api/v1/runtime/licenses.json'), 'utf8'));
  assert.equal(staticLicenses.projects.length, manifestImported.length);
  const generation = JSON.parse(await fs.readFile(path.join(ROOT, 'runtime/evidence/catalog-generation.json'), 'utf8'));
  assert.equal(generation.verification_merged, true);
  assert.equal(generation.verification_runtime_id, 'libretro-libretro-fceumm');
  assert.equal(catalog.counts.adapter_implemented, catalog.runtimes.filter((runtime) => runtime.kind === 'libretro_core' || runtime.source_classification.kind === 'libretro_core').length);
});
