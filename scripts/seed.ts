/** Writes seed content and images into DATA_DIR. Never overwrites existing files unless --force is given. */
import "./env";
import { seedContent } from "../seed/content";
import { seedMedia } from "../src/lib/media";
import { Content } from "../src/lib/schema";
import { readStore, writeStore } from "../src/lib/store";

const force = process.argv.includes("--force");
const content = Content.parse(seedContent);
for (const name of ["settings", "sections", "pages"] as const) {
  if (!force && (await readStore(name, null))) {
    console.log(`${name}: kept`);
    continue;
  }
  await writeStore(name, { draft: content[name], published: content[name], revision: 0 });
  console.log(`${name}: written`);
}
if (force || !(await readStore("media", null))) {
  await writeStore("media", await seedMedia());
  console.log("media: written");
} else console.log("media: kept");
