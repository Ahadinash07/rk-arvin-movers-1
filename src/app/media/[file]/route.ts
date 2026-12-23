import { readFile } from "node:fs/promises";
import path from "node:path";
import { getMedia, seedImagesDir } from "@/lib/media";
import { uploadsDir } from "@/lib/store";

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }) {
  const { file } = await ctx.params;
  // Only files listed in the media store are served, so the path cannot be steered elsewhere.
  const item = (await getMedia()).find((m) => m.file === file);
  if (!item) return new Response("Not found", { status: 404 });
  for (const dir of [uploadsDir(), seedImagesDir()]) {
    try {
      const data = await readFile(path.join(dir, item.file));
      return new Response(new Uint8Array(data), {
        headers: { "content-type": "image/webp", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" },
      });
    } catch {
      // Fall back to bundled seed images when uploadsDir has not been populated (e.g. read-only hosting).
    }
  }
  return new Response("Not found", { status: 404 });
}
