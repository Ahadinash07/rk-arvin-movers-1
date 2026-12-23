"use client";

/** One structured form for any content value: bilingual text, images, lists and nested groups. */
import { createContext, useContext, useId, useState } from "react";
import type { Media } from "@/lib/schema";
import { api, kb } from "./client";

export const EditorContext = createContext<{ media: Media[]; reloadMedia: () => Promise<void>; pageKeys: { key: string; name: string }[] }>({ media: [], reloadMedia: async () => {}, pageKeys: [] });

const LABELS: Record<string, string> = {
  en: "English", ms: "Bahasa Malaysia", desktop: "Desktop image", mobile: "Mobile image (optional)", visible: "Show on website", pageKey: "Links to page", formValue: "Form value", q: "Question", a: "Answer", seo: "SEO", noindex: "Hide this page from search engines",
  noindexSite: "Hide the whole site from search engines", noindexLandingPages: "Hide all landing pages from search engines",
  gtmId: "Google Tag Manager ID", ga4Id: "GA4 measurement ID", adsId: "Google Ads conversion ID", adsLabel: "Google Ads conversion label",
  metaPixelId: "Meta Pixel ID", googleVerification: "Search Console verification code", retentionDays: "Delete leads after (days)",
  logoHeader: "Header logo", logoFooter: "Footer logo", ogImage: "Social sharing image", slug: "Page address", key: "Key",
};
export const label = (k: string) => LABELS[k] ?? k.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());

const emptyL = { en: "", ms: "" };
const emptyImg = { desktop: "", mobile: "" };
const TEMPLATES: Record<string, unknown> = {
  paragraphs: emptyL, bullets: emptyL, points: emptyL, related: "",
  faqs: { q: emptyL, a: emptyL },
  blocks: { heading: emptyL, paragraphs: [], bullets: [] },
  locations: { name: emptyL, pageKey: "" },
  nav: { label: emptyL, key: "home" },
  footerLinks: { label: emptyL, key: "home" },
  "services.items": { title: emptyL, text: emptyL, pageKey: "", image: emptyImg, visible: true },
  "fleet.items": { title: emptyL, text: emptyL, formValue: "1t", pageKey: "", image: emptyImg, visible: true },
  "steps.items": { title: emptyL, text: emptyL },
  "gallery.items": { image: emptyImg, caption: emptyL },
  "testimonials.items": { name: "", place: "", quote: emptyL },
  "faq.items": { q: emptyL, a: emptyL },
};

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const sameKeys = (v: Obj, keys: string[]) => Object.keys(v).length === keys.length && keys.every((k) => k in v);
const summary = (v: unknown, i: number): string => {
  if (typeof v === "string") return v || `Item ${i + 1}`;
  const o = v as Obj;
  if (typeof o.en === "string") return o.en.slice(0, 70) || `Item ${i + 1}`;
  for (const k of ["title", "name", "q", "label", "heading", "caption"]) if (o[k]) return summary(o[k], i);
  return `Item ${i + 1}`;
};

export function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

export const small = "min-h-11 min-w-11 rounded-[4px] border border-line bg-white px-3 text-sm font-semibold hover:bg-paper disabled:opacity-40";

export function ItemTools({ index, count, onMove, onCopy, onDelete }: { index: number; count: number; onMove: (to: number) => void; onCopy: () => void; onDelete: () => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={small} disabled={index === 0} onClick={() => onMove(index - 1)} aria-label="Move up">↑</button>
      <button type="button" className={small} disabled={index === count - 1} onClick={() => onMove(index + 1)} aria-label="Move down">↓</button>
      <button type="button" className={small} onClick={onCopy}>Duplicate</button>
      <button type="button" className={`${small} text-[#b42318]`} onClick={() => window.confirm("Delete this item?") && onDelete()}>Delete</button>
    </div>
  );
}

export function Editor({ name, value, onChange, scope = "" }: { name: string; value: unknown; onChange: (v: unknown) => void; scope?: string }) {
  const { pageKeys } = useContext(EditorContext);
  const id = useId();

  if (typeof value === "boolean")
    return (
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input type="checkbox" className="size-5 accent-[var(--navy)]" checked={value} onChange={(e) => onChange(e.target.checked)} /> {label(name)}
      </label>
    );

  if (typeof value === "number")
    return (
      <label className="field"><span>{label(name)}</span><input type="number" className="input max-w-40" value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>
    );

  if (typeof value === "string") {
    const options =
      name === "pageKey" || name === "related" || (name === "key" && (scope === "nav" || scope === "footerLinks"))
        ? [{ key: "", name: "None" }, ...pageKeys]
        : name === "vehicle" || name === "formValue"
          ? [...(name === "vehicle" ? [{ key: "", name: "None" }] : []), { key: "1t", name: "1 ton" }, { key: "3t", name: "3 ton" }, { key: "5t", name: "5 ton" }, { key: "box", name: "Box truck" }]
          : null;
    if (options)
      return (
        <label className="field"><span>{label(name)}</span>
          <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o.key} value={o.key}>{o.name}</option>)}</select>
        </label>
      );
    if (name === "logoHeader" || name === "logoFooter" || name === "ogImage") return <PathImage name={name} value={value} onChange={onChange} />;
    const long = value.length > 70;
    const isColor = /^#[0-9a-fA-F]{6}$/.test(value);
    return (
      <div className="field">
        <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label(name)}</label>
        <div className="flex gap-2">
          {isColor && <input type="color" aria-label={`${label(name)} picker`} value={value} onChange={(e) => onChange(e.target.value)} className="h-12 w-14 shrink-0" />}
          {long ? <textarea id={id} className="input" rows={4} value={value} onChange={(e) => onChange(e.target.value)} /> : <input id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)} />}
        </div>
      </div>
    );
  }

  if (Array.isArray(value)) {
    const template = TEMPLATES[`${scope}.${name}`] ?? TEMPLATES[name];
    const set = (i: number, v: unknown) => onChange(value.map((x, j) => (j === i ? v : x)));
    return (
      <fieldset className="min-w-0 border-l-4 border-line pl-3">
        <legend className="font-display font-bold">{label(name)} ({value.length})</legend>
        <div className="mt-2 space-y-2">
          {value.map((item, i) => (
            <details key={i} className="rounded-[4px] border border-line bg-white">
              <summary className="min-h-11 cursor-pointer px-3 py-2.5 font-semibold">{summary(item, i)}</summary>
              <div className="space-y-4 border-t border-line p-3">
                <ItemTools index={i} count={value.length} onMove={(to) => onChange(move(value, i, to))} onCopy={() => onChange([...value.slice(0, i + 1), structuredClone(item), ...value.slice(i + 1)])} onDelete={() => onChange(value.filter((_, j) => j !== i))} />
                <Editor name={name} scope={scope || name} value={item} onChange={(v) => set(i, v)} />
              </div>
            </details>
          ))}
          {template !== undefined && <button type="button" className={small} onClick={() => onChange([...value, structuredClone(template)])}>+ Add item</button>}
        </div>
      </fieldset>
    );
  }

  if (isObj(value)) {
    if (sameKeys(value, ["en", "ms"])) {
      const long = String(value.en).length > 70 || String(value.ms).length > 70 || name === "paragraphs" || name === "a";
      return (
        <fieldset className="min-w-0">
          <legend className="mb-1 text-sm font-bold">{label(name)}</legend>
          <div className="grid gap-2 xl:grid-cols-2">
            {(["en", "ms"] as const).map((l) => (
              <label key={l} className="flex items-start gap-2">
                <span className="mt-3 w-7 shrink-0 text-xs font-bold text-muted">{l === "en" ? "EN" : "BM"}</span>
                {long ? <textarea className="input" rows={4} lang={l} value={value[l] as string} onChange={(e) => onChange({ ...value, [l]: e.target.value })} /> : <input className="input" lang={l} value={value[l] as string} onChange={(e) => onChange({ ...value, [l]: e.target.value })} />}
              </label>
            ))}
          </div>
        </fieldset>
      );
    }
    if (sameKeys(value, ["desktop", "mobile"]))
      return (
        <fieldset className="min-w-0">
          <legend className="mb-1 font-display font-bold">{label(name)}</legend>
          <div className="grid gap-3 md:grid-cols-2">
            {(["desktop", "mobile"] as const).map((slot) => <ImageSlot key={slot} title={label(slot)} id={value[slot] as string} onChange={(v) => onChange({ ...value, [slot]: v })} />)}
          </div>
        </fieldset>
      );
    return (
      <div className="min-w-0 space-y-4">
        {Object.entries(value).map(([k, v]) => <Editor key={k} name={k} scope={scope} value={v} onChange={(nv) => onChange({ ...value, [k]: nv })} />)}
      </div>
    );
  }
  return null;
}

async function upload(file: File, alt?: { en: string; ms: string }) {
  const form = new FormData();
  form.set("file", file);
  form.set("altEn", alt?.en ?? "");
  form.set("altMs", alt?.ms ?? "");
  return api<Media>("/api/admin/media/", { method: "POST", form });
}

export function UploadButton({ text, onDone, alt }: { text: string; onDone: (m: Media) => void; alt?: { en: string; ms: string } }) {
  const [state, setState] = useState("");
  const { reloadMedia } = useContext(EditorContext);
  return (
    <div>
      <label className={`${small} inline-flex cursor-pointer items-center focus-within:outline-3 focus-within:outline-orange`}>
        {text}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          onChange={async (e) => {
            const input = e.currentTarget;
            const file = input.files?.[0];
            if (!file) return;
            setState("Uploading and compressing…");
            try {
              const m = await upload(file, alt);
              await reloadMedia();
              setState(`Saved as WebP: ${kb(m.originalBytes)} → ${kb(m.bytes)}`);
              onDone(m);
            } catch (err) {
              setState((err as Error).message);
            }
            input.value = "";
          }}
        />
      </label>
      <p role="status" className="mt-1 text-sm">{state}</p>
    </div>
  );
}

function PathImage({ name, value, onChange }: { name: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="rounded-[4px] border border-line bg-white p-3">
      <p className="text-sm font-bold">{label(name)}</p>
      <img src={value} alt="" className={`my-2 max-h-28 max-w-full ${name === "logoFooter" ? "bg-deep p-2" : ""}`} />
      <div className="flex flex-wrap items-start gap-2">
        <input className="input max-w-md" aria-label={`${label(name)} path`} value={value} onChange={(e) => onChange(e.target.value)} />
        <UploadButton text="Upload replacement" onDone={(m) => onChange(`/media/${m.file}`)} />
      </div>
    </div>
  );
}

function ImageSlot({ title, id, onChange }: { title: string; id: string; onChange: (id: string) => void }) {
  const { media, reloadMedia } = useContext(EditorContext);
  const [picking, setPicking] = useState(false);
  const [altDraft, setAltDraft] = useState<{ forId: string; value: { en: string; ms: string } } | null>(null);
  const [noteState, setNoteState] = useState<{ forId: string; text: string } | null>(null);
  const item = media.find((m) => m.id === id);
  const alt = altDraft?.forId === id ? altDraft.value : null;
  const note = noteState?.forId === id ? noteState.text : "";
  const current = alt ?? item?.alt;
  return (
    <div className="rounded-[4px] border border-line bg-white p-3">
      <p className="text-sm font-bold">{title}</p>
      {item ? (
        <>
          <img src={`/media/${item.file}`} alt={item.alt.en} width={item.width} height={item.height} loading="lazy" className="my-2 aspect-[4/3] w-full max-w-xs object-cover" />
          <p className="text-sm text-muted">{item.width} × {item.height} · {kb(item.bytes)}</p>
          {(["en", "ms"] as const).map((l) => (
            <label key={l} className="mt-2 block text-sm font-semibold">Alt text ({l === "en" ? "EN" : "BM"})
              <input className="input" value={current?.[l] ?? ""} onChange={(e) => setAltDraft({ forId: id, value: { ...current!, [l]: e.target.value } })} />
            </label>
          ))}
          {alt && (
            <button type="button" className={`${small} mt-2`} onClick={async () => { try { await api(`/api/admin/media/${item.id}/`, { method: "PATCH", body: alt }); await reloadMedia(); setAltDraft(null); setNoteState({ forId: id, text: "Alt text saved (live immediately)." }); } catch (e) { setNoteState({ forId: id, text: (e as Error).message }); } }}>Save alt text</button>
          )}
        </>
      ) : (
        <p className="my-2 text-sm text-muted">No image selected.</p>
      )}
      <div className="mt-3 flex flex-wrap items-start gap-2">
        <UploadButton text={item ? "Replace" : "Upload"} alt={item?.alt} onDone={(m) => { setAltDraft(null); setNoteState(null); setPicking(false); onChange(m.id); }} />
        <button type="button" className={small} aria-expanded={picking} onClick={() => setPicking(!picking)}>Library</button>
        {id && <button type="button" className={small} onClick={() => { setAltDraft(null); setNoteState(null); setPicking(false); onChange(""); }}>Remove</button>}
      </div>
      <p role="status" className="text-sm">{note}</p>
      {picking && (
        <ul className="mt-3 grid max-h-72 grid-cols-3 gap-2 overflow-y-auto">
          {media.map((m) => (
            <li key={m.id}>
              <button type="button" className={`block w-full border-4 ${m.id === id ? "border-orange" : "border-transparent"}`} onClick={() => { onChange(m.id); setPicking(false); }}>
                <img src={`/media/${m.file}`} alt={m.alt.en || m.id} loading="lazy" className="aspect-square w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
