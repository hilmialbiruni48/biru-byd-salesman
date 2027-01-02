import type { Metadata } from "next";
import { AdminConsole } from "@/components/AdminConsole";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Biru HAKA AUTO",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  const supabaseEnabled = isSupabaseConfigured();

  return (
    <div className="min-h-[calc(100vh-80px)] bg-white">
      <AdminConsole supabaseEnabled={supabaseEnabled} />
    </div>
  );
}
