import type { IconMeta } from "./cache.js";

export const BASE_CATEGORIES = [
  "IT",
  "business",
  "Ecommerce",
  "Emojis",
] as const;

export function serializeStringLiteral(s: string): string {
  return `'${s.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
}

export function buildGuideTs(
  names: string[],
  cache: Map<string, IconMeta>,
): string {
  const observed = new Set<string>();
  for (const name of names) {
    const meta = cache.get(name);
    if (meta?.category) observed.add(meta.category);
  }

  const base = new Set<string>(BASE_CATEGORIES);
  const extras = [...observed].filter((c) => !base.has(c)).sort();
  const allCategories = [...BASE_CATEGORIES, ...extras];

  const unionLines = allCategories
    .map((c) => `  | ${serializeStringLiteral(c)}`)
    .join("\n");

  const entries = names
    .map((name) => {
      const meta = cache.get(name);
      if (!meta) return null;
      const searchTerms = meta.keywords
        .map((k) => serializeStringLiteral(k))
        .join(", ");
      const categoryLiteral = serializeStringLiteral(meta.category);
      return `  {
    name: ${serializeStringLiteral(name)},
    filename: ${serializeStringLiteral(`${name}.svg`)},
    searchTerms: [${searchTerms}],
    categories: [${categoryLiteral}],
  },`;
    })
    .filter((line): line is string => line !== null)
    .join("\n");

  return `// AUTO-GENERATED — do not edit by hand. Regenerate with \`npm start\`.

export type Category =
${unionLines};

export interface IconInfo {
  name: string;
  filename: string;
  searchTerms: string[];
  categories: Category[];
}

export const guide: IconInfo[] = [
${entries}
];
`;
}
