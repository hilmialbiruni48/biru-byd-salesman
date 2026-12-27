import type { Metadata } from "next";
import { AdminConsole } from "@/components/AdminConsole";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin CMS — Kelola Artikel & Leads",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  const supabaseEnabled = isSupabaseConfigured();

  return (
    <div className="bg-[#f5f6f8] min-h-screen py-14 lg:py-20">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-10">
        <div className="mb-8">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5b6570]">
            Content Management &middot; Head Office HAKA AUTO
          </p>
          <h1 className="mt-2 text-[30px] sm:text-[38px] font-semibold tracking-tight text-[#0d141a]">
            Kelola Artikel &amp; Leads
          </h1>
          <p className="mt-2 text-[15px] text-[#5b6570]">
            Buat, sunting, pratinjau, terbitkan, atau hapus artikel edukasi EV untuk mendukung
            kredibilitas dan SEO website Anda.
          </p>
        </div>

        <AdminConsole supabaseEnabled={supabaseEnabled} />
      </div>
    </div>
  );
}
