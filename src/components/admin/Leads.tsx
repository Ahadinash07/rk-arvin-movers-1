"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { LEAD_STATUSES, type Lead } from "@/lib/schema";
import { api, when } from "./client";
import { small } from "./Editor";

type Row = Lead & { source: string };
type List = { items: Row[]; total: number; page: number; pages: number; sources: string[] };
const EMPTY = { q: "", status: "", source: "", from: "", to: "", sort: "createdAt", dir: "desc", page: "1" };

export function LeadTable() {
  const [query, setQuery] = useState(EMPTY);
  const [data, setData] = useState<List | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const params = new URLSearchParams(query).toString();
  const load = useCallback(() => api<List>(`/api/admin/leads/?${params}`).then(setData, (e: Error) => setMessage(e.message)), [params]);
  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const set = (patch: Partial<typeof EMPTY>) => {
    setQuery({ ...query, page: "1", ...patch });
    setSelected([]);
  };
  async function bulk(body: object, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    try {
      const r = await api<{ count: number }>("/api/admin/leads/", { method: "POST", body });
      setMessage(`${r.count} lead(s) updated.`);
      setSelected([]);
      await load();
    } catch (e) {
      setMessage((e as Error).message);
    }
  }
  const sort = (key: string) => set({ sort: key, dir: query.sort === key && query.dir === "desc" ? "asc" : "desc" });
  const th = (key: string, text: string) => (
    <th scope="col" className="p-2" aria-sort={query.sort === key ? (query.dir === "asc" ? "ascending" : "descending") : "none"}>
      <button type="button" className="min-h-11 font-bold underline" onClick={() => sort(key)}>{text}{query.sort === key ? (query.dir === "asc" ? " ↑" : " ↓") : ""}</button>
    </th>
  );

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto font-display text-xl font-bold">Leads</h1>
        <a className={`${small} inline-flex items-center`} href={`/api/admin/leads/export/?${params}`}>Export CSV</a>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="text-sm font-semibold">Search<input type="search" className="input" value={query.q} onChange={(e) => set({ q: e.target.value })} /></label>
        <label className="text-sm font-semibold">Status<select className="input" value={query.status} onChange={(e) => set({ status: e.target.value })}><option value="">All</option>{LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="text-sm font-semibold">Source<select className="input" value={query.source} onChange={(e) => set({ source: e.target.value })}><option value="">All</option>{data?.sources.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="text-sm font-semibold">From<input type="date" className="input" value={query.from} onChange={(e) => set({ from: e.target.value })} /></label>
        <label className="text-sm font-semibold">To<input type="date" className="input" value={query.to} onChange={(e) => set({ to: e.target.value })} /></label>
      </div>
      <p role="status" className="my-3 font-semibold">{message || (data ? `${data.total} lead(s)` : "Loading…")}</p>
      {selected.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 bg-white p-3">
          <b>{selected.length} selected</b>
          <select className="input !w-auto" value="" aria-label="Set status for selected" onChange={(e) => bulk({ action: "status", ids: selected, status: e.target.value })}><option value="">Set status…</option>{LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          <button type="button" className={`${small} text-[#b42318]`} onClick={() => bulk({ action: "delete", ids: selected }, `Permanently delete ${selected.length} lead(s)? This cannot be undone.`)}>Delete</button>
        </div>
      )}
      <div className="overflow-x-auto border border-line bg-white">
        <table className="w-full min-w-[48rem] text-left text-sm">
          <thead className="border-b-2 border-navy">
            <tr>
              <th className="p-2"><input type="checkbox" className="size-5" aria-label="Select all on this page" checked={!!data?.items.length && data.items.every((l) => selected.includes(l.id))} onChange={(e) => setSelected(e.target.checked ? (data?.items.map((l) => l.id) ?? []) : [])} /></th>
              {th("createdAt", "Received")}{th("name", "Name")}<th className="p-2">Phone</th>{th("moveDate", "Move date")}<th className="p-2">Route</th><th className="p-2">Source</th>{th("status", "Status")}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data?.items.map((l) => (
              <tr key={l.id}>
                <td className="p-2"><input type="checkbox" className="size-5" aria-label={`Select ${l.name}`} checked={selected.includes(l.id)} onChange={(e) => setSelected(e.target.checked ? [...selected, l.id] : selected.filter((x) => x !== l.id))} /></td>
                <td className="p-2">{when(l.createdAt)}</td>
                <td className="p-2"><Link href={`/admin/leads/${l.id}/`} className="link inline-flex min-h-11 items-center font-bold">{l.name}</Link></td>
                <td className="whitespace-nowrap p-2"><a href={`tel:${l.phone}`} className="link">{l.phone}</a></td>
                <td className="p-2">{l.moveDate}</td>
                <td className="max-w-56 p-2">{l.pickup} → {l.destination}</td>
                <td className="p-2">{l.source}</td>
                <td className="p-2">{l.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && (
        <div className="mt-3 flex items-center gap-3">
          <button type="button" className={small} disabled={data.page <= 1} onClick={() => setQuery({ ...query, page: String(data.page - 1) })}>Previous</button>
          <span>Page {data.page} of {data.pages}</span>
          <button type="button" className={small} disabled={data.page >= data.pages} onClick={() => setQuery({ ...query, page: String(data.page + 1) })}>Next</button>
        </div>
      )}
      <form className="mt-10 max-w-2xl border border-line bg-white p-4" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); bulk({ action: "erase-person", phone: f.get("phone"), email: f.get("email") }, "Permanently delete every record for this person, including lead backups?"); }}>
        <h2 className="font-display font-bold">Delete a person’s data (on request)</h2>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-semibold">Phone<input name="phone" className="input" /></label>
          <label className="text-sm font-semibold">Email<input name="email" type="email" className="input" /></label>
        </div>
        <button className={`${small} mt-3 text-[#b42318]`}>Delete their data</button>
      </form>
    </>
  );
}

export function LeadDetail({ id }: { id: string }) {
  const router = useRouter();
  const [data, setData] = useState<{ lead: Row; users: { id: string; name: string }[] } | null>(null);
  const [message, setMessage] = useState("");
  const [version, setVersion] = useState(0);
  useEffect(() => {
    api<{ lead: Row; users: { id: string; name: string }[] }>(`/api/admin/leads/${id}/`).then(setData, (e: Error) => setMessage(e.message));
  }, [id, version]);
  if (!data) return <p role="status">{message || "Loading…"}</p>;
  const { lead, users } = data;

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      await api(`/api/admin/leads/${id}/`, { method: "PATCH", body: Object.fromEntries(new FormData(form)) });
      setMessage("Saved.");
      setVersion((v) => v + 1);
    } catch (err) {
      setMessage((err as Error).message);
    }
  }
  const input = (name: keyof Lead, text: string, type = "text") => (
    <label className="text-sm font-semibold">{text}<input name={name} type={type} className="input" defaultValue={String(lead[name])} /></label>
  );
  const facts = (title: string, rows: [string, string][]) => (
    <section className="border border-line bg-white p-4">
      <h2 className="mb-2 font-display font-bold">{title}</h2>
      <dl className="grid grid-cols-[minmax(7rem,auto)_1fr] gap-x-4 gap-y-1 text-sm">
        {rows.map(([k, v]) => (<div key={k} className="contents"><dt className="text-muted">{k}</dt><dd className="min-w-0 break-all">{v || "—"}</dd></div>))}
      </dl>
    </section>
  );
  const { first, last } = lead.attribution;

  return (
    <>
      <Link href="/admin/leads/" className="link inline-flex min-h-11 items-center">← All leads</Link>
      <h1 className="font-display text-2xl font-bold">{lead.name}</h1>
      <p className="mb-4"><a href={`tel:${lead.phone}`} className="link">{lead.phone}</a> · <a className="link" target="_blank" rel="noopener" href={`https://wa.me/${lead.phone.replace(/\D/g, "").replace(/^0/, "60")}`}>WhatsApp</a> · received {when(lead.createdAt)}{lead.repeatCount ? ` · sent again ${lead.repeatCount} time(s)` : ""}</p>
      <p role="status" className="mb-3 font-semibold">{message}</p>
      <div className="grid gap-4 xl:grid-cols-2">
        <form onSubmit={save} key={lead.updatedAt} className="grid content-start gap-3 border border-line bg-white p-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">Status<select name="status" className="input" defaultValue={lead.status}>{LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
          {input("followUp", "Follow-up date", "date")}
          <label className="text-sm font-semibold">Assigned to<select name="assignedTo" className="input" defaultValue={lead.assignedTo}><option value="">Nobody</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></label>
          {input("name", "Name")}{input("phone", "Phone")}{input("email", "Email", "email")}{input("pickup", "Pickup")}{input("destination", "Destination")}{input("moveDate", "Moving date", "date")}
          <label className="text-sm font-semibold sm:col-span-2">Customer’s requirements<textarea name="message" rows={3} className="input" defaultValue={lead.message} /></label>
          <label className="text-sm font-semibold sm:col-span-2">Add a note<textarea name="note" rows={2} className="input" /></label>
          <button className="btn btn-dark">Save</button>
          <button
            type="button"
            className={`${small} text-[#b42318]`}
            onClick={async () => {
              if (!window.confirm("Permanently delete this lead? This cannot be undone.")) return;
              try {
                await api(`/api/admin/leads/${id}/`, { method: "DELETE" });
                router.push("/admin/leads/");
              } catch (err) {
                setMessage((err as Error).message);
              }
            }}
          >Delete lead</button>
        </form>
        <div className="space-y-4">
          <section className="border border-line bg-white p-4">
            <h2 className="mb-2 font-display font-bold">Notes</h2>
            {lead.notes.length === 0 && <p className="text-muted">No notes yet.</p>}
            <ul className="space-y-2">{lead.notes.map((n, i) => <li key={i} className="border-l-4 border-line pl-3"><p>{n.text}</p><p className="text-xs text-muted">{n.by}, {when(n.at)}</p></li>)}</ul>
          </section>
          {facts("Enquiry", [["Property", lead.propertyType], ["Lorry", lead.lorry], ["Helpers", String(lead.helpers)], ["Language", lead.language], ["Page", lead.page], ["Source", lead.source], ["Device", `${lead.device} / ${lead.browser}`], ["Consent", lead.consent]])}
          {([["Last touch", last], ["First touch", first]] as const).map(([title, t]) => <div key={title}>{facts(title, [["Time", when(t.at)], ["Landing page", t.landing], ["Referrer", t.referrer], ...Object.entries(t.params)])}</div>)}
        </div>
      </div>
    </>
  );
}
