import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Lang, Section, SectionType } from "@/lib/schema";
import { makeHelpers, telLink, waLink } from "@/lib/site";
import { CtaPair } from "./Cta";
import { MapPin, Phone, WhatsApp } from "./Icons";
import { load } from "./load";
import { Picture } from "./Picture";
import { ContactBand, PageBody, RenderSection, type Ctx } from "./Sections";
import { findPage, jsonLd, metadataFor } from "./seo";

export type PageProps = { searchParams: Promise<{ preview?: string }>; slug: string; lang: Lang };

export async function pageMetadata(lang: Lang, slug: string, preview: boolean): Promise<Metadata> {
  const { content, draft } = await load(preview);
  const page = findPage(content, lang, slug, draft);
  if (!page) return { title: content.settings.ui.notFoundTitle[lang], robots: { index: false } };
  return { ...metadataFor(content, lang, page), ...(draft ? { robots: { index: false } } : {}) };
}

export async function PageView({ lang, slug, searchParams }: PageProps) {
  const { content, media, draft } = await load((await searchParams).preview === "1");
  const page = findPage(content, lang, slug, draft);
  if (!page) notFound();
  const nonce = (await headers()).get("x-nonce") ?? "";
  const { settings } = content;
  const h = makeHelpers(content, lang);
  const ctx: Ctx = { settings, h, media };
  const sections = content.sections.filter((s) => s.visible);
  const pick = (...types: SectionType[]) => types.flatMap((t) => sections.filter((s) => s.type === t));
  const render = (list: Section[]) => list.map((s, i) => <RenderSection key={s.id} section={s} ctx={ctx} first={page.kind === "home" && i === 0} />);

  const byKind: Partial<Record<typeof page.kind, SectionType[]>> = {
    about: ["about", "why", "steps", "cta"],
    services: ["services", "steps", "cta"],
    vehicles: ["fleet", "cta"],
    areas: ["areas", "cta"],
    landing: ["cta"],
  };

  return (
    <>
      <script type="application/ld+json" nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: jsonLd(content, media, lang, page) }} />
      {draft && <p className="bg-[#fff3c4] px-4 py-2 text-center font-semibold">Draft preview: not visible to visitors.</p>}

      {page.kind === "home" ? (
        <>
          {!sections.some((s, i) => i === 0 && s.type === "hero") && <h1 className="sr-only">{settings.brand.name}</h1>}
          {render(sections)}
        </>
      ) : (
        <>
          <div className="border-t-4 border-orange bg-paper">
            <div className={`wrap grid gap-8 py-8 lg:py-14 ${page.image.desktop ? "lg:grid-cols-2 lg:items-center" : ""}`}>
              <div className="max-w-3xl">
                <nav aria-label="Breadcrumb" className="mb-4 text-sm">
                  <ol className="flex flex-wrap items-center gap-x-2">
                    <li><Link href={h.href("home") ?? (lang === "ms" ? "/ms/" : "/")} className="link inline-flex min-h-11 min-w-11 items-center">{h.ui("breadcrumbHome")}</Link></li>
                    <li aria-hidden="true">/</li>
                    <li aria-current="page" className="text-muted">{h.tr(page.name)}</li>
                  </ol>
                </nav>
                <h1 className="h1">{h.tr(page.heading)}</h1>
                <p className="mt-5 text-lg text-muted">{h.tr(page.intro)}</p>
                {page.kind !== "legal" && <CtaPair settings={settings} h={h} className="mt-7" />}
              </div>
              <Picture image={page.image} media={media} lang={lang} priority sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] w-full rounded-[10px] object-cover shadow-xl max-lg:order-first" />
            </div>
          </div>

          {page.kind === "contact" && (
            <section className="section">
              <div className="wrap grid gap-6 md:grid-cols-3">
                <a href={telLink(settings)} data-track="phone_click" className="card block p-6">
                  <Phone className="text-ember" size={32} aria-hidden="true" />
                  <span className="h3 mt-4 block font-display">{h.ui("callUs")}</span>
                  <span className="mt-1 block text-lg font-semibold">{settings.contact.phoneDisplay}</span>
                </a>
                <a href={waLink(settings, h.ui("waDefault"))} target="_blank" rel="noopener" data-track="whatsapp_click" className="card block p-6">
                  <WhatsApp className="text-[#12733a]" size={32} />
                  <span className="h3 mt-4 block font-display">{h.ui("whatsappUs")}</span>
                  <span className="mt-1 block text-lg font-semibold">{settings.contact.phoneDisplay}</span>
                </a>
                <address className="card p-6 not-italic">
                  <MapPin className="text-ember" size={32} aria-hidden="true" />
                  <span className="h3 mt-4 block font-display">{h.ui("address")}</span>
                  <span className="mt-1 block">{h.tr(settings.contact.address)}</span>
                  <span className="mt-3 block text-sm text-muted">{h.ui("registeredAs")}: {settings.brand.registeredName}</span>
                </address>
              </div>
            </section>
          )}
          {page.kind === "contact" && <ContactBand ctx={ctx} />}

          {page.kind !== "landing" && render(pick(...(byKind[page.kind] ?? [])).filter((s) => s.type !== "cta"))}
          <PageBody page={page} ctx={ctx} />
          {render(pick(...(byKind[page.kind] ?? [])).filter((s) => s.type === "cta"))}
        </>
      )}
    </>
  );
}
