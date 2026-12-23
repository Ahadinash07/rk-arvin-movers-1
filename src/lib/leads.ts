import { randomBytes, randomUUID } from "node:crypto";
import { Lead, type LeadInput, type LeadStatus, type Touch } from "./schema";
import { purgeBackups, readStore, updateStore, writeStore, withLock } from "./store";
import { getContent } from "./content";

const DUPLICATE_WINDOW = 24 * 3600_000;
export const leadsEnabled = () => process.env.LEAD_FORM_ENABLED === "1";
export const digits = (p: string) => p.replace(/\D/g, "").replace(/^0/, "60");

export const getLeads = () => readStore<Lead[]>("leads", []);

export async function purgeExpired(list: Lead[]): Promise<Lead[]> {
  const { settings } = await getContent();
  const cutoff = Date.now() - settings.leads.retentionDays * 86400_000;
  return list.filter((l) => Date.parse(l.updatedAt) >= cutoff);
}

function browserName(ua: string) {
  if (/Edg\//.test(ua)) return "Edge";
  if (/SamsungBrowser/.test(ua)) return "Samsung";
  if (/FBAN|FBAV|Instagram/.test(ua)) return "Meta in-app";
  if (/Firefox|FxiOS/.test(ua)) return "Firefox";
  if (/Chrome|CriOS/.test(ua)) return "Chrome";
  if (/Safari/.test(ua)) return "Safari";
  return "Other";
}
const deviceName = (ua: string) => (/iPad|Tablet/.test(ua) ? "tablet" : /Mobi|Android|iPhone/.test(ua) ? "mobile" : "desktop");

/** Bounds the free-form query parameters so a crafted URL cannot bloat the store. */
export function cleanTouch(t: Touch): Touch {
  const params = Object.fromEntries(
    Object.entries(t.params)
      .filter(([k]) => /^[\w.\-[\]]{1,60}$/.test(k) && !["__proto__", "constructor", "prototype"].includes(k))
      .slice(0, 40)
      .map(([k, v]) => [k, v.slice(0, 300)]),
  );
  return { ...t, params };
}

export async function addLead(input: LeadInput, ua: string): Promise<{ lead: Lead; duplicate: boolean }> {
  const now = new Date().toISOString();
  let result!: { lead: Lead; duplicate: boolean };
  await updateStore<Lead[]>("leads", [], async (current) => {
    const list = await purgeExpired(current);
    const dup = list.find(
      (l) =>
        digits(l.phone) === digits(input.phone) &&
        l.moveDate === input.moveDate &&
        l.pickup.toLowerCase() === input.pickup.toLowerCase() &&
        l.destination.toLowerCase() === input.destination.toLowerCase() &&
        Date.now() - Date.parse(l.createdAt) < DUPLICATE_WINDOW,
    );
    if (dup) {
      const lead = { ...dup, repeatCount: dup.repeatCount + 1, updatedAt: now };
      result = { lead, duplicate: true };
      return list.map((l) => (l.id === dup.id ? lead : l));
    }
    const { website: _hp, captcha: _c, ...fields } = input;
    const lead = Lead.parse({
      ...fields,
      id: `L-${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`,
      eventId: randomUUID(),
      createdAt: now,
      updatedAt: now,
      device: deviceName(ua),
      browser: browserName(ua),
      attribution: { first: cleanTouch(input.attribution.first), last: cleanTouch(input.attribution.last) },
      status: "new",
      notes: [],
      followUp: "",
      assignedTo: "",
      repeatCount: 0,
    });
    result = { lead, duplicate: false };
    return [lead, ...list];
  });
  return result;
}

export function sourceOf(l: Lead): string {
  const p = l.attribution.last.params;
  if (p.utm_source) return p.utm_source;
  if (p.gclid || p.gbraid || p.wbraid) return "google-ads";
  if (p.fbclid) return "meta";
  if (p.msclkid) return "microsoft-ads";
  if (p.ttclid) return "tiktok";
  if (p.li_fat_id) return "linkedin";
  if (p.twclid) return "x";
  const ref = l.attribution.first.referrer;
  if (ref) {
    try {
      return new URL(ref).hostname.replace(/^www\./, "");
    } catch {
      return "referral";
    }
  }
  return "direct";
}
export const campaignOf = (l: Lead) => l.attribution.last.params.utm_campaign || l.attribution.last.params.campaignid || "(none)";

/** Business days are counted in Malaysian time regardless of the server's time zone. */
export const dayKey = (iso: string | number | Date) => new Date(new Date(iso).getTime() + 8 * 3600_000).toISOString().slice(0, 10);

export type LeadQuery = { q?: string; status?: string; source?: string; from?: string; to?: string; sort?: string; dir?: string; page?: number; size?: number };

export function filterLeads(list: Lead[], q: LeadQuery): Lead[] {
  const needle = q.q?.trim().toLowerCase();
  const out = list.filter((l) => {
    if (q.status && l.status !== q.status) return false;
    if (q.source && sourceOf(l) !== q.source) return false;
    if (q.from && dayKey(l.createdAt) < q.from) return false;
    if (q.to && dayKey(l.createdAt) > q.to) return false;
    if (needle && ![l.name, l.phone, l.email, l.pickup, l.destination, l.message, campaignOf(l)].some((v) => v.toLowerCase().includes(needle))) return false;
    return true;
  });
  const key = (["createdAt", "name", "moveDate", "status", "followUp"] as const).find((k) => k === q.sort) ?? "createdAt";
  const dir = q.dir === "asc" ? 1 : -1;
  return out.sort((a, b) => a[key].localeCompare(b[key]) * dir);
}

export function stats(list: Lead[], from?: string, to?: string) {
  const today = dayKey(Date.now());
  const weekStart = dayKey(Date.now() - 6 * 86400_000);
  const ranged = filterLeads(list, { from, to });
  const tally = (fn: (l: Lead) => string) =>
    Object.entries(ranged.reduce<Record<string, number>>((m, l) => ((m[fn(l)] = (m[fn(l)] ?? 0) + 1), m), Object.create(null))).sort((a, b) => b[1] - a[1]);
  return {
    total: ranged.length,
    today: list.filter((l) => dayKey(l.createdAt) === today).length,
    week: list.filter((l) => dayKey(l.createdAt) >= weekStart).length,
    bySource: tally(sourceOf),
    byCampaign: tally(campaignOf),
    byStatus: tally((l) => l.status),
  };
}

/** Cells starting with = + - @ tab or CR are prefixed so spreadsheets treat them as text, not formulas. */
export function csvCell(v: unknown): string {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function toCsv(list: Lead[]): string {
  const extra = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id", "gclid", "gbraid", "wbraid", "fbclid", "msclkid", "ttclid", "li_fat_id", "twclid", "campaignid", "adgroupid", "adid", "creative", "keyword", "matchtype", "network", "placement", "device"];
  const head = ["id", "createdAt", "status", "name", "phone", "email", "pickup", "destination", "moveDate", "propertyType", "lorry", "helpers", "message", "language", "page", "source", "landing", "referrer", "firstSource", "userDevice", "browser", "consent", "followUp", ...extra, "otherParams"];
  const rows = list.map((l) => {
    const p = l.attribution.last.params;
    const other = Object.entries(p).filter(([k]) => !extra.includes(k)).map(([k, v]) => `${k}=${v}`).join("&");
    return [l.id, l.createdAt, l.status, l.name, l.phone, l.email, l.pickup, l.destination, l.moveDate, l.propertyType, l.lorry, l.helpers, l.message, l.language, l.page, sourceOf(l), l.attribution.last.landing, l.attribution.first.referrer, l.attribution.first.params.utm_source ?? "", l.device, l.browser, l.consent, l.followUp, ...extra.map((k) => p[k] ?? ""), other];
  });
  return "\uFEFF" + [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
}

export type LeadPatch = { status?: LeadStatus; followUp?: string; assignedTo?: string; note?: string; name?: string; phone?: string; email?: string; pickup?: string; destination?: string; moveDate?: string; message?: string };

export async function patchLeads(ids: string[], patch: LeadPatch, by: string): Promise<number> {
  let count = 0;
  await updateStore<Lead[]>("leads", [], (list) =>
    list.map((l) => {
      if (!ids.includes(l.id)) return l;
      count++;
      const { note, ...fields } = patch;
      const now = new Date().toISOString();
      return Lead.parse({ ...l, ...fields, notes: note ? [...l.notes, { at: now, by, text: note }] : l.notes, updatedAt: now });
    }),
  );
  return count;
}

/** Permanent: also drops lead backups so erased personal data does not survive in them. */
export function deleteLeads(match: (l: Lead) => boolean): Promise<number> {
  return withLock("leads", async () => {
    const list = await getLeads();
    const keep = list.filter((l) => !match(l));
    if (keep.length !== list.length) {
      await writeStore("leads", keep, false);
      await purgeBackups("leads");
    }
    return list.length - keep.length;
  });
}
