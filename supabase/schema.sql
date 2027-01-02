-- =========================================================================
-- SKEMA DATABASE SUPABASE: BYD & DANZA 2026 — BIRU (HEAD OFFICE HAKA AUTO)
-- Jalankan file ini di Supabase Dashboard -> SQL Editor -> New Query
-- =========================================================================

create extension if not exists "pgcrypto";

-- 1. Tabel Artikel (CMS & SEO)
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 4 and 180),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  category text not null check (
    category in (
      'Review Model',
      'Perbandingan EV',
      'Promo & Pembiayaan',
      'Insight Head Office',
      'Edukasi Baterai & DM-i'
    )
  ),
  excerpt text not null check (char_length(excerpt) between 10 and 400),
  content text not null check (char_length(content) >= 20),
  cover_image text not null default '/images/denza-z9-gt.jpg',
  author_name text not null default 'Biru — Head Office HAKA AUTO',
  reading_time_min integer not null default 4 check (reading_time_min between 1 and 60),
  is_published boolean not null default false,
  is_featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_articles_published on public.articles (is_published, published_at desc);
create index if not exists idx_articles_category on public.articles (category);

-- 2. Tabel Leads (Formulir Penawaran, Test Drive & Corporate Fleet)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text not null check (char_length(phone) between 8 and 25),
  email text,
  interested_model text not null default 'Danza D9',
  inquiry_type text not null default 'Retail / Pribadi' check (
    inquiry_type in ('Retail / Pribadi', 'VIP / Executive', 'Corporate / Fleet', 'Trade-In', 'Test Drive')
  ),
  notes text,
  status text not null default 'Baru' check (status in ('Baru', 'Dihubungi', 'Test Drive', 'SPK')),
  created_at timestamptz not null default now()
);

create index if not exists idx_leads_created on public.leads (created_at desc);

-- 3. Trigger updated_at otomatis
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_articles_updated_at on public.articles;
create trigger set_articles_updated_at
before update on public.articles
for each row execute function public.handle_updated_at();

-- 4. Row Level Security (RLS)
alter table public.articles enable row level security;
alter table public.leads enable row level security;

-- Publik hanya boleh membaca artikel yang sudah dipublikasikan
drop policy if exists "Public read published articles" on public.articles;
create policy "Public read published articles"
on public.articles
for select
to anon, authenticated
using (is_published = true);

-- Admin (user terautentikasi) boleh membaca semua artikel termasuk draft
drop policy if exists "Authenticated read all articles" on public.articles;
create policy "Authenticated read all articles"
on public.articles
for select
to authenticated
using (true);

-- Admin boleh membuat, mengubah, dan menghapus artikel
drop policy if exists "Authenticated insert articles" on public.articles;
create policy "Authenticated insert articles"
on public.articles
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated update articles" on public.articles;
create policy "Authenticated update articles"
on public.articles
for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated delete articles" on public.articles;
create policy "Authenticated delete articles"
on public.articles
for delete
to authenticated
using (true);

-- Leads: Publik hanya boleh mengirim (INSERT) form lead; hanya admin yang boleh membaca/mengubah
drop policy if exists "Public insert leads" on public.leads;
create policy "Public insert leads"
on public.leads
for insert
to anon, authenticated
with check (true);

drop policy if exists "Authenticated read leads" on public.leads;
create policy "Authenticated read leads"
on public.leads
for select
to authenticated
using (true);

drop policy if exists "Authenticated update leads" on public.leads;
create policy "Authenticated update leads"
on public.leads
for update
to authenticated
using (true)
with check (true);

-- 5. Seed artikel awal (opsional, aman dijalankan berulang)
insert into public.articles (title, slug, category, excerpt, content, cover_image, author_name, reading_time_min, is_published, is_featured, published_at)
values
(
  'Danza D9 vs Toyota Alphard Hybrid 2026: Mana yang Lebih Ideal untuk Eksekutif?',
  'danza-d9-vs-toyota-alphard-hybrid-2026',
  'Perbandingan EV',
  'Membandingkan biaya kepemilikan, kenyamanan kabin baris kedua, dan efisiensi energi antara MPV listrik penuh Danza D9 dengan Alphard Hybrid.',
  E'## Mengapa Segmen MPV Eksekutif Mulai Beralih ke Listrik Penuh?\n\nDi kelas MPV premium Rp 1 miliar ke atas, Toyota Alphard Hybrid telah lama menjadi tolok ukur kemapanan. Namun pada 2026, kehadiran **Danza D9** melalui jaringan resmi HAKA AUTO mengubah standar ekspektasi penumpang eksekutif.\n\n## Perbandingan Kunci di Lapangan\n\n- **Efisiensi Biaya Operasional**: Pengisian daya di rumah (wall charger) memangkas biaya energi harian hingga lebih dari 65% dibandingkan konsumsi bahan bakar bensin oktan tinggi.\n- **Ketenangan & Torsinya**: Motor listrik penuh menghasilkan kabin tanpa getaran mesin pembakaran, sangat terasa saat mobilitas padat di kawasan SCBD dan Kuningan.\n- **Fitur Kabin VIP**: Kursi captain seat dengan ventilasi, pijat elektrik, kulkas kabin terintegrasi, serta layar hiburan belakang sudah menjadi standar tanpa perlu modifikasi tambahan.\n\n## Rekomendasi Head Office\n\nUntuk kebutuhan direksi, operasional hotel bintang lima, maupun keluarga yang menginginkan *zero emission* dengan depresiasi energi terukur, Danza D9 memberikan *value proposition* yang sangat kuat. Jadwalkan sesi perbandingan langsung bersama Biru di area Kuningan atau *private test drive* ke kantor Anda.',
  '/images/denza-d9-alt.jpg',
  'Biru — Head Office HAKA AUTO',
  4,
  true,
  true,
  now() - interval '2 days'
),
(
  'Memahami Teknologi DM-i pada BYD M6 DM-i & TiTAN 7 DM untuk Rute Luar Kota',
  'memahami-teknologi-dmi-byd-m6-dan-titan-7',
  'Edukasi Baterai & DM-i',
  'Solusi elektrifikasi tanpa range anxiety: bagaimana sistem Super Hybrid DM-i BYD menggabungkan rasa berkendara EV dengan jangkauan di atas 1.000 km.',
  E'## Apa Itu BYD Super Hybrid DM-i?\n\nTidak semua pengemudi siap langsung menggunakan mobil listrik murni untuk perjalanan antarkota jarak jauh. Di sinilah **BYD M6 DM-i** dan **BYD TiTAN 7 DM** hadir sebagai jembatan paling rasional.\n\n## Cara Kerja Singkat\n\nBerbeda dari hybrid konvensional yang mesin bensinnya selalu dominan, sistem DM-i memprioritaskan **motor listrik** sebagai penggerak utama di kecepatan kota. Hasilnya:\n\n- Tarikan instan dan halus layaknya BEV.\n- Konsumsi bahan bakar tetap sangat rendah ketika baterai berada pada mode hybrid.\n- Kapasitas pengisian daya eksternal (PHEV) memungkinkan perjalanan harian kantor sepenuhnya bebas bensin.\n\n## Kapan Sebaiknya Memilih BEV vs DM-i?\n\nPilih **BEV (M6 EV, Atto 3, Seal, Sealion 7, Danza D9)** jika rute mayoritas berada di Jabodetabek dan kota besar dengan akses charging rumah. Pilih **DM-i (M6 DM-i atau TiTAN 7 DM)** jika Anda rutin menempuh perjalanan lintas provinsi dengan fleksibilitas maksimal.',
  '/images/byd-m6-dmi.jpg',
  'Biru — Head Office HAKA AUTO',
  5,
  true,
  false,
  now() - interval '6 days'
),
(
  'Panduan Skema Pembelian 2026: Reguler, 50:50, Balloon Payment, hingga Fleet Korporasi',
  'panduan-skema-pembelian-2026-haka-auto',
  'Promo & Pembiayaan',
  'Menyusun struktur arus kas kendaraan listrik agar tetap sehat — baik untuk pembelian pribadi maupun pengadaan unit operasional perusahaan.',
  E'## Memilih Skema Pembiayaan yang Tepat\n\nSebagai bagian dari Head Office HAKA AUTO, saya sering mendampingi klien yang tidak sekadar mencari angsuran paling murah, tetapi struktur pembiayaan yang sesuai dengan *cash flow*.\n\n## 4 Opsi Populer 2026\n\n1. **Kredit Reguler (1–5 Tahun)**: Cocok bagi pembeli yang ingin langsung lunas dengan cicilan tetap setiap bulan.\n2. **Program Bunga 0%**: Solusi efisien untuk tenor pendek dengan total biaya bunga minimal.\n3. **Skema 50:50 (1 Tahun)**: Membayar setengah harga di awal dan pelunasan di akhir tahun, menjaga likuiditas dana investasi Anda.\n4. **Balloon Payment**: Mengurangi beban cicilan bulanan dengan porsi pelunasan lebih besar di akhir tenor.\n\n## Keuntungan Pengadaan Korporasi & VIP\n\nUntuk pembelian lebih dari 2 unit perusahaan, tersedia skema konsultasi alokasi prioritas, jadwal pengiriman terkoordinasi nasional, serta dukungan infrastruktur charging di lokasi kantor Anda.',
  '/images/byd-seal.jpg',
  'Biru — Head Office HAKA AUTO',
  4,
  true,
  false,
  now() - interval '10 days'
)
on conflict (slug) do nothing;

-- =========================================================================
-- 6. CMS Pengaturan Website (site_settings) & Override Katalog (vehicle_overrides)
-- =========================================================================

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  advisor_name text not null default 'Biru',
  advisor_title text not null default 'Head Office Representative & EV Advisory',
  advisor_tagline text not null default 'Bukan sekadar penjualan unit—pendampingan langsung dari kantor pusat HAKA AUTO untuk pembelian retail, VIP, konsultasi benchmark produk, hingga pengadaan corporate fleet.',
  hero_eyebrow text not null default 'HAKA AUTO · HEAD OFFICE JAKARTA',
  hero_subtitle text not null default 'Solusi pembelian retail, VIP, perbandingan benchmark kompetitor, hingga pengadaan corporate fleet langsung dari kantor pusat.',
  phone_display text not null default '0895-3925-25133',
  whatsapp_number text not null default '62895392525133',
  email_display text not null default 'hilmi.albiruni@hakaauto.co.id',
  head_office_address text not null default 'Cyber 2 Tower, Lantai 32, Jl. H.R. Rasuna Said X-5 No. 13, Kuningan Timur, Setiabudi, Jakarta Selatan',
  highlights jsonb not null default '["Akses alokasi unit & jadwal delivery prioritas langsung dari Head Office","Konsultasi objektif perbandingan BYD & Danza terhadap kompetitor sekelasnya","Solusi pembiayaan fleksibel: Reguler, Bunga 0%, 50:50, hingga Balloon Payment","Skema khusus pengadaan corporate fleet & eksekutif dengan layanan 3S+ nasional","Private test drive langsung ke rumah atau kantor Anda di area Jabodetabek"]'::jsonb,
  promos jsonb not null default '["Program Balloon Payment (cicilan bulanan ringan)","Skema Pembayaran 50:50 tenor 1 tahun","Program Bunga Spesial mulai 0%*","Gratis Kaca Film V-Kool (varian tertentu)*","Gratis Wall Charger & Portable Charger*","Free Maintenance & Garansi Baterai Blade*"]'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists set_site_settings_updated_at on public.site_settings;
create trigger set_site_settings_updated_at
before update on public.site_settings
for each row execute function public.handle_updated_at();

alter table public.site_settings enable row level security;

drop policy if exists "Public read site_settings" on public.site_settings;
create policy "Public read site_settings"
on public.site_settings for select to anon, authenticated using (true);

drop policy if exists "Authenticated update site_settings" on public.site_settings;
create policy "Authenticated update site_settings"
on public.site_settings for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated insert site_settings" on public.site_settings;
create policy "Authenticated insert site_settings"
on public.site_settings for insert to authenticated with check (true);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.vehicle_overrides (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  starting_price bigint not null check (starting_price >= 0),
  booking_fee bigint not null default 10000000 check (booking_fee >= 0),
  badge text not null check (badge in ('FLAGSHIP', 'BARU', 'PHEV DM-i', 'POPULER', 'PREMIUM')),
  tagline text not null check (char_length(tagline) between 5 and 240),
  advisor_note text not null check (char_length(advisor_note) between 5 and 600),
  is_featured boolean not null default false,
  updated_at timestamptz not null default now()
);

drop trigger if exists set_vehicle_overrides_updated_at on public.vehicle_overrides;
create trigger set_vehicle_overrides_updated_at
before update on public.vehicle_overrides
for each row execute function public.handle_updated_at();

alter table public.vehicle_overrides enable row level security;

drop policy if exists "Public read vehicle_overrides" on public.vehicle_overrides;
create policy "Public read vehicle_overrides"
on public.vehicle_overrides for select to anon, authenticated using (true);

drop policy if exists "Authenticated insert vehicle_overrides" on public.vehicle_overrides;
create policy "Authenticated insert vehicle_overrides"
on public.vehicle_overrides for insert to authenticated with check (true);

drop policy if exists "Authenticated update vehicle_overrides" on public.vehicle_overrides;
create policy "Authenticated update vehicle_overrides"
on public.vehicle_overrides for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated delete vehicle_overrides" on public.vehicle_overrides;
create policy "Authenticated delete vehicle_overrides"
on public.vehicle_overrides for delete to authenticated using (true);

drop policy if exists "Authenticated delete leads" on public.leads;
create policy "Authenticated delete leads"
on public.leads for delete to authenticated using (true);
