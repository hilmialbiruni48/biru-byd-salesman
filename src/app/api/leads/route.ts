import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAllowedAdminEmail, isSupabaseConfigured } from "@/lib/supabase/env";

const createLeadSchema = z.object({
  full_name: z.string().trim().min(2, "Nama lengkap wajib diisi").max(120),
  phone: z
    .string()
    .trim()
    .min(8, "Nomor WhatsApp minimal 8 digit")
    .max(25)
    .regex(/^[0-9+\-\s()]+$/, "Nomor telepon hanya boleh angka atau +"),
  email: z.string().trim().email("Email tidak valid").optional().or(z.literal("")),
  interested_model: z.string().trim().min(2).max(100),
  inquiry_type: z.enum([
    "Retail / Pribadi",
    "VIP / Executive",
    "Corporate / Fleet",
    "Trade-In",
    "Test Drive",
  ]),
  notes: z.string().trim().max(1000).optional(),
});

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ source: "seed", leads: [] });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ source: "seed", leads: [] });
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user || !isAllowedAdminEmail(userData.user.email)) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: "Gagal mengambil daftar leads." }, { status: 500 });
  }

  return NextResponse.json({ source: "supabase", leads: data ?? [] });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const parsed = createLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data formulir tidak valid." },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      savedToDatabase: false,
      message: "Data siap dikirim melalui WhatsApp Biru.",
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ savedToDatabase: false });
  }

  const { error } = await supabase.from("leads").insert({
    full_name: parsed.data.full_name,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    interested_model: parsed.data.interested_model,
    inquiry_type: parsed.data.inquiry_type,
    notes: parsed.data.notes || null,
    status: "Baru",
  });

  if (error) {
    return NextResponse.json({
      savedToDatabase: false,
      message: "Pesan siap diteruskan langsung ke WhatsApp Biru.",
    });
  }

  return NextResponse.json(
    { savedToDatabase: true, message: "Permintaan berhasil dicatat oleh tim Head Office." },
    { status: 201 }
  );
}
