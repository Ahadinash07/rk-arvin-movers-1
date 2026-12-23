import { ok, withAuth } from "@/lib/api";
import type { AuditEntry } from "@/lib/audit";
import { getUsers } from "@/lib/auth";
import { readStore } from "@/lib/store";

export const GET = withAuth("users", async () => {
  const names = new Map((await getUsers()).map((u) => [u.id, u.name]));
  const list = (await readStore<AuditEntry[]>("audit", [])).slice(0, 300);
  return ok(list.map((e) => ({ ...e, user: names.get(e.user) ?? e.user })));
});
