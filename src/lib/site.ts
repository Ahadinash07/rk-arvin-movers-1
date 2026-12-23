import type { Content, Lang, Page, Settings, UiKey } from "./schema";

export function pathFor(lang: Lang, page: Page) {
  const prefix = lang === "ms" ? "/ms" : "";
  return page.kind === "home" ? `${prefix}/` : `${prefix}/${page.slug[lang]}/`;
}

export function makeHelpers(content: Content, lang: Lang) {
  const byKey = new Map(content.pages.filter((p) => p.visible).map((p) => [p.key, p]));
  const tr = (v: { en: string; ms: string }) => v[lang] || v.en;
  return {
    lang,
    tr,
    ui: (k: UiKey) => tr(content.settings.ui[k]),
    page: (key: string) => byKey.get(key),
    href: (key: string) => {
      const p = byKey.get(key);
      return p ? pathFor(lang, p) : undefined;
    },
  };
}
export type Helpers = ReturnType<typeof makeHelpers>;

export const waLink = (settings: Settings, message: string) => `https://wa.me/${settings.contact.whatsapp}?text=${encodeURIComponent(message)}`;
export const telLink = (settings: Settings) => `tel:${settings.contact.phone}`;
export function safeUrl(raw: string, base: string, fallback = "/og.jpg"): string {
  try {
    return new URL(raw || fallback, base).href;
  } catch {
    try {
      return new URL(fallback, base).href;
    } catch {
      return fallback;
    }
  }
}
export const siteUrl = () => {
  const raw =
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "http://localhost:3000";
  const cleaned = raw.trim().replace(/\/$/, "");
  try {
    return new URL(cleaned).href.replace(/\/$/, "");
  } catch {
    return "http://localhost:3000";
  }
};
