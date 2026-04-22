import { writeFile } from "node:fs/promises";
import path from "node:path";
import { EXPORT_DIR, GUIDE_FILE } from "../lib/paths.js";
import { ensureDirs, fileExists, sleep } from "../lib/fs-helpers.js";
import { fetchLightIconNames } from "../lib/iconify.js";
import { fetchIcon } from "../lib/yesicon.js";
import {
  loadMetadataCache,
  saveMetadataCache,
  type IconMeta,
} from "../lib/cache.js";
import { buildSvg } from "../lib/svg.js";
import { buildGuideTs } from "../lib/guide.js";

const CONCURRENCY = 1;
const DELAY_MS = 300;

async function processOne(
  name: string,
  cache: Map<string, IconMeta>,
): Promise<IconMeta> {
  const svgPath = path.join(EXPORT_DIR, `${name}.svg`);
  const cached = cache.get(name);
  const svgExists = await fileExists(svgPath);
  if (cached && svgExists) return cached;

  const data = await fetchIcon(name);
  const width = data.iconData?.width ?? 256;
  const height = data.iconData?.height ?? 256;
  const body = data.iconData?.body ?? "";
  if (!body) throw new Error(`Empty iconData.body for ${name}`);

  await writeFile(svgPath, buildSvg(width, height, body));

  const meta: IconMeta = {
    category: data.category ?? "Uncategorized",
    keywords: Array.isArray(data.keywords) ? data.keywords : [],
  };
  cache.set(name, meta);
  return meta;
}

async function downloadAll(
  names: string[],
  cache: Map<string, IconMeta>,
): Promise<Map<string, IconMeta>> {
  let idx = 0;
  let completed = 0;
  const total = names.length;

  async function worker(): Promise<void> {
    while (true) {
      const myIdx = idx++;
      if (myIdx >= total) return;
      const name = names[myIdx];
      try {
        await processOne(name, cache);
      } catch (err) {
        console.error(
          `\n[!] ${name}: ${err instanceof Error ? err.message : String(err)}`,
        );
        throw err;
      }
      completed++;
      await saveMetadataCache(cache);
      if (completed % 25 === 0 || completed === total) {
        console.log(`[${completed}/${total}] ${name}`);
      }
      if (DELAY_MS > 0) await sleep(DELAY_MS);
    }
  }

  const workers = Array.from({ length: CONCURRENCY }, () => worker());
  try {
    await Promise.all(workers);
  } finally {
    await saveMetadataCache(cache);
  }
  return cache;
}

export async function runDownload(): Promise<void> {
  console.log("Fetching Phosphor icon list...");
  const names = await fetchLightIconNames();
  console.log(`Found ${names.length} -light icons`);

  await ensureDirs();
  const cache = await loadMetadataCache();
  console.log(`Cache has ${cache.size} known entries`);

  console.log(
    `Downloading icons (concurrency=${CONCURRENCY}, delay=${DELAY_MS}ms)...`,
  );
  const results = await downloadAll(names, cache);

  console.log("Writing guide.ts...");
  await writeFile(GUIDE_FILE, buildGuideTs(names, results));

  console.log(`\nDone. ${names.length} icons under ${EXPORT_DIR}`);
  console.log(`Guide: ${GUIDE_FILE}`);
}
