import type { ImageRef, Lang, Media } from "@/lib/schema";

export function Picture({ image, media, lang, className = "", priority = false, sizes = "100vw" }: { image: ImageRef; media: Media[]; lang: Lang; className?: string; priority?: boolean; sizes?: string }) {
  const desktop = media.find((m) => m.id === image.desktop) ?? media.find((m) => m.id === image.mobile);
  if (!desktop) return null;
  const mobile = media.find((m) => m.id === image.mobile);
  return (
    <picture>
      {mobile && mobile.id !== desktop.id && <source media="(max-width: 640px)" srcSet={`/media/${mobile.file}`} width={mobile.width} height={mobile.height} />}
      <img
        src={`/media/${desktop.file}`}
        width={desktop.width}
        height={desktop.height}
        alt={desktop.alt[lang] || desktop.alt.en}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        sizes={sizes}
        className={className}
      />
    </picture>
  );
}
