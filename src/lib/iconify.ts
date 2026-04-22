import { browserFetch } from "./http.js";

const COLLECTION_URL = "https://api.iconify.design/collection?prefix=ph";

interface CollectionResponse {
  uncategorized?: string[];
}

export async function fetchLightIconNames(): Promise<string[]> {
  const res = await browserFetch(COLLECTION_URL);
  if (!res.ok) {
    throw new Error(`Iconify collection returned ${res.status}`);
  }
  const data = (await res.json()) as CollectionResponse;
  const names = (data.uncategorized ?? []).filter((n) => n.endsWith("-light"));
  if (names.length < 1000) {
    throw new Error(
      `Unexpected -light icon count: ${names.length} (expected ~1512)`,
    );
  }
  return names;
}
