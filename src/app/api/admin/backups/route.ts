import { z } from "zod";
import { ok, readJson, withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { restoreContentBackup, type ContentStoreName } from "@/lib/content";
import { revalidateSite } from "@/lib/revalidate";
import { listBackups, restoreBackup, STORES, type StoreName } from "@/lib/store";

const restorable = STORES.filter((s) => s !== "sessions" && s !== "audit") as [StoreName, ...StoreName[]];
const CONTENT_STORES = new Set<string>(["settings", "sections", "pages"]);

export const GET = withAuth("users", async () => ok(Object.fromEntries(await Promise.all(restorable.map(async (s) => [s, await listBackups(s)])))));
export const POST = withAuth("users", async (req, user) => {
  const { store, file } = z.object({ store: z.enum(restorable), file: z.string().max(80) }).parse(await readJson(req));
  if (CONTENT_STORES.has(store)) {
    await restoreContentBackup(store as ContentStoreName, file);
    revalidateSite();
  } else {
    await restoreBackup(store, file);
    if (store === "media") revalidateSite();
  }
  await audit(user.id, "backup.restore", `${store} ${file}`);
  return ok(null);
});
