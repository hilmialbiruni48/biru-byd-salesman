"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { ArticleRecord } from "@/lib/seed-articles";
import { ARTICLE_CATEGORIES } from "@/lib/site-config";
import { formatDateID } from "@/lib/utils";

export function ArticlesListClient({ articles }: { articles: ArticleRecord[] }) {
  const [category, setCategory] = useState<string>("Semua");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const matchCat = category === "Semua" || a.category === category;
      const matchQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [articles, category, query]);

  return (
    <div className="space-y-8">
      {/* Filter & Search bar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {["Semua", ...ARTICLE_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`btn-press rounded-full border px-4 py-2 text-[13px] font-medium ${
                category === cat
                  ? "border-[#0d141a] bg-[#0d141a] text-white"
                  : "border-[#d3d9e2] bg-white text-[#1d1e20] hover:border-[#0d141a]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-[290px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a8491]" />
          <label htmlFor="article-search" className="sr-only">
            Cari artikel
          </label>
          <input
            id="article-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari artikel..."
            className="w-full rounded-full border border-[#b8c0cc] bg-white pl-10 pr-4 py-2.5 text-[14px] text-[#0d141a] placeholder:text-[#8c96a3] focus:border-[#0d141a] focus:outline-none"
          />
        </div>
      </div>

      {/* Article Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#e2e6ec] bg-white p-12 text-center text-[#5b6570]">
          Tidak ada artikel yang cocok dengan pencarian Anda.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <Link
              key={article.id}
              href={`/artikel/${article.slug}`}
              className="group card-lift flex flex-col overflow-hidden rounded-2xl border border-[#e2e6ec] bg-white"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#eef1f5]">
                <img
                  src={article.cover_image}
                  alt={article.title}
                  className="img-zoom h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5b6570]">
                  <span>{article.category}</span>
                  <span>{article.reading_time_min} mnt baca</span>
                </div>
                <h2 className="mt-3 text-[18px] font-semibold leading-snug text-[#0d141a] group-hover:underline underline-offset-4">
                  {article.title}
                </h2>
                <p className="mt-2.5 line-clamp-3 text-[14px] leading-relaxed text-[#5b6570]">
                  {article.excerpt}
                </p>
                <div className="mt-auto pt-5 text-[12px] font-medium text-[#7a8491]">
                  {formatDateID(article.published_at || article.created_at)}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
