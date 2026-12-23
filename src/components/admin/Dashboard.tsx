"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "./client";

type Stats = { total: number; today: number; week: number; bySource: [string, number][]; byCampaign: [string, number][]; byStatus: [string, number][] };

function Bars({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <section className="border border-line bg-white p-4">
      <h2 className="mb-3 font-display font-bold">{title}</h2>
      {rows.length === 0 && <p className="text-muted">No leads in this range.</p>}
      <ul className="space-y-2">
        {rows.slice(0, 12).map(([name, n]) => (
          <li key={name}>
            <div className="flex justify-between gap-3 text-sm"><span className="min-w-0 truncate">{name}</span><b>{n}</b></div>
            <div className="h-2 bg-paper"><div className="h-2 bg-navy" style={{ width: `${(n / max) * 100}%` }} /></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Dashboard() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<{ stats: Stats }>(`/api/admin/leads/?${new URLSearchParams({ from, to, size: "5" })}`).then((d) => setStats(d.stats), (e: Error) => setError(e.message));
  }, [from, to]);
  return (
    <>
      <h1 className="mb-4 font-display text-xl font-bold">Dashboard</h1>
      <div className="mb-5 flex flex-wrap gap-4">
        <label className="font-semibold">From<input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="font-semibold">To<input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} /></label>
      </div>
      {error && <p role="alert">{error}</p>}
      {stats && (
        <>
          <dl className="grid grid-cols-3 gap-3">
            {([["Today", stats.today], ["Last 7 days", stats.week], [from || to ? "In range" : "Total", stats.total]] as const).map(([k, v]) => (
              <div key={k} className="border-t-4 border-orange bg-white p-3"><dt className="text-sm text-muted">{k}</dt><dd className="font-display text-3xl font-extrabold">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            <Bars title="By source" rows={stats.bySource} />
            <Bars title="By campaign" rows={stats.byCampaign} />
            <Bars title="By status" rows={stats.byStatus} />
          </div>
          <Link href="/admin/leads/" className="btn btn-dark mt-6">Open all leads</Link>
        </>
      )}
    </>
  );
}
