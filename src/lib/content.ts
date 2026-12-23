import { Content, Page, Section, Settings, type Lang } from "./schema";
import { readStore, restoreBackup, withLock, writeStore } from "./store";
import { seedContent } from "../../seed/content";

type Slot<T> = { draft: T; published: T; revision?: number };
export type ContentStoreName = "settings" | "sections" | "pages";
export type Version = { id: string; at: string; by: string; content: Content };

export class Conflict extends Error {}

async function slot<T>(name: ContentStoreName, seed: T): Promise<Slot<T>> {
  return readStore<Slot<T>>(name, { draft: seed, published: seed, revision: 0 });
}

async function all() {
  const [settings, sections, pages] = await Promise.all([
    slot<Settings>("settings", seedContent.settings),
    slot<Section[]>("sections", seedContent.sections),
    slot<Page[]>("pages", seedContent.pages),
  ]);
  return { settings, sections, pages };
}

async function safeSlot<T>(name: ContentStoreName, seed: T, schema: { parse: (v: unknown) => T }): Promise<T> {
  try {
    const s = await slot<T>(name, seed);
    return schema.parse(s.published);
  } catch (e) {
    console.error(`Falling back to seed ${name} after read/validation error:`, e);
    return seed;
  }
}

export async function getContent(which: "draft" | "published" = "published"): Promise<Content> {
  if (which === "published") {
    const [settings, sections, pages] = await Promise.all([
      safeSlot("settings", seedContent.settings, Settings),
      safeSlot("sections", seedContent.sections, Section.array()),
      safeSlot("pages", seedContent.pages, Page.array()),
    ]);
    return { settings, sections, pages };
  }
  const a = await all();
  return { settings: a.settings.draft, sections: a.sections.draft, pages: a.pages.draft };
}

export async function getDraft() {
  const a = await all();
  const content: Content = { settings: a.settings.draft, sections: a.sections.draft, pages: a.pages.draft };
  const published: Content = { settings: a.settings.published, sections: a.sections.published, pages: a.pages.published };
  return { content, revision: a.settings.revision ?? 0, unpublished: JSON.stringify(content) !== JSON.stringify(published) };
}

function checkUnique(pages: Page[]) {
  for (const lang of ["en", "ms"] as Lang[]) {
    const seen = new Set<string>();
    for (const p of pages) {
      const s = p.slug[lang];
      if (p.kind !== "home" && !s) throw new Error(`Page "${p.name.en}" needs a ${lang.toUpperCase()} address.`);
      if (["admin", "api", "media", "ms", "brand"].includes(s)) throw new Error(`The address "${s}" is reserved.`);
      if (seen.has(s)) throw new Error(`Two pages use the same ${lang.toUpperCase()} address "${s}".`);
      seen.add(s);
    }
  }
  if (new Set(pages.map((p) => p.key)).size !== pages.length) throw new Error("Page keys must be unique.");
  if (!pages.some((p) => p.kind === "home" && p.visible)) throw new Error("The home page must stay visible on the website.");
}

export function saveDraft(input: unknown, revision: number): Promise<number> {
  return withLock("content", async () => {
    const content = Content.parse(input);
    checkUnique(content.pages);
    const a = await all();
    if ((a.settings.revision ?? 0) !== revision) throw new Conflict("Someone else saved first. Reload the page and apply your change again.");
    const next = revision + 1;
    await writeStore("settings", { ...a.settings, draft: content.settings, revision: next });
    await writeStore("sections", { ...a.sections, draft: content.sections });
    await writeStore("pages", { ...a.pages, draft: content.pages });
    return next;
  });
}

async function setPublished(content: Content, by: string, revision: number) {
  await writeStore("settings", { draft: content.settings, published: content.settings, revision });
  await writeStore("sections", { draft: content.sections, published: content.sections });
  await writeStore("pages", { draft: content.pages, published: content.pages });
  const versions = await readStore<Version[]>("versions", []);
  versions.unshift({ id: `v${Date.now().toString(36)}`, at: new Date().toISOString(), by, content });
  await writeStore("versions", versions.slice(0, 20), false);
}

export function publish(by: string) {
  return withLock("content", async () => {
    const { content, revision } = await getDraft();
    const valid = Content.parse(content);
    checkUnique(valid.pages);
    const versions = await readStore<Version[]>("versions", []);
    if (!versions.length) {
      // Keep what was live before the first publish so it can be rolled back to.
      await writeStore("versions", [{ id: "v0", at: new Date().toISOString(), by: "system", content: await getContent() }], false);
    }
    await setPublished(valid, by, revision + 1);
  });
}

export async function listVersions() {
  return (await readStore<Version[]>("versions", [])).map(({ id, at, by }) => ({ id, at, by }));
}

export function rollback(id: string, by: string) {
  return withLock("content", async () => {
    const version = (await readStore<Version[]>("versions", [])).find((v) => v.id === id);
    if (!version) throw new Error("That version no longer exists.");
    const valid = Content.parse(version.content);
    checkUnique(valid.pages);
    const { revision } = await getDraft();
    await setPublished(valid, by, revision + 1);
  });
}

/** Validates a restored content store backup before promoting it so broken backups cannot take the site down. */
export function restoreContentBackup(name: ContentStoreName, file: string): Promise<void> {
  return withLock("content", async () => {
    const prev = await all();
    await restoreBackup(name, file);
    try {
      const next = await all();
      const draftContent = Content.parse({ settings: next.settings.draft, sections: next.sections.draft, pages: next.pages.draft });
      const liveContent = Content.parse({ settings: next.settings.published, sections: next.sections.published, pages: next.pages.published });
      checkUnique(draftContent.pages);
      checkUnique(liveContent.pages);
    } catch (e) {
      await writeStore(name, prev[name], false);
      throw new Error(`Backup ${file} could not be restored cleanly: ${(e as Error).message}`);
    }
  });
}
