"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ROLES } from "@/lib/schema";
import { api, when } from "./client";
import { small } from "./Editor";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form className="w-full max-w-sm space-y-4 bg-white p-6" onSubmit={async (e) => {
      e.preventDefault();
      setBusy(true);
      setError("");
      try {
        await api("/api/auth/login/", { method: "POST", body: Object.fromEntries(new FormData(e.currentTarget)) });
        router.push("/admin/");
        router.refresh();
      } catch (err) {
        setError((err as Error).message);
        setBusy(false);
      }
    }}>
      <img src="/brand/logo-header.svg" alt="RK Arvin Movers" width={202} height={48} className="h-12 w-auto" />
      <h1 className="font-display text-xl font-bold">Sign in</h1>
      <label className="field"><span>Email</span><input name="email" type="email" autoComplete="username" required className="input" /></label>
      <label className="field"><span>Password</span><input name="password" type="password" autoComplete="current-password" required className="input" /></label>
      <p role="alert" className="font-semibold text-[#b42318]">{error}</p>
      <button className="btn btn-dark w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

export function History() {
  const [list, setList] = useState<{ id: string; at: string; by: string }[]>([]);
  const [message, setMessage] = useState("");
  const load = useCallback(() => api<typeof list>("/api/admin/versions/").then(setList, (e: Error) => setMessage(e.message)), []);
  useEffect(() => void load(), [load]);
  return (
    <>
      <h1 className="mb-2 font-display text-xl font-bold">Version history</h1>
      <p className="mb-4 text-muted">The last 20 published versions. Restoring one makes it live and replaces the current draft.</p>
      <p role="status" className="mb-3 font-semibold">{message}</p>
      {!list.length && <p>No versions yet. They appear after the first publish.</p>}
      <ul className="max-w-2xl divide-y divide-line border border-line bg-white">
        {list.map((v, i) => (
          <li key={v.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
            <span>{when(v.at)} · {v.by}{i === 0 ? " · live" : ""}</span>
            {i > 0 && <button type="button" className={small} onClick={async () => { if (!window.confirm("Make this version live?")) return; try { await api("/api/admin/versions/", { method: "POST", body: { id: v.id } }); setMessage("Version restored and live."); await load(); } catch (e) { setMessage((e as Error).message); } }}>Restore</button>}
          </li>
        ))}
      </ul>
    </>
  );
}

type UserRow = { id: string; email: string; name: string; role: string };
export function Users({ leadsEnabled = true }: { leadsEnabled?: boolean }) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [backups, setBackups] = useState<Record<string, string[]>>({});
  const [log, setLog] = useState<{ at: string; user: string; action: string; target: string }[]>([]);
  const [message, setMessage] = useState("");
  const roleOptions = leadsEnabled ? ROLES : ROLES.filter((r) => r !== "sales");
  const load = useCallback(
    () =>
      Promise.all([api<UserRow[]>("/api/admin/users/"), api<Record<string, string[]>>("/api/admin/backups/"), api<typeof log>("/api/admin/audit/")]).then(
        ([u, b, a]) => {
          setUsers(u);
          setBackups(b);
          setLog(a);
        },
        (e: Error) => setMessage(e.message),
      ),
    [],
  );
  useEffect(() => void load(), [load]);
  const run = async (fn: () => Promise<unknown>, done: string) => {
    try {
      await fn();
      setMessage(done);
      await load();
    } catch (e) {
      setMessage((e as Error).message);
    }
  };
  return (
    <>
      <h1 className="mb-3 font-display text-xl font-bold">Users, backups and activity</h1>
      <p role="status" className="mb-3 font-semibold">{message}</p>
      <ul className="max-w-3xl divide-y divide-line border border-line bg-white">
        {users.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-3 p-3">
            <span className="mr-auto min-w-0 break-all"><b>{u.name}</b> {u.email}</span>
            <select aria-label={`Role for ${u.name}`} className="input !w-auto" value={u.role} onChange={(e) => run(() => api(`/api/admin/users/${u.id}/`, { method: "PATCH", body: { role: e.target.value } }), "Role updated.")}>{(u.role === "sales" ? ROLES : roleOptions).map((r) => <option key={r}>{r}</option>)}</select>
            <button type="button" className={small} onClick={() => { const password = window.prompt("New password (12+ characters)"); if (password) run(() => api(`/api/admin/users/${u.id}/`, { method: "PATCH", body: { password } }), "Password changed."); }}>Reset password</button>
            <button type="button" className={`${small} text-[#b42318]`} onClick={() => window.confirm(`Delete ${u.email}?`) && run(() => api(`/api/admin/users/${u.id}/`, { method: "DELETE" }), "User deleted.")}>Delete</button>
          </li>
        ))}
      </ul>
      <form className="mt-4 grid max-w-3xl gap-3 border border-line bg-white p-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; run(async () => { await api("/api/admin/users/", { method: "POST", body: Object.fromEntries(new FormData(form)) }); form.reset(); }, "User created."); }}>
        <h2 className="font-display font-bold sm:col-span-2">Add a user</h2>
        <label className="text-sm font-semibold">Name<input name="name" required className="input" /></label>
        <label className="text-sm font-semibold">Email<input name="email" type="email" required className="input" autoComplete="off" /></label>
        <label className="text-sm font-semibold">Password (12+)<input name="password" type="password" minLength={12} required className="input" autoComplete="new-password" /></label>
        <label className="text-sm font-semibold">Role<select name="role" className="input" defaultValue={leadsEnabled ? "sales" : "editor"}>{roleOptions.map((r) => <option key={r}>{r}</option>)}</select></label>
        <button className="btn btn-dark sm:col-span-2 sm:justify-self-start">Create user</button>
      </form>
      <h2 className="mb-2 mt-8 font-display font-bold">Backups</h2>
      <div className="grid max-w-3xl gap-2">
        {Object.entries(backups).filter(([store, files]) => leadsEnabled || store !== "leads" || files.length > 0).map(([store, files]) => (
          <details key={store} className="border border-line bg-white">
            <summary className="min-h-11 cursor-pointer p-3 font-semibold">{store} ({files.length})</summary>
            <ul className="max-h-60 divide-y divide-line overflow-y-auto px-3">
              {files.map((f) => <li key={f} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"><span className="break-all">{f.replace(".json", "")}</span><button type="button" className={small} onClick={() => window.confirm(`Replace the current ${store} data with this backup?`) && run(() => api("/api/admin/backups/", { method: "POST", body: { store, file: f } }), "Backup restored.")}>Restore</button></li>)}
            </ul>
          </details>
        ))}
      </div>
      <h2 className="mb-2 mt-8 font-display font-bold">Activity log</h2>
      <div className="max-h-96 max-w-3xl overflow-auto border border-line bg-white">
        <ul className="divide-y divide-line text-sm">{log.map((e, i) => <li key={i} className="p-2">{when(e.at)} · <b>{e.user}</b> · {e.action} {e.target}</li>)}</ul>
      </div>
    </>
  );
}
