/** Resize + compress assets/source photos into seed/images. Exits non-zero if any output breaks the limit. */
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { encodeWebp, MAX_BYTES } from "../src/lib/image";

const SRC = "assets/source";
const OUT = "seed/images";
await mkdir(OUT, { recursive: true });

const manifest: Record<string, { width: number; height: number; bytes: number; originalBytes: number }> = {};
const files = (await readdir(SRC)).filter((f) => f.endsWith(".webp") && !f.startsWith("icon-"));

for (const file of files) {
  const name = path.parse(file).name;
  const input = path.join(SRC, file);
  const originalBytes = (await stat(input)).size;
  const variants = [
    { id: name, width: 1600, minWidth: 960 },
    { id: `${name}-m`, width: 800, height: 600, minWidth: 640, maxBytes: (name === "villa-unloading" ? 45 : 60) * 1024, position: name === "villa-unloading" ? "right" : "centre" },
  ];
  for (const v of variants) {
    const out = await encodeWebp(input, v);
    await writeFile(path.join(OUT, `${v.id}.webp`), out.data);
    manifest[v.id] = { width: out.width, height: out.height, bytes: out.data.length, originalBytes };
    console.log(`${v.id}.webp ${out.width}x${out.height} ${(out.data.length / 1024).toFixed(0)} KB q${out.quality}`);
  }
}
await writeFile(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));

await sharp(path.join(SRC, "villa-unloading.webp"))
  .resize(1200, 630, { fit: "cover" })
  .jpeg({ quality: 72, mozjpeg: true })
  .toFile("public/og.jpg");

const tooBig = [...Object.keys(manifest).map((id) => path.join(OUT, `${id}.webp`)), "public/og.jpg"];
for (const f of tooBig) {
  if ((await stat(f)).size >= MAX_BYTES) {
    console.error(`FAIL: ${f} is over ${MAX_BYTES} bytes`);
    process.exit(1);
  }
}
console.log("All images are under 150 KB.");
