import path from 'node:path';
import { RuntimeSecurityError, assertSafeId, resolveInside } from './security/safe-paths.mjs';

export const SAFE_SLOT_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/;

export function normalizeSaveSlot(slot) {
  const value = String(slot || 'slot-1');
  if (!SAFE_SLOT_PATTERN.test(value)) {
    throw new RuntimeSecurityError('INVALID_SAVE_SLOT', 'Save slot must be 1-32 safe characters.');
  }
  return value;
}

export function saveDirectoryFor({ savesRoot, userId, gameId, runtimeId }) {
  assertSafeId(userId, 'user_id');
  assertSafeId(gameId, 'game_id');
  assertSafeId(runtimeId, 'runtime_id');
  return resolveInside(savesRoot, userId, gameId, runtimeId);
}

export function saveFileFor({ savesRoot, userId, gameId, runtimeId, slot }) {
  const safeSlot = normalizeSaveSlot(slot);
  const directory = saveDirectoryFor({ savesRoot, userId, gameId, runtimeId });
  return resolveInside(directory, `${safeSlot}.state`);
}

export function saveMetadataFor({ savesRoot, userId, gameId, runtimeId, slot }) {
  const safeSlot = normalizeSaveSlot(slot);
  const directory = saveDirectoryFor({ savesRoot, userId, gameId, runtimeId });
  return resolveInside(directory, `${safeSlot}.json`);
}

export function relativeSavePath({ dataRoot, absolutePath }) {
  const relative = path.relative(path.resolve(dataRoot), path.resolve(absolutePath));
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new RuntimeSecurityError('SAVE_PATH_ESCAPE', 'Save path is outside the runtime data root.');
  }
  return relative.split(path.sep).join('/');
}
