import { after } from "next/server";
import { fail, handleError, ok, readJson, sameOrigin } from "@/lib/api";
import { getContent } from "@/lib/content";
import { addLead } from "@/lib/leads";
import { notifyNewLead } from "@/lib/notify";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { LeadInput } from "@/lib/schema";

async function captchaPasses(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    return ((await res.json()) as { success: boolean }).success;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  try {
    // The website has no enquiry form, so the endpoint stays closed unless one is switched back on.
    if (process.env.LEAD_FORM_ENABLED !== "1") return fail(404, "Not available.");
    if (!sameOrigin(req)) return fail(403, "Cross-site requests are not accepted.");
    const ip = clientIp(req);
    if (!rateLimit(`lead:${ip}`, Number(process.env.LEAD_RATE_LIMIT || 8), 10 * 60_000)) return fail(429, "Too many requests.");
    const input = LeadInput.parse(await readJson(req, 40_000));
    // Honeypot: answer like a success so bots learn nothing, but store nothing.
    if (input.website) return ok({ duplicate: false, eventId: "" });
    if (!(await captchaPasses(input.captcha, ip))) return fail(400, "Verification failed. Please try again.");
    const yesterday = new Date(Date.now() - 36 * 3600_000).toISOString().slice(0, 10);
    if (input.moveDate < yesterday) return fail(422, "Choose today or a later date.", [{ path: "moveDate", message: "past" }]);
    const { lead, duplicate } = await addLead(input, req.headers.get("user-agent") ?? "");
    if (!duplicate) {
      const { settings } = await getContent();
      const ua = req.headers.get("user-agent") ?? "";
      after(() => notifyNewLead(lead, settings, ip, ua));
    }
    return ok({ duplicate, eventId: duplicate ? "" : lead.eventId }, { status: duplicate ? 200 : 201 });
  } catch (e) {
    return handleError(e);
  }
}
