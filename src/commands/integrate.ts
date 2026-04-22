import { readFile, writeFile } from "node:fs/promises";
import { ensureDirs, fileExists } from "../lib/fs-helpers.js";
import {
  EXISTING_FILE,
  FINAL_FILE,
  GUIDE_FILE,
} from "../lib/paths.js";
import { BASE_CATEGORIES, serializeStringLiteral } from "../lib/guide.js";

function extractArrayBody(
  text: string,
  constName: string,
  sourceLabel: string,
): string {
  const re = new RegExp(
    `export const ${constName}: IconInfo\\[\\] = \\[\\n([\\s\\S]*?)\\n\\];`,
  );
  const match = re.exec(text);
  if (!match) {
    throw new Error(
      `No se encontró 'export const ${constName}: IconInfo[] = [...]' en ${sourceLabel}`,
    );
  }
  return match[1];
}

function extractCategories(text: string): string[] {
  const re = /categories:\s*\[([^\]]+)\]/g;
  const out = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    for (const raw of m[1].split(",")) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const stripped = trimmed.replace(/^['"`]/, "").replace(/['"`]$/, "");
      if (stripped) out.add(stripped);
    }
  }
  return [...out];
}

function countEntries(body: string): number {
  const matches = body.match(/^\s{2}\{$/gm);
  return matches ? matches.length : 0;
}

function buildCategoryUnion(all: string[]): string {
  const base = new Set<string>(BASE_CATEGORIES);
  const extras = all.filter((c) => !base.has(c)).sort();
  const ordered = [...BASE_CATEGORIES, ...extras];
  return ordered.map((c) => `  | ${serializeStringLiteral(c)}`).join("\n");
}

export async function runIntegrate(): Promise<void> {
  if (!(await fileExists(GUIDE_FILE))) {
    throw new Error(
      `No existe ${GUIDE_FILE}. Ejecuta primero la opción 1 para generar guide.ts.`,
    );
  }
  if (!(await fileExists(EXISTING_FILE))) {
    throw new Error(`No existe ${EXISTING_FILE}.`);
  }

  const [existingText, guideText] = await Promise.all([
    readFile(EXISTING_FILE, "utf8"),
    readFile(GUIDE_FILE, "utf8"),
  ]);

  const existingBody = extractArrayBody(
    existingText,
    "iconCollection",
    "existing-collection.ts",
  );
  const guideBody = extractArrayBody(guideText, "guide", "guide.ts");

  const allCategories = [
    ...extractCategories(existingText),
    ...extractCategories(guideText),
  ];
  const unionLines = buildCategoryUnion(allCategories);

  const existingCount = countEntries(existingBody);
  const guideCount = countEntries(guideBody);

  const output = `// AUTO-GENERATED — colección existente + guide.ts fusionados. Regenerado con \`npm start\` opción 2.

export type Category =
${unionLines};

export interface IconInfo {
  name: string;
  filename: string;
  searchTerms: string[];
  categories: Category[];
}

export const iconCollection: IconInfo[] = [
${existingBody}
${guideBody}
];
`;

  await ensureDirs();
  await writeFile(FINAL_FILE, output);

  console.log(
    `Integrated ${existingCount} existing + ${guideCount} new → ${FINAL_FILE}`,
  );
}
