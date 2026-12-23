import type { L, Page } from "../src/lib/schema";
import { img } from "./sections";
import { t } from "./ui";

type Pair = [string, string];
type Block = { h: Pair; p?: Pair[]; b?: Pair[] };
type Def = {
  key: string;
  kind: Page["kind"];
  slug: Pair;
  name: Pair;
  title: Pair;
  desc: Pair;
  heading: Pair;
  intro: Pair;
  image?: string;
  vehicle?: Page["vehicle"];
  blocks?: Block[];
  faqs?: [Pair, Pair][];
  related?: string[];
  noindex?: boolean;
};

const L2 = (p: Pair): L => t(p[0], p[1]);

const page = (d: Def): Page => ({
  key: d.key,
  kind: d.kind,
  visible: true,
  slug: { en: d.slug[0], ms: d.slug[1] },
  name: L2(d.name),
  seo: { title: L2(d.title), description: L2(d.desc), noindex: d.noindex ?? false },
  heading: L2(d.heading),
  intro: L2(d.intro),
  image: d.image ? img(d.image) : { desktop: "", mobile: "" },
  vehicle: d.vehicle ?? "",
  blocks: (d.blocks ?? []).map((b) => ({ heading: L2(b.h), paragraphs: (b.p ?? []).map(L2), bullets: (b.b ?? []).map(L2) })),
  faqs: (d.faqs ?? []).map(([q, a]) => ({ q: L2(q), a: L2(a) })),
  related: d.related ?? [],
});

const core: Def[] = [
  {
    key: "home",
    kind: "home",
    slug: ["", ""],
    name: ["Home", "Laman Utama"],
    title: ["House Movers Malaysia | Lorry, Driver & Helpers | RK ARVIN MOVERS", "Pindah Rumah Malaysia | Lori, Pemandu & Pembantu | RK ARVIN MOVERS"],
    desc: [
      "House moving services in Selangor and Kuala Lumpur with 1, 3 and 5-ton lorries, box truck, drivers and helpers. Call +60122633148 for a free quote.",
      "Servis pindah rumah di Selangor dan Kuala Lumpur dengan lori 1, 3 dan 5 tan, lori kotak, pemandu dan pembantu. Telefon +60122633148 untuk sebut harga percuma.",
    ],
    heading: ["", ""],
    intro: ["", ""],
  },
  {
    key: "about",
    kind: "about",
    slug: ["about-us", "tentang-kami"],
    name: ["About Us", "Tentang Kami"],
    title: ["About RK ARVIN MOVERS | Moving Company in Bandar Putra Permai", "Tentang RK ARVIN MOVERS | Syarikat Pindah Rumah di Bandar Putra Permai"],
    desc: [
      "RK ARVIN MOVERS is a moving and lorry transport service based in Bandar Putra Permai, Selangor, providing lorries with drivers and helpers.",
      "RK ARVIN MOVERS ialah perkhidmatan pindah rumah dan pengangkutan lori di Bandar Putra Permai, Selangor, bersama pemandu dan pembantu.",
    ],
    heading: ["About RK ARVIN MOVERS", "Tentang RK ARVIN MOVERS"],
    intro: [
      "Moving homes. Moving lives. We are a moving and lorry transport service based in Bandar Putra Permai, Selangor.",
      "Memindahkan rumah, memudahkan kehidupan. Kami ialah perkhidmatan pindah rumah dan pengangkutan lori yang berpangkalan di Bandar Putra Permai, Selangor.",
    ],
  },
  {
    key: "services",
    kind: "services",
    slug: ["our-services", "servis-kami"],
    name: ["Our Services", "Perkhidmatan Kami"],
    title: ["Moving Services Selangor & KL | RK ARVIN MOVERS", "Perkhidmatan Pindah Selangor & KL | RK ARVIN MOVERS"],
    desc: [
      "House, apartment, office and furniture moving plus lorry and box truck transport with drivers and helpers across the Klang Valley.",
      "Pindah rumah, apartmen, pejabat dan perabot serta pengangkutan lori dan lori kotak bersama pemandu dan pembantu di Lembah Klang.",
    ],
    heading: ["Our moving services", "Perkhidmatan pindah kami"],
    intro: [
      "Choose the service that matches your move. Every job starts with a free quotation by phone or WhatsApp.",
      "Pilih perkhidmatan yang sepadan dengan pemindahan anda. Setiap kerja bermula dengan sebut harga percuma melalui telefon atau WhatsApp.",
    ],
    related: ["house", "selangor", "kl", "seri-kembangan", "condo", "office", "furniture", "lorry"],
  },
  {
    key: "vehicles",
    kind: "vehicles",
    slug: ["our-vehicles", "lori-kami"],
    name: ["Our Vehicles", "Lori Kami"],
    title: ["1, 3 & 5-Ton Lorries and Box Truck | RK ARVIN MOVERS", "Lori 1, 3 & 5 Tan dan Lori Kotak | RK ARVIN MOVERS"],
    desc: [
      "Compare our 1-ton, 3-ton and 5-ton lorries and box truck for house moving. Each is booked with a driver; helpers are available.",
      "Bandingkan lori 1 tan, 3 tan, 5 tan dan lori kotak kami untuk pindah rumah. Disediakan bersama pemandu; pembantu boleh ditempah.",
    ],
    heading: ["Our vehicles", "Lori kami"],
    intro: [
      "Four options for different amounts of furniture. If you are not sure which one fits, send us photos and we will suggest one.",
      "Empat pilihan untuk jumlah perabot yang berbeza. Jika tidak pasti, hantar gambar barang anda dan kami akan cadangkan lori yang sesuai.",
    ],
    related: ["lorry1", "lorry3", "lorry5", "box"],
  },
  {
    key: "areas",
    kind: "areas",
    slug: ["areas-we-serve", "kawasan-perkhidmatan"],
    name: ["Areas We Serve", "Kawasan Perkhidmatan"],
    title: ["Movers in Seri Kembangan, Puchong, Cheras & KL | RK ARVIN", "Pindah Rumah Seri Kembangan, Puchong, Cheras & KL | RK ARVIN"],
    desc: [
      "Moving help in Bandar Putra Permai, Seri Kembangan, Puchong, Cheras, Bukit Jalil, Putrajaya, Cyberjaya, Kuala Lumpur and the Klang Valley.",
      "Bantuan pindah rumah di Bandar Putra Permai, Seri Kembangan, Puchong, Cheras, Bukit Jalil, Putrajaya, Cyberjaya, Kuala Lumpur dan Lembah Klang.",
    ],
    heading: ["Areas we serve", "Kawasan perkhidmatan kami"],
    intro: [
      "Our base is in Bandar Putra Permai. Tell us your pickup and destination and we will confirm availability.",
      "Pangkalan kami di Bandar Putra Permai. Beritahu lokasi pengambilan dan destinasi anda dan kami akan sahkan kekosongan.",
    ],
    related: ["seri-kembangan", "selangor", "kl"],
  },
  {
    key: "contact",
    kind: "contact",
    slug: ["contact-us", "hubungi-kami"],
    name: ["Contact Us", "Hubungi Kami"],
    title: ["Contact RK ARVIN MOVERS | Free Moving Quote +60122633148", "Hubungi RK ARVIN MOVERS | Sebut Harga Percuma +60122633148"],
    desc: [
      "Call or WhatsApp +60122633148 for a free moving quotation, with your pickup, destination and moving date.",
      "Telefon atau WhatsApp +60122633148 untuk sebut harga percuma, dengan lokasi pengambilan, destinasi dan tarikh pindah.",
    ],
    heading: ["Contact us", "Hubungi kami"],
    intro: ["The quickest way to get a price is to call. You can also message us on WhatsApp.", "Cara paling pantas mendapatkan harga ialah menelefon. Anda juga boleh WhatsApp kami."],
  },
  {
    key: "privacy",
    kind: "legal",
    slug: ["privacy-policy", "dasar-privasi"],
    name: ["Privacy Policy", "Dasar Privasi"],
    title: ["Privacy Policy | RK ARVIN MOVERS", "Dasar Privasi | RK ARVIN MOVERS"],
    desc: ["How RK ARVIN MARKETING collects and uses your personal data.", "Cara RK ARVIN MARKETING mengumpul dan menggunakan data peribadi anda."],
    heading: ["Privacy Policy", "Dasar Privasi"],
    intro: [
      "RK ARVIN MOVERS is operated by RK ARVIN MARKETING, A-4-20, PSN Putra Permai Selesa, Bandar Putra Permai, Selangor, Malaysia. This notice explains how we handle personal data, having regard to Malaysia's Personal Data Protection Act 2010.",
      "RK ARVIN MOVERS dikendalikan oleh RK ARVIN MARKETING, A-4-20, PSN Putra Permai Selesa, Bandar Putra Permai, Selangor, Malaysia. Notis ini menerangkan cara kami mengurus data peribadi, selaras dengan Akta Perlindungan Data Peribadi 2010.",
    ],
    blocks: [
      {
        h: ["What we collect", "Maklumat yang dikumpul"],
        p: [["This website has no enquiry form. When you call or message us, we may receive:", "Laman web ini tidak mempunyai borang pertanyaan. Apabila anda menelefon atau menghantar mesej, kami mungkin menerima:"]],
        b: [
          ["Your name and phone number", "Nama dan nombor telefon anda"],
          ["Pickup and destination locations, moving date, property type and your requirements", "Lokasi pengambilan dan destinasi, tarikh pindah, jenis kediaman dan keperluan anda"],
          ["Any photos or messages you send about your items", "Gambar atau mesej yang anda hantar tentang barang anda"],
        ],
      },
      {
        h: ["Why we use it", "Tujuan penggunaan"],
        p: [["To reply to your enquiry, prepare a quotation, arrange your move and measure which adverts bring enquiries. We do not sell your data.", "Untuk membalas pertanyaan, menyediakan sebut harga, mengatur pemindahan dan mengukur iklan yang membawa pertanyaan. Kami tidak menjual data anda."]],
      },
      {
        h: ["Cookies and advertising tools", "Kuki dan alat pengiklanan"],
        p: [["We may use Google Tag Manager, Google Analytics, Google Ads and Meta tools to measure visits and adverts. These tools may set cookies. You can block or delete cookies in your browser settings. WhatsApp messages are also subject to WhatsApp's own privacy policy.", "Kami mungkin menggunakan Google Tag Manager, Google Analytics, Google Ads dan alat Meta untuk mengukur lawatan dan iklan. Alat ini mungkin menetapkan kuki. Anda boleh menyekat atau memadam kuki melalui tetapan pelayar. Mesej WhatsApp juga tertakluk kepada dasar privasi WhatsApp."]],
      },
      {
        h: ["How long we keep it", "Tempoh penyimpanan"],
        p: [["Enquiries are deleted automatically after the retention period set by the business (12 months by default), unless the law requires us to keep records longer.", "Pertanyaan dipadam secara automatik selepas tempoh simpanan yang ditetapkan (12 bulan secara lalai), kecuali undang-undang menghendaki rekod disimpan lebih lama."]],
      },
      {
        h: ["Your choices", "Pilihan anda"],
        p: [["You may ask to see, correct or delete your data, or withdraw consent, by calling or messaging +60122633148.", "Anda boleh meminta untuk melihat, membetulkan atau memadam data anda, atau menarik balik persetujuan, dengan menelefon atau menghantar mesej ke +60122633148."]],
      },
    ],
  },
  {
    key: "terms",
    kind: "legal",
    slug: ["terms-and-conditions", "terma-dan-syarat"],
    name: ["Terms and Conditions", "Terma dan Syarat"],
    title: ["Terms and Conditions | RK ARVIN MOVERS", "Terma dan Syarat | RK ARVIN MOVERS"],
    desc: ["Terms for using this website and requesting a moving quotation.", "Terma penggunaan laman web ini dan permintaan sebut harga."],
    heading: ["Terms and Conditions", "Terma dan Syarat"],
    intro: ["These terms cover this website, operated by RK ARVIN MARKETING.", "Terma ini meliputi laman web ini yang dikendalikan oleh RK ARVIN MARKETING."],
    blocks: [
      { h: ["Quotations", "Sebut harga"], p: [["A call or message does not create a booking. A booking is made only when the quotation and date are confirmed by both sides. The price may change if the items, addresses, access or date differ from what you told us.", "Panggilan atau mesej tidak mewujudkan tempahan. Tempahan hanya sah apabila sebut harga dan tarikh disahkan oleh kedua-dua pihak. Harga boleh berubah jika barang, alamat, akses atau tarikh berbeza daripada yang dimaklumkan."]] },
      {
        h: ["Your responsibilities", "Tanggungjawab anda"],
        b: [
          ["Give accurate details about your items and both addresses", "Berikan maklumat tepat tentang barang dan kedua-dua alamat"],
          ["Arrange building permissions, lift bookings and parking where needed", "Uruskan kebenaran bangunan, tempahan lif dan tempat letak kereta jika perlu"],
          ["Keep cash, jewellery and important documents with you", "Simpan wang tunai, barang kemas dan dokumen penting bersama anda"],
          ["Do not include dangerous, illegal or perishable goods", "Jangan sertakan barang berbahaya, haram atau mudah rosak"],
        ],
      },
      { h: ["Liability and changes", "Liabiliti dan pindaan"], p: [["Any terms on liability, payment and cancellation are agreed with your quotation. Ask us about them before you confirm. We may update these terms, and Malaysian law applies.", "Terma liabiliti, bayaran dan pembatalan dipersetujui bersama sebut harga anda. Tanya kami sebelum mengesahkan. Terma ini mungkin dikemas kini dan tertakluk kepada undang-undang Malaysia."]] },
    ],
  },
];

const landing: Def[] = [
  {
    key: "house",
    kind: "landing",
    slug: ["house-moving-services-malaysia", "servis-pindah-rumah"],
    name: ["House Moving Services", "Servis Pindah Rumah"],
    title: ["House Moving Services Malaysia | Free Quote | RK ARVIN MOVERS", "Servis Pindah Rumah Malaysia | Sebut Harga Percuma | RK ARVIN"],
    desc: ["House moving services in Malaysia's Klang Valley: lorry, driver and helpers for furniture, appliances and boxes. Call for a free quote.", "Servis pindah rumah di Lembah Klang: lori, pemandu dan pembantu untuk perabot, peralatan elektrik dan kotak. Telefon untuk sebut harga percuma."],
    heading: ["House Moving Services in Malaysia", "Servis Pindah Rumah di Malaysia"],
    intro: ["A house move is easier when the lorry is the right size and there are enough hands to carry. We provide both, with a driver, for household relocations around Selangor and Kuala Lumpur.", "Pindah rumah lebih mudah apabila saiz lori tepat dan tenaga mencukupi. Kami menyediakan kedua-duanya bersama pemandu untuk pemindahan isi rumah di sekitar Selangor dan Kuala Lumpur."],
    image: "sofa-carry",
    blocks: [
      { h: ["What we can move", "Barang yang boleh dipindahkan"], b: [["Sofas, beds, mattresses and wardrobes", "Sofa, katil, tilam dan almari"], ["Refrigerators, washing machines and televisions", "Peti sejuk, mesin basuh dan televisyen"], ["Dining sets, desks and cabinets", "Set meja makan, meja kerja dan kabinet"], ["Packed boxes and personal belongings", "Kotak berisi dan barang peribadi"]] },
      { h: ["Preparing for moving day", "Persediaan hari pindah"], p: [["Empty drawers and cupboards, label boxes by room and keep essentials in one bag. If you need help with packing requirements, mention it when you ask for a quote so we can tell you what we can do.", "Kosongkan laci dan almari, labelkan kotak mengikut bilik dan simpan barang penting dalam satu beg. Jika anda memerlukan bantuan pembungkusan, nyatakan semasa meminta sebut harga supaya kami boleh maklumkan apa yang boleh dibantu."]] },
    ],
    faqs: [
      [["Do I need to dismantle furniture first?", "Perlukah saya membuka perabot terlebih dahulu?"], ["Tell us which large pieces may not fit through doors or lifts, so it can be discussed in your quotation.", "Maklumkan perabot besar yang mungkin tidak muat melalui pintu atau lif supaya boleh dibincangkan dalam sebut harga."]],
      [["Can you move a landed house with two floors?", "Boleh pindahkan rumah teres dua tingkat?"], ["Yes. Tell us how many floors and how much furniture so we can suggest the number of helpers.", "Boleh. Beritahu bilangan tingkat dan jumlah perabot supaya kami boleh cadangkan bilangan pembantu."]],
    ],
    related: ["condo", "furniture", "lorry", "selangor"],
  },
  {
    key: "selangor",
    kind: "landing",
    slug: ["house-movers-selangor", "pindah-rumah-selangor"],
    name: ["House Movers Selangor", "Pindah Rumah Selangor"],
    title: ["House Movers Selangor | Lorry With Driver & Helpers", "Pindah Rumah Selangor | Lori Sewa Bersama Pemandu"],
    desc: ["House movers in Selangor for Puchong, Seri Kembangan, Petaling Jaya, Cyberjaya and more. Choose a 1, 3 or 5-ton lorry or box truck.", "Pindah rumah di Selangor termasuk Puchong, Seri Kembangan, Petaling Jaya dan Cyberjaya. Pilih lori 1, 3, 5 tan atau lori kotak."],
    heading: ["House Movers in Selangor", "Khidmat Pindah Rumah di Selangor"],
    intro: ["Selangor moves range from a studio in Cyberjaya to a double-storey terrace in Puchong. We match the lorry and helpers to the job instead of sending the same setup for everyone.", "Pindah di Selangor pelbagai, daripada studio di Cyberjaya hingga rumah teres dua tingkat di Puchong. Kami padankan lori dan pembantu mengikut kerja anda."],
    image: "terrace-loading",
    blocks: [
      { h: ["Where we help in Selangor", "Kawasan kami di Selangor"], b: [["Bandar Putra Permai and Seri Kembangan", "Bandar Putra Permai dan Seri Kembangan"], ["Puchong and Balakong", "Puchong dan Balakong"], ["Petaling Jaya", "Petaling Jaya"], ["Cyberjaya, and nearby Putrajaya", "Cyberjaya dan Putrajaya berhampiran"]] },
      { h: ["Longer distances", "Jarak lebih jauh"], p: [["Moving from one side of the state to the other, or into Kuala Lumpur? Send both addresses. Distance and tolls are considered when we quote.", "Berpindah dari satu hujung negeri ke hujung lain, atau ke Kuala Lumpur? Hantar kedua-dua alamat. Jarak dan tol diambil kira dalam sebut harga."]] },
    ],
    faqs: [[["Do you move from Selangor to Kuala Lumpur?", "Boleh pindah dari Selangor ke Kuala Lumpur?"], ["Yes. Moves between Selangor and Kuala Lumpur are part of our service area.", "Boleh. Pemindahan antara Selangor dan Kuala Lumpur termasuk dalam kawasan kami."]]],
    related: ["seri-kembangan", "kl", "lorry3", "house"],
  },
  {
    key: "seri-kembangan",
    kind: "landing",
    slug: ["house-movers-seri-kembangan", "pindah-rumah-seri-kembangan"],
    name: ["House Movers Seri Kembangan", "Pindah Rumah Seri Kembangan"],
    title: ["House Movers Seri Kembangan & Bandar Putra Permai", "Pindah Rumah Seri Kembangan & Bandar Putra Permai"],
    desc: ["Local house movers for Seri Kembangan and Bandar Putra Permai. Lorry with driver and helpers. Free quote on +60122633148.", "Khidmat pindah rumah setempat di Seri Kembangan dan Bandar Putra Permai. Lori sewa bersama pemandu dan pembantu. Sebut harga percuma +60122633148."],
    heading: ["House Movers in Seri Kembangan", "Pindah Rumah di Seri Kembangan"],
    intro: ["This is our own neighbourhood: we are based at PSN Putra Permai Selesa in Bandar Putra Permai. For short local moves, call us with your two addresses and preferred date.", "Ini kawasan kami sendiri: kami berpangkalan di PSN Putra Permai Selesa, Bandar Putra Permai. Untuk pindah jarak dekat, telefon kami dengan dua alamat dan tarikh pilihan anda."],
    image: "condo-trolley",
    blocks: [
      { h: ["Short moves still need planning", "Pindah dekat pun perlu dirancang"], p: [["Even across the road, a sofa and fridge need the right vehicle and two or more people. A 1-ton lorry may be enough for a rented room; a family unit usually needs more space.", "Walaupun jaraknya dekat, sofa dan peti sejuk perlu lori yang sesuai serta dua orang atau lebih. Lori 1 tan mungkin cukup untuk bilik sewa; isi rumah keluarga biasanya memerlukan ruang lebih besar."]] },
      { h: ["Condos and apartments nearby", "Kondo dan apartmen berdekatan"], p: [["Many residences require you to register movers with the management office. Ask your management about moving hours and the service lift before you fix the date.", "Banyak kediaman memerlukan pendaftaran pemindah di pejabat pengurusan. Tanya pihak pengurusan tentang waktu pindah dan lif servis sebelum menetapkan tarikh."]] },
    ],
    faqs: [[["Can you come for a small move within Seri Kembangan?", "Boleh bantu pindah kecil dalam Seri Kembangan?"], ["Yes, ask us about a 1-ton lorry for small local moves.", "Boleh, tanya kami tentang lori 1 tan untuk pindah kecil."]]],
    related: ["lorry1", "condo", "selangor", "house"],
  },
  {
    key: "kl",
    kind: "landing",
    slug: ["house-movers-kuala-lumpur", "pindah-rumah-kuala-lumpur"],
    name: ["House Movers Kuala Lumpur", "Pindah Rumah Kuala Lumpur"],
    title: ["House Movers Kuala Lumpur | Cheras, Bukit Jalil & More", "Pindah Rumah Kuala Lumpur | Cheras, Bukit Jalil"],
    desc: ["Movers in Kuala Lumpur for high-rise and landed homes, including Cheras and Bukit Jalil. Lorry, driver and helpers.", "Khidmat pindah di Kuala Lumpur untuk kediaman bertingkat dan bertanah, termasuk Cheras dan Bukit Jalil. Lori, pemandu dan pembantu."],
    heading: ["House Movers in Kuala Lumpur", "Khidmat Pindah Rumah di Kuala Lumpur"],
    intro: ["In the city, access often decides how long a move takes: loading bays, lift bookings and parking. Share those details early and the day runs more smoothly.", "Di bandar, akses sering menentukan tempoh pemindahan: ruang pemunggahan, tempahan lif dan tempat letak lori. Kongsikan maklumat awal supaya hari pindah lebih lancar."],
    image: "loading-bay",
    blocks: [
      { h: ["Check before you book", "Semak sebelum menempah"], b: [["Height limit at the loading bay or car park", "Had ketinggian di ruang pemunggahan atau tempat letak kereta"], ["Allowed moving hours and deposit", "Waktu pindah yang dibenarkan dan deposit"], ["Service lift booking", "Tempahan lif servis"], ["Where the lorry can stop", "Tempat lori boleh berhenti"]] },
      { h: ["Areas in and around the city", "Kawasan dalam dan sekitar bandar"], p: [["We help with moves in Cheras, Bukit Jalil and other parts of Kuala Lumpur, as well as to and from Selangor.", "Kami membantu pemindahan di Cheras, Bukit Jalil dan kawasan lain Kuala Lumpur, serta dari dan ke Selangor."]] },
    ],
    faqs: [[["Can a lorry enter a condo basement?", "Bolehkah lori masuk ke basement kondo?"], ["It depends on the height limit. Tell us the limit shown at your building so we can plan the vehicle.", "Bergantung pada had ketinggian. Beritahu had yang tertera di bangunan anda supaya kami boleh rancang lori."]]],
    related: ["condo", "box", "office", "selangor"],
  },
  {
    key: "condo",
    kind: "landing",
    slug: ["apartment-condo-moving", "pindah-apartmen-kondo"],
    name: ["Apartment & Condo Moving", "Pindah Apartmen & Kondo"],
    title: ["Apartment & Condominium Moving Service | KL & Selangor", "Pindah Apartmen & Kondominium | KL & Selangor"],
    desc: ["Apartment and condo movers in KL and Selangor with drivers and helpers to carry furniture and appliances. Free quotation.", "Khidmat pindah apartmen dan kondo di KL dan Selangor bersama pemandu dan pembantu untuk perabot dan peralatan elektrik. Sebut harga percuma."],
    heading: ["Apartment and Condominium Moving", "Pindah Apartmen dan Kondominium"],
    intro: ["Lifts, corridors and management rules make high-rise moves different from landed ones. We bring transport and helpers; you secure the building approvals.", "Lif, koridor dan peraturan pengurusan menjadikan pindah bangunan tinggi berbeza. Kami bawa pengangkutan dan pembantu; anda uruskan kelulusan bangunan."],
    image: "condo-trolley",
    blocks: [
      { h: ["Tell us about the building", "Maklumkan tentang bangunan"], b: [["Floor number at both addresses", "Tingkat di kedua-dua alamat"], ["Whether there is a lift and how large it is", "Ada atau tiada lif dan saiznya"], ["Distance from the unit to the loading area", "Jarak dari unit ke ruang pemunggahan"], ["Any time restrictions from management", "Sekatan waktu daripada pengurusan"]] },
      { h: ["Walk-up flats", "Flat tanpa lif"], p: [["Carrying up stairs takes more effort. Mention it so enough helpers can be arranged and included in your quote.", "Mengangkat melalui tangga memerlukan lebih tenaga. Nyatakan supaya pembantu yang cukup boleh diatur dan dimasukkan dalam sebut harga."]] },
    ],
    faqs: [[["Who books the service lift?", "Siapa yang menempah lif servis?"], ["The resident or tenant normally books it with building management. Do this once your moving date is confirmed.", "Biasanya penghuni atau penyewa menempahnya dengan pengurusan bangunan. Buat tempahan selepas tarikh pindah disahkan."]]],
    related: ["kl", "lorry3", "furniture", "house"],
  },
  {
    key: "office",
    kind: "landing",
    slug: ["office-relocation-malaysia", "pindah-pejabat-malaysia"],
    name: ["Office Relocation", "Pindah Pejabat"],
    title: ["Office Relocation Malaysia | Office Movers KL & Selangor", "Pindah Pejabat Malaysia | KL & Selangor"],
    desc: ["Office relocation help in Malaysia's Klang Valley: transport for desks, chairs, cabinets and equipment with drivers and helpers.", "Bantuan pindah pejabat di Lembah Klang: pengangkutan meja, kerusi, kabinet dan peralatan bersama pemandu dan pembantu."],
    heading: ["Office Relocation in Malaysia", "Pindah Pejabat di Malaysia"],
    intro: ["Downtime costs money. Plan what moves first, label it by team, and let our driver and helpers handle the carrying and transport.", "Masa terhenti merugikan. Rancang apa yang dipindahkan dahulu, labelkan mengikut pasukan, dan biar pemandu serta pembantu kami mengangkat dan mengangkut."],
    image: "office-move",
    blocks: [
      { h: ["Typical office items", "Barang pejabat biasa"], b: [["Desks, chairs and workstations", "Meja, kerusi dan ruang kerja"], ["Filing cabinets and shelving", "Kabinet fail dan rak"], ["Monitors, printers and boxed equipment", "Monitor, pencetak dan peralatan dalam kotak"]] },
      { h: ["Before the move", "Sebelum berpindah"], p: [["Back up data, have your IT team disconnect systems, and empty drawers. Tell us if you prefer to move outside office hours so we can check availability.", "Sandarkan data, minta pasukan IT memutuskan sistem, dan kosongkan laci. Maklumkan jika mahu berpindah di luar waktu pejabat supaya kami boleh semak kekosongan."]] },
    ],
    faqs: [[["Do you reconnect computers and networks?", "Adakah anda menyambung semula komputer dan rangkaian?"], ["Our service covers transport and moving help. Please arrange IT setup with your own technician.", "Perkhidmatan kami meliputi pengangkutan dan bantuan pemindahan. Sila atur pemasangan IT dengan juruteknik anda."]]],
    related: ["box", "lorry5", "kl", "furniture"],
  },
  {
    key: "furniture",
    kind: "landing",
    slug: ["furniture-moving-services", "servis-pindah-perabot"],
    name: ["Furniture Moving", "Pindah Perabot"],
    title: ["Furniture Moving Services | Lorry With Helpers", "Pengangkutan Perabot | Lori Bersama Pembantu"],
    desc: ["Furniture transportation in Selangor and KL for one bulky piece or a full set, with a driver and helpers.", "Pengangkutan perabot di Selangor dan KL untuk satu barang besar atau satu set penuh, bersama pemandu dan pembantu."],
    heading: ["Furniture Moving Services", "Perkhidmatan Pindah Perabot"],
    intro: ["Bought a second-hand wardrobe, or shifting a dining set to a relative's home? You do not need a full house move to book a lorry and helpers.", "Beli almari terpakai, atau hantar set meja makan ke rumah saudara? Anda tidak perlu pindah seluruh rumah untuk menempah lori dan pembantu."],
    image: "sideboard-carry",
    blocks: [
      { h: ["Send us these for a faster quote", "Hantar ini untuk sebut harga lebih cepat"], b: [["A photo of each large item", "Gambar setiap barang besar"], ["Approximate size if you know it", "Anggaran saiz jika diketahui"], ["Stairs or lift at both ends", "Tangga atau lif di kedua-dua tempat"]] },
      { h: ["Protecting your pieces", "Melindungi perabot"], p: [["Point out glass, marble or loose parts before loading. Remove glass shelves and tape or remove doors that can swing open.", "Nyatakan bahagian kaca, marmar atau longgar sebelum dimuatkan. Keluarkan rak kaca dan ikat atau tanggalkan pintu yang boleh terbuka."]] },
    ],
    faqs: [[["Can I book for just one item?", "Boleh tempah untuk satu barang sahaja?"], ["Yes, ask us. A smaller lorry is usually enough for one or two pieces.", "Boleh, tanya kami. Lori kecil biasanya cukup untuk satu atau dua barang."]]],
    related: ["lorry1", "house", "condo", "lorry"],
  },
  {
    key: "lorry",
    kind: "landing",
    slug: ["lorry-moving-services", "servis-lori-pindah"],
    name: ["Lorry Moving Services", "Servis Lori Pindah"],
    title: ["Lorry With Driver Malaysia | Moving Lorry Service Selangor", "Lori Sewa Selangor Bersama Pemandu | Lori Pindah Rumah"],
    desc: ["Lorry with driver and helpers in Selangor and Seri Kembangan. 1-ton, 3-ton, 5-ton and box truck for house moving.", "Sewa lori pindah rumah bersama pemandu dan pembantu di Selangor dan Seri Kembangan. Lori 1 tan, 3 tan, 5 tan dan lori kotak."],
    heading: ["Lorry Moving Services With Driver and Helpers", "Lori Pindah Rumah Bersama Pemandu dan Pembantu"],
    intro: ["This is not self-drive rental. You book the lorry with a driver, and add helpers for loading and unloading as needed.", "Ini bukan sewaan pandu sendiri. Anda menempah lori bersama pemandu, dan tambah pembantu untuk memuat dan menurunkan barang mengikut keperluan."],
    image: "terrace-loading",
    blocks: [
      { h: ["Pick a capacity", "Pilih kapasiti"], b: [["1 ton: a few items or a room", "1 tan: beberapa barang atau satu bilik"], ["3 ton: a medium household", "3 tan: isi rumah sederhana"], ["5 ton: a larger household", "5 tan: isi rumah besar"], ["Box truck: enclosed cargo area", "Lori kotak: ruang kargo tertutup"]] },
      { h: ["What affects the price", "Faktor harga"], p: [["Vehicle size, distance, number of helpers, floors and the date. We quote after hearing these, so there is no guessing from a price list.", "Saiz lori, jarak, bilangan pembantu, tingkat dan tarikh. Kami beri sebut harga selepas mengetahui maklumat ini."]] },
    ],
    faqs: [[["Is this lorry rental without a driver?", "Adakah ini sewa lori tanpa pemandu?"], ["No. Our lorries come with a driver.", "Tidak. Lori kami disediakan bersama pemandu."]]],
    related: ["lorry1", "lorry3", "lorry5", "box"],
  },
  {
    key: "lorry1",
    kind: "landing",
    vehicle: "1t",
    slug: ["1-ton-lorry-moving", "lori-1-tan"],
    name: ["1-Ton Lorry", "Lori 1 Tan"],
    title: ["1 Ton Lorry Moving Service | Small Moves | Selangor", "Lori 1 Tan untuk Pindah Barang | Selangor"],
    desc: ["1-ton lorry with driver for small moves, room relocations and selected furniture in Selangor and KL. Free quote.", "Lori 1 tan bersama pemandu untuk pindah kecil, pindah bilik dan perabot tertentu di Selangor dan KL. Sebut harga percuma."],
    heading: ["1-Ton Lorry Moving Service", "Perkhidmatan Lori 1 Tan"],
    intro: ["The smallest option in our fleet, suited to light loads where a bigger vehicle would be wasted.", "Pilihan paling kecil dalam armada kami, sesuai untuk muatan ringan."],
    image: "armchair-handover",
    blocks: [
      { h: ["Good fit for", "Sesuai untuk"], b: [["Students or single tenants moving a room", "Pelajar atau penyewa bujang yang pindah bilik"], ["One or two appliances", "Satu atau dua peralatan elektrik"], ["Selected furniture and boxes", "Perabot tertentu dan kotak"]] },
      { h: ["When to size up", "Bila perlu lori lebih besar"], p: [["If you have a three-seater sofa, a queen bed, a wardrobe and a fridge together, ask about the 3-ton lorry to avoid a second trip.", "Jika ada sofa tiga tempat duduk, katil queen, almari dan peti sejuk sekali, tanya tentang lori 3 tan untuk elak dua trip."]] },
    ],
    faqs: [[["Can a helper come with a 1-ton lorry?", "Boleh tambah pembantu untuk lori 1 tan?"], ["Yes, request helpers when you ask for your quote.", "Boleh, minta pembantu semasa memohon sebut harga."]]],
    related: ["lorry3", "furniture", "seri-kembangan", "lorry"],
  },
  {
    key: "lorry3",
    kind: "landing",
    vehicle: "3t",
    slug: ["3-ton-lorry-moving", "lori-3-tan"],
    name: ["3-Ton Lorry", "Lori 3 Tan"],
    title: ["3 Ton Lorry Moving Service With Driver | Klang Valley", "Lori 3 Tan Pindah Rumah | Lembah Klang"],
    desc: ["3-ton lorry with driver for apartment and medium household moves in the Klang Valley. Helpers available. Free quote.", "Lori 3 tan bersama pemandu untuk pindah apartmen dan isi rumah sederhana di Lembah Klang. Pembantu boleh ditempah."],
    heading: ["3-Ton Lorry Moving Service", "Perkhidmatan Lori 3 Tan"],
    intro: ["The middle size, often chosen for apartment households and larger furniture deliveries.", "Saiz pertengahan, kerap dipilih untuk isi rumah apartmen dan penghantaran perabot besar."],
    image: "terrace-loading",
    blocks: [
      { h: ["Good fit for", "Sesuai untuk"], b: [["Medium-sized household moves", "Pindah rumah bersaiz sederhana"], ["Living room and bedroom furniture together", "Perabot ruang tamu dan bilik tidur sekali"], ["Larger deliveries", "Penghantaran barang besar"]] },
      { h: ["Loading order matters", "Susunan muatan penting"], p: [["Heavy and flat items go in first and are secured; boxes fill the gaps. Keep the boxes you need first aside so they are loaded last.", "Barang berat dan rata dimuatkan dahulu dan diikat; kotak mengisi ruang. Asingkan kotak yang diperlukan dahulu supaya dimuatkan paling akhir."]] },
    ],
    faqs: [[["Is a 3-ton lorry enough for a three-bedroom unit?", "Cukupkah lori 3 tan untuk unit tiga bilik?"], ["It depends on how much furniture you have. Send photos and we will tell you if a 5-ton lorry is safer.", "Bergantung pada jumlah perabot. Hantar gambar dan kami akan beritahu jika lori 5 tan lebih sesuai."]]],
    related: ["lorry1", "lorry5", "condo", "selangor"],
  },
  {
    key: "lorry5",
    kind: "landing",
    vehicle: "5t",
    slug: ["5-ton-lorry-moving", "lori-5-tan"],
    name: ["5-Ton Lorry", "Lori 5 Tan"],
    title: ["5 Ton Lorry Moving Service | Large House Moves", "Lori 5 Tan untuk Pindah Rumah Besar"],
    desc: ["5-ton lorry with driver and helpers for larger homes and multi-item moves in Selangor and Kuala Lumpur.", "Lori 5 tan bersama pemandu dan pembantu untuk rumah besar dan banyak perabot di Selangor dan Kuala Lumpur."],
    heading: ["5-Ton Lorry Moving Service", "Perkhidmatan Lori 5 Tan"],
    intro: ["Our largest lorry capacity, for family homes with several rooms of furniture.", "Kapasiti lori terbesar kami, untuk rumah keluarga dengan perabot beberapa bilik."],
    image: "street-cabinet",
    blocks: [
      { h: ["Good fit for", "Sesuai untuk"], b: [["Larger household relocations", "Pemindahan rumah berskala besar"], ["Several beds, wardrobes and appliances", "Beberapa katil, almari dan peralatan elektrik"], ["Office moves with many desks and cabinets", "Pindah pejabat dengan banyak meja dan kabinet"]] },
      { h: ["Access check", "Semakan akses"], p: [["A bigger lorry needs more room. Tell us about narrow roads, guardhouse limits or low clearances at either address.", "Lori besar perlukan lebih ruang. Maklumkan jalan sempit, had pondok pengawal atau ketinggian rendah di mana-mana alamat."]] },
    ],
    faqs: [[["How many helpers should I book with a 5-ton lorry?", "Berapa pembantu diperlukan untuk lori 5 tan?"], ["It depends on your items and floors. We will recommend a number in your quotation.", "Bergantung pada barang dan tingkat. Kami akan cadangkan bilangan dalam sebut harga."]]],
    related: ["lorry3", "box", "office", "house"],
  },
  {
    key: "box",
    kind: "landing",
    vehicle: "box",
    slug: ["box-truck-transportation", "pengangkutan-lori-kotak"],
    name: ["Box Truck", "Lori Kotak"],
    title: ["Box Truck Moving Service | Enclosed Lorry Transport", "Lori Kotak untuk Pindah Rumah | Pengangkutan Tertutup"],
    desc: ["Enclosed box truck with driver for household goods, furniture and suitable commercial loads in the Klang Valley.", "Lori kotak tertutup bersama pemandu untuk barang rumah, perabot dan muatan komersial yang sesuai di Lembah Klang."],
    heading: ["Box Truck Transportation", "Pengangkutan Lori Kotak"],
    intro: ["An enclosed cargo area keeps your things covered from sun, passing rain and road dust while on the way.", "Ruang kargo tertutup melindungi barang daripada panas, hujan dan habuk jalan semasa perjalanan."],
    image: "loading-bay",
    blocks: [
      { h: ["Often chosen for", "Sering dipilih untuk"], b: [["Mattresses, sofas and fabric furniture", "Tilam, sofa dan perabot fabrik"], ["Electrical appliances", "Peralatan elektrik"], ["Boxed stock and office items", "Stok dalam kotak dan barang pejabat"]] },
      { h: ["Check the height", "Semak ketinggian"], p: [["Enclosed trucks are taller than open lorries. Confirm the height limit of any basement or porch where it needs to stop.", "Lori kotak lebih tinggi daripada lori terbuka. Sahkan had ketinggian basement atau anjung tempat ia perlu berhenti."]] },
    ],
    faqs: [[["Is the box truck air-conditioned or refrigerated?", "Adakah lori kotak berhawa dingin?"], ["No refrigerated service is offered. It is an enclosed cargo truck for household and suitable commercial goods.", "Tiada perkhidmatan sejuk beku. Ia lori kargo tertutup untuk barang rumah dan komersial yang sesuai."]]],
    related: ["lorry5", "office", "kl", "lorry"],
  },
];

export const pages: Page[] = [...core, ...landing].map(page);
