import { access, mkdir } from "node:fs/promises";
import { constants as fsConstants } from "node:fs";
import { CACHE_DIR, EXPORT_DIR, TS_DIR } from "./paths.js";

export async function fileExists(p: string): Promise<boolean> {
  try {
    await access(p, fsConstants.F_OK);
    return true;
  } catch {
    return false;
  }
}

export async function ensureDirs(): Promise<void> {
  await mkdir(EXPORT_DIR, { recursive: true });
  await mkdir(CACHE_DIR, { recursive: true });
  await mkdir(TS_DIR, { recursive: true });
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
