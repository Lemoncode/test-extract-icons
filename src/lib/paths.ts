import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, "..", "..");

export const EXPORT_DIR = path.join(ROOT, "dist", "export");
export const CACHE_DIR = path.join(EXPORT_DIR, ".cache");
export const CACHE_FILE = path.join(CACHE_DIR, "metadata.json");
export const TS_DIR = path.join(EXPORT_DIR, "ts");
export const GUIDE_FILE = path.join(TS_DIR, "guide.ts");
export const FINAL_FILE = path.join(TS_DIR, "final.ts");
export const EXISTING_FILE = path.join(
  ROOT,
  "src",
  "data",
  "existing-collection.ts",
);
