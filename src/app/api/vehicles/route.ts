import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAllowedAdminEmail, isSupabaseConfigured } from "@/lib/supabase/env";
import { VEHICLES } from "@/lib/vehicles";

const validSlugs = new Set(VEHICLES.map((v) => v.slug));

const overrideSchema = z.object({
  slug: z
    .string()
    .trim()
    .refine((s) => validSlugs.has(s), "Model kendaraan tidak ditemukan."),
  starting_price: z.number().int().min(50_000_000).max(20_000_000_000),
  booking_fee: z.number().int().min(0).max(500_000_000),
  badge: z.enum(["FLAGSHIP", "BARU", "PHEV DM-i", "POPULER", "PREMIUM"]),
  tagline: z.string().trim().min(5).max(240),
  advisor_note: z.string().trim().min(5).max(600),
  is_featured: z.boolean(),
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
    return { error: NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 }) };
  }
  return { supabase };
}

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ source: "default", overrides: [] });
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ source: "default", overrides: [] });
  }
  const { data, error } = await supabase.from("vehicle_overrides").select("*");
  if (error) {
    return NextResponse.json({ error: "Gagal mengambil data katalog." }, { status: 500 });
  }
  return NextResponse.json({
    source: "supabase",
    overrides: (data ?? []).map((r) => ({
      ...r,
      starting_price: Number(r.starting_price),
      booking_fee: Number(r.booking_fee),
    })),
  });
}

export async function PUT(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const parsed = overrideSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data kendaraan tidak valid." },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from("vehicle_overrides")
    .upsert(parsed.data)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: "Gagal memperbarui model kendaraan." }, { status: 500 });
  }

  return NextResponse.json({
    override: {
      ...data,
      starting_price: Number(data.starting_price),
      booking_fee: Number(data.booking_fee),
    },
  });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug") ?? "";
  if (!validSlugs.has(slug)) {
    return NextResponse.json({ error: "Slug model tidak valid." }, { status: 400 });
  }

  const { error } = await auth.supabase
    .from("vehicle_overrides")
    .delete()
    .eq("slug", slug);

  if (error) {
    return NextResponse.json({ error: "Gagal mereset data model." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
