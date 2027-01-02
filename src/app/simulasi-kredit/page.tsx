import type { Metadata } from "next";
import { CreditCalculator } from "@/components/CreditCalculator";
import { ScrollReveal } from "@/components/ScrollReveal";

export const metadata: Metadata = {
  title: "Simulasi Kredit BYD & Danza 2026",
  description:
    "Kalkulator kredit interaktif BYD & Danza 2026: Reguler, Program Bunga 0%, Skema 50:50, Balloon Payment, serta simulasi hemat biaya energi vs bensin.",
};

export default async function SimulasiKreditPage({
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
            Financial Advisory &middot; Head Office HAKA AUTO
          </p>
          <h1 className="mt-2.5 text-[32px] sm:text-[42px] font-semibold tracking-tight text-[#0d141a]">
            Simulasi Kredit BYD &amp; Danza 2026
          </h1>
          <p className="mt-3 text-[15px] sm:text-[16px] leading-relaxed text-[#5b6570]">
            Sesuaikan uang muka, tenor, dan skema pembiayaan (Reguler, Bunga 0%, 50:50, atau
            Balloon Payment) sekaligus lihat estimasi penghematan energi per bulan dibandingkan
            kendaraan bensin konvensional.
          </p>
        </div>

        <ScrollReveal delay={80}>
          <CreditCalculator initialModelSlug={model} />
        </ScrollReveal>
      </div>
    </div>
  );
}
