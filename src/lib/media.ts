import { randomBytes } from "node:crypto";
import { copyFile, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { Content, ImageRef, L, Media } from "./schema";
import { encodeWebp, MAX_PIXELS } from "./image";
import { readStore, updateStore, uploadsDir, writeStore } from "./store";
import { imageAlts } from "../../seed/content";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const READ_ONLY_FS = new Set(["EROFS", "EACCES", "EPERM"]);

export const seedImagesDir = () => path.join(process.cwd(), "seed/images");

async function readSeedMedia(): Promise<Media[]> {
  const src = seedImagesDir();
  const manifest = JSON.parse(await readFile(path.join(src, "manifest.json"), "utf8")) as Record<
    string,
    Pick<Media, "width" | "height" | "bytes" | "originalBytes">
  >;
  const createdAt = new Date().toISOString();
  return Object.entries(manifest).map(([id, m]) => {
    const [en, ms] = imageAlts[id.replace(/-m$/, "")] ?? [id, id];
    return { id, file: `${id}.webp`, ...m, alt: { en, ms }, createdAt };
  });
}

export async function seedMedia(): Promise<Media[]> {
  const src = seedImagesDir();
  const items = await readSeedMedia();
  await mkdir(uploadsDir(), { recursive: true });
  for (const item of items) {
    await copyFile(path.join(src, item.file), path.join(uploadsDir(), item.file));
  }
  return items;
}

export async function getMedia(): Promise<Media[]> {
  const existing = await readStore<Media[] | null>("media", null);
  if (existing) return existing;
  try {
    return (await updateStore<Media[] | null>("media", null, async (cur) => cur ?? (await seedMedia()))) as Media[];
  } catch (e) {
    // Serverless platforms like Vercel mount the app directory read-only; serve bundled seed media without writing.
    if (READ_ONLY_FS.has((e as NodeJS.ErrnoException).code ?? "")) return readSeedMedia();
    throw e;
  }
}

const REAL_TYPES = new Set(["jpeg", "png", "webp", "heif", "avif", "tiff"]);

export async function addImage(input: Buffer, alt: L): Promise<Media> {
  if (input.length > MAX_UPLOAD_BYTES) throw new Error("The file is larger than 10 MB.");
  let format: string | undefined;
  try {
    format = (await sharp(input, { limitInputPixels: MAX_PIXELS }).metadata()).format;
  } catch {
    throw new Error("This file is not a supported image (JPG, PNG, WebP or AVIF), or it is too large in pixels.");
  }
  if (!format || !REAL_TYPES.has(format)) throw new Error("Only JPG, PNG, WebP or AVIF photos are allowed. SVG and other files are refused.");
  const out = await encodeWebp(input);
  const id = `img-${Date.now().toString(36)}-${randomBytes(4).toString("hex")}`;
  const item: Media = {
    id,
    file: `${id}.webp`,
    width: out.width,
    height: out.height,
    bytes: out.data.length,
    originalBytes: input.length,
    alt,
    createdAt: new Date().toISOString(),
  };
  await mkdir(uploadsDir(), { recursive: true });
  await writeFile(path.join(uploadsDir(), item.file), out.data);
  await getMedia();
  await updateStore<Media[]>("media", [], (list) => [item, ...list]);
  return item;
}

/** Where each image id is used, as human-readable section/page names. */
export function imageUsage(content: Content): Record<string, string[]> {
  const usage: Record<string, string[]> = {};
  const add = (ref: ImageRef | undefined, where: string) => {
    for (const id of [ref?.desktop, ref?.mobile]) {
      if (!id) continue;
      usage[id] ??= [];
      if (!usage[id].includes(where)) usage[id].push(where);
    }
  };
  for (const s of content.sections) {
    const d = s.data as { image?: ImageRef; items?: { image?: ImageRef }[] };
    add(d.image, s.type);
    d.items?.forEach((i) => add(i.image, s.type));
  }
  for (const p of content.pages) add(p.image, `page: ${p.name.en}`);
  return usage;
}

export async function updateAlt(id: string, alt: L) {
  await getMedia();
  await updateStore<Media[]>("media", [], (list) => {
    if (!list.some((m) => m.id === id)) throw new Error("Image not found.");
    return list.map((m) => (m.id === id ? { ...m, alt } : m));
  });
}

export async function removeImage(id: string) {
  const list = await getMedia();
  const item = list.find((m) => m.id === id);
  if (!item) throw new Error("Image not found.");
  await writeStore("media", list.filter((m) => m.id !== id));
  await unlink(path.join(uploadsDir(), item.file)).catch(() => {});
}
