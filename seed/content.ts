import type { Content, Settings } from "../src/lib/schema";
import { pages } from "./pages";
import { sections } from "./sections";
import { t, ui } from "./ui";

const link = (key: string, en: string, ms: string) => ({ key, label: t(en, ms) });

export const settings: Settings = {
  brand: {
    name: "RK ARVIN MOVERS",
    registeredName: "RK ARVIN MARKETING",
    tagline: t("Moving Homes. Moving Lives.", "Moving Homes. Moving Lives."),
    logoHeader: "/brand/logo-header.svg",
    logoFooter: "/brand/logo-footer.svg",
  },
  contact: {
    phone: "+60122633148",
    phoneDisplay: "+60 12-263 3148",
    whatsapp: "60122633148",
    address: t(
      "A-4-20, PSN Putra Permai Selesa, Bandar Putra Permai, Selangor, Malaysia.",
      "A-4-20, PSN Putra Permai Selesa, Bandar Putra Permai, Selangor, Malaysia.",
    ),
    email: "",
  },
  theme: {
    navy: "#0d1f3c",
    navyDeep: "#08152b",
    orange: "#f5761a",
    orangeText: "#a84a05",
    paper: "#f6f3ee",
    ink: "#14213a",
    muted: "#4a5468",
    line: "#ddd6ca",
  },
  ui,
  nav: [
    link("home", "Home", "Utama"),
    link("about", "About Us", "Tentang Kami"),
    link("services", "Our Services", "Perkhidmatan"),
    link("vehicles", "Our Vehicles", "Lori Kami"),
    link("areas", "Areas We Serve", "Kawasan"),
    link("contact", "Contact Us", "Hubungi"),
  ],
  footerLinks: [
    link("home", "Home", "Laman Utama"),
    link("about", "About Us", "Tentang Kami"),
    link("services", "Our Services", "Perkhidmatan Kami"),
    link("vehicles", "Our Vehicles", "Lori Kami"),
    link("areas", "Areas We Serve", "Kawasan Perkhidmatan"),
    link("contact", "Contact Us", "Hubungi Kami"),
    link("privacy", "Privacy Policy", "Dasar Privasi"),
    link("terms", "Terms and Conditions", "Terma dan Syarat"),
  ],
  seo: { ogImage: "/og.jpg", noindexSite: false, noindexLandingPages: false, googleVerification: "" },
  tracking: { gtmId: "", ga4Id: "", adsId: "", adsLabel: "", metaPixelId: "" },
  leads: { retentionDays: 365 },
};

export const seedContent: Content = { settings, sections, pages };

export const imageAlts: Record<string, [string, string]> = {
  "condo-trolley": ["Two movers wheeling boxes and wrapped furniture out of a condominium entrance", "Dua pekerja menolak kotak dan perabot berbalut keluar dari pintu masuk kondominium"],
  "villa-unloading": ["Movers unloading a wrapped armchair and boxes from a box truck outside a house", "Pekerja menurunkan kerusi berbalut dan kotak dari lori kotak di hadapan rumah"],
  "sideboard-carry": ["Two movers carrying a blanket-wrapped sideboard out of a house", "Dua pekerja mengangkat kabinet berbalut kain keluar dari rumah"],
  "loading-bay": ["Movers strapping boxes inside a box truck at an apartment loading bay", "Pekerja mengikat kotak dalam lori kotak di ruang pemunggahan apartmen"],
  "armchair-handover": ["Movers passing a box out of a truck beside a wrapped armchair", "Pekerja menghulurkan kotak dari lori di sebelah kerusi berbalut"],
  "terrace-loading": ["Moving lorry being loaded with boxes outside terrace houses", "Lori pindah sedang dimuatkan dengan kotak di hadapan rumah teres"],
  "sofa-carry": ["Two movers carrying a covered sofa through a house gate", "Dua pekerja mengangkat sofa bersalut melalui pagar rumah"],
  "office-move": ["Movers pushing wrapped monitors, a chair and boxes through an office", "Pekerja menolak monitor berbalut, kerusi dan kotak di dalam pejabat"],
  "street-cabinet": ["Movers lifting a wooden cabinet from a lorry tail lift on a residential street", "Pekerja menurunkan kabinet kayu dari lori di jalan kawasan perumahan"],
};
