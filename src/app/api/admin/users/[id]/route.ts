import { z } from "zod";
import { fail, ok, readJson, withAuth } from "@/lib/api";
import { audit } from "@/lib/audit";
import { endUserSessions, hashPassword } from "@/lib/auth";
import { ROLES, type User } from "@/lib/schema";
import { updateStore } from "@/lib/store";

const Body = z.object({ role: z.enum(ROLES), password: z.string().min(12).max(200) }).partial();

export const PATCH = withAuth("users", async (req, user, { id }) => {
  const body = Body.parse(await readJson(req, 4000));
  if (id === user.id && body.role && body.role !== "admin") return fail(400, "You cannot remove your own admin role.");
  const passwordHash = body.password ? await hashPassword(body.password) : undefined;
  await updateStore<User[]>("users", [], (list) => {
    if (!list.some((u) => u.id === id)) throw new Error("User not found.");
    return list.map((u) => (u.id === id ? { ...u, role: body.role ?? u.role, passwordHash: passwordHash ?? u.passwordHash } : u));
  });
  await endUserSessions(id);
  await audit(user.id, "user.update", id);
  return ok(null);
});

export const DELETE = withAuth("users", async (_req, user, { id }) => {
  if (id === user.id) return fail(400, "You cannot delete your own account.");
  await updateStore<User[]>("users", [], (list) => list.filter((u) => u.id !== id));
  await endUserSessions(id);
  await audit(user.id, "user.delete", id);
  return ok(null);
});
