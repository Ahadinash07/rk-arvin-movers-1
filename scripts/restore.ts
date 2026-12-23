/** npm run restore -- <store>            lists backups
 *  npm run restore -- <store> <file>     restores one */
import "./env";
import { listBackups, restoreBackup, STORES, type StoreName } from "../src/lib/store";

const [store, file] = process.argv.slice(2) as [StoreName, string?];
if (!STORES.includes(store)) {
  console.error(`Choose a store: ${STORES.join(", ")}`);
  process.exit(1);
}
if (!file) console.log((await listBackups(store)).join("\n") || "No backups yet.");
else {
  await restoreBackup(store, file);
  console.log("Restored. Restart is not required.");
}
