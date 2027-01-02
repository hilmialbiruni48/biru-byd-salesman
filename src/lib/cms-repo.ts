import { SITE_CONFIG } from "./site-config";
import { VEHICLES, type VehicleModel } from "./vehicles";
import { createSupabaseServerClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

export interface SiteSettings {
  advisor_name: string;
  advisor_title: string;
  advisor_tagline: string;
  hero_eyebrow: string;
  hero_subtitle: string;
  phone_display: string;
  whatsapp_number: string;
  email_display: string;
  head_office_address: string;
  highlights: string[];
  promos: string[];
  updated_at?: string;
}

export interface VehicleOverride {
  slug: string;
  starting_price: number;
  booking_fee: number;
  badge: VehicleModel["badge"];
  tagline: string;
  advisor_note: string;
  is_featured: boolean;
  updated_at?: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  advisor_name: SITE_CONFIG.advisorName,
  advisor_title: SITE_CONFIG.advisorTitle,
  advisor_tagline: SITE_CONFIG.advisorTagline,
  hero_eyebrow: `${SITE_CONFIG.dealerGroup} · HEAD OFFICE JAKARTA`,
  hero_subtitle:
    "Solusi pembelian retail, VIP, perbandingan benchmark kompetitor, hingga pengadaan corporate fleet langsung dari kantor pusat.",
  phone_display: SITE_CONFIG.phoneDisplay,
  whatsapp_number: SITE_CONFIG.whatsappNumber,
  email_display: SITE_CONFIG.emailDisplay,
  head_office_address: SITE_CONFIG.headOfficeAddress,
  highlights: [...SITE_CONFIG.highlights],
  promos: [...SITE_CONFIG.promos],
};

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) return DEFAULT_SITE_SETTINGS;
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return DEFAULT_SITE_SETTINGS;
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return DEFAULT_SITE_SETTINGS;
    return {
      advisor_name: data.advisor_name || DEFAULT_SITE_SETTINGS.advisor_name,
      advisor_title: data.advisor_title || DEFAULT_SITE_SETTINGS.advisor_title,
      advisor_tagline: data.advisor_tagline || DEFAULT_SITE_SETTINGS.advisor_tagline,
      hero_eyebrow: data.hero_eyebrow || DEFAULT_SITE_SETTINGS.hero_eyebrow,
      hero_subtitle: data.hero_subtitle || DEFAULT_SITE_SETTINGS.hero_subtitle,
      phone_display: data.phone_display || DEFAULT_SITE_SETTINGS.phone_display,
      whatsapp_number: data.whatsapp_number || DEFAULT_SITE_SETTINGS.whatsapp_number,
      email_display: data.email_display || DEFAULT_SITE_SETTINGS.email_display,
      head_office_address:
        data.head_office_address || DEFAULT_SITE_SETTINGS.head_office_address,
      highlights: Array.isArray(data.highlights)
        ? data.highlights.map(String)
        : DEFAULT_SITE_SETTINGS.highlights,
      promos: Array.isArray(data.promos)
        ? data.promos.map(String)
        : DEFAULT_SITE_SETTINGS.promos,
      updated_at: data.updated_at,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getVehiclesWithOverrides(): Promise<VehicleModel[]> {
  if (!isSupabaseConfigured()) return VEHICLES;
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return VEHICLES;
    const { data, error } = await supabase.from("vehicle_overrides").select("*");
    if (error || !data || data.length === 0) return VEHICLES;

    const map = new Map<string, VehicleOverride>();
    for (const row of data as VehicleOverride[]) {
      map.set(row.slug, {
        ...row,
        starting_price: Number(row.starting_price),
        booking_fee: Number(row.booking_fee),
      });
    }

    return VEHICLES.map((v) => {
      const ov = map.get(v.slug);
      if (!ov) return v;
      return {
        ...v,
        startingPrice: ov.starting_price,
        bookingFee: ov.booking_fee,
        badge: ov.badge,
        tagline: ov.tagline,
        advisorNote: ov.advisor_note,
        featured: ov.is_featured,
      };
    });
  } catch {
    return VEHICLES;
  }
}
