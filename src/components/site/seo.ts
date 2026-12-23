import type { Metadata } from "next";
import type { Content, Lang, Media, Page } from "@/lib/schema";
import { makeHelpers, pathFor, safeUrl, siteUrl } from "@/lib/site";

export const findPage = (content: Content, lang: Lang, slug: string, includeHidden = false) =>
  content.pages.find((p) => (includeHidden || p.visible) && (slug ? p.kind !== "home" && p.slug[lang] === slug : p.kind === "home"));

export function metadataFor(content: Content, lang: Lang, page: Page): Metadata {
  const { seo, brand } = content.settings;
  const title = page.seo.title[lang] || page.name[lang];
  const description = page.seo.description[lang];
  const base = siteUrl();
  const url = base + pathFor(lang, page);
  const noindex = seo.noindexSite || page.seo.noindex || (seo.noindexLandingPages && page.kind === "landing");
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: { en: base + pathFor("en", page), ms: base + pathFor("ms", page), "x-default": base + pathFor("en", page) },
    },
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: { type: "website", siteName: brand.name, title, description, url, locale: lang === "ms" ? "ms_MY" : "en_MY", images: [{ url: safeUrl(seo.ogImage, base), width: 1200, height: 630 }] },
    icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/brand/icon.svg", type: "image/svg+xml" }], apple: "/brand/apple-touch-icon.png" },
    manifest: "/site.webmanifest",
    twitter: { card: "summary_large_image", title, description },
    verification: seo.googleVerification ? { google: seo.googleVerification } : undefined,
  };
}

/** JSON-LD built only from facts held in the CMS: no ratings, reviews, prices or opening hours. */
export function jsonLd(content: Content, media: Media[], lang: Lang, page: Page) {
  const { settings } = content;
  const h = makeHelpers(content, lang);
  const base = siteUrl();
  const url = base + pathFor(lang, page);
  const businessId = `${base}/#business`;
  const areas = content.sections.find((s) => s.type === "areas" && s.visible);
  const graph: object[] = [
    {
      "@type": ["MovingCompany", "LocalBusiness"],
      "@id": businessId,
      name: settings.brand.name,
      legalName: settings.brand.registeredName,
      slogan: h.tr(settings.brand.tagline),
      url: `${base}/`,
      telephone: settings.contact.phone,
      email: settings.contact.email || undefined,
      image: safeUrl(settings.seo.ogImage, base),
      logo: `${base}/brand/icon-512.png`,
      address: { "@type": "PostalAddress", streetAddress: "A-4-20, PSN Putra Permai Selesa", addressLocality: "Bandar Putra Permai", addressRegion: "Selangor", addressCountry: "MY" },
      areaServed: areas?.type === "areas" ? areas.data.locations.map((l) => h.tr(l.name)) : undefined,
    },
  ];
  const address = graph[0] as { address: object };
  if (!h.tr(settings.contact.address).includes("Putra Permai")) address.address = { "@type": "PostalAddress", streetAddress: h.tr(settings.contact.address), addressCountry: "MY" };
  if (page.kind !== "home") {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: h.ui("breadcrumbHome"), item: base + (lang === "ms" ? "/ms/" : "/") },
        { "@type": "ListItem", position: 2, name: h.tr(page.name), item: url },
      ],
    });
  }
  if (page.kind === "landing") graph.push({ "@type": "Service", name: h.tr(page.heading), serviceType: h.tr(page.name), description: page.seo.description[lang], url, provider: { "@id": businessId }, inLanguage: lang });
  const faqSection = page.kind === "home" ? content.sections.find((s) => s.type === "faq" && s.visible) : undefined;
  const faqs = faqSection?.type === "faq" ? faqSection.data.items : page.faqs;
  if (faqs.length) graph.push({ "@type": "FAQPage", inLanguage: lang, mainEntity: faqs.map((f) => ({ "@type": "Question", name: h.tr(f.q), acceptedAnswer: { "@type": "Answer", text: h.tr(f.a) } })) });
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
