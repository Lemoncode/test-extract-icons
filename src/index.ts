import { promptMenu } from "./lib/menu.js";
import { runDownload } from "./commands/download.js";
import { runIntegrate } from "./commands/integrate.js";

const main = async (): Promise<void> => {
  const choice = await promptMenu();
  if (choice === "exit") return;
  if (choice === "download") await runDownload();
  else if (choice === "integrate") await runIntegrate();
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
