import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function readJson(relativePath) {
  return JSON.parse(await fs.readFile(path.join(ROOT, relativePath), 'utf8'));
}

export async function writeJson(relativePath, value) {
  const target = path.join(ROOT, relativePath);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

export async function writeText(relativePath, value) {
  const target = path.join(ROOT, relativePath);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, value, 'utf8');
}

export function todayUTC() {
  return new Date().toISOString().slice(0, 10);
}

export function nowISO() {
  return new Date().toISOString();
}

export function isHttpUrl(value) {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

export function unique(values) {
  return [...new Set(values)];
}

export function round(value) {
  return Math.round(value * 1000) / 1000;
}

export function normalizeUrl(value) {
  if (!value) return value;
  try {
    const url = new URL(value);
    url.hash = '';
    let result = `${url.protocol}//${url.host}${url.pathname.replace(/\/+$/, '') || '/'}`;
    if (url.search) result += url.search;
    return result.toLowerCase();
  } catch {
    return String(value).trim().toLowerCase();
  }
}
