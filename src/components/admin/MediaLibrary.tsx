"use client";

import { useCallback, useEffect, useState } from "react";
import type { Media } from "@/lib/schema";
import { api, kb } from "./client";
import { EditorContext, small, UploadButton } from "./Editor";

type Item = Media & { usedIn: string[] };

export function MediaLibrary() {
  const [items, setItems] = useState<Item[]>([]);
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState("");
  const reload = useCallback(async () => setItems(await api<Item[]>("/api/admin/media/")), []);
  useEffect(() => {
    api<Item[]>("/api/admin/media/").then(setItems, (e: Error) => setMessage(e.message));
  }, []);

  const places = [...new Set(items.flatMap((i) => i.usedIn))].sort();
  const shown = items.filter((i) => !filter || (filter === "unused" ? !i.usedIn.length : i.usedIn.includes(filter)));

  async function remove(item: Item) {
    const warning = item.usedIn.length ? `This image is IN USE (${item.usedIn.join(", ")}). Those places will show no image.\n\n` : "";
    if (!window.confirm(`${warning}Delete this image permanently?`)) return;
    try {
      await api(`/api/admin/media/${item.id}/${item.usedIn.length ? "?force=1" : ""}`, { method: "DELETE" });
      await reload();
      setMessage("Image deleted.");
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  return (
    <EditorContext.Provider value={{ media: items, reloadMedia: reload, pageKeys: [] }}>
      <h1 className="mb-4 font-display text-xl font-bold">Media library</h1>
      <div className="mb-5 flex flex-wrap items-end gap-4">
        <UploadButton text="+ Upload image" onDone={() => setMessage("Uploaded.")} />
        <label className="font-semibold">Show
          <select className="input ml-2 !w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All images</option>
            <option value="unused">Not used</option>
            {places.map((p) => <option key={p} value={p}>Used in {p}</option>)}
          </select>
        </label>
      </div>
      <p role="status" className="mb-3 font-semibold">{message}</p>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {shown.map((m) => (
          <li key={m.id} className="border border-line bg-white p-3">
            <img src={`/media/${m.file}`} alt={m.alt.en} width={m.width} height={m.height} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <p className="mt-2 text-sm">{m.width} × {m.height} · {kb(m.bytes)} (was {kb(m.originalBytes)})</p>
            <p className="text-sm text-muted">{m.usedIn.length ? `Used in ${m.usedIn.join(", ")}` : "Not used"}</p>
            <form className="mt-2 space-y-2" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); try { await api(`/api/admin/media/${m.id}/`, { method: "PATCH", body: { en: f.get("en"), ms: f.get("ms") } }); await reload(); setMessage("Alt text saved."); } catch (err) { setMessage((err as Error).message); } }}>
              <label className="block text-sm font-semibold">Alt (EN)<input name="en" defaultValue={m.alt.en} className="input" /></label>
              <label className="block text-sm font-semibold">Alt (BM)<input name="ms" defaultValue={m.alt.ms} className="input" /></label>
              <div className="flex gap-2">
                <button className={small}>Save alt</button>
                <button type="button" className={`${small} text-[#b42318]`} onClick={() => remove(m)}>Delete</button>
              </div>
            </form>
          </li>
        ))}
      </ul>
    </EditorContext.Provider>
  );
}
