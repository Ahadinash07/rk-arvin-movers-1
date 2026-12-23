import { z } from "zod";
import { ok, readJson, withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { getDraft, saveDraft } from "@/lib/content";

export const GET = withAuth("content", async () => ok(await getDraft()));

const Body = z.object({ content: z.unknown(), revision: z.number().int() });
export const PUT = withAuth("content", async (req, user) => {
  const body = Body.parse(await readJson(req));
  const revision = await saveDraft(body.content, body.revision);
  await audit(user.id, "content.save");
  return ok({ revision });
});
