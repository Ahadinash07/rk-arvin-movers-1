import { Content, type Page, type Section, type Settings, type Lang } from "./schema";
import { readStore, withLock, writeStore } from "./store";
import { seedContent } from "../../seed/content";

type Slot<T> = { draft: T; published: T; revision?: number };
export type Version = { id: string; at: string; by: string; content: Content };

export class Conflict extends Error {}

async function slot<T>(name: "settings" | "sections" | "pages", seed: T): Promise<Slot<T>> {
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

export async function getContent(which: "draft" | "published" = "published"): Promise<Content> {
  const a = await all();
  return { settings: a.settings[which], sections: a.sections[which], pages: a.pages[which] };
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
  if (!pages.some((p) => p.kind === "home")) throw new Error("The home page cannot be removed.");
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
    const { revision } = await getDraft();
    await setPublished(Content.parse(version.content), by, revision + 1);
  });
}
