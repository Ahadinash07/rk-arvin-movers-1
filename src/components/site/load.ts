import { cache } from "react";
import { cookies } from "next/headers";
import { can, sessionFromToken, SESSION_COOKIE } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { getMedia } from "@/lib/media";

/** Draft content is shown only to signed-in editors who ask for ?preview=1. */
export const load = cache(async (preview: boolean) => {
  let draft = false;
  if (preview) {
    const user = await sessionFromToken((await cookies()).get(SESSION_COOKIE)?.value);
    draft = !!user && can(user.role, "content");
  }
  const [content, media] = await Promise.all([getContent(draft ? "draft" : "published"), getMedia()]);
  return { content, media, draft };
});
