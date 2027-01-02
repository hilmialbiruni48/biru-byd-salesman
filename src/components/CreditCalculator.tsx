"use client";

import { useMemo, useState } from "react";
import { MessageCircle, Fuel, Zap, ArrowRight } from "lucide-react";
import Link from "next/link";
import { VEHICLES } from "@/lib/vehicles";
import { calculateCredit, SCHEME_META, type CreditScheme } from "@/lib/credit";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";

interface CreditCalculatorProps {
  initialModelSlug?: string;
  compact?: boolean;
}

const SCHEMES: CreditScheme[] = ["reguler", "bunga0", "5050", "balloon"];

export function CreditCalculator({
  initialModelSlug,
  compact = false,
}: CreditCalculatorProps) {
  const defaultVehicle =
    VEHICLES.find((v) => v.slug === initialModelSlug) ?? VEHICLES[0];

  const [modelSlug, setModelSlug] = useState(defaultVehicle.slug);
  const selectedVehicle = useMemo(
    () => VEHICLES.find((v) => v.slug === modelSlug) ?? VEHICLES[0],
    [modelSlug]
  );

  const [variantIdx, setVariantIdx] = useState(0);
  const selectedVariant =
    selectedVehicle.variants[variantIdx] ?? selectedVehicle.variants[0];

  const [scheme, setScheme] = useState<CreditScheme>("reguler");
  const [dpPercent, setDpPercent] = useState(SCHEME_META.reguler.defaultDp);
  const [tenorMonths, setTenorMonths] = useState(SCHEME_META.reguler.defaultTenor);
  const [flatRate, setFlatRate] = useState(SCHEME_META.reguler.defaultRate);
  const [monthlyKm, setMonthlyKm] = useState(1500);

  function handleModelChange(slug: string) {
    setModelSlug(slug);
    setVariantIdx(0);
  }

  function handleSchemeChange(next: CreditScheme) {
    setScheme(next);
    const meta = SCHEME_META[next];
    setDpPercent(meta.defaultDp);
    setTenorMonths(meta.defaultTenor);
    setFlatRate(meta.defaultRate);
  }

  const result = useMemo(
    () =>
      calculateCredit({
        priceOtr: selectedVariant.priceOtr,
        dpPercent,
        tenorMonths,
        scheme,
        annualFlatRatePercent: flatRate,
      }),
    [selectedVariant.priceOtr, dpPercent, tenorMonths, scheme, flatRate]
  );

  // Estimasi penghematan energi bulanan vs mobil bensin rata-rata Rp 1.150/km
  const iceMonthlyCost = monthlyKm * (selectedVehicle.brand === "DANZA" ? 1350 : 950);
  const evMonthlyCost = monthlyKm * selectedVehicle.energyCostPerKm;
  const monthlySavings = Math.max(0, iceMonthlyCost - evMonthlyCost);

  const waUrl = buildWhatsAppUrl(
    [
      `Halo ${SITE_CONFIG.advisorName} (Head Office HAKA AUTO), saya ingin konsultasi simulasi kredit berikut:`,
      `Model: ${selectedVehicle.name} — ${selectedVariant.name}`,
      `Harga OTR Jakarta: ${formatRupiah(selectedVariant.priceOtr)}`,
      `Skema: ${SCHEME_META[scheme].label}`,
      `DP: ${scheme === "5050" ? 50 : dpPercent}% (${formatRupiah(result.dpAmount)})`,
      `Tenor: ${tenorMonths} bulan`,
      `Est. TDP: ${formatRupiah(result.totalDownPayment)}`,
      scheme === "5050"
        ? `Pelunasan Bulan ke-12: ${formatRupiah(result.balloonAmount)}`
        : `Est. Angsuran/bln: ${formatRupiah(result.monthlyInstallment)}`,
      result.balloonAmount > 0 && scheme === "balloon"
        ? `Est. Sisa Balloon: ${formatRupiah(result.balloonAmount)}`
        : null,
      `Mohon hitungan resmi leasing & ketersediaan promo terbaru.`,
    ]
      .filter(Boolean)
      .join("\n")
  );

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Left: Inputs */}
      <div className="lg:col-span-7 space-y-6 rounded-2xl border border-[#e2e6ec] bg-white p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`credit-model-${compact ? "c" : "f"}`}
              className="mb-1.5 block text-[13px] font-semibold text-[#0d141a]"
            >
              Pilih Model
            </label>
            <select
              id={`credit-model-${compact ? "c" : "f"}`}
              value={modelSlug}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full rounded-[10px] border border-[#b8c0cc] bg-white px-4 py-3 text-[14px] font-medium text-[#0d141a] focus:border-[#0d141a] focus:outline-none"
            >
              {VEHICLES.map((v) => (
                <option key={v.slug} value={v.slug}>
                  {v.name} ({v.powertrain})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`credit-variant-${compact ? "c" : "f"}`}
              className="mb-1.5 block text-[13px] font-semibold text-[#0d141a]"
            >
              Pilih Varian
            </label>
            <select
              id={`credit-variant-${compact ? "c" : "f"}`}
              value={variantIdx}
              onChange={(e) => setVariantIdx(Number(e.target.value))}
              className="w-full rounded-[10px] border border-[#b8c0cc] bg-white px-4 py-3 text-[14px] font-medium text-[#0d141a] focus:border-[#0d141a] focus:outline-none"
            >
              {selectedVehicle.variants.map((vr, i) => (
                <option key={vr.name} value={i}>
                  {vr.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Scheme selector pills */}
        <div>
          <span className="mb-2 block text-[13px] font-semibold text-[#0d141a]">
            Skema Pembiayaan
          </span>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {SCHEMES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleSchemeChange(s)}
                className={`btn-press rounded-xl border px-3 py-3 text-left transition-colors ${
                  scheme === s
                    ? "border-[#0d141a] bg-[#0d141a] text-white"
                    : "border-[#d3d9e2] bg-white text-[#1d1e20] hover:border-[#0d141a]"
                }`}
              >
                <div className="text-[12px] font-semibold leading-tight">
                  {SCHEME_META[s].label}
                </div>
              </button>
            ))}
          </div>
          <p className="mt-2 text-[12px] text-[#5b6570]">
            {SCHEME_META[scheme].shortDesc}
          </p>
        </div>

        {/* DP Slider */}
        <div>
          <div className="mb-2 flex items-center justify-between text-[13px]">
            <label
              htmlFor={`credit-dp-${compact ? "c" : "f"}`}
              className="font-semibold text-[#0d141a]"
            >
              Uang Muka (DP Murni)
            </label>
            <span className="font-semibold text-[#1a2d3c]">
              {scheme === "5050" ? 50 : dpPercent}% ({formatRupiah(result.dpAmount)})
            </span>
          </div>
          <input
            id={`credit-dp-${compact ? "c" : "f"}`}
            type="range"
            min={15}
            max={60}
            step={5}
            disabled={scheme === "5050"}
            value={scheme === "5050" ? 50 : dpPercent}
            onChange={(e) => setDpPercent(Number(e.target.value))}
            className="showroom-range disabled:opacity-40"
          />
          <div className="mt-1.5 flex justify-between text-[11px] text-[#7a8491]">
            <span>15%</span>
            <span>30%</span>
            <span>45%</span>
            <span>60%</span>
          </div>
        </div>

        {/* Tenor & Rate */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <span className="mb-2 block text-[13px] font-semibold text-[#0d141a]">
              Tenor Pembiayaan
            </span>
            <div className="flex flex-wrap gap-2">
              {SCHEME_META[scheme].tenorOptions.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTenorMonths(m)}
                  className={`btn-press rounded-full border px-3.5 py-2 text-[13px] font-medium whitespace-nowrap ${
                    tenorMonths === m
                      ? "border-[#0d141a] bg-[#0d141a] text-white"
                      : "border-[#d3d9e2] bg-white text-[#1d1e20] hover:border-[#0d141a]"
                  }`}
                >
                  {m / 12} Thn
                </button>
              ))}
            </div>
          </div>

          {scheme !== "bunga0" && scheme !== "5050" && (
            <div>
              <div className="mb-2 flex items-center justify-between text-[13px]">
                <label
                  htmlFor={`credit-rate-${compact ? "c" : "f"}`}
                  className="font-semibold text-[#0d141a]"
                >
                  Estimasi Bunga Flat/Thn
                </label>
                <span className="font-semibold text-[#1a2d3c]">
                  {flatRate.toFixed(2)}%
                </span>
              </div>
              <input
                id={`credit-rate-${compact ? "c" : "f"}`}
                type="range"
                min={1.98}
                max={6.5}
                step={0.1}
                value={flatRate}
                onChange={(e) => setFlatRate(Number(e.target.value))}
                className="showroom-range"
              />
            </div>
          )}
        </div>

        {/* Energy Savings Estimator */}
        {!compact && (
          <div className="rounded-xl bg-[#f5f6f8] p-4 sm:p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-[13px] font-semibold text-[#0d141a]">
                Simulasi Hemat Biaya Energi vs Mobil Bensin
              </div>
              <span className="text-[12px] font-medium text-[#5b6570]">
                Jarak tempuh: {monthlyKm.toLocaleString("id-ID")} km / bulan
              </span>
            </div>
            <input
              type="range"
              min={500}
              max={4000}
              step={250}
              value={monthlyKm}
              onChange={(e) => setMonthlyKm(Number(e.target.value))}
              className="showroom-range mt-3"
              aria-label="Estimasi jarak tempuh per bulan dalam kilometer"
            />
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-white p-3 border border-[#e2e6ec]">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#5b6570]">
                  <Fuel className="h-3.5 w-3.5" />
                  Est. BBM Konvensional
                </div>
                <div className="mt-1 text-[15px] font-semibold text-[#0d141a]">
                  {formatRupiah(iceMonthlyCost)}/bln
                </div>
              </div>
              <div className="rounded-lg bg-white p-3 border border-[#e2e6ec]">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#5b6570]">
                  <Zap className="h-3.5 w-3.5 text-[#008361]" />
                  Est. Energi {selectedVehicle.name}
                </div>
                <div className="mt-1 text-[15px] font-semibold text-[#0d141a]">
                  {formatRupiah(evMonthlyCost)}/bln
                </div>
              </div>
              <div className="rounded-lg bg-[#008361] p-3 text-white">
                <div className="text-[11px] font-medium text-white/85">
                  Potensi Penghematan
                </div>
                <div className="mt-1 text-[15px] font-semibold">
                  {formatRupiah(monthlySavings)}/bln
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right: Summary Card matching #1A2D3C slate-navy elegance */}
      <div className="lg:col-span-5 lg:sticky lg:top-28 flex flex-col rounded-2xl bg-[#1a2d3c] p-6 sm:p-8 text-white">
        <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65">
              Ringkasan Simulasi
            </div>
            <h3 className="mt-1 text-[20px] font-semibold text-white">
              {selectedVehicle.name}
            </h3>
            <p className="text-[13px] text-white/75">{selectedVariant.name}</p>
          </div>
          <img
            src={selectedVehicle.image}
            alt={selectedVehicle.name}
            className="h-16 w-24 rounded-lg object-cover border border-white/15 shrink-0"
          />
        </div>

        <div className="mt-6">
          <div className="text-[12px] uppercase tracking-[0.12em] text-white/70">
            {scheme === "5050"
              ? "Pelunasan Akhir (Bulan ke-12)"
              : "Estimasi Angsuran per Bulan"}
          </div>
          <div className="mt-1 text-[34px] sm:text-[38px] font-semibold tracking-tight text-white">
            {scheme === "5050"
              ? formatRupiah(result.balloonAmount)
              : formatRupiah(result.monthlyInstallment)}
            {scheme !== "5050" && (
              <span className="ml-1.5 text-[14px] font-normal text-white/70">/bln</span>
            )}
          </div>
          <p className="mt-1 text-[12px] text-white/70">{result.effectiveRateLabel}</p>
        </div>

        <dl className="mt-6 space-y-3 border-t border-white/15 pt-5 text-[14px]">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-white/75">Harga OTR Jakarta</dt>
            <dd className="font-medium text-white">{formatRupiah(selectedVariant.priceOtr)}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-white/75">DP Murni ({scheme === "5050" ? 50 : dpPercent}%)</dt>
            <dd className="font-medium text-white">{formatRupiah(result.dpAmount)}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-white/75">Est. Admin &amp; Asuransi</dt>
            <dd className="font-medium text-white">
              {formatRupiah(result.estimatedAdminAndInsurance)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-white/15 pt-3 text-[15px]">
            <dt className="font-semibold text-white">Estimasi Total DP (TDP)</dt>
            <dd className="font-semibold text-white">
              {formatRupiah(result.totalDownPayment)}
            </dd>
          </div>
          {scheme === "balloon" && result.balloonAmount > 0 && (
            <div className="flex items-center justify-between gap-2 text-[13px] text-white/80">
              <dt>Sisa Balloon (Akhir Tenor)</dt>
              <dd className="font-medium">{formatRupiah(result.balloonAmount)}</dd>
            </div>
          )}
        </dl>

        <div className="mt-auto pt-8 space-y-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-press inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#008361] px-6 py-3.5 text-[14px] font-medium text-white hover:bg-[#006c4f]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Kirim Hitungan ke WhatsApp Biru</span>
          </a>

          {compact && (
            <Link
              href={`/simulasi-kredit?model=${selectedVehicle.slug}`}
              className="btn-press inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/30 px-6 py-3 text-[13px] font-medium text-white hover:bg-white/10"
            >
              <span>Buka Kalkulator Lengkap &amp; Hemat BBM</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}

          <p className="text-[11px] leading-relaxed text-white/60">
            *Angka di atas adalah simulasi indikatif. Hitungan resmi leasing, rate promo korporasi, serta polis asuransi dikirimkan langsung oleh Biru (Head Office HAKA AUTO).
          </p>
        </div>
      </div>
    </div>
  );
}
