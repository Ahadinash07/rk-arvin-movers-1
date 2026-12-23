import { z } from "zod";
import { fail, ok, readJson, withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { getUsers } from "@/lib/auth";
import { deleteLeads, getLeads, patchLeads, sourceOf } from "@/lib/leads";
import { LEAD_STATUSES } from "@/lib/schema";

export const GET = withAuth("leads", async (_req, _user, { id }) => {
  const lead = (await getLeads()).find((l) => l.id === id);
  if (!lead) return fail(404, "Lead not found.");
  const users = (await getUsers()).filter((u) => u.role !== "editor").map((u) => ({ id: u.id, name: u.name }));
  return ok({ lead: { ...lead, source: sourceOf(lead) }, users });
});

const Patch = z
  .object({
    status: z.enum(LEAD_STATUSES),
    followUp: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
    assignedTo: z.string().max(60),
    note: z.string().trim().max(1000),
    name: z.string().trim().min(1).max(100),
    phone: z.string().trim().min(8).max(30),
    email: z.union([z.literal(""), z.email()]),
    pickup: z.string().max(200),
    destination: z.string().max(200),
    moveDate: z.string().max(20),
    message: z.string().max(1500),
  })
  .partial()
  .strict();

export const PATCH = withAuth("leads", async (req, user, { id }) => {
  const count = await patchLeads([id], Patch.parse(await readJson(req, 20_000)), user.name);
  if (!count) return fail(404, "Lead not found.");
  await audit(user.id, "lead.update", id);
  return ok(null);
});

export const DELETE = withAuth("leads", async (_req, user, { id }) => {
  if (!(await deleteLeads((l) => l.id === id))) return fail(404, "Lead not found.");
  await audit(user.id, "lead.delete", id);
  return ok(null);
});
