import { SEED_ARTICLES, type ArticleRecord } from "./seed-articles";
import { createSupabaseServerClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

export async function getPublishedArticles(limit?: number): Promise<{
  articles: ArticleRecord[];
  source: "supabase" | "seed";
}> {
  if (!isSupabaseConfigured()) {
    const items = SEED_ARTICLES.filter((a) => a.is_published).sort((a, b) =>
      (b.published_at || b.created_at).localeCompare(a.published_at || a.created_at)
    );
    return {
      articles: limit ? items.slice(0, limit) : items,
      source: "seed",
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { articles: limit ? SEED_ARTICLES.slice(0, limit) : SEED_ARTICLES, source: "seed" };
    }

    let query = supabase
      .from("articles")
      .select("*")
      .eq("is_published", true)
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }

    const { data, error } = await query;
    if (error || !data) {
      return { articles: limit ? SEED_ARTICLES.slice(0, limit) : SEED_ARTICLES, source: "seed" };
    }
    return { articles: data as ArticleRecord[], source: "supabase" };
  } catch {
    return { articles: limit ? SEED_ARTICLES.slice(0, limit) : SEED_ARTICLES, source: "seed" };
  }
}

export async function getPublishedArticleBySlug(slug: string): Promise<{
  article: ArticleRecord | null;
  source: "supabase" | "seed";
}> {
  if (!isSupabaseConfigured()) {
    const found = SEED_ARTICLES.find((a) => a.slug === slug && a.is_published) ?? null;
    return { article: found, source: "seed" };
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { article: SEED_ARTICLES.find((a) => a.slug === slug) ?? null, source: "seed" };
    }

    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !data) {
      return { article: null, source: "supabase" };
    }
    return { article: data as ArticleRecord, source: "supabase" };
  } catch {
    return { article: SEED_ARTICLES.find((a) => a.slug === slug) ?? null, source: "seed" };
  }
}
