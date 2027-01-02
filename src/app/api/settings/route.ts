import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAllowedAdminEmail, isSupabaseConfigured } from "@/lib/supabase/env";
import { DEFAULT_SITE_SETTINGS, getSiteSettings } from "@/lib/cms-repo";

const settingsSchema = z.object({
  advisor_name: z.string().trim().min(2).max(80),
  advisor_title: z.string().trim().min(4).max(120),
  advisor_tagline: z.string().trim().min(10).max(400),
  hero_eyebrow: z.string().trim().min(3).max(120),
  hero_subtitle: z.string().trim().min(10).max(400),
  phone_display: z.string().trim().min(8).max(30),
  whatsapp_number: z
    .string()
    .trim()
    .regex(/^[0-9]{9,18}$/, "Nomor WhatsApp hanya angka format 628..."),
  email_display: z.string().trim().email("Format email tidak valid").max(120),
  head_office_address: z.string().trim().min(10).max(300),
  highlights: z.array(z.string().trim().min(3).max(200)).min(1).max(10),
  promos: z.array(z.string().trim().min(3).max(200)).min(1).max(12),
});

export async function GET() {
  const settings = await getSiteSettings();
  return NextResponse.json({
    source: isSupabaseConfigured() ? "supabase" : "default",
    settings,
  });
}

export async function PATCH(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Koneksi database tidak tersedia." }, { status: 503 });
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user || !isAllowedAdminEmail(userData.user.email)) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pengaturan tidak valid." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("site_settings")
    .upsert({ id: 1, ...parsed.data })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan website." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    settings: { ...DEFAULT_SITE_SETTINGS, ...data },
  });
}
