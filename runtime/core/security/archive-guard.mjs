import { RuntimeSecurityError, assertSafeRelativePath } from './safe-paths.mjs';

export const MAX_ARCHIVE_ENTRIES = 20000;
export const MAX_ARCHIVE_UNCOMPRESSED_BYTES = 8 * 1024 * 1024 * 1024;
export const MAX_ARCHIVE_COMPRESSION_RATIO = 200;

export function validateArchiveEntries(entries, options = {}) {
  const maxEntries = options.maxEntries ?? MAX_ARCHIVE_ENTRIES;
  const maxUncompressedBytes = options.maxUncompressedBytes ?? MAX_ARCHIVE_UNCOMPRESSED_BYTES;
  const maxCompressionRatio = options.maxCompressionRatio ?? MAX_ARCHIVE_COMPRESSION_RATIO;
  const compressedBytes = options.compressedBytes ?? null;
  if (!Array.isArray(entries)) throw new RuntimeSecurityError('INVALID_ARCHIVE_MANIFEST', 'Archive entries must be an array.');
  if (entries.length > maxEntries) throw new RuntimeSecurityError('ARCHIVE_TOO_MANY_ENTRIES', `Archive has more than ${maxEntries} entries.`);

  const normalized = [];
  const seen = new Set();
  let total = 0;
  for (const entry of entries) {
    if (!entry || typeof entry !== 'object') throw new RuntimeSecurityError('INVALID_ARCHIVE_ENTRY', 'Archive entry must be an object.');
    const rawName = entry.type === 'directory' ? String(entry.name || '').replace(/\/+$/, '') : entry.name;
    const name = assertSafeRelativePath(rawName, 'archive entry name');
    if (seen.has(name)) throw new RuntimeSecurityError('ARCHIVE_DUPLICATE_PATH', `Duplicate archive path: ${name}`);
    seen.add(name);
    const type = entry.type || 'file';
    if (!['file', 'directory'].includes(type)) {
      throw new RuntimeSecurityError('ARCHIVE_LINK_UNSUPPORTED', `Archive entry "${name}" is a link/special type; links are rejected by the safe extractor.`);
    }
    if (type === 'directory' && name.endsWith('/')) {
      // Directory entries are safe; no content size is counted.
    }
    const size = Number.isSafeInteger(entry.size) && entry.size >= 0 ? entry.size : null;
    if (size === null && type === 'file') {
      throw new RuntimeSecurityError('INVALID_ARCHIVE_ENTRY', `Archive entry "${name}" has no valid declared size.`);
    }
    if (size !== null) {
      total += size;
      if (total > maxUncompressedBytes) throw new RuntimeSecurityError('ARCHIVE_TOO_LARGE', `Archive expands beyond ${maxUncompressedBytes} bytes.`);
    }
    normalized.push({ name, type, size: size || 0 });
  }
  if (compressedBytes !== null && compressedBytes > 0 && total / compressedBytes > maxCompressionRatio) {
    throw new RuntimeSecurityError('ARCHIVE_RATIO_TOO_HIGH', `Archive compression ratio exceeds ${maxCompressionRatio}:1; possible zip bomb.`);
  }
  return {
    safe: true,
    entries: normalized,
    entry_count: normalized.length,
    total_uncompressed_bytes: total,
    rules: {
      absolute_paths: 'rejected',
      parent_segments: 'rejected',
      backslashes: 'rejected',
      duplicate_paths: 'rejected',
      symlinks_and_special_files: 'rejected',
      max_entries: maxEntries,
      max_uncompressed_bytes: maxUncompressedBytes,
      max_compression_ratio: maxCompressionRatio,
    },
  };
}

export function validateArchiveExtractionPlan(entries, destinationRoot, options = {}) {
  const manifest = validateArchiveEntries(entries, options);
  const root = String(destinationRoot || '').replace(/\/+$/, '');
  if (!root || root.includes('\0')) throw new RuntimeSecurityError('INVALID_DESTINATION', 'Extraction destination is invalid.');
  return {
    ...manifest,
    destination_root: root,
    plan: manifest.entries.map((entry) => ({ path: `${root}/${entry.name}`, type: entry.type, size: entry.size })),
  };
}
