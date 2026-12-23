import { cookie, ok, withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { endSession, SESSION_COOKIE } from "@/lib/auth";
import { clearSession } from "@/lib/cookies";

export const POST = withAuth(null, async (req, user) => {
  await endSession(cookie(req, SESSION_COOKIE)!);
  await audit(user.id, "logout");
  const res = ok(null);
  clearSession(res);
  return res;
});
