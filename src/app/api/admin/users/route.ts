import { z } from "zod";
import { ok, readJson, withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { createUser, getUsers } from "@/lib/auth";
import { ROLES } from "@/lib/schema";

export const GET = withAuth("users", async () => ok((await getUsers()).map(({ passwordHash: _, ...u }) => u)));

const Body = z.object({ email: z.email(), name: z.string().min(1).max(80), role: z.enum(ROLES), password: z.string().min(12).max(200) });
export const POST = withAuth("users", async (req, user) => {
  const created = await createUser(Body.parse(await readJson(req, 4000)));
  await audit(user.id, "user.create", created.id);
  return ok({ id: created.id }, { status: 201 });
});
