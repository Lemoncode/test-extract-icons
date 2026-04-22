import { readFile, writeFile } from "node:fs/promises";
import { CACHE_FILE } from "./paths.js";
import { fileExists } from "./fs-helpers.js";

export interface IconMeta {
  category: string;
  keywords: string[];
}

export async function loadMetadataCache(): Promise<Map<string, IconMeta>> {
  if (!(await fileExists(CACHE_FILE))) return new Map();
  try {
    const raw = await readFile(CACHE_FILE, "utf8");
    const obj = JSON.parse(raw) as Record<string, IconMeta>;
    return new Map(Object.entries(obj));
  } catch {
    return new Map();
  }
}

export async function saveMetadataCache(
  cache: Map<string, IconMeta>,
): Promise<void> {
  const obj: Record<string, IconMeta> = {};
  for (const [k, v] of cache) obj[k] = v;
  await writeFile(CACHE_FILE, JSON.stringify(obj, null, 2));
}
