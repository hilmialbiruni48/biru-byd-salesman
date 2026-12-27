import Link from "next/link";
import type { Metadata } from "next";
import { PenSquare } from "lucide-react";
import { getPublishedArticles } from "@/lib/articles-repo";
import { ArticlesListClient } from "@/components/ArticlesListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Artikel & Insight EV 2026",
  description:
    "Kumpulan review model BYD & Denza, perbandingan kompetitor, edukasi baterai Blade & teknologi Super Hybrid DM-i, serta panduan pembiayaan dari Head Office HAKA AUTO.",
};

export default async function ArtikelPage() {
  const { articles } = await getPublishedArticles();

  return (
    <div className="bg-[#f5f6f8] min-h-screen py-14 lg:py-20">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[700px]">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5b6570]">
              Editorial &middot; Head Office HAKA AUTO
            </p>
            <h1 className="mt-2.5 text-[32px] sm:text-[42px] font-semibold tracking-tight text-[#0d141a]">
              Artikel &amp; Insight EV 2026
            </h1>
            <p className="mt-3 text-[15px] text-[#5b6570]">
              Panduan mendalam, perbandingan kompetitif, dan pembaruan program pembiayaan BYD &amp;
              Denza yang ditulis langsung untuk membantu keputusan Anda.
            </p>
          </div>
          <Link
            href="/admin"
            className="btn-press inline-flex items-center justify-center gap-2 rounded-full border border-[#0d141a] bg-white px-5 py-2.5 text-[13px] font-medium text-[#0d141a] hover:bg-[#0d141a] hover:text-white shrink-0"
          >
            <PenSquare className="h-4 w-4" />
            <span>Kelola Artikel</span>
          </Link>
        </div>

        <ArticlesListClient articles={articles} />
      </div>
    </div>
  );
}
