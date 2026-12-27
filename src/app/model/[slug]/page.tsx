import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  Calculator,
  Scale,
  MessageCircle,
  CheckCircle2,
  BatteryCharging,
  Gauge,
  Users,
  Ruler,
} from "lucide-react";
import { getVehicleBySlug, VEHICLES } from "@/lib/vehicles";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";

export function generateStaticParams() {
  return VEHICLES.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) return { title: "Model Tidak Ditemukan" };
  return {
    title: `${vehicle.name} 2026 — Harga, Spesifikasi & Kredit`,
    description: `${vehicle.name} (${vehicle.powertrain}) mulai ${formatRupiah(
      vehicle.startingPrice
    )} OTR Jakarta. ${vehicle.tagline}`,
  };
}

export default async function ModelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) notFound();

  const waUrl = buildWhatsAppUrl(
    `Halo ${SITE_CONFIG.advisorName} (Head Office HAKA AUTO), saya tertarik dengan ${vehicle.name} (${vehicle.powertrain}). Mohon info stok, promo terbaru, dan jadwal test drive.`
  );

  return (
    <div className="bg-white">
      {/* Top breadcrumb */}
      <div className="border-b border-[#eef1f5]">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-10 py-4 text-[13px]">
          <Link
            href="/#katalog"
            className="inline-flex items-center gap-1.5 text-[#5b6570] hover:text-[#0d141a]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Katalog 2026</span>
          </Link>
          <span className="font-medium text-[#5b6570]">
            {vehicle.brand} &middot; {vehicle.segment}
          </span>
        </div>
      </div>

      {/* Hero Split */}
      <section className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#f1f3f6]">
              <img
                src={vehicle.image}
                alt={vehicle.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-0 top-0 bg-[#0d141a] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
                {vehicle.badge}
              </span>
            </div>
            {vehicle.gallery && vehicle.gallery.length > 1 && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {vehicle.gallery.map((imgUrl) => (
                  <div
                    key={imgUrl}
                    className="aspect-[16/10] overflow-hidden rounded-xl bg-[#f1f3f6]"
                  >
                    <img
                      src={imgUrl}
                      alt={`${vehicle.name} tampilan lain`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5b6570]">
                {vehicle.brand} &middot; {vehicle.powertrain}
              </p>
              <h1 className="mt-2 text-[34px] sm:text-[42px] font-semibold tracking-tight text-[#0d141a]">
                {vehicle.name}
              </h1>
              <p className="mt-2 text-[16px] text-[#5b6570]">{vehicle.tagline}</p>
            </div>

            <div className="border-y border-[#e2e6ec] py-5">
              <div className="text-[12px] uppercase tracking-[0.12em] text-[#5b6570]">
                Harga Estimasi OTR Jakarta
              </div>
              <div className="mt-1 text-[28px] sm:text-[32px] font-semibold text-[#0d141a]">
                Mulai {formatRupiah(vehicle.startingPrice)}
              </div>
              <div className="mt-1 text-[13px] text-[#5b6570]">
                Booking fee indikatif: {formatRupiah(vehicle.bookingFee)}
              </div>
            </div>

            <p className="text-[15px] leading-relaxed text-[#28313b]">{vehicle.summary}</p>

            <div className="flex flex-col gap-3 pt-1">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#008361] px-6 py-3.5 text-[14px] font-medium text-white hover:bg-[#006c4f]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Tanya Stok &amp; Promo ke Biru</span>
              </a>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Link
                  href={`/simulasi-kredit?model=${vehicle.slug}`}
                  className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-[#0d141a] px-5 py-3 text-[13px] font-medium text-white hover:bg-[#1a2d3c]"
                >
                  <Calculator className="h-4 w-4" />
                  <span>Simulasi Kredit</span>
                </Link>
                <Link
                  href={`/perbandingan?model=${vehicle.slug}`}
                  className="btn-press inline-flex items-center justify-center gap-2 rounded-full border border-[#0d141a] bg-white px-5 py-3 text-[13px] font-medium text-[#0d141a] hover:bg-[#f5f6f8]"
                >
                  <Scale className="h-4 w-4" />
                  <span>Bandingkan Pesaing</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Specs Bar */}
      <section className="bg-[#f5f6f8] border-y border-[#e7ebf0] py-12">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-white p-5 border border-[#e2e6ec]">
            <BatteryCharging className="h-5 w-5 text-[#1a2d3c]" />
            <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5b6570]">
              Jarak Tempuh &amp; Baterai
            </div>
            <div className="mt-1 text-[16px] font-semibold text-[#0d141a]">
              {vehicle.rangeSummary}
            </div>
            <div className="mt-0.5 text-[12px] text-[#5b6570]">{vehicle.batteryOrEngine}</div>
          </div>

          <div className="rounded-xl bg-white p-5 border border-[#e2e6ec]">
            <Gauge className="h-5 w-5 text-[#1a2d3c]" />
            <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5b6570]">
              Akselerasi 0–100 km/j
            </div>
            <div className="mt-1 text-[16px] font-semibold text-[#0d141a]">
              {vehicle.acceleration}
            </div>
            <div className="mt-0.5 text-[12px] text-[#5b6570]">{vehicle.chargingOrEfficiency}</div>
          </div>

          <div className="rounded-xl bg-white p-5 border border-[#e2e6ec]">
            <Users className="h-5 w-5 text-[#1a2d3c]" />
            <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5b6570]">
              Kapasitas Kabin
            </div>
            <div className="mt-1 text-[16px] font-semibold text-[#0d141a]">
              {vehicle.seats}
            </div>
            <div className="mt-0.5 text-[12px] text-[#5b6570]">
              Est. energi ±{formatRupiah(vehicle.energyCostPerKm)}/km
            </div>
          </div>

          <div className="rounded-xl bg-white p-5 border border-[#e2e6ec]">
            <Ruler className="h-5 w-5 text-[#1a2d3c]" />
            <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5b6570]">
              Dimensi Eksterior
            </div>
            <div className="mt-1 text-[15px] font-semibold text-[#0d141a]">
              {vehicle.dimensions}
            </div>
          </div>
        </div>
      </section>

      {/* Variants Table & Highlights */}
      <section className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 py-16 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="text-[24px] font-semibold text-[#0d141a]">
            Varian &amp; Harga OTR Jakarta
          </h2>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-[#e2e6ec]">
            <table className="w-full min-w-[540px] border-collapse text-left text-[14px]">
              <thead className="bg-[#f5f6f8] border-b border-[#e2e6ec] text-[12px] uppercase tracking-[0.08em] text-[#5b6570]">
                <tr>
                  <th className="p-4 font-semibold">Varian</th>
                  <th className="p-4 font-semibold">Baterai / Drive</th>
                  <th className="p-4 font-semibold">Jarak Tempuh</th>
                  <th className="p-4 font-semibold text-right">Harga OTR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef1f5]">
                {vehicle.variants.map((vr) => (
                  <tr key={vr.name}>
                    <td className="p-4 font-semibold text-[#0d141a]">{vr.name}</td>
                    <td className="p-4 text-[#5b6570]">
                      {vr.batteryKwh} &middot; {vr.drivetrain}
                    </td>
                    <td className="p-4 text-[#5b6570]">
                      {vr.rangeKm} km ({vr.rangeCycle})
                    </td>
                    <td className="p-4 text-right font-semibold text-[#0d141a]">
                      {formatRupiah(vr.priceOtr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5">
          <h2 className="text-[24px] font-semibold text-[#0d141a]">
            Keunggulan Utama
          </h2>
          <ul className="mt-5 space-y-3.5 text-[15px] text-[#28313b]">
            {vehicle.highlights.map((h) => (
              <li key={h} className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 mt-0.5 text-[#008361] shrink-0" />
                <span>{h}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-2xl bg-[#1a2d3c] p-6 text-white">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">
              Catatan Head Office &mdash; {SITE_CONFIG.advisorName}
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-white/90">
              {vehicle.advisorNote}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
