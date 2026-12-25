import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const registryCache = new Map<string, any>();

export function resolveAriiRegistryDir(): string {
  const candidates = [
    path.resolve(__dirname, '../../methodology/registry'),
    path.resolve(__dirname, '../../../src/methodology/registry'),
    path.resolve(process.cwd(), 'src/methodology/registry'),
    path.resolve(process.cwd(), 'dist/methodology/registry'),
  ];
  const found = candidates.find((dir) => fs.existsSync(dir));
  if (!found) {
    throw new Error('Unable to locate ARII methodology registry directory');
  }
  return found;
}

export function loadAriiRegistryJson<T = any>(fileName: string, useCache = true): T {
  if (useCache && registryCache.has(fileName)) {
    return registryCache.get(fileName) as T;
  }
  const fullPath = path.join(resolveAriiRegistryDir(), fileName);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing ARII registry file: ${fileName} (${fullPath})`);
  }
  const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8')) as T;
  if (useCache) {
    registryCache.set(fileName, parsed);
  }
  return parsed;
}
