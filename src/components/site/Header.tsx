"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MapPin, Menu, Phone, WhatsApp, X } from "./Icons";

type Item = { label: string; href: string };
/** [English path, Malay path] for every page: layouts persist across navigations, so this is resolved in the browser. */
export type Switcher = { pairs: [string, string][]; lang: "en" | "ms"; label: string };
type Props = {
  logo: string;
  brand: string;
  home: string;
  items: Item[];
  switcher: Switcher;
  phone: string;
  phoneDisplay: string;
  address: string;
  wa: string;
  labels: { callUs: string; whatsappUs: string; menu: string; close: string; nav: string };
};

const slash = (p: string) => (p.endsWith("/") ? p : `${p}/`);

export function LangSwitch({ pairs, lang, label, tone = "dark" }: Switcher & { tone?: "dark" | "light" }) {
  const path = slash(usePathname());
  const [en, ms] = pairs.find((p) => p.includes(path)) ?? ["/", "/ms/"];
  const cls = (active: boolean) =>
    `inline-flex min-h-11 min-w-9 items-center justify-center px-1 ${active ? (tone === "dark" ? "text-navy" : "text-white") + " underline decoration-orange decoration-[3px] underline-offset-[6px]" : tone === "dark" ? "text-muted" : "text-white/70"}`;
  return (
    <div role="group" aria-label={label} className="flex items-center font-display text-xs font-bold">
      {/* Full navigations so <html lang> and metadata switch with the language. */}
      <a href={en} hrefLang="en" lang="en" className={cls(lang === "en")} aria-current={lang === "en" ? "true" : undefined}>EN</a>
      <span aria-hidden="true" className={tone === "dark" ? "text-line" : "text-white/30"}>|</span>
      <a href={ms} hrefLang="ms" lang="ms" className={cls(lang === "ms")} aria-current={lang === "ms" ? "true" : undefined}>BM</a>
    </div>
  );
}

export function Header({ logo, brand, home, items, switcher, phone, phoneDisplay, address, wa, labels }: Props) {
  const [open, setOpen] = useState(false);
  const path = slash(usePathname());
  const links = (cls: string, activeCls: string) =>
    items.map((i) => (
      <li key={i.href}>
        <Link href={i.href} onClick={() => setOpen(false)} aria-current={path === i.href ? "page" : undefined} className={`${cls} ${path === i.href ? activeCls : "hover:text-ember"}`}>
          {i.label}
        </Link>
      </li>
    ));
  const buttons = (size: string) => (
    <>
      <a href={`tel:${phone}`} className={`btn btn-primary ${size}`} data-track="phone_click"><Phone size={17} aria-hidden="true" />{labels.callUs}</a>
      <a href={wa} target="_blank" rel="noopener" className={`btn btn-wa ${size}`} data-track="whatsapp_click"><WhatsApp size={18} />{labels.whatsappUs}</a>
    </>
  );
  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_var(--line),0_8px_24px_-18px_rgb(8_21_43/0.45)] lg:-top-11" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div className="hidden h-11 bg-deep text-sm text-white/85 lg:block">
        <div className="wrap flex h-full items-center gap-6">
          <p className="mr-auto flex min-w-0 items-center gap-2"><MapPin size={15} className="shrink-0 text-orange" aria-hidden="true" /><span className="truncate">{address}</span></p>
          <a href={`tel:${phone}`} className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-orange" data-track="phone_click"><Phone size={15} className="text-orange" aria-hidden="true" />{phoneDisplay}</a>
          <LangSwitch {...switcher} tone="light" />
        </div>
      </div>
      <div className="wrap flex h-[68px] items-center gap-2 lg:h-[84px]">
        <Link href={home} className="mr-auto flex shrink-0 items-center py-1" aria-label={brand}>
          {logo ? <img src={logo} alt={brand} width={202} height={48} className="h-9 w-auto min-[400px]:h-11 xl:h-12" /> : <span className="font-display text-lg font-extrabold text-navy">{brand}</span>}
        </Link>
        <nav aria-label={labels.nav} className="mr-auto hidden xl:block">
          <ul className="flex gap-4 font-display text-[0.82rem] font-semibold 2xl:gap-6">
            {links("relative inline-flex min-h-11 items-center whitespace-nowrap", "text-ember after:absolute after:inset-x-0 after:bottom-1 after:h-0.5 after:bg-orange")}
          </ul>
        </nav>
        <div className="lg:hidden"><LangSwitch {...switcher} /></div>
        <div className="ml-2 hidden gap-2 md:flex">{buttons("!min-h-11 whitespace-nowrap !px-3.5 !text-[0.8rem]")}</div>
        <button type="button" className="ml-1 inline-flex size-11 items-center justify-center text-navy xl:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? labels.close : labels.menu} onClick={() => setOpen(!open)}>
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label={labels.nav} className="max-h-[calc(100dvh-132px)] overflow-y-auto border-t border-line bg-white xl:hidden">
          <ul className="wrap divide-y divide-line font-display font-semibold">{links("flex min-h-12 items-center", "text-ember")}</ul>
          <div className="wrap grid grid-cols-2 gap-2 py-4 md:hidden">{buttons("!px-2")}</div>
        </nav>
      )}
    </header>
  );
}
