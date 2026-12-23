import { fail, ok, withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { getDraft, getContent } from "@/lib/content";
import { addImage, getMedia, imageUsage, MAX_UPLOAD_BYTES } from "@/lib/media";

export const GET = withAuth("content", async () => {
  const [items, draft, live] = await Promise.all([getMedia(), getDraft(), getContent()]);
  const a = imageUsage(draft.content);
  const b = imageUsage(live);
  return ok(items.map((m) => ({ ...m, usedIn: [...new Set([...(a[m.id] ?? []), ...(b[m.id] ?? [])])] })));
});

export const POST = withAuth("content", async (req, user) => {
  if (Number(req.headers.get("content-length") || 0) > MAX_UPLOAD_BYTES + 100_000) return fail(413, "The file is larger than 10 MB.");
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return fail(400, "Choose an image to upload.");
  const item = await addImage(Buffer.from(await file.arrayBuffer()), {
    en: String(form.get("altEn") ?? "").slice(0, 300),
    ms: String(form.get("altMs") ?? "").slice(0, 300),
  });
  await audit(user.id, "media.upload", item.id);
  return ok(item, { status: 201 });
});
