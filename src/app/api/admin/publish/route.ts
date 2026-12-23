import { ok, withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { publish } from "@/lib/content";

export const POST = withAuth("content", async (_req, user) => {
  await publish(user.name);
  await audit(user.id, "content.publish");
  return ok(null);
});
