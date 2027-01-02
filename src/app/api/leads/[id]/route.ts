import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAllowedAdminEmail, isSupabaseConfigured } from "@/lib/supabase/env";

const uuidSchema = z.string().uuid();
const statusSchema = z.object({
  status: z.enum(["Baru", "Dihubungi", "Test Drive", "SPK"]),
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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "ID lead tidak valid." }, { status: 400 });
  }
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format JSON tidak valid." }, { status: 400 });
  }

  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status lead tidak valid." }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from("leads")
    .update({ status: parsed.data.status })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: "Gagal memperbarui status lead." }, { status: 500 });
  }
  return NextResponse.json({ lead: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "ID lead tidak valid." }, { status: 400 });
  }
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { error } = await auth.supabase.from("leads").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: "Gagal menghapus lead." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
