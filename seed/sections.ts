import type { ImageRef, Section } from "../src/lib/schema";
import { t } from "./ui";

export const img = (name: string): ImageRef => ({ desktop: name, mobile: `${name}-m` });

export const faqs = [
  {
    q: t("How much does house moving cost in Malaysia?", "Berapakah kos perkhidmatan pindah rumah di Malaysia?"),
    a: t(
      "The price depends on the pickup and destination, the amount of furniture, the lorry size, the number of helpers and how easy it is to reach both addresses. Call or WhatsApp us with these details for a free quotation.",
      "Harga bergantung pada lokasi pengambilan dan destinasi, jumlah perabot, saiz lori, bilangan pembantu serta akses di kedua-dua alamat. Telefon atau WhatsApp kami dengan maklumat ini untuk sebut harga percuma.",
    ),
  },
  {
    q: t("Do you provide house moving services in Selangor?", "Adakah anda menyediakan perkhidmatan pindah rumah di Selangor?"),
    a: t(
      "Yes. We are based in Bandar Putra Permai and help with moves in Selangor, Kuala Lumpur and the wider Klang Valley. Tell us both addresses and we will confirm availability.",
      "Ya. Kami berpangkalan di Bandar Putra Permai dan membantu pemindahan di Selangor, Kuala Lumpur serta sekitar Lembah Klang. Beritahu kami kedua-dua alamat dan kami akan sahkan kekosongan.",
    ),
  },
  {
    q: t("Do you provide movers in Seri Kembangan?", "Adakah anda menyediakan perkhidmatan pindah rumah di Seri Kembangan?"),
    a: t(
      "Yes. Seri Kembangan and Bandar Putra Permai are our home area. We provide lorries with drivers and helpers there.",
      "Ya. Seri Kembangan dan Bandar Putra Permai ialah kawasan utama kami. Kami menyediakan lori bersama pemandu dan pembantu di sana.",
    ),
  },
  {
    q: t("What size lorry do I need for house moving?", "Apakah saiz lori yang sesuai untuk pindah rumah?"),
    a: t(
      "As a guide, a 1-ton lorry suits a few items or a small room move, a 3-ton lorry suits a medium household, and a 5-ton lorry suits a larger home. Send us photos of your items on WhatsApp and we will recommend one.",
      "Sebagai panduan, lori 1 tan sesuai untuk beberapa barang atau pindah bilik, lori 3 tan untuk isi rumah sederhana, dan lori 5 tan untuk rumah yang lebih besar. Hantar gambar barang anda melalui WhatsApp dan kami akan cadangkan lori yang sesuai.",
    ),
  },
  {
    q: t("Do you provide 1-ton, 3-ton and 5-ton lorries?", "Adakah anda menyediakan lori 1 tan, 3 tan dan 5 tan?"),
    a: t("Yes. We operate 1-ton, 3-ton and 5-ton lorries and a box truck.", "Ya. Kami mengendalikan lori 1 tan, 3 tan, 5 tan dan lori kotak."),
  },
  {
    q: t("Do you provide a driver with the moving lorry?", "Adakah lori disediakan bersama pemandu?"),
    a: t("Yes. Our lorry service is provided with a driver.", "Ya. Perkhidmatan lori kami disediakan bersama pemandu."),
  },
  {
    q: t("Are helpers available for loading and unloading?", "Adakah pembantu disediakan untuk memuatkan dan menurunkan barang?"),
    a: t(
      "Yes. Tell us how many helpers you think you need, or describe your items and we will suggest a number. Helpers are confirmed in your quotation.",
      "Ya. Beritahu kami bilangan pembantu yang anda perlukan, atau terangkan barang anda dan kami akan cadangkan bilangannya. Pembantu akan disahkan dalam sebut harga.",
    ),
  },
  {
    q: t("Do you provide apartment and condominium moving?", "Adakah anda menyediakan perkhidmatan pindah apartmen dan kondominium?"),
    a: t(
      "Yes. Please check your building's rules on moving hours, lift booking and loading bay use, and tell us about them when you enquire.",
      "Ya. Sila semak peraturan bangunan anda tentang waktu pindah, tempahan lif dan penggunaan ruang pemunggahan, dan maklumkan kepada kami semasa membuat pertanyaan.",
    ),
  },
  {
    q: t("Can I book a box truck for moving?", "Bolehkah saya menempah lori kotak untuk pindah rumah?"),
    a: t(
      "Yes. A box truck has an enclosed cargo area, which helps keep household items covered on the road. Ask us about availability for your date.",
      "Ya. Lori kotak mempunyai ruang kargo tertutup yang membantu melindungi barang rumah semasa perjalanan. Tanya kami tentang kekosongan pada tarikh anda.",
    ),
  },
  {
    q: t("How can I request a moving quotation?", "Bagaimanakah saya boleh mendapatkan sebut harga?"),
    a: t(
      "Call +60122633148 or message the same number on WhatsApp.",
      "Telefon +60122633148 atau hantar mesej WhatsApp ke nombor yang sama.",
    ),
  },
  {
    q: t("How early should I book my moving service?", "Berapa awal saya perlu membuat tempahan?"),
    a: t(
      "Book as early as you can, especially for weekends, month-end and public holidays. If your move is urgent, call us and we will tell you what is available.",
      "Tempah seawal mungkin, terutamanya untuk hujung minggu, hujung bulan dan cuti umum. Jika pemindahan anda segera, telefon kami dan kami akan maklumkan kekosongan.",
    ),
  },
  {
    q: t("Do you provide office relocation services?", "Adakah anda menyediakan perkhidmatan pindah pejabat?"),
    a: t(
      "Yes. We provide transportation and moving help for office furniture, equipment and business belongings.",
      "Ya. Kami menyediakan pengangkutan dan bantuan pemindahan untuk perabot pejabat, peralatan dan barangan perniagaan.",
    ),
  },
];

const card = (title: [string, string], text: [string, string], pageKey: string, image: string) => ({
  title: t(...title),
  text: t(...text),
  pageKey,
  image: img(image),
  visible: true,
});

export const sections: Section[] = [
  {
    id: "hero",
    type: "hero",
    visible: true,
    data: {
      heading: t(
        "#1 Reliable House Movers in Malaysia – We Make Moving Easy!",
        "#1 Pemindah Rumah Dipercayai di Malaysia – Kami Permudahkan Urusan Pindah!",
      ),
      text: t(
        "Moving house, apartment or office? RK ARVIN MOVERS provides reliable lorry transportation with experienced drivers and helpers to make your move easier.",
        "Nak pindah rumah, apartmen atau pejabat? RK ARVIN MOVERS menyediakan pengangkutan lori yang boleh dipercayai bersama pemandu dan pembantu berpengalaman untuk memudahkan pemindahan anda.",
      ),
      note: t("1-ton, 3-ton and 5-ton lorries · Box truck · Drivers and helpers", "Lori 1 tan, 3 tan dan 5 tan · Lori kotak · Pemandu dan pembantu"),
      image: img("villa-unloading"),
    },
  },
  {
    id: "about",
    type: "about",
    visible: true,
    data: {
      eyebrow: t("About us", "Tentang kami"),
      heading: t("Moving Made Easier with RK ARVIN MOVERS", "Pindah Jadi Lebih Mudah bersama RK ARVIN MOVERS"),
      paragraphs: [
        t(
          "At RK ARVIN MOVERS, we make house and office relocation easier with reliable transportation and professional moving assistance.",
          "Di RK ARVIN MOVERS, kami memudahkan pemindahan rumah dan pejabat dengan pengangkutan yang boleh dipercayai serta bantuan pemindahan yang profesional.",
        ),
        t(
          "Whether you’re moving from an apartment, condominium, landed house or office, we have different lorry sizes to suit your requirements.",
          "Sama ada anda berpindah dari apartmen, kondominium, rumah bertanah atau pejabat, kami mempunyai pelbagai saiz lori mengikut keperluan anda.",
        ),
        t(
          "Our services include 1-ton, 3-ton and 5-ton lorries, experienced drivers and additional helpers for loading and unloading.",
          "Perkhidmatan kami merangkumi lori 1 tan, 3 tan dan 5 tan, pemandu berpengalaman serta pembantu tambahan untuk memuatkan dan menurunkan barang.",
        ),
        t(
          "From your first enquiry to moving day, we’re here to make your relocation simple and hassle-free.",
          "Dari pertanyaan pertama hingga hari pemindahan, kami bersedia memastikan urusan pindah anda mudah dan tanpa kerumitan.",
        ),
      ],
      image: img("sideboard-carry"),
      linkLabel: t("More about us", "Lebih lanjut tentang kami"),
    },
  },
  {
    id: "services",
    type: "services",
    visible: true,
    data: {
      eyebrow: t("Our services", "Perkhidmatan kami"),
      heading: t("Complete Moving and Transportation Solutions", "Penyelesaian Lengkap untuk Pindah Rumah dan Pengangkutan"),
      items: [
        card(
          ["House Moving Services", "Perkhidmatan Pindah Rumah"],
          [
            "Looking for professional house movers in Malaysia? We relocate households with suitable lorries, drivers and helpers to carry furniture, appliances and belongings.",
            "Mencari perkhidmatan pindah rumah yang boleh dipercayai? Kami menyediakan lori, pemandu dan pembantu untuk memindahkan perabot, peralatan elektrik dan barangan rumah anda.",
          ],
          "house",
          "sofa-carry",
        ),
        card(
          ["Apartment & Condominium Moving", "Pindah Apartmen dan Kondominium"],
          [
            "Moving into a new apartment or condominium? We provide transport and manpower for furniture, appliances and personal belongings.",
            "Berpindah ke apartmen atau kondominium baharu? Kami menyediakan pengangkutan dan tenaga kerja untuk perabot, peralatan elektrik serta barangan peribadi.",
          ],
          "condo",
          "condo-trolley",
        ),
        card(
          ["Office Relocation", "Pindah Pejabat"],
          [
            "Planning to relocate your office? We help transport office furniture, equipment and other business belongings.",
            "Merancang untuk berpindah pejabat? Kami membantu mengangkut perabot pejabat, peralatan dan barangan perniagaan.",
          ],
          "office",
          "office-move",
        ),
        card(
          ["Furniture Moving", "Pengangkutan Perabot"],
          [
            "Need to move furniture to another location? We provide suitable vehicles and manpower for furniture transport.",
            "Perlu memindahkan perabot ke lokasi lain? Kami menyediakan lori dan tenaga kerja yang sesuai untuk pengangkutan perabot.",
          ],
          "furniture",
          "armchair-handover",
        ),
        card(
          ["Lorry Moving Services", "Perkhidmatan Lori Pindah"],
          [
            "Choose from our 1-ton, 3-ton and 5-ton lorries according to what you need to transport.",
            "Pilih lori 1 tan, 3 tan atau 5 tan mengikut keperluan pengangkutan anda.",
          ],
          "lorry",
          "terrace-loading",
        ),
        card(
          ["Box Truck Transportation", "Pengangkutan Lori Kotak"],
          [
            "Our enclosed box truck is another option for suitable household and commercial moving requirements.",
            "Lori kotak tertutup kami ialah pilihan lain untuk barangan rumah dan keperluan pengangkutan komersial yang bersesuaian.",
          ],
          "box",
          "loading-bay",
        ),
      ],
    },
  },
  {
    id: "fleet",
    type: "fleet",
    visible: true,
    data: {
      eyebrow: t("Our fleet", "Pilihan lori kami"),
      heading: t("Choose the Right Lorry for Your Moving Requirements", "Pilih Lori yang Sesuai untuk Keperluan Pemindahan Anda"),
      items: (
        [
          ["1-Ton Lorry", "Lori 1 Tan", "Suitable for smaller transport needs, selected furniture moves and smaller household relocations.", "Sesuai untuk pengangkutan barangan dalam kuantiti kecil, perabot tertentu dan pemindahan rumah berskala kecil.", "1t", "lorry1", "armchair-handover"],
          ["3-Ton Lorry", "Lori 3 Tan", "Suitable for medium-sized household moves, furniture transport and larger deliveries.", "Sesuai untuk pemindahan rumah bersaiz sederhana, pengangkutan perabot dan penghantaran barangan yang lebih besar.", "3t", "lorry3", "terrace-loading"],
          ["5-Ton Lorry", "Lori 5 Tan", "Suitable for larger household relocations and transporting multiple furniture items.", "Sesuai untuk pemindahan rumah berskala besar dan pengangkutan pelbagai barangan perabot.", "5t", "lorry5", "street-cabinet"],
          ["Box Truck", "Lori Kotak (Box Truck)", "An enclosed option for household belongings, furniture and suitable commercial transport.", "Pilihan pengangkutan tertutup untuk barangan rumah, perabot dan keperluan komersial yang bersesuaian.", "box", "box", "loading-bay"],
        ] as const
      ).map(([en, ms, den, dms, formValue, pageKey, image]) => ({
        title: t(en, ms),
        text: t(den, dms),
        formValue,
        pageKey,
        image: img(image),
        visible: true,
      })),
      note: t(
        "Photos are illustrative. Ask us which vehicle is available for your date.",
        "Gambar adalah sebagai ilustrasi. Tanya kami lori yang tersedia pada tarikh anda.",
      ),
    },
  },
  {
    id: "why",
    type: "why",
    visible: true,
    data: {
      eyebrow: t("Why us", "Mengapa kami"),
      heading: t("Your Reliable Partner for House Moving in Malaysia", "Rakan Pilihan Anda untuk Perkhidmatan Pindah Rumah di Malaysia"),
      text: t(
        "Moving to a new home or office should be a smooth experience. We provide transport and manpower so your belongings get there conveniently, with vehicle capacities to suit small and large moves.",
        "Berpindah ke rumah atau pejabat baharu memerlukan perancangan dan pengangkutan yang sesuai. Kami menyediakan pengangkutan dan tenaga kerja untuk memudahkan pemindahan anda, dengan pelbagai kapasiti lori untuk pindah kecil mahupun besar.",
      ),
      lead: t("Why choose us?", "Kelebihan kami"),
      points: [
        t("Multiple lorry capacities available", "Pilihan pelbagai kapasiti lori"),
        t("1-ton, 3-ton and 5-ton lorries", "Lori 1 tan, 3 tan dan 5 tan"),
        t("Box truck transportation", "Perkhidmatan lori kotak"),
        t("Drivers and moving helpers", "Pemandu dan pembantu pindah rumah"),
        t("Residential and commercial moving", "Pemindahan rumah dan pejabat"),
        t("Loading and unloading assistance", "Bantuan memuatkan dan menurunkan barang"),
        t("Easy booking by phone or WhatsApp", "Tempahan mudah melalui telefon atau WhatsApp"),
        t("Free instant quotation enquiries", "Sebut harga percuma"),
      ],
      image: img("condo-trolley"),
    },
  },
  {
    id: "areas",
    type: "areas",
    visible: true,
    data: {
      eyebrow: t("Areas we serve", "Kawasan perkhidmatan"),
      heading: t("House Moving Services in Selangor and Kuala Lumpur", "Perkhidmatan Pindah Rumah di Selangor dan Kuala Lumpur"),
      text: t(
        "RK ARVIN MOVERS provides moving and transportation assistance in Bandar Putra Permai, Seri Kembangan and surrounding areas.",
        "Kami menyediakan perkhidmatan pindah rumah dan pengangkutan di Bandar Putra Permai, Seri Kembangan dan kawasan sekitarnya.",
      ),
      locations: [
        ["Bandar Putra Permai", "", "seri-kembangan"],
        ["Seri Kembangan", "", "seri-kembangan"],
        ["Puchong", "", ""],
        ["Balakong", "", ""],
        ["Bukit Jalil", "", ""],
        ["Cheras", "", ""],
        ["Putrajaya", "", ""],
        ["Cyberjaya", "", ""],
        ["Kuala Lumpur", "", "kl"],
        ["Petaling Jaya", "", ""],
        ["Selangor", "", "selangor"],
        ["Klang Valley", "Lembah Klang", ""],
      ].map(([en, ms, pageKey]) => ({ name: t(en, ms || en), pageKey })),
      ctaLabel: t("Check Moving Availability", "Semak Kekosongan Pemindahan"),
    },
  },
  {
    id: "steps",
    type: "steps",
    visible: true,
    data: {
      eyebrow: t("How it works", "Cara ia berfungsi"),
      heading: t("Moving Made Simple in 5 Easy Steps", "Pindah Mudah dalam 5 Langkah"),
      items: [
        { title: t("Contact us", "Hubungi kami"), text: t("Call or WhatsApp us to discuss your moving requirements.", "Hubungi kami melalui telefon atau WhatsApp untuk berkongsi keperluan pemindahan anda.") },
        { title: t("Share your details", "Kongsi maklumat"), text: t("Tell us your pickup location, destination, moving date and property type.", "Berikan lokasi pengambilan, destinasi, tarikh pindah dan jenis kediaman anda.") },
        { title: t("Get your quote", "Terima sebut harga"), text: t("We assess your requirements and recommend a suitable vehicle and manpower.", "Kami menilai keperluan anda dan mencadangkan lori serta bilangan pembantu yang sesuai.") },
        { title: t("Confirm your booking", "Sahkan tempahan"), text: t("Confirm the quotation and schedule your moving date.", "Sahkan sebut harga dan tetapkan tarikh pemindahan anda.") },
        { title: t("Moving day", "Hari pemindahan"), text: t("Our driver and helpers assist with transport, loading and unloading as agreed.", "Pemandu dan pembantu kami membantu pengangkutan, pemunggahan dan penurunan barang seperti yang dipersetujui.") },
      ],
    },
  },
  {
    id: "gallery",
    type: "gallery",
    visible: true,
    data: {
      eyebrow: t("Gallery", "Galeri"),
      heading: t("Moving in pictures", "Gambaran kerja pemindahan"),
      items: ["villa-unloading", "sofa-carry", "office-move", "condo-trolley", "sideboard-carry", "loading-bay", "armchair-handover", "terrace-loading", "street-cabinet"].map((name) => ({
        image: img(name),
        caption: t("", ""),
      })),
    },
  },
  {
    id: "testimonials",
    type: "testimonials",
    visible: true,
    data: { eyebrow: t("Testimonials", "Testimoni"), heading: t("What our customers say", "Kata pelanggan kami"), items: [] },
  },
  {
    id: "faq",
    type: "faq",
    visible: true,
    data: { eyebrow: t("FAQ", "Soalan lazim"), heading: t("Questions before you book", "Soalan sebelum anda menempah"), items: faqs },
  },
  {
    id: "cta",
    type: "cta",
    visible: true,
    data: {
      heading: t("Ready to Move? Get Your Free Instant Quote Today!", "Nak Berpindah? Dapatkan Sebut Harga Percuma Hari Ini!"),
      text: t(
        "Whether you are moving an apartment, family home or office, RK ARVIN MOVERS is ready to assist with suitable vehicles, drivers and helpers. Call us today and tell us about your move.",
        "Sama ada anda berpindah dari apartmen, rumah keluarga atau pejabat, RK ARVIN MOVERS sedia membantu dengan lori, pemandu dan pembantu yang sesuai. Hubungi kami hari ini.",
      ),
    },
  },
];
