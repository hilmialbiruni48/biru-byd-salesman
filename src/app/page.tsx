import Link from "next/link";
import { ArrowRight, CheckCircle2, Phone, Mail, MapPin, Scale, Calculator, Building2 } from "lucide-react";
import { getPublishedArticles } from "@/lib/articles-repo";
import { getSiteSettings, getVehiclesWithOverrides } from "@/lib/cms-repo";
import { SITE_CONFIG } from "@/lib/site-config";
import { formatDateID, formatRupiah } from "@/lib/utils";
import { VehicleCatalog } from "@/components/VehicleCatalog";
import { CreditCalculator } from "@/components/CreditCalculator";
import { LeadFormSection } from "@/components/LeadFormSection";
import { ScrollReveal } from "@/components/ScrollReveal";
import { HeroBackdrop } from "@/components/HeroBackdrop";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, vehicles, { articles }] = await Promise.all([
    getSiteSettings(),
    getVehiclesWithOverrides(),
    getPublishedArticles(3),
  ]);
  const featured = vehicles.filter((v) => v.featured).slice(0, 3);
  const waHeroUrl = `https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(
    `Halo ${settings.advisor_name} (Head Office HAKA AUTO), saya ingin jadwalkan test drive dan konsultasi unit BYD / Danza 2026.`
  )}`;

  // 3 Quick benchmark previews for homepage
  const quickBenchmarks = [
    vehicles.find((v) => v.slug === "danza-d9")!,
    vehicles.find((v) => v.slug === "byd-sealion-7")!,
    vehicles.find((v) => v.slug === "byd-m6")!,
  ];

  return (
    <>
      {/* 1. HERO — Full-bleed dark-overlay photo matching denzapluit.co.id */}
      <section className="relative flex min-h-[620px] lg:min-h-[700px] items-center justify-center overflow-hidden bg-[#1d1e20]">
        <HeroBackdrop
          src="/images/denza-z9-gt.jpg"
          alt="Danza Z9 GT flagship elektrik di showroom"
        />
        {/* Exact #1D1E20 slate overlay scrim */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#1d1e20]/70 via-[#1d1e20]/55 to-[#1a2d3c]/80"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[920px] px-5 sm:px-8 py-20 text-center text-white">
          <p className="hero-enter hero-enter-1 text-[13px] font-medium uppercase tracking-[0.22em] text-white/90">
            {settings.hero_eyebrow}
          </p>
          <h1 className="hero-enter hero-enter-2 mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[40px] sm:text-[54px] lg:text-[64px] font-semibold leading-[1.08] tracking-tight text-white">
            <img
              src="/images/byd-logo-white.png"
              alt="BYD"
              className="h-[30px] sm:h-[42px] lg:h-[48px] w-auto object-contain"
            />
            <span className="text-white/50 font-light">|</span>
            <span className="inline-flex items-center gap-3">
              <img
                src="/images/danza-logo.png"
                alt="Logo Danza"
                className="h-[36px] w-[36px] sm:h-[48px] sm:w-[48px] lg:h-[56px] lg:w-[56px] object-contain drop-shadow-md"
              />
              <span>DANZA 2026</span>
            </span>
          </h1>
          <p className="hero-enter hero-enter-3 mx-auto mt-5 max-w-[680px] text-[16px] sm:text-[18px] leading-[1.6] text-white/90">
            Pendampingan eksklusif bersama <strong>{settings.advisor_name}</strong> &mdash;{" "}
            {settings.advisor_title}. {settings.hero_subtitle}
          </p>

          <div className="hero-enter hero-enter-4 mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <a
              href={waHeroUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press inline-flex w-full sm:w-auto items-center justify-center rounded-full bg-white px-8 py-3.5 text-[14px] font-semibold uppercase tracking-[0.06em] text-[#0d141a] hover:bg-[#eef1f5]"
            >
              Test Drive &amp; Penawaran
            </a>
            <Link
              href="/perbandingan"
              className="btn-press inline-flex w-full sm:w-auto items-center justify-center rounded-full border border-white/75 bg-transparent px-8 py-3.5 text-[14px] font-medium uppercase tracking-[0.06em] text-white hover:bg-white/15"
            >
              Bandingkan Model
            </Link>
          </div>
        </div>
      </section>

      {/* 2. FEATURED 3-CARD SHOWCASE — Exact denzapluit.co.id rounded-16px portrait cards */}
      <section className="bg-white pt-16 pb-6 lg:pt-20 lg:pb-8">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {featured.map((model, idx) => (
              <ScrollReveal key={model.slug} delay={idx * 90} variant="scale">
                <Link
                  href={`/model/${model.slug}`}
                  className="group card-lift relative block aspect-[4/5] sm:aspect-[3/4] w-full overflow-hidden rounded-[16px] bg-[#1d1e20]"
                >
                  <img
                    src={model.image}
                    alt={model.name}
                    className="img-zoom h-full w-full object-cover"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#0d141a]/80 via-[#0d141a]/25 to-[#0d141a]/20"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-end p-8 text-center text-white">
                    <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/80">
                      {model.segment} &middot; {model.powertrain}
                    </span>
                    <h2 className="mt-2 text-[28px] sm:text-[32px] font-semibold leading-tight text-white">
                      {model.name.toUpperCase()}
                    </h2>
                    <span className="mt-2 inline-flex items-center gap-1.5 text-[14px] font-medium text-white/95 underline underline-offset-4">
                      {model.featuredLabel || "Jelajahi Sekarang"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FULL 2026 CATALOG GRID (BEV + DENZA + PHEV DM-i) */}
      <VehicleCatalog vehicles={vehicles} />

      {/* 4. BENCHMARK COMPARISON PREVIEW */}
      <section className="bg-[#f5f6f8] py-20 lg:py-24 border-y border-[#e7ebf0]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <ScrollReveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[640px]">
                <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5b6570]">
                  <Scale className="h-3.5 w-3.5" />
                  Benchmark Kompetitif 2026
                </p>
                <h2 className="mt-2.5 text-[30px] sm:text-[38px] font-semibold tracking-tight text-[#0d141a]">
                  Bandingkan dengan Pesaing Sekelasnya
                </h2>
                <p className="mt-3 text-[15px] text-[#5b6570]">
                  Data objektif harga OTR, jarak tempuh, baterai, performa, dan estimasi biaya energi
                  harian untuk membantu keputusan Anda lebih terukur.
                </p>
              </div>
              <Link
                href="/perbandingan"
                className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-[#0d141a] px-6 py-3 text-[13px] font-medium text-white hover:bg-[#1a2d3c] shrink-0"
              >
                <span>Buka Matriks Lengkap</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {quickBenchmarks.map((v, idx) => {
              const rival = v.competitors[0];
              const diff = rival.priceOtr - v.startingPrice;
              return (
                <ScrollReveal key={v.slug} delay={idx * 85} className="h-full">
                  <div className="card-lift flex h-full flex-col rounded-2xl border border-[#e2e6ec] bg-white p-6">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5b6570]">
                      <span>{v.segment}</span>
                      <span className="text-[#008361]">Head-to-Head</span>
                    </div>

                    <h3 className="mt-3 text-[19px] font-semibold text-[#0d141a]">
                      {v.name} <span className="font-normal text-[#7a8491]">vs</span> {rival.brand}{" "}
                      {rival.name}
                    </h3>

                    <div className="mt-5 space-y-3 border-t border-[#eef1f5] pt-4 text-[13px]">
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5b6570]">Harga {v.name}</span>
                        <span className="font-semibold text-[#0d141a]">
                          {formatRupiah(v.startingPrice)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5b6570]">Harga {rival.brand}</span>
                        <span className="font-medium text-[#3b444e]">
                          {formatRupiah(rival.priceOtr)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5b6570]">Selisih Investasi</span>
                        <span className="font-semibold text-[#008361]">
                          {diff > 0
                            ? `Hemat ±${formatRupiah(diff)}`
                            : `Beda ±${formatRupiah(Math.abs(diff))}`}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[#5b6570]">Energi / km</span>
                        <span className="font-medium text-[#0d141a]">
                          ±{formatRupiah(v.energyCostPerKm)} vs ±{formatRupiah(rival.energyCostPerKm)}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={`/perbandingan?model=${v.slug}`}
                      className="mt-auto pt-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1a2d3c] hover:text-[#008361]"
                    >
                      <span>Lihat Analisis Detail</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. SIMULASI KREDIT PREVIEW */}
      <section id="simulasi" className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <ScrollReveal>
            <div className="mb-10 max-w-[680px]">
              <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5b6570]">
                <Calculator className="h-3.5 w-3.5" />
                Kalkulator Pembiayaan Interaktif
              </p>
              <h2 className="mt-2.5 text-[30px] sm:text-[38px] font-semibold tracking-tight text-[#0d141a]">
                Simulasi Kredit &amp; Skema Fleksibel
              </h2>
              <p className="mt-3 text-[15px] text-[#5b6570]">
                Hitung estimasi DP dan cicilan untuk skema Reguler, Program Bunga 0%, Pembayaran
                50:50, maupun Balloon Payment lalu kirimkan langsung ke WhatsApp Biru.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={100}>
            <CreditCalculator compact initialModelSlug="danza-d9" />
          </ScrollReveal>
        </div>
      </section>

      {/* 6. LEAD CAPTURE FORM — Matching denzapluit.co.id centered minimal form */}
      <ScrollReveal>
        <LeadFormSection />
      </ScrollReveal>

      {/* 7. ARTIKEL & INSIGHT HEAD OFFICE */}
      <section className="bg-[#f5f6f8] py-20 lg:py-24 border-t border-[#e7ebf0]">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <ScrollReveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5b6570]">
                  Edukasi &amp; Update Pasar EV 2026
                </p>
                <h2 className="mt-2.5 text-[30px] sm:text-[38px] font-semibold tracking-tight text-[#0d141a]">
                  Artikel &amp; Insight Head Office
                </h2>
              </div>
              <Link
                href="/artikel"
                className="btn-press inline-flex items-center justify-center gap-2 rounded-full border border-[#0d141a] bg-white px-6 py-3 text-[13px] font-medium text-[#0d141a] hover:bg-[#0d141a] hover:text-white shrink-0"
              >
                <span>Semua Artikel</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {articles.map((article, idx) => (
              <ScrollReveal key={article.id} delay={idx * 85} className="h-full">
                <Link
                  href={`/artikel/${article.slug}`}
                  className="group card-lift flex h-full flex-col overflow-hidden rounded-2xl border border-[#e2e6ec] bg-white"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#eef1f5]">
                    <img
                      src={article.cover_image}
                      alt={article.title}
                      className="img-zoom h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5b6570]">
                      <span>{article.category}</span>
                      <span>{article.reading_time_min} mnt baca</span>
                    </div>
                    <h3 className="mt-3 text-[17px] font-semibold leading-snug text-[#0d141a] group-hover:underline underline-offset-4">
                      {article.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-3 text-[14px] leading-relaxed text-[#5b6570]">
                      {article.excerpt}
                    </p>
                    <div className="mt-auto pt-5 text-[12px] font-medium text-[#7a8491]">
                      {formatDateID(article.published_at || article.created_at)}
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. PROFIL BIRU (HEAD OFFICE HAKA AUTO) & PROMO — Dark photo overlay band matching denzapluit.co.id */}
      <section
        id="profil-biru"
        className="relative overflow-hidden bg-[#1d1e20] py-20 lg:py-24 text-white"
      >
        <img
          src="/images/jakarta-kuningan.jpg"
          alt="Kawasan bisnis Kuningan Jakarta Selatan, lokasi Head Office HAKA AUTO"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0d141a]/92 via-[#1a2d3c]/88 to-[#1d1e20]/82"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left: Advisor Credentials & Promos */}
            <ScrollReveal className="lg:col-span-7 space-y-6">
              <div>
                <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/75">
                  <Building2 className="h-3.5 w-3.5" />
                  Meet Our Head Office Advisor
                </p>
                <h2 className="mt-3 text-[34px] sm:text-[42px] font-semibold tracking-tight text-white">
                  {settings.advisor_name}
                </h2>
                <p className="mt-1 text-[16px] font-medium text-white/85">
                  {settings.advisor_title} &mdash; {SITE_CONFIG.dealerGroup}
                </p>
              </div>

              <p className="max-w-[640px] text-[15px] leading-[1.7] text-white/85">
                {settings.advisor_tagline}
              </p>

              {/* Contact pills */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 max-w-[620px]">
                <a
                  href={waHeroUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3.5 backdrop-blur-xs hover:bg-white/15 transition-colors"
                >
                  <Phone className="h-4 w-4 text-white/80 shrink-0" />
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.12em] text-white/65">
                      Telepon / WhatsApp
                    </div>
                    <div className="text-[15px] font-semibold text-white">
                      {settings.phone_display}
                    </div>
                  </div>
                </a>
                <a
                  href={`mailto:${settings.email_display}`}
                  className="flex items-center gap-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3.5 backdrop-blur-xs hover:bg-white/15 transition-colors"
                >
                  <Mail className="h-4 w-4 text-white/80 shrink-0" />
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.12em] text-white/65">
                      Email Resmi
                    </div>
                    <div className="text-[14px] font-semibold text-white truncate">
                      {settings.email_display}
                    </div>
                  </div>
                </a>
              </div>

              {/* Keunggulan Head Office & Promo list matching denzapluit.co.id numbered style */}
              <div className="grid grid-cols-1 gap-6 pt-2 sm:grid-cols-2">
                <div>
                  <h3 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/90">
                    Nilai Tambah Head Office
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-[14px] text-white/85">
                    {settings.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-4 w-4 mt-0.5 text-[#34d399] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-white/90">
                    Program &amp; Promo 2026
                  </h3>
                  <ol className="mt-3 space-y-2 text-[14px] text-white/85 list-decimal pl-5">
                    {settings.promos.map((promo) => (
                      <li key={promo}>{promo}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </ScrollReveal>

            {/* Right: Executive Profile Card with Biru's official portrait */}
            <ScrollReveal delay={140} variant="scale" className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-[390px] overflow-hidden rounded-2xl border border-white/25 bg-white text-[#0d141a] shadow-2xl">
                <div className="relative aspect-[4/5] overflow-hidden bg-[#f4f5f6]">
                  <img
                    src="/images/biru-profile.jpg"
                    alt={`${SITE_CONFIG.advisorName} — ${SITE_CONFIG.advisorTitle} ${SITE_CONFIG.dealerGroup}`}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-6 space-y-3 border-t border-[#e7ebf0]">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[18px] font-semibold text-[#0d141a]">
                        {settings.advisor_name}
                      </div>
                      <div className="text-[12px] font-medium text-[#5b6570]">
                        {settings.advisor_title}
                      </div>
                    </div>
                    <span className="shrink-0 bg-[#0d141a] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                      HO
                    </span>
                  </div>
                  <p className="flex items-start gap-2 pt-1 text-[13px] leading-relaxed text-[#28313b]">
                    <MapPin className="h-4 w-4 mt-0.5 text-[#1a2d3c] shrink-0" />
                    <span>{settings.head_office_address}</span>
                  </p>
                  <div className="pt-2">
                    <a
                      href={waHeroUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-press inline-flex w-full items-center justify-center rounded-full bg-[#0d141a] px-6 py-3 text-[13px] font-medium text-white hover:bg-[#1a2d3c]"
                    >
                      Jadwalkan Pertemuan / Test Drive
                    </a>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </>
  );
}
