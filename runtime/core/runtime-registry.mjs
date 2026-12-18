import fs from 'node:fs/promises';
import path from 'node:path';

export class RuntimeRegistryError extends Error {
  constructor(code, message, statusCode = 500) {
    super(message);
    this.name = 'RuntimeRegistryError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export async function loadRuntimeCatalog(catalogPath) {
  let raw;
  try {
    raw = JSON.parse(await fs.readFile(catalogPath, 'utf8'));
  } catch (error) {
    throw new RuntimeRegistryError('CATALOG_NOT_FOUND', `Could not read generated runtime catalog: ${error.message}`, 500);
  }
  if (raw.schema_version !== '1.0.0' || !Array.isArray(raw.runtimes)) {
    throw new RuntimeRegistryError('CATALOG_SCHEMA_INVALID', 'Generated runtime catalog schema is invalid.', 500);
  }
  const byId = new Map(raw.runtimes.map((entry) => [entry.runtime_id, entry]));
  if (byId.size !== raw.runtimes.length) throw new RuntimeRegistryError('CATALOG_DUPLICATE_IDS', 'Generated runtime catalog contains duplicate runtime IDs.', 500);
  return {
    catalog: raw,
    byId,
    count: raw.runtimes.length,
    get(runtimeId) { return byId.get(runtimeId) || null; },
    listFilter({ system = null, adapterStatus = null, licenseClass = null } = {}) {
      return raw.runtimes.filter((entry) => {
        if (system && !entry.supported_systems.some((value) => String(value).toLowerCase() === String(system).toLowerCase())) return false;
        if (adapterStatus && entry.adapter.status !== adapterStatus) return false;
        if (licenseClass && entry.license.classification !== licenseClass) return false;
        return true;
      });
    },
    stats() {
      const counts = {
        total: raw.runtimes.length,
        adapter_implemented: 0,
        runtime_verified: 0,
        build_verified: 0,
        source_only: 0,
        license_classes: {},
      };
      for (const entry of raw.runtimes) {
        if (entry.adapter?.implemented) counts.adapter_implemented += 1;
        if ((entry.verification?.runtime_verified_platforms || []).length > 0) counts.runtime_verified += 1;
        if (entry.verification?.build_status === 'PASSED') counts.build_verified += 1;
        if (entry.health_status === 'SOURCE_ONLY') counts.source_only += 1;
        const licenseClass = entry.license?.classification || 'REVIEW_REQUIRED';
        counts.license_classes[licenseClass] = (counts.license_classes[licenseClass] || 0) + 1;
      }
      return counts;
    },
  };
}

export function catalogFilePath(root, relative = 'runtime/catalog/runtime-catalog.json') {
  return path.join(root, relative);
}
