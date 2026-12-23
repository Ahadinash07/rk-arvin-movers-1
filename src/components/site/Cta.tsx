import type { Settings } from "@/lib/schema";
import { telLink, waLink, type Helpers } from "@/lib/site";
import { Phone, WhatsApp } from "./Icons";

export function CallButton({ settings, label, className = "btn-primary", item }: { settings: Settings; label: string; className?: string; item?: string }) {
  return (
    <a href={telLink(settings)} className={`btn ${className}`} data-track="phone_click" data-item={item}>
      <Phone size={18} aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}

export function WaButton({ settings, label, message, className = "btn-wa", track = "whatsapp_click", item }: { settings: Settings; label: string; message: string; className?: string; track?: string; item?: string }) {
  return (
    <a href={waLink(settings, message)} className={`btn ${className}`} target="_blank" rel="noopener" data-track={track} data-item={item}>
      <WhatsApp size={19} />
      <span>{label}</span>
    </a>
  );
}

/** The main call-to-action: full wording, used in heroes and banners. */
export function CtaPair({ settings, h, className = "" }: { settings: Settings; h: Helpers; className?: string }) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:flex-wrap ${className}`}>
      <CallButton settings={settings} label={h.ui("callCta")} className="btn-primary uppercase" />
      <WaButton settings={settings} label={h.ui("whatsappCta")} message={h.ui("waDefault")} />
    </div>
  );
}
