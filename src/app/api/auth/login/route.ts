import { z } from "zod";
import { fail, handleError, ok, readJson, sameOrigin } from "@/lib/api";
import { audit } from "@/lib/audit";
import { login } from "@/lib/auth";
import { setSession } from "@/lib/cookies";
import { clientIp, rateLimit } from "@/lib/ratelimit";

const Body = z.object({ email: z.string().max(120), password: z.string().max(200) });

export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return fail(403, "Cross-site requests are not accepted.");
    const body = Body.parse(await readJson(req, 4000));
    const window = 15 * 60_000;
    if (!rateLimit(`login:${clientIp(req)}`, 10, window) || !rateLimit(`login-email:${body.email.toLowerCase()}`, 8, window))
      return fail(429, "Too many sign-in attempts. Wait 15 minutes.");
    const session = await login(body.email, body.password);
    if (!session) return fail(401, "Email or password is wrong.");
    await audit(session.user.id, "login");
    const res = ok({ role: session.user.role });
    setSession(res, session.token, session.csrf);
    return res;
  } catch (e) {
    return handleError(e);
  }
}
