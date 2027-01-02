export const SITE_CONFIG = {
  brandName: "BYD & DANZA",
  dealerGroup: "HAKA AUTO",
  legalEntity: "PT Bumi Hijau Motor (HAKA AUTO)",
  advisorName: "Biru",
  advisorTitle: "Head Office Representative & EV Advisory",
  advisorTagline:
    "Bukan sekadar penjualan unit—pendampingan langsung dari kantor pusat HAKA AUTO untuk pembelian retail, VIP, konsultasi benchmark produk, hingga pengadaan corporate fleet.",
  phoneDisplay: "0895-3925-25133",
  phoneRaw: "0895392525133",
  whatsappNumber: "62895392525133",
  emailDisplay: "hilmi.albiruni@hakaauto.co.id",
  headOfficeAddress:
    "Cyber 2 Tower, Lantai 32, Jl. H.R. Rasuna Said X-5 No. 13, Kuningan Timur, Setiabudi, Jakarta Selatan",
  operationalHours: [
    { label: "Head Office (Senin – Jumat)", hours: "08.00 – 17.00 WIB" },
    { label: "Konsultasi VIP & Test Drive", hours: "Senin – Minggu, 08.00 – 20.00 WIB" },
  ],
  mapsEmbedQuery: "Cyber+2+Tower+Kuningan+Jakarta+Selatan",
  highlights: [
    "Akses alokasi unit & jadwal delivery prioritas langsung dari Head Office",
    "Konsultasi objektif perbandingan BYD & Danza terhadap kompetitor sekelasnya",
    "Solusi pembiayaan fleksibel: Reguler, Bunga 0%, 50:50, hingga Balloon Payment",
    "Skema khusus pengadaan corporate fleet & eksekutif dengan layanan 3S+ nasional",
    "Private test drive langsung ke rumah atau kantor Anda di area Jabodetabek",
  ],
  promos: [
    "Program Balloon Payment (cicilan bulanan ringan)",
    "Skema Pembayaran 50:50 tenor 1 tahun",
    "Program Bunga Spesial mulai 0%*",
    "Gratis Kaca Film V-Kool (varian tertentu)*",
    "Gratis Wall Charger & Portable Charger*",
    "Free Maintenance & Garansi Baterai Blade*",
  ],
} as const;

export const ARTICLE_CATEGORIES = [
  "Review Model",
  "Perbandingan EV",
  "Promo & Pembiayaan",
  "Insight Head Office",
  "Edukasi Baterai & DM-i",
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];
