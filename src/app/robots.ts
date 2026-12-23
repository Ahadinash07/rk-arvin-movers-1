import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { settings } = await getContent();
  return {
    rules: settings.seo.noindexSite ? { userAgent: "*", disallow: "/" } : { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
