import type { Metadata } from "next";
import { ComparisonWorkbench } from "@/components/ComparisonWorkbench";
import { ScrollReveal } from "@/components/ScrollReveal";

export const metadata: Metadata = {
  title: "Perbandingan Model BYD & Danza vs Kompetitor 2026",
  description:
    "Benchmark objektif lini BYD & Danza 2026 melawan Toyota Alphard Hybrid, Zeekr 009, Hyundai Ioniq 5/6, Kia EV6, Chery, Wuling, dan GWM di Indonesia.",
};

export default async function PerbandinganPage({
  searchParams,
}: {
  searchParams: Promise<{ model?: string }>;
}) {
  const { model } = await searchParams;

  return (
    <div className="bg-[#f5f6f8] min-h-screen py-14 lg:py-20">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="hero-enter hero-enter-1 mb-10 max-w-[740px]">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5b6570]">
            Benchmark Analysis &middot; Head Office HAKA AUTO
          </p>
          <h1 className="mt-2.5 text-[32px] sm:text-[42px] font-semibold tracking-tight text-[#0d141a]">
            Perbandingan BYD &amp; Danza vs Pesaing
          </h1>
          <p className="mt-3 text-[15px] sm:text-[16px] leading-relaxed text-[#5b6570]">
            Bandingkan secara objektif spesifikasi baterai, jarak tempuh, harga OTR Jakarta,
            estimasi biaya energi per kilometer, dan catatan kelebihan/trade-off tiap kompetitor.
          </p>
        </div>

        <ScrollReveal delay={80}>
          <ComparisonWorkbench initialModelSlug={model} />
        </ScrollReveal>
      </div>
    </div>
  );
}
