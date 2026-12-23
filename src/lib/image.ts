import sharp from "sharp";

export const MAX_BYTES = 150 * 1024;
export const MAX_PIXELS = 40_000_000;

export type Encoded = { data: Buffer; width: number; height: number; quality: number };

/** Re-encode to WebP under MAX_BYTES, lowering quality first and then width. Throws if it cannot be done. */
export async function encodeWebp(
  input: Buffer | string,
  opts: { width?: number; height?: number; minWidth?: number; maxBytes?: number; position?: string } = {},
): Promise<Encoded> {
  const maxBytes = opts.maxBytes ?? MAX_BYTES;
  const meta = await sharp(input, { limitInputPixels: MAX_PIXELS }).metadata();
  const srcWidth = meta.autoOrient?.width ?? meta.width ?? 0;
  if (!srcWidth) throw new Error("This file is not a readable image.");
  let width = Math.min(opts.width ?? 1920, srcWidth);
  const ratio = opts.width && opts.height ? opts.height / opts.width : null;
  const minWidth = Math.min(opts.minWidth ?? 800, width);
  while (width >= minWidth) {
    for (const quality of [80, 72, 64, 56, 50]) {
      const { data, info } = await sharp(input, { limitInputPixels: MAX_PIXELS })
        .rotate()
        .resize({ width, height: ratio ? Math.round(width * ratio) : undefined, fit: "cover", position: opts.position, withoutEnlargement: true })
        .webp({ quality, effort: 5 })
        .toBuffer({ resolveWithObject: true });
      if (data.length < maxBytes) return { data, width: info.width, height: info.height, quality };
    }
    if (width === minWidth) break;
    width = Math.max(minWidth, Math.floor(width * 0.85));
  }
  throw new Error(
    `This image cannot be compressed below ${Math.round(maxBytes / 1024)} KB at acceptable quality. Use a simpler or smaller photo.`,
  );
}
