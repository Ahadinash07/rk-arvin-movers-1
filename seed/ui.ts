import type { L, UiKey } from "../src/lib/schema";

export const t = (en: string, ms: string): L => ({ en, ms });

export const ui: Record<UiKey, L> = {
  call: t("Call", "Telefon"),
  callNow: t("Call Now", "Hubungi Sekarang"),
  callCta: t("Call Us", "Hubungi Kami"),
  whatsapp: t("WhatsApp", "WhatsApp"),
  whatsappCta: t("WhatsApp Us", "WhatsApp Kami"),
  menu: t("Menu", "Menu"),
  close: t("Close", "Tutup"),
  callUs: t("Call Us", "Telefon Kami"),
  whatsappUs: t("WhatsApp Us", "WhatsApp Kami"),
  contactPrompt: t("Talk to us about your move", "Bincang dengan kami tentang pemindahan anda"),
  contactText: t(
    "Call or WhatsApp with your pickup location, destination and moving date for a free quotation.",
    "Telefon atau WhatsApp kami dengan lokasi pengambilan, destinasi dan tarikh pindah untuk sebut harga percuma.",
  ),
  viewPhoto: t("View photo", "Lihat gambar"),
  previous: t("Previous", "Sebelum"),
  next: t("Next", "Seterusnya"),
  language: t("Language", "Bahasa"),
  skip: t("Skip to content", "Terus ke kandungan"),
  breadcrumbHome: t("Home", "Laman Utama"),
  learnMore: t("Service details", "Butiran perkhidmatan"),
  related: t("Related moving services", "Perkhidmatan berkaitan"),
  faqHeading: t("Common questions", "Soalan lazim"),
  quickLinks: t("Quick links", "Pautan pantas"),
  contactHeading: t("Contact", "Hubungi"),
  address: t("Address", "Alamat"),
  phone: t("Phone", "Telefon"),
  registeredAs: t("Registered business name", "Nama perniagaan berdaftar"),
  rights: t("All rights reserved.", "Hak cipta terpelihara."),
  businessHoursNote: t("Call or WhatsApp to check availability.", "Telefon atau WhatsApp untuk semak kekosongan."),
  backHome: t("Back to home", "Kembali ke laman utama"),
  notFoundTitle: t("We could not find that page", "Halaman tidak dijumpai"),
  notFoundText: t(
    "The link may be old or mistyped. Go to the home page or call us about your move.",
    "Pautan mungkin lama atau tersalah taip. Kembali ke laman utama atau telefon kami tentang pemindahan anda.",
  ),
  errorTitle: t("Something went wrong", "Berlaku ralat"),
  errorText: t("Please try again, or call us.", "Sila cuba lagi, atau telefon kami."),
  retry: t("Try again", "Cuba lagi"),
  waDefault: t(
    "Hello RK ARVIN MOVERS, I am looking for house moving services. I would like to get a free instant quotation. Please contact me.",
    "Hai RK ARVIN MOVERS, saya ingin mendapatkan perkhidmatan pindah rumah dan sebut harga percuma. Sila hubungi saya.",
  ),
  waVehicle: t(
    "Hello RK ARVIN MOVERS, I would like a free quotation for moving with your {name}.",
    "Hai RK ARVIN MOVERS, saya ingin sebut harga percuma untuk pindah menggunakan {name}.",
  ),
  waService: t(
    "Hello RK ARVIN MOVERS, I would like a free quotation for {name}.",
    "Hai RK ARVIN MOVERS, saya ingin sebut harga percuma untuk {name}.",
  ),
  mainNav: t("Main navigation", "Navigasi utama"),
  footerTag: t(
    "House Moving | Residential Relocation | Lorry Transportation | Furniture Moving",
    "Pindah Rumah | Pemindahan Kediaman | Pengangkutan Lori | Pindah Perabot",
  ),
};
