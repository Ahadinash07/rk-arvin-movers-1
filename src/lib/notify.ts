/** Fire-and-forget side effects of a new lead. Failures are logged without personal data. */
import { createHash } from "node:crypto";
import nodemailer from "nodemailer";
import type { Lead, Settings } from "./schema";
import { digits, sourceOf } from "./leads";

const env = process.env;
const sha = (v: string) => createHash("sha256").update(v.trim().toLowerCase()).digest("hex");

async function email(lead: Lead) {
  if (!env.SMTP_HOST || !env.NOTIFY_EMAIL) return;
  const port = Number(env.SMTP_PORT || 587);
  await nodemailer
    .createTransport({ host: env.SMTP_HOST, port, secure: port === 465, auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined, connectionTimeout: 8000 })
    .sendMail({
      from: env.SMTP_FROM || env.SMTP_USER,
      to: env.NOTIFY_EMAIL,
      subject: `New moving enquiry ${lead.id}`,
      text: [`Name: ${lead.name}`, `Phone: ${lead.phone}`, `From: ${lead.pickup}`, `To: ${lead.destination}`, `Date: ${lead.moveDate}`, `Property: ${lead.propertyType}`, `Lorry: ${lead.lorry}`, `Helpers: ${lead.helpers}`, `Notes: ${lead.message}`, `Source: ${sourceOf(lead)}`].join("\n"),
    });
}

async function webhook(lead: Lead) {
  if (!env.LEAD_WEBHOOK_URL) return;
  const res = await fetch(env.LEAD_WEBHOOK_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(lead), signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`webhook ${res.status}`);
}

async function metaCapi(lead: Lead, settings: Settings, ip: string, ua: string) {
  const pixel = settings.tracking.metaPixelId;
  if (!env.META_CAPI_TOKEN || !pixel || lead.consent !== "granted") return;
  const fbclid = lead.attribution.last.params.fbclid;
  const res = await fetch(`https://graph.facebook.com/${env.META_API_VERSION || "v23.0"}/${pixel}/events`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${env.META_CAPI_TOKEN}` },
    body: JSON.stringify({
      data: [
        {
          event_name: "Lead",
          event_time: Math.floor(Date.now() / 1000),
          event_id: lead.eventId,
          action_source: "website",
          event_source_url: env.SITE_URL ? new URL(lead.page, env.SITE_URL).href : undefined,
          user_data: {
            ph: [sha(digits(lead.phone))],
            em: lead.email ? [sha(lead.email)] : undefined,
            client_user_agent: ua,
            client_ip_address: ip === "local" ? undefined : ip,
            fbc: fbclid ? `fb.1.${Date.parse(lead.createdAt)}.${fbclid}` : undefined,
          },
        },
      ],
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`capi ${res.status}`);
}

export async function notifyNewLead(lead: Lead, settings: Settings, ip: string, ua: string) {
  const results = await Promise.allSettled([email(lead), webhook(lead), metaCapi(lead, settings, ip, ua)]);
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`lead notification failed: ${["email", "webhook", "meta"][i]} for ${lead.id}`);
  });
}
