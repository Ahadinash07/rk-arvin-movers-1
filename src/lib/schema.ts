import { z } from "zod";

// No runtime code generation, so the strict Content-Security-Policy is never tripped.
z.config({ jitless: true });

export const LANGS = ["en", "ms"] as const;
export type Lang = (typeof LANGS)[number];

const s = (max = 4000) => z.string().max(max);
export const L = z.object({ en: s(), ms: s() });
export type L = z.infer<typeof L>;

export const ImageRef = z.object({ desktop: s(120), mobile: s(120) });
export type ImageRef = z.infer<typeof ImageRef>;

const link = z.object({ label: L, key: s(60) });
const card = z.object({ title: L, text: L, pageKey: s(60), image: ImageRef, visible: z.boolean() });
const vehicle = z.object({
  title: L,
  text: L,
  formValue: z.enum(["1t", "3t", "5t", "box"]),
  pageKey: s(60),
  image: ImageRef,
  visible: z.boolean(),
});

export const sectionSchemas = {
  hero: z.object({ heading: L, text: L, note: L, image: ImageRef }),
  about: z.object({ eyebrow: L, heading: L, paragraphs: z.array(L).max(12), image: ImageRef, linkLabel: L }),
  services: z.object({ eyebrow: L, heading: L, items: z.array(card).max(24) }),
  fleet: z.object({ eyebrow: L, heading: L, items: z.array(vehicle).max(12), note: L }),
  why: z.object({ eyebrow: L, heading: L, text: L, lead: L, points: z.array(L).max(16), image: ImageRef }),
  areas: z.object({ eyebrow: L, heading: L, text: L, locations: z.array(z.object({ name: L, pageKey: s(60) })).max(40), ctaLabel: L }),
  steps: z.object({ eyebrow: L, heading: L, items: z.array(z.object({ title: L, text: L })).max(10) }),
  gallery: z.object({ eyebrow: L, heading: L, items: z.array(z.object({ image: ImageRef, caption: L })).max(48) }),
  testimonials: z.object({
    eyebrow: L,
    heading: L,
    items: z.array(z.object({ name: s(80), place: s(80), quote: L })).max(24),
  }),
  faq: z.object({ eyebrow: L, heading: L, items: z.array(z.object({ q: L, a: L })).max(40) }),
  cta: z.object({ heading: L, text: L }),
};
export type SectionType = keyof typeof sectionSchemas;
export const SECTION_TYPES = Object.keys(sectionSchemas) as SectionType[];
export type SectionData = { [K in SectionType]: z.infer<(typeof sectionSchemas)[K]> };

export type Section = {
  [K in SectionType]: { id: string; type: K; visible: boolean; data: SectionData[K] };
}[SectionType];

export const Section = z
  .object({ id: s(60).min(1), type: z.enum(SECTION_TYPES as [SectionType, ...SectionType[]]), visible: z.boolean(), data: z.unknown() })
  .transform((v, ctx) => {
    const parsed = sectionSchemas[v.type].safeParse(v.data);
    if (!parsed.success) {
      for (const i of parsed.error.issues) ctx.addIssue({ code: "custom", message: i.message, path: ["data", ...i.path] });
      return z.NEVER;
    }
    return { ...v, data: parsed.data } as Section;
  });

export const PAGE_KINDS = ["home", "about", "services", "vehicles", "areas", "contact", "thankyou", "legal", "landing"] as const;
const slug = z.string().max(90).regex(/^$|^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens");

export const Page = z.object({
  key: s(60).min(1),
  kind: z.enum(PAGE_KINDS),
  visible: z.boolean(),
  slug: z.object({ en: slug, ms: slug }),
  name: L,
  seo: z.object({ title: L, description: L, noindex: z.boolean() }),
  heading: L,
  intro: L,
  image: ImageRef,
  vehicle: z.enum(["", "1t", "3t", "5t", "box"]),
  blocks: z.array(z.object({ heading: L, paragraphs: z.array(L).max(20), bullets: z.array(L).max(30) })).max(30),
  faqs: z.array(z.object({ q: L, a: L })).max(30),
  related: z.array(s(60)).max(12),
});
export type Page = z.infer<typeof Page>;

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a #rrggbb colour");
const idField = (re: RegExp, msg: string) => z.string().max(60).refine((v) => v === "" || re.test(v), msg);
const assetRef = z
  .string()
  .max(300)
  .refine((v) => {
    if (v === "") return true;
    if (v.startsWith("/") && !v.startsWith("//")) return !/\s/.test(v);
    try {
      const u = new URL(v);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }, "Use a path like /og.jpg or an https:// URL");

export const UI_KEYS = [
  "call", "callNow", "callCta", "callUs", "whatsapp", "whatsappCta", "whatsappUs", "menu", "close",
  "language", "skip", "breadcrumbHome", "learnMore", "related", "faqHeading", "quickLinks",
  "contactHeading", "contactPrompt", "contactText", "address", "phone", "registeredAs", "rights", "businessHoursNote",
  "backHome", "notFoundTitle", "notFoundText", "errorTitle", "errorText", "retry",
  "waDefault", "waVehicle", "waService", "mainNav", "footerTag", "viewPhoto", "previous", "next",
] as const;
export type UiKey = (typeof UI_KEYS)[number];

export const Settings = z.object({
  brand: z.object({ name: s(80), registeredName: s(80), tagline: L, logoHeader: assetRef, logoFooter: assetRef }),
  contact: z.object({
    phone: z.string().regex(/^\+\d{8,15}$/, "Use the format +60122633148"),
    phoneDisplay: s(30),
    whatsapp: z.string().regex(/^\d{8,15}$/, "Digits only, with country code"),
    address: L,
    email: z.union([z.literal(""), z.email()]),
  }),
  theme: z.object({ navy: hex, navyDeep: hex, orange: hex, orangeText: hex, paper: hex, ink: hex, muted: hex, line: hex }),
  ui: z.object(Object.fromEntries(UI_KEYS.map((k) => [k, L])) as Record<UiKey, typeof L>),
  nav: z.array(link).max(12),
  footerLinks: z.array(link).max(16),
  seo: z.object({
    ogImage: assetRef,
    noindexSite: z.boolean(),
    noindexLandingPages: z.boolean(),
    googleVerification: s(120),
  }),
  tracking: z.object({
    gtmId: idField(/^GTM-[A-Z0-9]{4,12}$/, "Looks like GTM-XXXXXXX"),
    ga4Id: idField(/^G-[A-Z0-9]{6,14}$/, "Looks like G-XXXXXXXXXX"),
    adsId: idField(/^AW-\d{6,14}$/, "Looks like AW-123456789"),
    adsLabel: idField(/^[\w-]{4,60}$/, "Conversion label from Google Ads"),
    metaPixelId: idField(/^\d{8,20}$/, "Digits only"),
  }),
  leads: z.object({ retentionDays: z.number().int().min(30).max(3650) }),
});
export type Settings = z.infer<typeof Settings>;

export const Content = z.object({ settings: Settings, sections: z.array(Section).max(60), pages: z.array(Page).max(120) });
export type Content = z.infer<typeof Content>;

export const Media = z.object({
  id: s(120),
  file: z.string().regex(/^[a-z0-9-]+\.webp$/),
  width: z.number(),
  height: z.number(),
  bytes: z.number(),
  originalBytes: z.number(),
  alt: L,
  createdAt: s(40),
});
export type Media = z.infer<typeof Media>;

export const ROLES = ["admin", "editor", "sales"] as const;
export type Role = (typeof ROLES)[number];
export const User = z.object({
  id: s(60),
  email: z.email(),
  name: s(80),
  role: z.enum(ROLES),
  passwordHash: s(300),
  createdAt: s(40),
});
export type User = z.infer<typeof User>;

export const LEAD_STATUSES = ["new", "contacted", "qualified", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
const touch = z.object({
  params: z.record(s(60), s(300)),
  landing: s(500),
  referrer: s(500),
  at: s(40),
});
export type Touch = z.infer<typeof touch>;
export const Attribution = z.object({ first: touch, last: touch });

export const Lead = z.object({
  id: s(60),
  eventId: s(60),
  createdAt: s(40),
  updatedAt: s(40),
  name: s(100),
  phone: s(30),
  email: s(120),
  pickup: s(200),
  destination: s(200),
  moveDate: s(20),
  propertyType: s(20),
  lorry: s(20),
  helpers: z.number(),
  message: s(1500),
  language: z.enum(LANGS),
  page: s(300),
  device: s(20),
  browser: s(30),
  consent: z.enum(["granted", "denied", "unset"]),
  attribution: Attribution,
  status: z.enum(LEAD_STATUSES),
  notes: z.array(z.object({ at: s(40), by: s(80), text: s(1000) })).max(100),
  followUp: s(20),
  assignedTo: s(60),
  repeatCount: z.number(),
});
export type Lead = z.infer<typeof Lead>;

export const PHONE_RE = /^\+?[\d\s\-()]{8,20}$/;
export const PROPERTY_TYPES = ["house", "apartment", "condominium", "office"] as const;
export const LORRY_TYPES = ["1t", "3t", "5t", "box", "unsure"] as const;

export const LeadInput = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).regex(PHONE_RE).refine((v) => v.replace(/\D/g, "").length >= 8),
  email: z.union([z.literal(""), z.email().max(120)]),
  pickup: z.string().trim().min(2).max(200),
  destination: z.string().trim().min(2).max(200),
  moveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  propertyType: z.enum(PROPERTY_TYPES),
  lorry: z.enum(LORRY_TYPES),
  helpers: z.coerce.number().int().min(0).max(20),
  message: z.string().trim().max(1500),
  language: z.enum(LANGS),
  page: s(300),
  consent: z.enum(["granted", "denied", "unset"]),
  attribution: Attribution,
  website: s(200), // honeypot
  captcha: s(4000),
});
export type LeadInput = z.infer<typeof LeadInput>;
