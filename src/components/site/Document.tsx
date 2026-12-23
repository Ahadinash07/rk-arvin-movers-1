import { headers } from "next/headers";
import type { Lang } from "@/lib/schema";
import { makeHelpers, pathFor, telLink, waLink } from "@/lib/site";
import { fontVars } from "@/app/fonts";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Phone, WhatsApp } from "./Icons";
import { load } from "./load";
import { Tracking } from "./Tracking";

export function themeStyle(t: Record<string, string>) {
  return { "--navy": t.navy, "--navy-deep": t.navyDeep, "--orange": t.orange, "--orange-text": t.orangeText, "--paper": t.paper, "--ink": t.ink, "--muted": t.muted, "--line": t.line } as React.CSSProperties;
}

/** The whole <html> shell for one language. The current page comes from the path set by the proxy. */
export async function Document({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const req = await headers();
  const nonce = req.get("x-nonce") ?? "";
  const { content } = await load(false);
  const { settings } = content;
  const h = makeHelpers(content, lang);
  const home = content.pages.find((p) => p.kind === "home");
  const homeHref = home ? pathFor(lang, home) : lang === "ms" ? "/ms/" : "/";
  const visible = content.pages.filter((p) => p.visible);
  const switcher = { pairs: visible.map((p): [string, string] => [pathFor("en", p), pathFor("ms", p)]), lang, label: h.ui("language") };
  const items = settings.nav.map((n) => ({ label: h.tr(n.label), href: h.href(n.key) ?? "" })).filter((i) => i.href);
  const barItem = "flex min-h-16 items-center justify-center gap-2 px-2 font-display text-sm font-bold uppercase";

  return (
    <html lang={lang} className={fontVars} data-scroll-behavior="smooth">
      <body style={themeStyle(settings.theme)} className="pb-16 md:pb-0">
        <a href="#main" className="btn btn-dark sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60]">{h.ui("skip")}</a>
        <Header logo={settings.brand.logoHeader} brand={settings.brand.name} home={homeHref} items={items} switcher={switcher} phone={settings.contact.phone} phoneDisplay={settings.contact.phoneDisplay} address={h.tr(settings.contact.address)} wa={waLink(settings, h.ui("waDefault"))} labels={{ callUs: h.ui("callUs"), whatsappUs: h.ui("whatsappUs"), menu: h.ui("menu"), close: h.ui("close"), nav: h.ui("mainNav") }} />
        <main id="main">{children}</main>
        <Footer settings={settings} h={h} switcher={switcher} />

        <a href={waLink(settings, h.ui("waDefault"))} target="_blank" rel="noopener" data-track="whatsapp_click" aria-label={h.ui("whatsappCta")} className="fixed bottom-5 right-5 z-30 hidden size-14 items-center justify-center rounded-full bg-[#1fa855] text-white shadow-lg md:inline-flex">
          <WhatsApp size={30} />
        </a>
        <nav aria-label={h.ui("contactHeading")} className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 bg-white shadow-[0_-6px_18px_-10px_rgb(8_21_43/0.5)] md:hidden">
          <a href={telLink(settings)} data-track="phone_click" className={`${barItem} bg-orange text-deep`}><Phone size={20} aria-hidden="true" />{h.ui("callUs")}</a>
          <a href={waLink(settings, h.ui("waDefault"))} target="_blank" rel="noopener" data-track="whatsapp_click" className={`${barItem} bg-[#12733a] text-white`}><WhatsApp />{h.ui("whatsappUs")}</a>
        </nav>

        <Tracking ids={settings.tracking} nonce={nonce} />
      </body>
    </html>
  );
}
