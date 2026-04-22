import * as readline from "node:readline/promises";

export type MenuChoice = "download" | "integrate" | "exit";

export async function promptMenu(): Promise<MenuChoice> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    console.log("Aspira-iconos");
    console.log("=============");
    console.log(" 1) Descargar iconos Phosphor -light (SVG + guide.ts)");
    console.log(" 2) Integrar guide con la colección existente → final.ts");
    console.log(" q) Salir");
    while (true) {
      const ans = (await rl.question("\nSelecciona [1/2/q]: "))
        .trim()
        .toLowerCase();
      if (ans === "1") return "download";
      if (ans === "2") return "integrate";
      if (ans === "q" || ans === "exit") return "exit";
      console.log("Opción no válida.");
    }
  } finally {
    rl.close();
  }
}
