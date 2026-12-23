import Link from "next/link";
import type { Media, Page, Section, Settings } from "@/lib/schema";
import { telLink, type Helpers } from "@/lib/site";
import { CallButton, CtaPair, WaButton } from "./Cta";
import { Gallery } from "./Gallery";
import { ArrowRight, Check, ChevronDown, MapPin } from "./Icons";
import { Picture } from "./Picture";

export type Ctx = { settings: Settings; h: Helpers; media: Media[] };

const fill = (template: string, name: string) => template.replace("{name}", name);

export function ContactBand({ ctx, heading, text, message }: { ctx: Ctx; heading?: string; text?: string; message?: string }) {
  const { h, settings } = ctx;
  return (
    <section className="bg-paper py-12 lg:py-20">
      <div className="wrap">
        <div className="relative grid items-center gap-8 overflow-hidden rounded-[10px] bg-navy p-6 text-white sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:p-14">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-orange" />
          <div>
            <h2 className="h2">{heading ?? h.ui("contactPrompt")}</h2>
            <p className="mt-4 max-w-2xl text-lg text-white/85">{text ?? h.ui("contactText")}</p>
          </div>
          <div className="flex flex-col gap-3">
            <CallButton settings={settings} label={h.ui("callCta")} className="btn-primary uppercase" />
            <WaButton settings={settings} label={h.ui("whatsappCta")} message={message ?? h.ui("waDefault")} />
            <a href={telLink(settings)} data-track="phone_click" className="mx-auto inline-flex min-h-11 items-center font-display text-2xl font-extrabold text-orange">{settings.contact.phoneDisplay}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Heading({ eyebrow, heading, className = "" }: { eyebrow: string; heading: string; className?: string }) {
  return (
    <div className={`max-w-3xl ${className}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="h2">{heading}</h2>
    </div>
  );
}

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f, i) => (
        <details key={`${f.q}-${i}`} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
            <h3 className="font-display text-base font-semibold">{f.q}</h3>
            <ChevronDown size={20} className="shrink-0 text-ember group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="max-w-3xl pb-5 text-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function RenderSection({ section, ctx, first }: { section: Section; ctx: Ctx; first?: boolean }) {
  const { h, settings, media } = ctx;
  const tr = h.tr;
  switch (section.type) {
    case "hero": {
      const d = section.data;
      const Title = first ? "h1" : "h2";
      const facts = tr(d.note).split("·").map((x) => x.trim()).filter(Boolean);
      return (
        <section className="bg-deep text-white">
          <div className="relative isolate">
            {/* Phones: photo first, copy below. Desktop: photo fills the banner behind the copy. */}
            <div className="relative lg:absolute lg:inset-0 lg:-z-10 [&_picture]:block [&_picture]:h-full">
              <Picture image={d.image} media={media} lang={h.lang} priority className="aspect-[4/3] w-full object-cover max-lg:max-h-[55svh] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:object-[75%_center]" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-deep via-transparent to-transparent lg:bg-gradient-to-r lg:from-deep lg:from-25% lg:via-deep/80 lg:via-50% lg:to-transparent lg:to-75%" />
            </div>
            <div className="wrap relative -mt-6 flex items-center pb-10 lg:mt-0 lg:min-h-[640px] lg:py-20">
              <div className="max-w-xl 2xl:max-w-2xl">
                <p className="eyebrow text-orange">{tr(settings.brand.tagline)}</p>
                <Title className="h1">{tr(d.heading)}</Title>
                <p className="mt-5 max-w-xl text-lg text-white/85">{tr(d.text)}</p>
                <CtaPair settings={settings} h={h} className="mt-8" />
              </div>
            </div>
          </div>
          {facts.length > 0 && (
            <ul className="wrap grid border-t border-white/15 sm:grid-cols-3 sm:gap-x-5">
              {facts.map((f, i) => (
                <li key={`${f}-${i}`} className="flex min-h-16 items-center gap-3 border-b border-white/10 py-3 font-display text-sm font-semibold sm:border-b-0">
                  <Check size={20} className="shrink-0 text-orange" aria-hidden="true" />{f}
                </li>
              ))}
            </ul>
          )}
        </section>
      );
    }
    case "about": {
      const d = section.data;
      const href = h.href("about");
      return (
        <section className="section">
          <div className="wrap grid gap-10 lg:grid-cols-[5fr_6fr] lg:gap-16">
            <div className="relative self-start pb-4 pl-4">
              <div aria-hidden="true" className="absolute bottom-0 left-0 h-2/3 w-2/3 rounded-[10px] bg-orange" />
              <Picture image={d.image} media={media} lang={h.lang} sizes="(min-width: 1024px) 40vw, 100vw" className="relative aspect-[4/3] w-full rounded-[10px] object-cover lg:aspect-[4/5]" />
            </div>
            <div className="lg:pt-6">
              <Heading eyebrow={tr(d.eyebrow)} heading={tr(d.heading)} />
              <div className="mt-6 space-y-4 text-lg text-muted">
                {d.paragraphs.map((p, i) => <p key={i} className={i === 0 ? "text-ink" : ""}>{tr(p)}</p>)}
              </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <CallButton settings={settings} label={h.ui("callUs")} />
                <WaButton settings={settings} label={h.ui("whatsappUs")} message={h.ui("waDefault")} />
                {href && <Link href={href} className="link inline-flex min-h-12 items-center gap-2 font-display text-sm font-bold text-navy">{tr(d.linkLabel)} <ArrowRight size={18} aria-hidden="true" /></Link>}
              </div>
            </div>
          </div>
        </section>
      );
    }
    case "services": {
      const d = section.data;
      return (
        <section className="section bg-paper">
          <div className="wrap">
            <Heading eyebrow={tr(d.eyebrow)} heading={tr(d.heading)} />
            <ul className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {d.items.filter((s) => s.visible).map((s, i) => {
                const href = h.href(s.pageKey);
                return (
                  <li key={i} className="card group flex flex-col bg-white">
                    <div className="relative overflow-hidden">
                      <Picture image={s.image} media={media} lang={h.lang} sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <p aria-hidden="true" className="absolute bottom-0 left-0 bg-orange px-4 py-2 font-display text-sm font-extrabold text-deep">{String(i + 1).padStart(2, "0")}</p>
                    </div>
                    <div className="flex grow flex-col p-5">
                      <h3 className="h3">{tr(s.title)}</h3>
                      <p className="mt-2 grow text-muted">{tr(s.text)}</p>
                      {href && (
                        <Link href={href} className="inline-flex min-h-11 items-center gap-2 self-start font-display text-sm font-bold text-ember hover:underline" aria-label={`${h.ui("learnMore")}: ${tr(s.title)}`}>
                          {h.ui("learnMore")} <ArrowRight size={16} aria-hidden="true" />
                        </Link>
                      )}
                      <div className="mt-2 grid gap-2 min-[360px]:grid-cols-2">
                        <CallButton settings={settings} label={h.ui("callUs")} className="btn-primary btn-card" item={s.pageKey} />
                        <WaButton settings={settings} className="btn-wa btn-card" label={h.ui("whatsappUs")} message={fill(h.ui("waService"), tr(s.title))} track="service_enquiry" item={s.pageKey} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      );
    }
    case "fleet": {
      const d = section.data;
      const badge = { "1t": "1 TON", "3t": "3 TON", "5t": "5 TON", box: "BOX" };
      return (
        <section className="section bg-navy text-white">
          <div className="wrap">
            <Heading eyebrow={tr(d.eyebrow)} heading={tr(d.heading)} />
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              {d.items.filter((v) => v.visible).map((v, i) => {
                const href = h.href(v.pageKey);
                return (
                  <li key={i} className="group flex flex-col overflow-hidden rounded-[10px] border border-white/10 bg-deep">
                    <div className="relative overflow-hidden">
                      <Picture image={v.image} media={media} lang={h.lang} sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <p aria-hidden="true" className="absolute left-3 top-3 rounded-[4px] bg-orange px-3 py-1 font-display text-sm font-extrabold text-deep">{badge[v.formValue]}</p>
                    </div>
                    <div className="flex grow flex-col p-5">
                      <h3 className="font-display text-xl font-extrabold">{href ? <Link href={href} className="inline-flex min-h-11 items-center hover:text-orange">{tr(v.title)}</Link> : tr(v.title)}</h3>
                      <p className="mt-2 grow text-white/80">{tr(v.text)}</p>
                      <div className="mt-5 grid gap-2">
                        <CallButton settings={settings} label={h.ui("callUs")} item={v.formValue} />
                        <WaButton settings={settings} label={h.ui("whatsappUs")} message={fill(h.ui("waVehicle"), tr(v.title))} track="vehicle_enquiry" item={v.formValue} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-6 text-sm text-white/70">{tr(d.note)}</p>
          </div>
        </section>
      );
    }
    case "why": {
      const d = section.data;
      return (
        <section className="section">
          <div className="wrap grid gap-10 lg:grid-cols-[7fr_5fr] lg:gap-16">
            <div>
              <Heading eyebrow={tr(d.eyebrow)} heading={tr(d.heading)} />
              <p className="mt-5 max-w-2xl text-lg text-muted">{tr(d.text)}</p>
              <h3 className="h3 mt-8">{tr(d.lead)}</h3>
              <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
                {d.points.map((p, i) => (
                  <li key={i} className="flex items-center gap-3 border-b border-line py-3"><span className="flex size-8 shrink-0 items-center justify-center rounded-[4px] bg-paper text-ember"><Check size={18} aria-hidden="true" /></span>{tr(p)}</li>
                ))}
              </ul>
              <div className="mt-8"><CtaPair settings={settings} h={h} /></div>
            </div>
            <Picture image={d.image} media={media} lang={h.lang} sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] w-full self-center rounded-[10px] object-cover shadow-xl lg:aspect-[4/5]" />
          </div>
        </section>
      );
    }
    case "areas": {
      const d = section.data;
      return (
        <section className="section border-y border-line bg-paper">
          <div className="wrap grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
            <div>
              <Heading eyebrow={tr(d.eyebrow)} heading={tr(d.heading)} />
              <p className="mt-5 text-lg text-muted">{tr(d.text)}</p>
              <p className="mt-7 font-display text-sm font-bold">{tr(d.ctaLabel)}</p>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <CallButton settings={settings} label={h.ui("callUs")} />
                <WaButton settings={settings} label={h.ui("whatsappUs")} message={h.ui("waDefault")} />
              </div>
            </div>
            <ul className="grid grid-cols-1 content-start gap-3 min-[350px]:grid-cols-2 md:grid-cols-3">
              {d.locations.map((l, i) => {
                const href = l.pageKey ? h.href(l.pageKey) : undefined;
                return (
                  <li key={i} className="flex min-h-16 items-center gap-2 rounded-[6px] border border-line bg-white px-3 py-2 font-display text-sm font-semibold">
                    <MapPin size={17} className="shrink-0 text-ember" aria-hidden="true" />
                    {href ? <Link href={href} className="link inline-flex min-h-11 items-center">{tr(l.name)}</Link> : tr(l.name)}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      );
    }
    case "steps": {
      const d = section.data;
      return (
        <section className="section">
          <div className="wrap">
            <Heading eyebrow={tr(d.eyebrow)} heading={tr(d.heading)} />
            <ol className="mt-12 grid md:grid-cols-5 md:gap-5">
              {d.items.map((s, i) => (
                <li key={i} className="relative grid grid-cols-[3rem_1fr] gap-4 pb-8 last:pb-0 md:block md:pb-0">
                  {i < d.items.length - 1 && <span aria-hidden="true" className="absolute left-6 top-12 h-[calc(100%-3rem)] w-px bg-line md:left-12 md:top-6 md:h-px md:w-[calc(100%-1.75rem)]" />}
                  <p className="relative flex size-12 items-center justify-center rounded-full bg-navy font-display text-lg font-extrabold text-white" aria-hidden="true">{i + 1}</p>
                  <div>
                    <h3 className="font-display text-lg font-bold md:mt-4">{tr(s.title)}</h3>
                    <p className="mt-1 text-muted">{tr(s.text)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );
    }
    case "gallery": {
      const d = section.data;
      const file = (id: string) => media.find((m) => m.id === id);
      const photos = d.items.flatMap((g) => {
        const big = file(g.image.desktop) ?? file(g.image.mobile);
        if (!big) return [];
        const small = file(g.image.mobile) ?? big;
        return [{ src: `/media/${big.file}`, small: `/media/${small.file}`, width: big.width, height: big.height, alt: big.alt[h.lang] || big.alt.en, caption: tr(g.caption) }];
      });
      if (!photos.length) return null;
      return (
        <section id="gallery" className="section bg-paper">
          <div className="wrap">
            <Heading eyebrow={tr(d.eyebrow)} heading={tr(d.heading)} />
            <Gallery photos={photos} labels={{ view: h.ui("viewPhoto"), close: h.ui("close"), previous: h.ui("previous"), next: h.ui("next") }} />
          </div>
        </section>
      );
    }
    case "testimonials": {
      const d = section.data;
      const items = d.items.filter((q) => tr(q.quote) && q.name);
      if (!items.length) return null;
      return (
        <section className="section">
          <div className="wrap">
            <Heading eyebrow={tr(d.eyebrow)} heading={tr(d.heading)} />
            <ul className="mt-10 grid gap-8 md:grid-cols-2">
              {items.map((q, i) => (
                <li key={i} className="border-l-4 border-orange pl-5">
                  <blockquote className="text-lg">“{tr(q.quote)}”</blockquote>
                  <p className="mt-3 font-display text-sm font-bold">{q.name}{q.place && <span className="font-normal text-muted">, {q.place}</span>}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );
    }
    case "faq": {
      const d = section.data;
      if (!d.items.length) return null;
      return (
        <section className="section">
          <div className="wrap grid gap-8 lg:grid-cols-[1fr_2fr]">
            <Heading eyebrow={tr(d.eyebrow)} heading={tr(d.heading)} />
            <FaqList items={d.items.map((f) => ({ q: tr(f.q), a: tr(f.a) }))} />
          </div>
        </section>
      );
    }
    case "cta":
      return <ContactBand ctx={ctx} heading={tr(section.data.heading)} text={tr(section.data.text)} />;
  }
}

export function PageBody({ page, ctx }: { page: Page; ctx: Ctx }) {
  const { h, settings } = ctx;
  if (!page.blocks.length && !page.faqs.length && !page.related.length) return null;
  const related = page.related.map((k) => h.page(k)).filter((p): p is Page => !!p);
  return (
    <>
      {page.blocks.length > 0 && (
        <section className="section">
          <div className={`wrap grid gap-12 ${page.kind === "landing" ? "lg:grid-cols-[7fr_4fr]" : ""}`}>
            <div className="max-w-3xl space-y-10">
              {page.blocks.map((b, i) => (
                <div key={i}>
                  <h2 className="font-display text-2xl font-bold">{h.tr(b.heading)}</h2>
                  {b.paragraphs.map((p, j) => <p key={j} className="mt-3 text-muted">{h.tr(p)}</p>)}
                  {b.bullets.length > 0 && (
                    <ul className="mt-4 divide-y divide-line border-y border-line">
                      {b.bullets.map((x, j) => <li key={j} className="flex gap-3 py-3"><Check size={20} className="mt-0.5 shrink-0 text-ember" aria-hidden="true" />{h.tr(x)}</li>)}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            {page.kind === "landing" && (
              <aside className="self-start rounded-[10px] border border-line border-t-4 border-t-orange bg-paper p-6 lg:sticky lg:top-28">
                <p className="font-display text-xl font-bold">{h.ui("contactPrompt")}</p>
                <p className="mb-5 mt-2 text-muted">{h.ui("businessHoursNote")}</p>
                <div className="flex flex-col gap-3">
                  <CallButton settings={settings} label={h.ui("callUs")} item={page.key} />
                  <WaButton settings={settings} label={h.ui("whatsappUs")} message={fill(h.ui("waService"), h.tr(page.name))} track={page.vehicle ? "vehicle_enquiry" : "service_enquiry"} item={page.key} />
                </div>
              </aside>
            )}
          </div>
        </section>
      )}
      {page.faqs.length > 0 && (
        <section className="section">
          <div className="wrap max-w-4xl">
            <h2 className="h2 mb-6">{h.ui("faqHeading")}</h2>
            <FaqList items={page.faqs.map((f) => ({ q: h.tr(f.q), a: h.tr(f.a) }))} />
          </div>
        </section>
      )}
      {related.length > 0 && (
        <nav aria-labelledby="related" className="border-t border-line bg-paper py-12">
          <div className="wrap">
            <h2 id="related" className="h3 mb-4">{h.ui("related")}</h2>
            <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <li key={p.key} className="border-b border-line">
                  <Link href={h.href(p.key)!} className="flex min-h-14 items-center justify-between gap-3 font-display font-semibold hover:text-ember">
                    {h.tr(p.name)} <ArrowRight size={18} className="shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}
    </>
  );
}
