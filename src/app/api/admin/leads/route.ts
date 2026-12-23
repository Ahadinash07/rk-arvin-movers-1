import { z } from "zod";
import { fail, ok, readJson, withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { getUsers } from "@/lib/auth";
import { deleteLeads, digits, filterLeads, getLeads, patchLeads, purgeExpired, sourceOf, stats } from "@/lib/leads";
import { LEAD_STATUSES } from "@/lib/schema";

export const GET = withAuth("leads", async (req) => {
  const q = Object.fromEntries(new URL(req.url).searchParams);
  const all = await purgeExpired(await getLeads());
  const filtered = filterLeads(all, q);
  const size = Math.min(100, Math.max(5, Number(q.size) || 20));
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const page = Math.min(pages, Math.max(1, Number(q.page) || 1));
  return ok({
    items: filtered.slice((page - 1) * size, page * size).map((l) => ({ ...l, source: sourceOf(l) })),
    total: filtered.length,
    page,
    pages,
    sources: [...new Set(all.map(sourceOf))].sort(),
    stats: stats(all, q.from, q.to),
    users: (await getUsers()).filter((u) => u.role !== "editor").map((u) => ({ id: u.id, name: u.name })),
  });
});

const ids = z.array(z.string().max(60)).min(1).max(500);
const Bulk = z.discriminatedUnion("action", [
  z.object({ action: z.literal("status"), ids, status: z.enum(LEAD_STATUSES) }),
  z.object({ action: z.literal("delete"), ids }),
  z.object({ action: z.literal("erase-person"), phone: z.string().max(30), email: z.string().max(120) }),
]);

export const POST = withAuth("leads", async (req, user) => {
  const body = Bulk.parse(await readJson(req, 100_000));
  let count = 0;
  if (body.action === "status") count = await patchLeads(body.ids, { status: body.status }, user.name);
  else if (body.action === "delete") count = await deleteLeads((l) => body.ids.includes(l.id));
  else {
    const phone = body.phone.replace(/\D/g, "").length >= 8 ? digits(body.phone) : "";
    const email = body.email.trim().toLowerCase();
    if (!phone && !email) return fail(422, "Enter the person's phone number or email.");
    count = await deleteLeads((l) => (!!phone && digits(l.phone) === phone) || (!!email && l.email.toLowerCase() === email));
  }
  await audit(user.id, `leads.${body.action}`, `${count} record(s)`);
  return ok({ count });
});
