import { updateStore } from "./store";

export type AuditEntry = { at: string; user: string; action: string; target: string };

export async function audit(user: string, action: string, target = "") {
  await updateStore<AuditEntry[]>("audit", [], (list) => [{ at: new Date().toISOString(), user, action, target }, ...list].slice(0, 5000));
}
