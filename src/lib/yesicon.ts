import { browserFetch } from "./http.js";
import { sleep } from "./fs-helpers.js";

const RETRY_ATTEMPTS = 5;
const RATE_LIMIT_BASE_MS = 2000;

export interface YesiconResponse {
  iconData?: { width?: number; height?: number; body?: string };
  category?: string;
  keywords?: string[];
}

const ICON_URL = (name: string) =>
  `https://yesicon.app/api/icon/ph:${name}?locale=en`;

export async function fetchIcon(name: string): Promise<YesiconResponse> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= RETRY_ATTEMPTS; attempt++) {
    try {
      const res = await browserFetch(ICON_URL(name));
      if (res.status === 403) {
        throw new Error(
          `yesicon returned 403 for ${name} — browser headers may no longer be sufficient`,
        );
      }
      if (!res.ok) {
        if (res.status === 429 || res.status >= 500) {
          const wait = RATE_LIMIT_BASE_MS * Math.pow(2, attempt);
          console.log(
            `  ${res.status} on ${name}, backing off ${wait}ms (attempt ${attempt + 1}/${RETRY_ATTEMPTS + 1})`,
          );
          lastErr = new Error(`yesicon ${res.status} for ${name}`);
          await sleep(wait);
          continue;
        }
        throw new Error(`yesicon ${res.status} for ${name}`);
      }
      return (await res.json()) as YesiconResponse;
    } catch (err) {
      lastErr = err;
      if (err instanceof Error && err.message.includes("403")) {
        throw err;
      }
      await sleep(RATE_LIMIT_BASE_MS * Math.pow(2, attempt));
    }
  }
  throw lastErr instanceof Error
    ? lastErr
    : new Error(`Failed to fetch ${name}`);
}
