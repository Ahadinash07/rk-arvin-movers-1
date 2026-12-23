import { z } from "zod";
import { ok, readJson, withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { listVersions, rollback } from "@/lib/content";
import { revalidateSite } from "@/lib/revalidate";

export const GET = withAuth("content", async () => ok(await listVersions()));
export const POST = withAuth("content", async (req, user) => {
  const { id } = z.object({ id: z.string().max(40) }).parse(await readJson(req));
  await rollback(id, user.name);
  revalidateSite();
  await audit(user.id, "content.rollback", id);
  return ok(null);
});
