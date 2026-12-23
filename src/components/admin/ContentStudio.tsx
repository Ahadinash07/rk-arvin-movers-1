"use client";

import { useCallback, useEffect, useState } from "react";
import { SECTION_TYPES, type Content, type Media, type Page, type Section, type SectionType, type Settings } from "@/lib/schema";
import { api } from "./client";
import { Editor, EditorContext, ItemTools, label, move, small } from "./Editor";

type Draft = { content: Content; revision: number; unpublished: boolean };

const emptyL = { en: "", ms: "" };
const img = { desktop: "", mobile: "" };
const base = { eyebrow: emptyL, heading: emptyL };
const NEW_SECTION: Record<SectionType, unknown> = {
  hero: { heading: emptyL, text: emptyL, note: emptyL, image: img },
  about: { ...base, paragraphs: [], image: img, linkLabel: emptyL },
  services: { ...base, items: [] },
  fleet: { ...base, items: [], note: emptyL },
  why: { ...base, text: emptyL, lead: emptyL, points: [], image: img },
  areas: { ...base, text: emptyL, locations: [], ctaLabel: emptyL },
  steps: { ...base, items: [] },
  gallery: { ...base, items: [] },
  testimonials: { ...base, items: [] },
  faq: { ...base, items: [] },
  cta: { heading: emptyL, text: emptyL },
};
const uid = (p: string) => `${p}-${Date.now().toString(36)}`;
const SETTINGS_TABS: (keyof Settings)[] = ["brand", "contact", "theme", "nav", "footerLinks", "ui", "seo", "tracking", "leads"];

export function ContentStudio({ mode, leadsEnabled = true }: { mode: "sections" | "pages" | "settings"; leadsEnabled?: boolean }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [media, setMedia] = useState<Media[]>([]);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState("");
  const [tab, setTab] = useState<keyof Settings>("brand");

  const reloadMedia = useCallback(async () => setMedia(await api<Media[]>("/api/admin/media/")), []);
  const reload = useCallback(async () => {
    setDraft(await api<Draft>("/api/admin/content/"));
    setDirty(false);
  }, []);
  useEffect(() => {
    api<Draft>("/api/admin/content/").then(setDraft, (e: Error) => setMessage(e.message));
    api<Media[]>("/api/admin/media/").then(setMedia, (e: Error) => setMessage(e.message));
  }, []);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => dirty && e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (!draft) return <p role="status">{message || "Loading…"}</p>;
  const { content } = draft;
  const change = (patch: Partial<Content>) => {
    setDraft({ ...draft, content: { ...content, ...patch } });
    setDirty(true);
    setMessage("");
  };

  async function save(): Promise<boolean> {
    setBusy(true);
    try {
      await api("/api/admin/content/", { method: "PUT", body: { content, revision: draft!.revision } });
      await reload();
      setMessage("Draft saved. Preview it, then publish.");
      return true;
    } catch (e) {
      setMessage((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function publish() {
    if (dirty && !(await save())) return;
    setBusy(true);
    try {
      await api("/api/admin/publish/", { method: "POST" });
      await reload();
      setMessage("Published. The website is updated.");
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const pageKeys = content.pages.map((p) => ({ key: p.key, name: p.name.en || p.key }));
  const sections = content.sections;
  const setSections = (next: Section[]) => change({ sections: next });
  const setPages = (next: Page[]) => change({ pages: next });
  const current = content.pages.find((p) => p.key === open);

  return (
    <EditorContext.Provider value={{ media, reloadMedia, pageKeys }}>
      <div className="sticky top-0 z-20 -mx-4 mb-5 flex flex-wrap items-center gap-2 border-b border-line bg-paper px-4 py-3 md:-mx-8 md:px-8">
        <h1 className="mr-auto font-display text-xl font-bold">{mode === "sections" ? "Home sections" : mode === "pages" ? "Pages" : "Site settings"}</h1>
        <button type="button" className={small} disabled={!dirty || busy} onClick={save}>Save draft</button>
        <button
          type="button"
          className={small}
          disabled={busy}
          onClick={async () => {
            const url = current && current.kind !== "home" ? `/${current.slug.en}/?preview=1` : "/?preview=1";
            if (!dirty) {
              window.open(url, "_blank");
              return;
            }
            const win = window.open("about:blank", "_blank");
            if (await save()) {
              if (win) win.location.href = url;
              else setMessage(`Draft saved. Preview ready at ${url}`);
            } else {
              win?.close();
            }
          }}
        >Preview</button>
        <button type="button" className="btn btn-primary !min-h-11" disabled={busy || (!dirty && !draft.unpublished)} onClick={publish}>Publish</button>
        <p role="status" aria-live="polite" className="w-full text-sm font-semibold">{message || (dirty ? "Unsaved changes." : draft.unpublished ? "Saved draft not yet published." : "Everything is published.")}</p>
      </div>

      {mode === "sections" && (
        <>
          <ul className="space-y-3">
            {sections.map((s, i) => (
              <li key={s.id} className="rounded-[4px] border border-line bg-white" data-section={s.id}>
                <div className="flex flex-wrap items-center gap-2 p-3">
                  <button type="button" className="mr-auto min-h-11 min-w-0 text-left font-display font-bold" aria-expanded={open === s.id} onClick={() => setOpen(open === s.id ? "" : s.id)}>
                    {open === s.id ? "▾" : "▸"} {label(s.type)} <span className="font-body text-sm font-normal text-muted">{s.visible ? "" : "(hidden)"}</span>
                  </button>
                  <button type="button" className={small} aria-pressed={s.visible} onClick={() => setSections(sections.map((x) => (x.id === s.id ? { ...x, visible: !x.visible } : x)))}>{s.visible ? "Hide" : "Show"}</button>
                  <ItemTools index={i} count={sections.length} onMove={(to) => setSections(move(sections, i, to))} onCopy={() => setSections([...sections.slice(0, i + 1), { ...structuredClone(s), id: uid(s.type) }, ...sections.slice(i + 1)])} onDelete={() => setSections(sections.filter((x) => x.id !== s.id))} />
                </div>
                {open === s.id && (
                  <div className="border-t border-line p-3 md:p-5">
                    {(s.type === "gallery" || s.type === "testimonials") && <p className="mb-4 bg-paper p-3 text-sm">{s.type === "gallery" ? "Add an item, then upload a photo. The gallery appears on the website only when it is shown and has at least one photo." : "Add genuine customer words only. The section stays hidden on the website while it is empty."}</p>}
                    <Editor name="data" scope={s.type} value={s.data} onChange={(data) => setSections(sections.map((x) => (x.id === s.id ? ({ ...x, data } as Section) : x)))} />
                  </div>
                )}
              </li>
            ))}
          </ul>
          <label className="mt-5 flex max-w-sm flex-col gap-1 font-semibold">
            Add a section
            <select className="input" value="" onChange={(e) => { const type = e.target.value as SectionType; const id = uid(type); setSections([...sections, { id, type, visible: false, data: structuredClone(NEW_SECTION[type]) } as Section]); setOpen(id); }}>
              <option value="">Choose a type…</option>
              {SECTION_TYPES.map((t) => <option key={t} value={t}>{label(t)}</option>)}
            </select>
          </label>
        </>
      )}

      {mode === "pages" && (
        <div className="grid gap-6 xl:grid-cols-[20rem_1fr]">
          <div>
            <button type="button" className={`${small} mb-3`} onClick={() => { const key = uid("page"); setPages([...content.pages, { key, kind: "landing", visible: false, slug: { en: key, ms: `${key}-bm` }, name: { en: "New page", ms: "Halaman baharu" }, seo: { title: emptyL, description: emptyL, noindex: false }, heading: emptyL, intro: emptyL, image: img, vehicle: "", blocks: [], faqs: [], related: [] }]); setOpen(key); }}>+ New page</button>
            <ul className="max-h-[70vh] divide-y divide-line overflow-y-auto border border-line bg-white">
              {content.pages.map((p) => (
                <li key={p.key}>
                  <button type="button" onClick={() => setOpen(p.key)} className={`block min-h-11 w-full px-3 py-2 text-left ${open === p.key ? "bg-navy text-white" : ""}`}>
                    <span className="font-semibold">{p.name.en}</span> <span className="text-sm opacity-70">/{p.slug.en}{p.visible ? "" : " (hidden)"}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {current ? (
            <div key={current.key} className="min-w-0 space-y-4 rounded-[4px] border border-line bg-white p-3 md:p-5">
              <div className="flex flex-wrap gap-2">
                <button type="button" className={small} onClick={() => { const i = content.pages.indexOf(current); if (i > 0) setPages(move(content.pages, i, i - 1)); }}>Move up</button>
                <button type="button" className={small} onClick={() => { const i = content.pages.indexOf(current); if (i < content.pages.length - 1) setPages(move(content.pages, i, i + 1)); }}>Move down</button>
                <button type="button" className={small} onClick={() => { const key = uid("page"); setPages([...content.pages, { ...structuredClone(current), key, kind: current.kind === "home" ? "landing" : current.kind, visible: false, slug: { en: key, ms: `${key}-bm` } }]); setOpen(key); }}>Duplicate</button>
                {current.kind !== "home" && <button type="button" className={`${small} text-[#b42318]`} onClick={() => { if (window.confirm(`Delete the page "${current.name.en}"?`)) { setPages(content.pages.filter((p) => p !== current)); setOpen(""); } }}>Delete</button>}
              </div>
              <p className="text-sm text-muted">Type: {current.kind}.{current.kind === "home" ? " The home page stays live at / and /ms/." : " Page address is lowercase words with hyphens, without slashes."}</p>
              <Editor name="page" value={Object.fromEntries(Object.entries(current).filter(([k]) => k !== "key" && k !== "kind" && !(current.kind === "home" && (k === "slug" || k === "visible"))))} onChange={(v) => setPages(content.pages.map((p) => (p === current ? ({ ...(v as Page), key: p.key, kind: p.kind, slug: p.kind === "home" ? p.slug : (v as Page).slug, visible: p.kind === "home" ? true : (v as Page).visible }) : p)))} />
            </div>
          ) : <p>Choose a page to edit.</p>}
        </div>
      )}

      {mode === "settings" && (
        <>
          <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto">
            {(leadsEnabled ? SETTINGS_TABS : SETTINGS_TABS.filter((t) => t !== "leads")).map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={`${small} shrink-0 whitespace-nowrap ${tab === t ? "!bg-navy text-white" : ""}`} onClick={() => setTab(t)}>{t === "ui" ? "Buttons and labels" : label(t)}</button>)}
          </div>
          <div className="rounded-[4px] border border-line bg-white p-3 md:p-5">
            <Editor key={tab} name={tab} scope={tab} value={content.settings[tab]} onChange={(v) => change({ settings: { ...content.settings, [tab]: v } })} />
          </div>
        </>
      )}
    </EditorContext.Provider>
  );
}
