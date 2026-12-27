import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, MessageCircle, Calculator, Clock } from "lucide-react";
import { getPublishedArticleBySlug, getPublishedArticles } from "@/lib/articles-repo";
import { SafeMarkdown } from "@/components/SafeMarkdown";
import { buildWhatsAppUrl, formatDateID } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { article } = await getPublishedArticleBySlug(slug);
  if (!article) return { title: "Artikel Tidak Ditemukan" };
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      type: "article",
      images: [{ url: article.cover_image }],
    },
  };
}

export default async function ArtikelDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { article } = await getPublishedArticleBySlug(slug);
  if (!article) notFound();

  const { articles } = await getPublishedArticles(4);
  const related = articles.filter((a) => a.slug !== article.slug).slice(0, 3);

  const waUrl = buildWhatsAppUrl(
    `Halo ${SITE_CONFIG.advisorName}, saya baru membaca artikel "${article.title}" dan ingin berkonsultasi lebih lanjut.`
  );

  return (
    <article className="bg-white">
      <div className="border-b border-[#eef1f5]">
        <div className="mx-auto max-w-[900px] px-5 sm:px-8 py-4">
          <Link
            href="/artikel"
            className="inline-flex items-center gap-1.5 text-[13px] text-[#5b6570] hover:text-[#0d141a]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Semua Artikel</span>
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-[900px] px-5 sm:px-8 py-12 lg:py-16">
        <div className="flex flex-wrap items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#5b6570]">
          <span className="bg-[#0d141a] px-3 py-1 text-white">{article.category}</span>
          <span>{formatDateID(article.published_at || article.created_at)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {article.reading_time_min} menit baca
          </span>
        </div>

        <h1 className="mt-5 text-[30px] sm:text-[40px] font-semibold leading-[1.18] tracking-tight text-[#0d141a]">
          {article.title}
        </h1>

        <p className="mt-4 text-[17px] leading-relaxed text-[#5b6570]">{article.excerpt}</p>

        <div className="mt-5 text-[13px] font-medium text-[#1a2d3c]">
          Ditulis oleh {article.author_name}
        </div>

        <div className="mt-8 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#f1f3f6]">
          <img
            src={article.cover_image}
            alt={article.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="mt-10">
          <SafeMarkdown content={article.content} />
        </div>

        {/* Advisor CTA Box */}
        <div className="mt-14 rounded-2xl bg-[#1a2d3c] p-7 sm:p-8 text-white flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
              {SITE_CONFIG.advisorTitle}
            </div>
            <h2 className="mt-1 text-[20px] font-semibold">
              Ingin diskusi lebih dalam bersama {SITE_CONFIG.advisorName}?
            </h2>
            <p className="mt-1 text-[14px] text-white/80">
              Dapatkan data perbandingan, promo terbaru, dan jadwal test drive ke lokasi Anda.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              href="/simulasi-kredit"
              className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-[13px] font-semibold text-[#0d141a] hover:bg-[#eef1f5]"
            >
              <Calculator className="h-4 w-4" />
              <span>Simulasi Kredit</span>
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-[#008361] px-5 py-3 text-[13px] font-medium text-white hover:bg-[#006c4f]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp Biru</span>
            </a>
          </div>
        </div>
      </div>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="border-t border-[#e7ebf0] bg-[#f5f6f8] py-16">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
            <h2 className="text-[24px] font-semibold text-[#0d141a]">Artikel Lainnya</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/artikel/${item.slug}`}
                  className="group card-lift flex flex-col overflow-hidden rounded-2xl border border-[#e2e6ec] bg-white"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#eef1f5]">
                    <img
                      src={item.cover_image}
                      alt={item.title}
                      className="img-zoom h-full w-full object-cover"
                    />
                  </div>
                  <div className="p-5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5b6570]">
                      {item.category}
                    </span>
                    <h3 className="mt-2 text-[16px] font-semibold text-[#0d141a] group-hover:underline underline-offset-4">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
