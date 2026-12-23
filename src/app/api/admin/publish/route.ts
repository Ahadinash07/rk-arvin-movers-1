import { ok, withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { publish } from "@/lib/content";
import { revalidateSite } from "@/lib/revalidate";

export const POST = withAuth("content", async (_req, user) => {
  await publish(user.name);
  revalidateSite();
  await audit(user.id, "content.publish");
  return ok(null);
});
