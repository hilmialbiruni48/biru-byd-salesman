import type { ArticleCategory } from "./site-config";

export interface ArticleRecord {
  id: string;
  title: string;
  slug: string;
  category: ArticleCategory;
  excerpt: string;
  content: string;
  cover_image: string;
  author_name: string;
  reading_time_min: number;
  is_published: boolean;
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export const SEED_ARTICLES: ArticleRecord[] = [
  {
    id: "seed-1",
    title: "Denza D9 vs Toyota Alphard Hybrid 2026: Mana yang Lebih Ideal untuk Eksekutif?",
    slug: "denza-d9-vs-toyota-alphard-hybrid-2026",
    category: "Perbandingan EV",
    excerpt:
      "Membandingkan biaya kepemilikan, kenyamanan kabin baris kedua, dan efisiensi energi antara MPV listrik penuh Denza D9 dengan Alphard Hybrid.",
    content: `## Mengapa Segmen MPV Eksekutif Mulai Beralih ke Listrik Penuh?

Di kelas MPV premium Rp 1 miliar ke atas, Toyota Alphard Hybrid telah lama menjadi tolok ukur kemapanan. Namun pada 2026, kehadiran **Denza D9** melalui jaringan resmi HAKA AUTO mengubah standar ekspektasi penumpang eksekutif.

## Perbandingan Kunci di Lapangan

- **Efisiensi Biaya Operasional**: Pengisian daya di rumah (wall charger) memangkas biaya energi harian hingga lebih dari 65% dibandingkan konsumsi bahan bakar bensin oktan tinggi.
- **Ketenangan & Torsi Instan**: Motor listrik penuh menghasilkan kabin tanpa getaran mesin pembakaran, sangat terasa saat mobilitas padat di kawasan SCBD dan Kuningan.
- **Fitur Kabin VIP**: Kursi captain seat dengan ventilasi, pijat elektrik, kulkas kabin terintegrasi, serta layar hiburan belakang sudah menjadi standar tanpa perlu modifikasi tambahan.

## Rekomendasi Head Office

Untuk kebutuhan direksi, operasional hotel bintang lima, maupun keluarga yang menginginkan *zero emission* dengan biaya energi terukur, Denza D9 memberikan *value proposition* yang sangat kuat. Jadwalkan sesi perbandingan langsung bersama Biru di area Kuningan atau *private test drive* ke kantor Anda.`,
    cover_image: "/images/denza-d9.jpg",
    author_name: "Biru — Head Office HAKA AUTO",
    reading_time_min: 4,
    is_published: true,
    is_featured: true,
    published_at: "2026-12-20T09:00:00.000Z",
    created_at: "2026-12-20T09:00:00.000Z",
    updated_at: "2026-12-20T09:00:00.000Z",
  },
  {
    id: "seed-2",
    title: "Memahami Teknologi DM-i pada BYD M6 DM-i & TiTAN 7 DM untuk Rute Luar Kota",
    slug: "memahami-teknologi-dmi-byd-m6-dan-titan-7",
    category: "Edukasi Baterai & DM-i",
    excerpt:
      "Solusi elektrifikasi tanpa range anxiety: bagaimana sistem Super Hybrid DM-i BYD menggabungkan rasa berkendara EV dengan jangkauan di atas 1.000 km.",
    content: `## Apa Itu BYD Super Hybrid DM-i?

Tidak semua pengemudi siap langsung menggunakan mobil listrik murni untuk perjalanan antarkota jarak jauh. Di sinilah **BYD M6 DM-i** dan **BYD TiTAN 7 DM** hadir sebagai jembatan paling rasional.

## Cara Kerja Singkat

Berbeda dari hybrid konvensional yang mesin bensinnya selalu dominan, sistem DM-i memprioritaskan **motor listrik** sebagai penggerak utama di kecepatan kota. Hasilnya:

- Tarikan instan dan halus layaknya BEV.
- Konsumsi bahan bakar tetap sangat rendah ketika baterai berada pada mode hybrid.
- Kapasitas pengisian daya eksternal (PHEV) memungkinkan perjalanan harian kantor sepenuhnya bebas bensin.

## Kapan Sebaiknya Memilih BEV vs DM-i?

Pilih **BEV (M6 EV, Atto 3, Seal, Sealion 7, Denza D9)** jika rute mayoritas berada di Jabodetabek dan kota besar dengan akses charging rumah. Pilih **DM-i (M6 DM-i atau TiTAN 7 DM)** jika Anda rutin menempuh perjalanan lintas provinsi dengan fleksibilitas maksimal.`,
    cover_image: "/images/byd-m6-dmi.jpg",
    author_name: "Biru — Head Office HAKA AUTO",
    reading_time_min: 5,
    is_published: true,
    is_featured: false,
    published_at: "2026-12-16T08:00:00.000Z",
    created_at: "2026-12-16T08:00:00.000Z",
    updated_at: "2026-12-16T08:00:00.000Z",
  },
  {
    id: "seed-3",
    title: "Panduan Skema Pembelian 2026: Reguler, 50:50, Balloon Payment, hingga Fleet Korporasi",
    slug: "panduan-skema-pembelian-2026-haka-auto",
    category: "Promo & Pembiayaan",
    excerpt:
      "Menyusun struktur arus kas kendaraan listrik agar tetap sehat — baik untuk pembelian pribadi maupun pengadaan unit operasional perusahaan.",
    content: `## Memilih Skema Pembiayaan yang Tepat

Sebagai bagian dari Head Office HAKA AUTO, saya sering mendampingi klien yang tidak sekadar mencari angsuran paling murah, tetapi struktur pembiayaan yang sesuai dengan *cash flow*.

## 4 Opsi Populer 2026

1. **Kredit Reguler (1–5 Tahun)**: Cocok bagi pembeli yang ingin langsung lunas dengan cicilan tetap setiap bulan.
2. **Program Bunga 0%**: Solusi efisien untuk tenor pendek dengan total biaya bunga minimal.
3. **Skema 50:50 (1 Tahun)**: Membayar setengah harga di awal dan pelunasan di akhir tahun, menjaga likuiditas dana investasi Anda.
4. **Balloon Payment**: Mengurangi beban cicilan bulanan dengan porsi pelunasan lebih besar di akhir tenor.

## Keuntungan Pengadaan Korporasi & VIP

Untuk pembelian lebih dari 2 unit perusahaan, tersedia skema konsultasi alokasi prioritas, jadwal pengiriman terkoordinasi nasional, serta dukungan infrastruktur charging di lokasi kantor Anda.`,
    cover_image: "/images/byd-seal.jpg",
    author_name: "Biru — Head Office HAKA AUTO",
    reading_time_min: 4,
    is_published: true,
    is_featured: false,
    published_at: "2026-12-11T10:30:00.000Z",
    created_at: "2026-12-11T10:30:00.000Z",
    updated_at: "2026-12-11T10:30:00.000Z",
  },
  {
    id: "seed-4",
    title: "BYD Sealion 7 vs Hyundai Ioniq 5: Benchmark SUV Listrik Rp 600–850 Juta",
    slug: "byd-sealion-7-vs-hyundai-ioniq-5-benchmark",
    category: "Review Model",
    excerpt:
      "Mengupas perbandingan jarak tempuh, akselerasi, kenyamanan suspensi, dan nilai investasi di segmen SUV listrik menengah-atas Indonesia.",
    content: `## Duel Ketat Crossover Elektrik 2026

Dua nama yang paling sering dibandingkan oleh calon pembeli SUV listrik kelas Rp 600–850 jutaan adalah **BYD Sealion 7** dan **Hyundai Ioniq 5**. Keduanya menawarkan pendekatan desain yang berbeda namun sama-sama menyasar profesional modern.

## Poin Unggulan BYD Sealion 7

- **Harga lebih kompetitif**: Selisih Rp 115–215 juta dibandingkan rival sekelasnya.
- **Kapasitas baterai 82,56 kWh** dengan arsitektur Cell-to-Body (CTB) yang kokoh di kecepatan tol.
- **Performa varian AWD**: 0–100 km/jam tuntas dalam 4,5 detik.

## Kesimpulan Singkat

Jika prioritas Anda adalah arsitektur 800V yang sangat cepat di SPKLU tertentu, Ioniq 5 tetap menarik. Namun secara *overall value*, baterai lebih besar, kabin berkelas, dan efisiensi biaya pembelian, **Sealion 7** sangat sulit ditandingi.`,
    cover_image: "/images/byd-sealion-7.jpg",
    author_name: "Biru — Head Office HAKA AUTO",
    reading_time_min: 4,
    is_published: true,
    is_featured: false,
    published_at: "2026-12-05T07:45:00.000Z",
    created_at: "2026-12-05T07:45:00.000Z",
    updated_at: "2026-12-05T07:45:00.000Z",
  },
];
