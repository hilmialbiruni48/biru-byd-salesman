import { NextResponse } from "next/server";
import { z } from "zod";
import { ARTICLE_CATEGORIES } from "@/lib/site-config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAllowedAdminEmail, isSupabaseConfigured } from "@/lib/supabase/env";
import { estimateReadingTime, isSafeImageUrl, slugify } from "@/lib/utils";

const uuidSchema = z.string().uuid();

const updateArticleSchema = z.object({
  title: z.string().trim().min(4).max(180).optional(),
  slug: z.string().trim().max(180).optional(),
  category: z.enum(ARTICLE_CATEGORIES).optional(),
  excerpt: z.string().trim().min(10).max(400).optional(),
  content: z.string().trim().min(20).max(30000).optional(),
  cover_image: z
    .string()
    .trim()
    .refine(isSafeImageUrl, "URL gambar harus diawali /images/ atau https://")
    .optional(),
  author_name: z.string().trim().min(2).max(120).optional(),
  is_published: z.boolean().optional(),
  is_featured: z.boolean().optional(),
});

async function requireAdmin() {
  if (!isSupabaseConfigured()) {
    return { error: NextResponse.json({ error: "Supabase belum dikonfigurasi." }, { status: 503 }) };
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: NextResponse.json({ error: "Koneksi database tidak tersedia." }, { status: 503 }) };
  }
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user || !isAllowedAdminEmail(userData.user.email)) {
    return { error: NextResponse.json({ error: "Tidak memiliki izin admin." }, { status: 401 }) };
  }
  return { supabase };
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "ID artikel tidak valid." }, { status: 400 });
  }

  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const parsed = updateArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pembaruan tidak valid." },
      { status: 400 }
    );
  }

  const patch: Record<string, unknown> = { ...parsed.data };
  if (typeof parsed.data.slug === "string") {
    const cleaned = slugify(parsed.data.slug);
    if (!cleaned) {
      return NextResponse.json({ error: "Slug tidak valid." }, { status: 400 });
    }
    patch.slug = cleaned;
  }
  if (typeof parsed.data.content === "string") {
    patch.reading_time_min = estimateReadingTime(parsed.data.content);
  }
  if (parsed.data.is_published === true) {
    patch.published_at = new Date().toISOString();
  } else if (parsed.data.is_published === false) {
    patch.published_at = null;
  }

  const { data, error } = await auth.supabase
    .from("articles")
    .update(patch)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ error: "Slug sudah digunakan artikel lain." }, { status: 409 });
    }
    return NextResponse.json({ error: "Gagal memperbarui artikel." }, { status: 500 });
  }

  return NextResponse.json({ article: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "ID artikel tidak valid." }, { status: 400 });
  }

  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { error } = await auth.supabase.from("articles").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: "Gagal menghapus artikel." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
