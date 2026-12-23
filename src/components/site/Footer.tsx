import Link from "next/link";
import type { Settings } from "@/lib/schema";
import { telLink, waLink, type Helpers } from "@/lib/site";
import { LangSwitch, type Switcher } from "./Header";
import { MapPin, Phone, WhatsApp } from "./Icons";

export function Footer({ settings, h, switcher }: { settings: Settings; h: Helpers; switcher: Switcher }) {
  const links = settings.footerLinks.map((l) => ({ label: h.tr(l.label), href: h.href(l.key) })).filter((l): l is { label: string; href: string } => !!l.href);
  const row = "flex min-h-11 items-center gap-3 hover:text-white";
  return (
    <footer className="bg-deep text-white/80">
      <div className="wrap grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          {settings.brand.logoFooter ? <img src={settings.brand.logoFooter} alt={settings.brand.name} width={320} height={56} loading="lazy" className="h-auto w-full max-w-[340px]" /> : <p className="font-display text-2xl font-extrabold text-white">{settings.brand.name}</p>}
          <p className="mt-6 max-w-sm">{h.ui("footerTag")}</p>
        </div>
        <nav aria-label={h.ui("quickLinks")}>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-white">{h.ui("quickLinks")}</h2>
          <ul className="grid grid-cols-2 gap-x-4 md:grid-cols-1">
            {links.map((l) => (
              <li key={l.href}><Link href={l.href} className={row}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-white">{h.ui("contactHeading")}</h2>
          <address className="not-italic">
            <p className="mb-2 flex gap-3"><MapPin size={20} className="mt-1 shrink-0 text-orange" aria-hidden="true" />{h.tr(settings.contact.address)}</p>
            <a href={telLink(settings)} className={row} data-track="phone_click"><Phone size={20} className="text-orange" aria-hidden="true" />{h.ui("call")}: {settings.contact.phoneDisplay}</a>
            <a href={waLink(settings, h.ui("waDefault"))} className={row} target="_blank" rel="noopener" data-track="whatsapp_click"><WhatsApp className="text-orange" />{h.ui("whatsapp")}: {settings.contact.phoneDisplay}</a>
            {settings.contact.email && <a href={`mailto:${settings.contact.email}`} className={row}>{settings.contact.email}</a>}
          </address>
          <div className="mt-3"><LangSwitch {...switcher} tone="light" /></div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="wrap flex flex-col gap-2 py-5 text-sm md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {settings.brand.name}. {h.ui("registeredAs")}: {settings.brand.registeredName}. {h.ui("rights")}</p>
        </div>
      </div>
    </footer>
  );
}
