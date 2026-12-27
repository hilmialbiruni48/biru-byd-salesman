import { NextResponse } from "next/server";
import { z } from "zod";
import { ARTICLE_CATEGORIES } from "@/lib/site-config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAllowedAdminEmail, isSupabaseConfigured } from "@/lib/supabase/env";
import { estimateReadingTime, isSafeImageUrl, slugify } from "@/lib/utils";
import { SEED_ARTICLES } from "@/lib/seed-articles";

const createArticleSchema = z.object({
  title: z.string().trim().min(4, "Judul minimal 4 karakter").max(180),
  slug: z.string().trim().max(180).optional(),
  category: z.enum(ARTICLE_CATEGORIES),
  excerpt: z.string().trim().min(10, "Ringkasan minimal 10 karakter").max(400),
  content: z.string().trim().min(20, "Isi artikel minimal 20 karakter").max(30000),
  cover_image: z
    .string()
    .trim()
    .refine(isSafeImageUrl, "URL gambar harus diawali /images/ atau https://"),
  author_name: z.string().trim().min(2).max(120).optional(),
  is_published: z.boolean().optional(),
  is_featured: z.boolean().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const includeDrafts = searchParams.get("all") === "1";

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      source: "seed",
      articles: SEED_ARTICLES,
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ source: "seed", articles: SEED_ARTICLES });
  }

  if (includeDrafts) {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user || !isAllowedAdminEmail(userData.user.email)) {
      return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
    }
  }

  let query = supabase
    .from("articles")
    .select("*")
    .order("created_at", { ascending: false });

  if (!includeDrafts) {
    query = query.eq("is_published", true);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: "Gagal mengambil artikel." }, { status: 500 });
  }

  return NextResponse.json({ source: "supabase", articles: data ?? [] });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi. Gunakan mode demo lokal di halaman admin." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi database tidak tersedia." }, { status: 503 });
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user || !isAllowedAdminEmail(userData.user.email)) {
    return NextResponse.json({ error: "Tidak memiliki izin admin." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const parsed = createArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data artikel tidak valid." },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const finalSlug = slugify(payload.slug || payload.title);
  if (!finalSlug) {
    return NextResponse.json({ error: "Slug tidak valid." }, { status: 400 });
  }

  const isPublished = Boolean(payload.is_published);

  const { data, error } = await supabase
    .from("articles")
    .insert({
      title: payload.title,
      slug: finalSlug,
      category: payload.category,
      excerpt: payload.excerpt,
      content: payload.content,
      cover_image: payload.cover_image,
      author_name: payload.author_name || "Biru — Head Office HAKA AUTO",
      reading_time_min: estimateReadingTime(payload.content),
      is_published: isPublished,
      is_featured: Boolean(payload.is_featured),
      published_at: isPublished ? new Date().toISOString() : null,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "Slug artikel sudah digunakan. Silakan ubah judul atau slug." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Gagal menyimpan artikel." }, { status: 500 });
  }

  return NextResponse.json({ article: data }, { status: 201 });
}
