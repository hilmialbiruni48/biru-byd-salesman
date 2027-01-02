# BYD & Danza 2026 — Biru (Head Office HAKA AUTO)

Website penjualan dan *EV advisory* untuk **Biru — Head Office Representative & EV Advisory HAKA AUTO** (Cyber 2 Tower, Lantai 32, Kuningan, Jakarta Selatan). Dibangun dengan **Next.js (App Router, TypeScript)**, **Tailwind CSS**, dan siap terhubung penuh dengan **Supabase** serta **Vercel**.

## Fitur Utama
- **Desain Minimal Luxury Showroom** terinspirasi gaya visual `denzapluit.co.id` (`#FFFFFF` bersih, `#1A2D3C` footer slate-navy, `#1D1E20` overlay hero, font `Montserrat`, tombol *pill*, tombol WhatsApp melayang `#008361`).
- **Katalog Lengkap 2026** (11 model):
  - **Danza Luxury**: Danza D9, Danza Z9 GT, Danza B5
  - **BYD BEV**: Sealion 7, Seal, M6, Atto 3, Dolphin, Atto 1
  - **BYD PHEV / Super Hybrid DM-i**: M6 DM-i, TiTAN 7 DM
  - Dilengkapi filter kategori, urutan harga/jarak tempuh, dan halaman detail `/model/[slug]`.
- **Perbandingan Benchmark Kompetitor (`/perbandingan`)**: Head-to-head melawan Toyota Alphard Hybrid, Zeekr 009, Hyundai Ioniq 5/6, Kia EV6, Chery Omoda E5 / J6, Wuling Cloud EV / BinguoEV / Air ev, Innova Zenix Hybrid, GWM Tank 300/500 HEV, dan lainnya.
- **Simulasi Kredit Interaktif (`/simulasi-kredit`)**: Mendukung 4 skema (*Kredit Reguler*, *Bunga 0%*, *50:50*, *Balloon Payment*), estimasi penghematan energi EV vs BBM per bulan, dan tombol langsung kirim ke WhatsApp Biru (`0895-3925-25133`).
- **Artikel & Insight EV (`/artikel`) + Panel Admin CMS (`/admin`)**:
  - Editor Markdown aman (tanpa `dangerouslySetInnerHTML`), pratinjau langsung, manajemen Draft/Terbit, dan tab Leads Masuk.
  - Terintegrasi **Supabase Cloud** untuk penyimpanan permanen lintas perangkat & login aman **Supabase Auth**.
  - Otomatis berjalan dalam *Mode Pratinjau Lokal* jika variabel environment Supabase belum diisi.

## Setup Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

## Menghubungkan Supabase (Database Artikel & Leads Permanen)
1. Buat proyek gratis di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** → **New Query** → tempel isi file `supabase/schema.sql` → **Run**.
3. Buka **Authentication** → **Users** → **Add User** (buat email & kata sandi admin untuk Biru).
4. Salin `.env.example` menjadi `.env.local` dan isi:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `ADMIN_ALLOWED_EMAILS` (opsional, email admin Anda)
5. Restart `npm run dev` dan login di `/admin`.

## Deploy ke Vercel
1. Push repository ini ke GitHub.
2. Import repository di [vercel.com](https://vercel.com).
3. Tambahkan Environment Variables yang sama (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ADMIN_ALLOWED_EMAILS`, `NEXT_PUBLIC_SITE_URL`).
4. Klik **Deploy**.

## Mengganti Foto Profil / Kontak Biru
- Informasi nama, nomor WhatsApp, email, alamat, keunggulan Head Office, dan daftar promo tersentralisasi di `src/lib/site-config.ts`.
- Data model, harga OTR, varian, dan benchmark kompetitor tersentralisasi di `src/lib/vehicles.ts`.
- Untuk menampilkan foto potret asli Biru di bagian Profil Head Office, simpan foto ke `public/images/biru-profile.jpg` lalu tampilkan di blok profil kanan pada `src/app/page.tsx`.
