import { fail, ok, readJson, withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { getContent, getDraft } from "@/lib/content";
import { imageUsage, removeImage, updateAlt } from "@/lib/media";
import { revalidateSite } from "@/lib/revalidate";
import { L } from "@/lib/schema";

export const PATCH = withAuth("content", async (req, user, { id }) => {
  await updateAlt(id, L.parse(await readJson(req, 4000)));
  revalidateSite();
  await audit(user.id, "media.alt", id);
  return ok(null);
});

export const DELETE = withAuth("content", async (req, user, { id }) => {
  const [draft, live] = await Promise.all([getDraft(), getContent()]);
  const used = [...new Set([...(imageUsage(draft.content)[id] ?? []), ...(imageUsage(live)[id] ?? [])])];
  if (used.length && new URL(req.url).searchParams.get("force") !== "1") return fail(409, `This image is in use: ${used.join(", ")}.`, used);
  await removeImage(id);
  revalidateSite();
  await audit(user.id, "media.delete", id);
  return ok(null);
});
