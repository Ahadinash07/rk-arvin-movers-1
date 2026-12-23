import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { LANGS } from "@/lib/schema";
import { pathFor, siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { pages, settings } = await getContent();
  if (settings.seo.noindexSite) return [];
  const base = siteUrl();
  return pages
    .filter((p) => p.visible && !p.seo.noindex && !(settings.seo.noindexLandingPages && p.kind === "landing"))
    .flatMap((p) =>
      LANGS.map((lang) => ({
        url: base + pathFor(lang, p),
        alternates: { languages: { en: base + pathFor("en", p), ms: base + pathFor("ms", p) } },
      })),
    );
}
