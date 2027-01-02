"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { VEHICLES, type VehicleModel } from "@/lib/vehicles";
import { formatRupiah } from "@/lib/utils";
import { ScrollReveal } from "./ScrollReveal";

type FilterTab = "semua" | "danza" | "byd-bev" | "phev";
type SortOption = "default" | "price-asc" | "price-desc" | "range-desc";

const FILTER_TABS: { id: FilterTab; label: string }[] = [
  { id: "semua", label: `Semua Model (${VEHICLES.length})` },
  { id: "danza", label: "Danza Luxury" },
  { id: "byd-bev", label: "BYD BEV" },
  { id: "phev", label: "PHEV DM-i" },
];

export function VehicleCatalog({ vehicles = VEHICLES }: { vehicles?: VehicleModel[] }) {
  const [filter, setFilter] = useState<FilterTab>("semua");
  const [sort, setSort] = useState<SortOption>("default");

  const filteredVehicles = useMemo<VehicleModel[]>(() => {
    const base = vehicles.filter((v) => {
      if (filter === "danza") return v.brand === "DANZA";
      if (filter === "byd-bev") return v.brand === "BYD" && v.powertrain === "BEV";
      if (filter === "phev") return v.powertrain === "PHEV DM-i";
      return true;
    });

    const sorted = [...base];
    if (sort === "price-asc") sorted.sort((a, b) => a.startingPrice - b.startingPrice);
    if (sort === "price-desc") sorted.sort((a, b) => b.startingPrice - a.startingPrice);
    if (sort === "range-desc") sorted.sort((a, b) => b.rangeKm - a.rangeKm);
    return sorted;
  }, [vehicles, filter, sort]);

  return (
    <section id="katalog" className="bg-white py-20 lg:py-24">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        {/* Heading + Filter/Sort Bar matching Denza Pluit minimal showroom */}
        <ScrollReveal>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5b6570]">
                Katalog Resmi 2026 &middot; OTR Jakarta
              </p>
              <h2 className="mt-2.5 text-[30px] sm:text-[38px] font-semibold tracking-tight text-[#0d141a]">
                Lini BYD &amp; Danza
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end">
              {/* Pill filter buttons */}
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter lini kendaraan">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`btn-press rounded-full px-4 py-2 text-[13px] font-medium border ${
                      filter === tab.id
                        ? "border-[#0d141a] bg-[#0d141a] text-white"
                        : "border-[#d3d9e2] bg-white text-[#1d1e20] hover:border-[#0d141a]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Pill Sort Select matching denzapluit.co.id */}
              <div className="relative inline-flex items-center shrink-0">
                <SlidersHorizontal className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#0d141a]" />
                <label htmlFor="catalog-sort" className="sr-only">
                  Urutkan kendaraan
                </label>
                <select
                  id="catalog-sort"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="appearance-none rounded-full border border-[#0d141a] bg-white pl-9 pr-8 py-2 text-[13px] font-medium text-[#0d141a] cursor-pointer focus:outline-none"
                >
                  <option value="default">Urutkan: Default</option>
                  <option value="price-asc">Harga Rendah – Tinggi</option>
                  <option value="price-desc">Harga Tinggi – Rendah</option>
                  <option value="range-desc">Jarak Tempuh Terjauh</option>
                </select>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Borderless, clean 4-column product grid (Denza Pluit visual DNA) */}
        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {filteredVehicles.map((vehicle) => (
            <article key={vehicle.slug} className="group flex flex-col">
              <Link
                href={`/model/${vehicle.slug}`}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-[#f1f3f6]"
              >
                <img
                  src={vehicle.image}
                  alt={`${vehicle.name} ${vehicle.powertrain}`}
                  className="img-zoom h-full w-full object-cover"
                  loading="lazy"
                />
                {/* Sharp top-left dark ribbon matching denzapluit.co.id */}
                <span className="absolute left-0 top-0 bg-[#0d141a] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white">
                  {vehicle.badge}
                </span>
              </Link>

              <div className="mt-4 flex flex-1 flex-col">
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-[0.1em] text-[#5b6570]">
                  <span>{vehicle.segment}</span>
                  <span>{vehicle.powertrain}</span>
                </div>

                <Link
                  href={`/model/${vehicle.slug}`}
                  className="mt-1.5 flex items-center justify-between gap-2"
                >
                  <h3 className="text-[18px] font-semibold text-[#0d141a] group-hover:underline underline-offset-4">
                    {vehicle.name}
                  </h3>
                  <ArrowUpRight className="h-4 w-4 text-[#5b6570] group-hover:text-[#0d141a] shrink-0" />
                </Link>

                <p className="mt-1 text-[15px] font-medium text-[#0d141a]">
                  Mulai {formatRupiah(vehicle.startingPrice)}
                </p>
                <p className="mt-1 text-[13px] text-[#5b6570]">
                  {vehicle.rangeSummary} &middot; {vehicle.seats}
                </p>

                <div className="mt-auto pt-4 flex items-center gap-3 text-[12px] font-medium">
                  <Link
                    href={`/simulasi-kredit?model=${vehicle.slug}`}
                    className="text-[#1a2d3c] underline underline-offset-4 hover:text-[#008361]"
                  >
                    Simulasi Kredit
                  </Link>
                  <span className="text-[#d3d9e2]">|</span>
                  <Link
                    href={`/perbandingan?model=${vehicle.slug}`}
                    className="text-[#5b6570] hover:text-[#0d141a] hover:underline underline-offset-4"
                  >
                    Bandingkan
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-12 text-[12px] text-[#6d7682]">
          *Harga merupakan estimasi OTR Jakarta 2026 dan dapat berubah mengikuti kebijakan promo resmi HAKA AUTO, varian warna spesial, maupun wilayah domisili STNK.
        </p>
      </div>
    </section>
  );
}
