"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MessageCircle, Calculator, Check, Minus } from "lucide-react";
import { VEHICLES } from "@/lib/vehicles";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";

interface ComparisonWorkbenchProps {
  initialModelSlug?: string;
}

export function ComparisonWorkbench({ initialModelSlug }: ComparisonWorkbenchProps) {
  const defaultVehicle =
    VEHICLES.find((v) => v.slug === initialModelSlug) ?? VEHICLES[0];

  const [selectedSlug, setSelectedSlug] = useState(defaultVehicle.slug);

  const vehicle = useMemo(
    () => VEHICLES.find((v) => v.slug === selectedSlug) ?? VEHICLES[0],
    [selectedSlug]
  );

  const waUrl = buildWhatsAppUrl(
    `Halo ${SITE_CONFIG.advisorName} (Head Office HAKA AUTO), saya sedang membandingkan ${vehicle.name} dengan ${vehicle.competitors
      .map((c) => `${c.brand} ${c.name}`)
      .join(" & ")}. Bisa diskusi kelebihan dan simulasi kepemilikannya?`
  );

  const maxPrice = Math.max(
    vehicle.startingPrice,
    ...vehicle.competitors.map((c) => c.priceOtr)
  );
  const maxEnergyCost = Math.max(
    vehicle.energyCostPerKm,
    ...vehicle.competitors.map((c) => c.energyCostPerKm)
  );

  return (
    <div className="space-y-10">
      {/* Model Selector Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#e2e6ec] bg-white p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5b6570]">
            Pilih Model BYD / Danza sebagai Acuan
          </span>
          <h2 className="mt-1 text-[20px] font-semibold text-[#0d141a]">
            {vehicle.name} vs Pesaing Kompetitif ({vehicle.segment})
          </h2>
        </div>

        <div className="w-full md:w-[390px]">
          <label htmlFor="compare-model-select" className="sr-only">
            Pilih model acuan
          </label>
          <select
            id="compare-model-select"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="w-full rounded-full border border-[#0d141a] bg-white px-5 py-3 text-[14px] font-medium text-[#0d141a] focus:outline-none cursor-pointer"
          >
            {VEHICLES.map((v) => (
              <option key={v.slug} value={v.slug}>
                {v.name} — {v.segment}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Head-to-Head Matrix Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#e2e6ec] bg-white">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#e2e6ec]">
              <th className="w-[22%] p-5 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#5b6570] align-bottom">
                Parameter Benchmark
              </th>

              {/* Featured BYD/Danza Column */}
              <th className="w-[26%] bg-[#1a2d3c] p-5 text-white align-top">
                <span className="inline-block bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                  {vehicle.brand} &middot; Pilihan Utama
                </span>
                <div className="mt-3 flex items-center gap-3">
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    className="h-14 w-20 rounded-md object-cover border border-white/20 shrink-0"
                  />
                  <div>
                    <div className="text-[18px] font-semibold leading-tight">
                      {vehicle.name}
                    </div>
                    <div className="text-[12px] font-normal text-white/75">
                      {vehicle.powertrain}
                    </div>
                  </div>
                </div>
              </th>

              {/* Competitors */}
              {vehicle.competitors.map((comp) => (
                <th
                  key={comp.id}
                  className="w-[26%] bg-[#f5f6f8] p-5 text-[#0d141a] align-top border-l border-[#e2e6ec]"
                >
                  <span className="inline-block border border-[#cbd2dc] bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5b6570]">
                    Benchmark Pesaing
                  </span>
                  <div className="mt-3 text-[17px] font-semibold leading-tight text-[#0d141a]">
                    {comp.brand} {comp.name}
                  </div>
                  <div className="mt-0.5 text-[12px] font-normal text-[#5b6570]">
                    Powertrain: {comp.powertrain}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#eef1f5] text-[14px]">
            <tr>
              <td className="p-5 font-semibold text-[#0d141a]">Harga OTR Jakarta</td>
              <td className="bg-[#f7f9fb] p-5 font-semibold text-[#0d141a] border-x border-[#e2e6ec]">
                Mulai {formatRupiah(vehicle.startingPrice)}
              </td>
              {vehicle.competitors.map((c) => {
                const diff = c.priceOtr - vehicle.startingPrice;
                return (
                  <td key={c.id} className="p-5 text-[#1d1e20] border-l border-[#eef1f5]">
                    <div className="font-semibold">{formatRupiah(c.priceOtr)}</div>
                    <div
                      className={`mt-1 text-[12px] font-medium ${
                        diff > 0 ? "text-[#008361]" : "text-[#5b6570]"
                      }`}
                    >
                      {diff > 0
                        ? `Lebih mahal ±${formatRupiah(diff)}`
                        : diff < 0
                        ? `Lebih rendah ±${formatRupiah(Math.abs(diff))}`
                        : "Setara"}
                    </div>
                  </td>
                );
              })}
            </tr>

            <tr>
              <td className="p-5 font-semibold text-[#0d141a]">Baterai / Mesin</td>
              <td className="bg-[#f7f9fb] p-5 font-medium text-[#0d141a] border-x border-[#e2e6ec]">
                {vehicle.batteryOrEngine}
              </td>
              {vehicle.competitors.map((c) => (
                <td key={c.id} className="p-5 text-[#3b444e] border-l border-[#eef1f5]">
                  {c.batteryOrEngine}
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-5 font-semibold text-[#0d141a]">Jarak Tempuh</td>
              <td className="bg-[#f7f9fb] p-5 font-medium text-[#0d141a] border-x border-[#e2e6ec]">
                {vehicle.rangeSummary}
              </td>
              {vehicle.competitors.map((c) => (
                <td key={c.id} className="p-5 text-[#3b444e] border-l border-[#eef1f5]">
                  {c.rangeOrTank}
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-5 font-semibold text-[#0d141a]">Akselerasi 0–100 km/j</td>
              <td className="bg-[#f7f9fb] p-5 font-medium text-[#0d141a] border-x border-[#e2e6ec]">
                {vehicle.acceleration}
              </td>
              {vehicle.competitors.map((c) => (
                <td key={c.id} className="p-5 text-[#3b444e] border-l border-[#eef1f5]">
                  {c.acceleration}
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-5 font-semibold text-[#0d141a]">Konfigurasi Kabin</td>
              <td className="bg-[#f7f9fb] p-5 font-medium text-[#0d141a] border-x border-[#e2e6ec]">
                {vehicle.seats}
              </td>
              {vehicle.competitors.map((c) => (
                <td key={c.id} className="p-5 text-[#3b444e] border-l border-[#eef1f5]">
                  {c.seats}
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-5 font-semibold text-[#0d141a]">Charging / Efisiensi</td>
              <td className="bg-[#f7f9fb] p-5 font-medium text-[#0d141a] border-x border-[#e2e6ec]">
                {vehicle.chargingOrEfficiency}
              </td>
              {vehicle.competitors.map((c) => (
                <td key={c.id} className="p-5 text-[#3b444e] border-l border-[#eef1f5]">
                  {c.chargingOrEfficiency}
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-5 font-semibold text-[#0d141a]">
                Est. Biaya Energi / km
              </td>
              <td className="bg-[#f7f9fb] p-5 border-x border-[#e2e6ec]">
                <span className="font-semibold text-[#008361]">
                  ±{formatRupiah(vehicle.energyCostPerKm)} / km
                </span>
              </td>
              {vehicle.competitors.map((c) => (
                <td key={c.id} className="p-5 text-[#3b444e] border-l border-[#eef1f5]">
                  ±{formatRupiah(c.energyCostPerKm)} / km
                </td>
              ))}
            </tr>

            <tr>
              <td className="p-5 font-semibold text-[#0d141a] align-top">
                Poin Keunggulan &amp; Catatan
              </td>
              <td className="bg-[#f7f9fb] p-5 border-x border-[#e2e6ec] align-top">
                <ul className="space-y-2 text-[13px] text-[#1d1e20]">
                  {vehicle.highlights.slice(0, 3).map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <Check className="h-4 w-4 mt-0.5 text-[#008361] shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </td>
              {vehicle.competitors.map((c) => (
                <td
                  key={c.id}
                  className="p-5 align-top border-l border-[#eef1f5] space-y-3"
                >
                  <ul className="space-y-1.5 text-[13px] text-[#1d1e20]">
                    {c.strengths.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 mt-0.5 text-[#5b6570] shrink-0" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                  <ul className="space-y-1.5 text-[13px] text-[#6d7682]">
                    {c.tradeoffs.map((t) => (
                      <li key={t} className="flex items-start gap-2">
                        <Minus className="h-3.5 w-3.5 mt-0.5 text-[#9aa3b0] shrink-0" />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Visual Metric Bars: Harga & Biaya Energi */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#e2e6ec] bg-white p-6">
          <h3 className="text-[16px] font-semibold text-[#0d141a]">
            Perbandingan Investasi Awal (Harga OTR)
          </h3>
          <div className="mt-5 space-y-4">
            {[
              { label: vehicle.name, value: vehicle.startingPrice, primary: true },
              ...vehicle.competitors.map((c) => ({
                label: `${c.brand} ${c.name}`,
                value: c.priceOtr,
                primary: false,
              })),
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-[13px] mb-1.5">
                  <span className={row.primary ? "font-semibold text-[#0d141a]" : "text-[#5b6570]"}>
                    {row.label}
                  </span>
                  <span className="font-semibold text-[#0d141a]">
                    {formatRupiah(row.value)}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#eef1f5] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      row.primary ? "bg-[#0d141a]" : "bg-[#98a6b5]"
                    }`}
                    style={{ width: `${Math.max(12, (row.value / maxPrice) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#e2e6ec] bg-white p-6">
          <h3 className="text-[16px] font-semibold text-[#0d141a]">
            Estimasi Biaya Energi per Kilometer (Lebih Rendah Lebih Hemat)
          </h3>
          <div className="mt-5 space-y-4">
            {[
              { label: vehicle.name, value: vehicle.energyCostPerKm, primary: true },
              ...vehicle.competitors.map((c) => ({
                label: `${c.brand} ${c.name}`,
                value: c.energyCostPerKm,
                primary: false,
              })),
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-[13px] mb-1.5">
                  <span className={row.primary ? "font-semibold text-[#0d141a]" : "text-[#5b6570]"}>
                    {row.label}
                  </span>
                  <span
                    className={`font-semibold ${
                      row.primary ? "text-[#008361]" : "text-[#0d141a]"
                    }`}
                  >
                    ±{formatRupiah(row.value)} / km
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#eef1f5] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      row.primary ? "bg-[#008361]" : "bg-[#98a6b5]"
                    }`}
                    style={{ width: `${Math.max(12, (row.value / maxEnergyCost) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Head Office Advisor Note */}
      <div className="rounded-2xl bg-[#1a2d3c] p-6 sm:p-8 text-white flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-[740px]">
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
            Catatan Objektif &mdash; {SITE_CONFIG.advisorName} (Head Office HAKA AUTO)
          </div>
          <p className="mt-2.5 text-[16px] leading-relaxed text-white/95">
            &ldquo;{vehicle.advisorNote}&rdquo;
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <Link
            href={`/simulasi-kredit?model=${vehicle.slug}`}
            className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-[13px] font-semibold text-[#0d141a] hover:bg-[#eef1f5]"
          >
            <Calculator className="h-4 w-4" />
            <span>Hitung Kredit</span>
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-[#008361] px-6 py-3 text-[13px] font-medium text-white hover:bg-[#006c4f]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Diskusi dengan Biru</span>
          </a>
        </div>
      </div>

      <p className="text-[12px] text-[#6d7682]">
        Catatan: Spesifikasi, harga OTR, dan estimasi biaya energi kompetitor merupakan benchmark indikatif pasar Indonesia 2026 (asumsi tarif listrik rumah ±Rp 1.700/kWh dan BBM RON 92–95 ±Rp 13.500–14.500/L) untuk keperluan konsultasi pembelian.
      </p>
    </div>
  );
}
