"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { Eye, EyeOff, Loader2, ArrowUpRight, Search } from "lucide-react";
import { ARTICLE_CATEGORIES, SITE_CONFIG, type ArticleCategory } from "@/lib/site-config";
import { SEED_ARTICLES, type ArticleRecord } from "@/lib/seed-articles";
import { VEHICLES, type VehicleModel } from "@/lib/vehicles";
import type { SiteSettings, VehicleOverride } from "@/lib/cms-repo";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { estimateReadingTime, formatDateID, formatRupiah, slugify } from "@/lib/utils";
import { SafeMarkdown } from "./SafeMarkdown";

interface LeadRecord {
  id: string;
  full_name: string;
  phone: string;
  interested_model: string;
  inquiry_type: string;
  notes: string | null;
  status: "Baru" | "Dihubungi" | "Test Drive" | "SPK";
  created_at: string;
}

type AdminTab = "overview" | "articles" | "catalog" | "leads" | "settings";

const COVER_PRESETS = [
  { label: "Danza Z9 GT", value: "/images/denza-z9-gt.jpg" },
  { label: "Danza D9", value: "/images/denza-d9.jpg" },
  { label: "Danza B5", value: "/images/denza-b5.jpg" },
  { label: "BYD Sealion 7", value: "/images/byd-sealion-7.jpg" },
  { label: "BYD Seal", value: "/images/byd-seal.jpg" },
  { label: "BYD M6 EV", value: "/images/byd-m6.jpg" },
  { label: "BYD M6 DM-i", value: "/images/byd-m6-dmi.jpg" },
  { label: "BYD TiTAN 7 DM", value: "/images/byd-titan-7.jpg" },
  { label: "BYD Atto 3", value: "/images/byd-atto-3.jpg" },
  { label: "BYD Dolphin", value: "/images/byd-dolphin.jpg" },
  { label: "BYD Atto 1", value: "/images/byd-atto-1.jpg" },
  { label: "Kuningan Jakarta", value: "/images/jakarta-kuningan.jpg" },
];

const BADGE_OPTIONS: VehicleModel["badge"][] = [
  "FLAGSHIP",
  "BARU",
  "PHEV DM-i",
  "POPULER",
  "PREMIUM",
];

const LEAD_STATUSES: LeadRecord["status"][] = ["Baru", "Dihubungi", "Test Drive", "SPK"];

const DEFAULT_SETTINGS_CLIENT: SiteSettings = {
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

const DEMO_STORAGE_KEY = "biru_haka_demo_articles_v1";

interface ArticleFormState {
  id: string | null;
  title: string;
  slug: string;
  category: ArticleCategory;
  excerpt: string;
  content: string;
  cover_image: string;
  is_published: boolean;
  is_featured: boolean;
}

const EMPTY_ARTICLE_FORM: ArticleFormState = {
  id: null,
  title: "",
  slug: "",
  category: "Review Model",
  excerpt: "",
  content: "## Pendahuluan\n\nTulis pembahasan utama di sini.\n\n- Poin pertama\n- Poin kedua",
  cover_image: "/images/denza-z9-gt.jpg",
  is_published: true,
  is_featured: false,
};

const INPUT_CLASS =
  "w-full rounded-md border border-[#d4dae2] bg-white px-3.5 py-2.5 text-[14px] text-[#0d141a] placeholder:text-[#8c96a3] transition-colors focus:border-[#0d141a] focus:outline-none";

const LABEL_CLASS = "mb-1.5 block text-[12px] font-medium text-[#4a5460]";

function toWaFollowUp(phone: string, fullName: string, model: string) {
  const digits = phone.replace(/[^0-9]/g, "");
  const intl = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  const msg = `Halo ${fullName}, saya Biru dari Head Office HAKA AUTO menindaklanjuti permintaan informasi ${model}. Ada waktu untuk diskusi singkat hari ini?`;
  return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`;
}

export function AdminConsole({ supabaseEnabled }: { supabaseEnabled: boolean }) {
  const supabase = useMemo(
    () => (supabaseEnabled ? createSupabaseBrowserClient() : null),
    [supabaseEnabled]
  );

  const [authLoading, setAuthLoading] = useState(supabaseEnabled);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [overrides, setOverrides] = useState<Record<string, VehicleOverride>>({});
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS_CLIENT);

  const [articleQuery, setArticleQuery] = useState("");
  const [editingArticle, setEditingArticle] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [articleForm, setArticleForm] = useState<ArticleFormState>(EMPTY_ARTICLE_FORM);
  const [savingArticle, setSavingArticle] = useState(false);

  const [leadQuery, setLeadQuery] = useState("");

  const [editingVehicleSlug, setEditingVehicleSlug] = useState<string | null>(null);
  const [vehicleDraft, setVehicleDraft] = useState<VehicleOverride | null>(null);
  const [savingVehicle, setSavingVehicle] = useState(false);

  const [highlightsText, setHighlightsText] = useState(
    DEFAULT_SETTINGS_CLIENT.highlights.join("\n")
  );
  const [promosText, setPromosText] = useState(DEFAULT_SETTINGS_CLIENT.promos.join("\n"));
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    let active = true;
    if (!supabaseEnabled || !supabase) {
      queueMicrotask(() => {
        if (!active) return;
        try {
          const stored = localStorage.getItem(DEMO_STORAGE_KEY);
          setArticles(stored ? (JSON.parse(stored) as ArticleRecord[]) : SEED_ARTICLES);
        } catch {
          setArticles(SEED_ARTICLES);
        }
        setAuthLoading(false);
      });
      return () => {
        active = false;
      };
    }

    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUserEmail(data.user?.email ?? null);
      setAuthLoading(false);
    });
    return () => {
      active = false;
    };
  }, [supabaseEnabled, supabase]);

  useEffect(() => {
    if (!supabaseEnabled || !userEmail) return;
    let active = true;
    async function loadAll() {
      setDataLoading(true);
      try {
        const [artRes, leadRes, vehRes, setRes] = await Promise.all([
          fetch("/api/articles?all=1").then((r) => r.json()),
          fetch("/api/leads").then((r) => r.json()),
          fetch("/api/vehicles").then((r) => r.json()),
          fetch("/api/settings").then((r) => r.json()),
        ]);
        if (!active) return;
        if (Array.isArray(artRes.articles)) setArticles(artRes.articles);
        if (Array.isArray(leadRes.leads)) setLeads(leadRes.leads);
        if (Array.isArray(vehRes.overrides)) {
          const map: Record<string, VehicleOverride> = {};
          for (const ov of vehRes.overrides as VehicleOverride[]) {
            map[ov.slug] = ov;
          }
          setOverrides(map);
        }
        if (setRes.settings) {
          const s = setRes.settings as SiteSettings;
          setSettings(s);
          setHighlightsText((s.highlights || []).join("\n"));
          setPromosText((s.promos || []).join("\n"));
        }
      } finally {
        if (active) setDataLoading(false);
      }
    }
    void loadAll();
    return () => {
      active = false;
    };
  }, [supabaseEnabled, userEmail]);

  function notify(type: "ok" | "err", text: string) {
    setFeedback({ type, text });
  }

  function saveDemoArticles(next: ArticleRecord[]) {
    setArticles(next);
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setAuthError(null);
    setAuthSubmitting(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });
    setAuthSubmitting(false);
    if (error || !data.user) {
      setAuthError("Email atau kata sandi tidak sesuai.");
      return;
    }
    setUserEmail(data.user.email ?? null);
    setLoginPassword("");
  }

  async function handleLogout() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
    setArticles([]);
    setLeads([]);
    setOverrides({});
  }

  function startCreateArticle() {
    setArticleForm(EMPTY_ARTICLE_FORM);
    setPreviewMode(false);
    setFeedback(null);
    setEditingArticle(true);
    setActiveTab("articles");
  }

  function startEditArticle(article: ArticleRecord) {
    setArticleForm({
      id: article.id,
      title: article.title,
      slug: article.slug,
      category: article.category,
      excerpt: article.excerpt,
      content: article.content,
      cover_image: article.cover_image,
      is_published: article.is_published,
      is_featured: article.is_featured,
    });
    setPreviewMode(false);
    setFeedback(null);
    setEditingArticle(true);
    setActiveTab("articles");
  }

  async function handleSaveArticle(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const cleanSlug = slugify(articleForm.slug || articleForm.title);
    if (articleForm.title.trim().length < 4 || !cleanSlug) {
      notify("err", "Judul minimal 4 karakter dan slug harus valid.");
      return;
    }
    if (articleForm.excerpt.trim().length < 10 || articleForm.content.trim().length < 20) {
      notify("err", "Ringkasan minimal 10 karakter dan isi minimal 20 karakter.");
      return;
    }

    setSavingArticle(true);

    if (!supabaseEnabled) {
      const now = new Date().toISOString();
      if (articleForm.id) {
        const next: ArticleRecord[] = articles.map((a) =>
          a.id === articleForm.id
            ? {
                ...a,
                title: articleForm.title.trim(),
                slug: cleanSlug,
                category: articleForm.category,
                excerpt: articleForm.excerpt.trim(),
                content: articleForm.content.trim(),
                cover_image: articleForm.cover_image.trim(),
                is_published: articleForm.is_published,
                is_featured: articleForm.is_featured,
                reading_time_min: estimateReadingTime(articleForm.content),
                published_at: articleForm.is_published ? a.published_at || now : null,
                updated_at: now,
              }
            : a
        );
        saveDemoArticles(next);
        notify("ok", "Artikel diperbarui (mode lokal).");
      } else {
        const created: ArticleRecord = {
          id: `demo-${Date.now()}`,
          title: articleForm.title.trim(),
          slug: cleanSlug,
          category: articleForm.category,
          excerpt: articleForm.excerpt.trim(),
          content: articleForm.content.trim(),
          cover_image: articleForm.cover_image.trim(),
          author_name: "Biru — Head Office HAKA AUTO",
          reading_time_min: estimateReadingTime(articleForm.content),
          is_published: articleForm.is_published,
          is_featured: articleForm.is_featured,
          published_at: articleForm.is_published ? now : null,
          created_at: now,
          updated_at: now,
        };
        saveDemoArticles([created, ...articles]);
        notify("ok", "Artikel baru disimpan (mode lokal).");
      }
      setSavingArticle(false);
      setEditingArticle(false);
      return;
    }

    try {
      const endpoint = articleForm.id ? `/api/articles/${articleForm.id}` : "/api/articles";
      const method = articleForm.id ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: articleForm.title.trim(),
          slug: cleanSlug,
          category: articleForm.category,
          excerpt: articleForm.excerpt.trim(),
          content: articleForm.content.trim(),
          cover_image: articleForm.cover_image.trim(),
          is_published: articleForm.is_published,
          is_featured: articleForm.is_featured,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("err", json.error || "Gagal menyimpan artikel.");
        return;
      }
      if (articleForm.id) {
        setArticles((prev) => prev.map((a) => (a.id === articleForm.id ? json.article : a)));
      } else {
        setArticles((prev) => [json.article, ...prev]);
      }
      notify("ok", "Artikel tersimpan.");
      setEditingArticle(false);
    } catch {
      notify("err", "Koneksi bermasalah saat menyimpan artikel.");
    } finally {
      setSavingArticle(false);
    }
  }

  async function handleDeleteArticle(article: ArticleRecord) {
    if (!window.confirm(`Hapus "${article.title}"?`)) return;
    if (!supabaseEnabled) {
      saveDemoArticles(articles.filter((a) => a.id !== article.id));
      notify("ok", "Artikel dihapus.");
      return;
    }
    const res = await fetch(`/api/articles/${article.id}`, { method: "DELETE" });
    if (res.ok) {
      setArticles((prev) => prev.filter((a) => a.id !== article.id));
      notify("ok", "Artikel dihapus.");
    } else {
      notify("err", "Gagal menghapus artikel.");
    }
  }

  async function handleLeadStatusChange(id: string, status: LeadRecord["status"]) {
    if (!supabaseEnabled) return;
    const res = await fetch(`/api/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      notify("ok", `Status diperbarui ke ${status}.`);
    } else {
      notify("err", "Gagal memperbarui status.");
    }
  }

  async function handleDeleteLead(lead: LeadRecord) {
    if (!window.confirm(`Hapus lead dari "${lead.full_name}"?`)) return;
    const res = await fetch(`/api/leads/${lead.id}`, { method: "DELETE" });
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
      notify("ok", "Lead dihapus.");
    } else {
      notify("err", "Gagal menghapus lead.");
    }
  }

  function startEditVehicle(v: VehicleModel) {
    const ov = overrides[v.slug];
    setEditingVehicleSlug(v.slug);
    setVehicleDraft({
      slug: v.slug,
      starting_price: ov ? ov.starting_price : v.startingPrice,
      booking_fee: ov ? ov.booking_fee : v.bookingFee,
      badge: ov ? ov.badge : v.badge,
      tagline: ov ? ov.tagline : v.tagline,
      advisor_note: ov ? ov.advisor_note : v.advisorNote,
      is_featured: ov ? ov.is_featured : Boolean(v.featured),
    });
    setFeedback(null);
  }

  async function handleSaveVehicle(e: FormEvent) {
    e.preventDefault();
    if (!vehicleDraft || !supabaseEnabled) return;
    setSavingVehicle(true);
    try {
      const res = await fetch("/api/vehicles", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(vehicleDraft),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("err", json.error || "Gagal menyimpan perubahan model.");
        return;
      }
      setOverrides((prev) => ({ ...prev, [vehicleDraft.slug]: json.override }));
      notify("ok", "Perubahan katalog tersimpan.");
      setEditingVehicleSlug(null);
      setVehicleDraft(null);
    } finally {
      setSavingVehicle(false);
    }
  }

  async function handleResetVehicle(slug: string) {
    if (!window.confirm("Kembalikan model ini ke harga & info default?")) return;
    const res = await fetch(`/api/vehicles?slug=${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setOverrides((prev) => {
        const next = { ...prev };
        delete next[slug];
        return next;
      });
      notify("ok", "Model dikembalikan ke default.");
    } else {
      notify("err", "Gagal mereset model.");
    }
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    if (!supabaseEnabled) return;
    const highlights = highlightsText
      .split("\n")
      .map((s) => s.trim())
      .filter((s) => s.length >= 3);
    const promos = promosText
      .split("\n")
      .map((s) => s.trim())
      .filter((s) => s.length >= 3);

    setSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          advisor_name: settings.advisor_name,
          advisor_title: settings.advisor_title,
          advisor_tagline: settings.advisor_tagline,
          hero_eyebrow: settings.hero_eyebrow,
          hero_subtitle: settings.hero_subtitle,
          phone_display: settings.phone_display,
          whatsapp_number: settings.whatsapp_number,
          email_display: settings.email_display,
          head_office_address: settings.head_office_address,
          highlights,
          promos,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify("err", json.error || "Gagal menyimpan pengaturan.");
        return;
      }
      setSettings(json.settings as SiteSettings);
      notify("ok", "Pengaturan tersimpan.");
    } finally {
      setSavingSettings(false);
    }
  }

  const publishedCount = articles.filter((a) => a.is_published).length;
  const draftCount = articles.length - publishedCount;
  const newLeadsCount = leads.filter((l) => l.status === "Baru").length;
  const overriddenCount = Object.keys(overrides).length;

  const filteredArticles = articles.filter((a) => {
    const q = articleQuery.trim().toLowerCase();
    return (
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.slug.toLowerCase().includes(q)
    );
  });

  const filteredLeads = leads.filter((l) => {
    const q = leadQuery.trim().toLowerCase();
    return (
      !q ||
      l.full_name.toLowerCase().includes(q) ||
      l.phone.toLowerCase().includes(q) ||
      l.interested_model.toLowerCase().includes(q)
    );
  });

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-[14px] text-[#5b6570]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Memuat...
      </div>
    );
  }

  // ---- CLEAN LOGIN SCREEN ----
  if (supabaseEnabled && !userEmail) {
    return (
      <div className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-[#fafbfc] px-5 py-16">
        <div className="w-full max-w-[380px]">
          <div className="mb-8">
            <img
              src="/images/biru-avatar.jpg"
              alt="Biru"
              className="h-11 w-11 rounded-full border border-[#d4dae2] object-cover object-top"
            />
            <h1 className="mt-5 text-[24px] font-semibold tracking-tight text-[#0d141a]">
              Masuk Admin
            </h1>
            <p className="mt-1.5 text-[14px] text-[#5b6570]">
              Kelola artikel, katalog, leads, dan pengaturan situs.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className={LABEL_CLASS}>
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="hilmi.albiruni@hakaauto.co.id"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className={LABEL_CLASS}>
                Kata sandi
              </label>
              <div className="relative">
                <input
                  id="admin-pass"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${INPUT_CLASS} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7582] hover:text-[#0d141a]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p className="text-[13px] font-medium text-red-700">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="btn-press mt-2 inline-flex w-full items-center justify-center rounded-full bg-[#0d141a] px-6 py-3 text-[14px] font-medium text-white hover:bg-[#1a2d3c] disabled:opacity-60"
            >
              {authSubmitting ? "Memproses..." : "Masuk"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const TABS: { id: AdminTab; label: string; count?: number }[] = [
    { id: "overview", label: "Ringkasan" },
    { id: "articles", label: "Artikel", count: articles.length },
    { id: "catalog", label: "Katalog", count: VEHICLES.length },
    { id: "leads", label: "Leads", count: leads.length },
    { id: "settings", label: "Pengaturan" },
  ];

  return (
    <div className="mx-auto max-w-[1160px] px-5 sm:px-8 py-12 lg:py-16">
      {/* Top Bar — equal edges, calm typography, zero clutter */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight text-[#0d141a]">
            Admin
          </h1>
          <p className="mt-1 flex items-center gap-2 text-[13px] text-[#5b6570]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                supabaseEnabled ? "bg-[#008361]" : "bg-[#8c96a3]"
              }`}
              aria-hidden="true"
            />
            <span>
              {supabaseEnabled ? userEmail : "Mode lokal"}
              {dataLoading ? " · menyinkronkan..." : ""}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-5 text-[13px] font-medium">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 text-[#4a5460] hover:text-[#0d141a]"
          >
            <span>Lihat situs</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          {supabaseEnabled && (
            <button
              type="button"
              onClick={handleLogout}
              className="text-[#4a5460] hover:text-[#0d141a]"
            >
              Keluar
            </button>
          )}
        </div>
      </header>

      {/* Hairline Underline Tab Navigation */}
      <nav
        className="mt-8 flex items-center gap-7 overflow-x-auto border-b border-[#e5e8ee]"
        aria-label="Navigasi CMS"
      >
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setEditingArticle(false);
                setEditingVehicleSlug(null);
                setFeedback(null);
              }}
              className={`relative whitespace-nowrap pb-3.5 text-[14px] transition-colors ${
                active
                  ? "font-semibold text-[#0d141a]"
                  : "font-normal text-[#5b6570] hover:text-[#0d141a]"
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span className="ml-1.5 text-[12px] tabular-nums text-[#8c96a3]">
                  {tab.count}
                </span>
              )}
              {active && (
                <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#0d141a]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Quiet inline feedback line */}
      {feedback && (
        <div
          role="status"
          className={`mt-6 border-l-2 pl-3.5 py-0.5 text-[13px] font-medium ${
            feedback.type === "ok"
              ? "border-[#008361] text-[#0d141a]"
              : "border-red-600 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB CONTENT */}
      <div className="mt-10">
        {/* 1. RINGKASAN */}
        {activeTab === "overview" && (
          <div className="space-y-14">
            {/* Typographic stat strip with vertical hairlines (no boxed card soup) */}
            <dl className="grid grid-cols-2 gap-y-8 border-b border-[#e5e8ee] pb-10 sm:grid-cols-4 sm:gap-y-0 sm:divide-x sm:divide-[#e5e8ee]">
              <div className="sm:pr-8">
                <dt className="text-[12px] font-medium text-[#5b6570]">Artikel terbit</dt>
                <dd className="mt-2 text-[36px] font-semibold tracking-tight tabular-nums text-[#0d141a]">
                  {publishedCount}
                </dd>
                <dd className="mt-1 text-[12px] text-[#7a8491]">{draftCount} draft</dd>
              </div>
              <div className="sm:px-8">
                <dt className="text-[12px] font-medium text-[#5b6570]">Total leads</dt>
                <dd className="mt-2 text-[36px] font-semibold tracking-tight tabular-nums text-[#0d141a]">
                  {leads.length}
                </dd>
                <dd className="mt-1 text-[12px] text-[#008361]">{newLeadsCount} baru</dd>
              </div>
              <div className="sm:px-8">
                <dt className="text-[12px] font-medium text-[#5b6570]">Model aktif</dt>
                <dd className="mt-2 text-[36px] font-semibold tracking-tight tabular-nums text-[#0d141a]">
                  {VEHICLES.length}
                </dd>
                <dd className="mt-1 text-[12px] text-[#7a8491]">
                  {overriddenCount} diubah
                </dd>
              </div>
              <div className="sm:pl-8">
                <dt className="text-[12px] font-medium text-[#5b6570]">Promo aktif</dt>
                <dd className="mt-2 text-[36px] font-semibold tracking-tight tabular-nums text-[#0d141a]">
                  {settings.promos.length}
                </dd>
                <dd className="mt-1 text-[12px] text-[#7a8491]">Tampil di beranda</dd>
              </div>
            </dl>

            {/* Clean two-column split: recent leads & quick links */}
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="flex items-baseline justify-between border-b border-[#e5e8ee] pb-3">
                  <h2 className="text-[15px] font-semibold text-[#0d141a]">Leads terbaru</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab("leads")}
                    className="text-[13px] text-[#5b6570] hover:text-[#0d141a]"
                  >
                    Semua leads
                  </button>
                </div>
                {leads.length === 0 ? (
                  <p className="py-8 text-[14px] text-[#7a8491]">
                    Belum ada permintaan masuk dari formulir website.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#eef1f5]">
                    {leads.slice(0, 5).map((lead) => (
                      <li
                        key={lead.id}
                        className="flex items-center justify-between gap-4 py-4 text-[14px]"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-[#0d141a] truncate">
                            {lead.full_name}
                          </div>
                          <div className="text-[12px] text-[#5b6570]">
                            {lead.interested_model} &middot; {lead.inquiry_type}
                          </div>
                        </div>
                        <span className="shrink-0 text-[12px] text-[#4a5460]">
                          {lead.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="lg:col-span-4">
                <h2 className="border-b border-[#e5e8ee] pb-3 text-[15px] font-semibold text-[#0d141a]">
                  Pintasan
                </h2>
                <ul className="divide-y divide-[#eef1f5] text-[14px]">
                  <li>
                    <button
                      type="button"
                      onClick={startCreateArticle}
                      className="flex w-full items-center justify-between py-4 text-left text-[#0d141a] hover:underline underline-offset-4"
                    >
                      <span>Tulis artikel baru</span>
                      <ArrowUpRight className="h-4 w-4 text-[#7a8491]" />
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveTab("catalog")}
                      className="flex w-full items-center justify-between py-4 text-left text-[#0d141a] hover:underline underline-offset-4"
                    >
                      <span>Perbarui harga OTR</span>
                      <ArrowUpRight className="h-4 w-4 text-[#7a8491]" />
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveTab("settings")}
                      className="flex w-full items-center justify-between py-4 text-left text-[#0d141a] hover:underline underline-offset-4"
                    >
                      <span>Ubah promo dan kontak</span>
                      <ArrowUpRight className="h-4 w-4 text-[#7a8491]" />
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* 2. ARTIKEL */}
        {activeTab === "articles" && (
          <div>
            {!editingArticle ? (
              <>
                <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative w-full sm:w-[260px]">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c96a3]" />
                    <input
                      type="search"
                      value={articleQuery}
                      onChange={(e) => setArticleQuery(e.target.value)}
                      placeholder="Cari artikel..."
                      className="w-full rounded-md border border-[#d4dae2] bg-white pl-9 pr-3 py-2 text-[13px] text-[#0d141a] focus:border-[#0d141a] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={startCreateArticle}
                    className="btn-press rounded-full bg-[#0d141a] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#1a2d3c]"
                  >
                    Tulis artikel
                  </button>
                </div>

                <div className="overflow-x-auto border-t border-[#e5e8ee]">
                  {filteredArticles.length === 0 ? (
                    <p className="py-12 text-center text-[14px] text-[#7a8491]">
                      Belum ada artikel yang cocok.
                    </p>
                  ) : (
                    <table className="w-full min-w-[660px] border-collapse text-left text-[14px]">
                      <thead>
                        <tr className="border-b border-[#e5e8ee] text-[12px] font-medium text-[#5b6570]">
                          <th className="py-3 pr-4 font-medium">Judul</th>
                          <th className="py-3 px-4 font-medium">Kategori</th>
                          <th className="py-3 px-4 font-medium">Status</th>
                          <th className="py-3 px-4 font-medium">Tanggal</th>
                          <th className="py-3 pl-4 font-medium text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#eef1f5]">
                        {filteredArticles.map((article) => (
                          <tr key={article.id} className="hover:bg-[#fafbfc]">
                            <td className="py-4 pr-4">
                              <div className="font-medium text-[#0d141a]">{article.title}</div>
                              <div className="mt-0.5 text-[12px] text-[#8c96a3]">
                                /artikel/{article.slug}
                              </div>
                            </td>
                            <td className="py-4 px-4 text-[13px] text-[#4a5460]">
                              {article.category}
                            </td>
                            <td className="py-4 px-4 text-[13px]">
                              <span className="inline-flex items-center gap-2 text-[#1d1e20]">
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    article.is_published ? "bg-[#008361]" : "bg-[#b8c0cc]"
                                  }`}
                                />
                                {article.is_published ? "Terbit" : "Draft"}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-[13px] text-[#5b6570] whitespace-nowrap">
                              {formatDateID(article.published_at || article.created_at)}
                            </td>
                            <td className="py-4 pl-4 text-right whitespace-nowrap text-[13px]">
                              <div className="inline-flex items-center gap-4">
                                {article.is_published && (
                                  <Link
                                    href={`/artikel/${article.slug}`}
                                    target="_blank"
                                    className="text-[#5b6570] hover:text-[#0d141a]"
                                  >
                                    Lihat
                                  </Link>
                                )}
                                <button
                                  type="button"
                                  onClick={() => startEditArticle(article)}
                                  className="font-medium text-[#0d141a] hover:underline underline-offset-4"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteArticle(article)}
                                  className="text-[#7a8491] hover:text-red-700"
                                >
                                  Hapus
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </>
            ) : (
              <form onSubmit={handleSaveArticle} className="max-w-[820px] space-y-6">
                <div className="flex items-center justify-between border-b border-[#e5e8ee] pb-4">
                  <h2 className="text-[20px] font-semibold text-[#0d141a]">
                    {articleForm.id ? "Edit artikel" : "Artikel baru"}
                  </h2>
                  <div className="flex items-center gap-5 text-[13px]">
                    <button
                      type="button"
                      onClick={() => setPreviewMode(false)}
                      className={
                        !previewMode
                          ? "font-semibold text-[#0d141a] underline underline-offset-8"
                          : "text-[#5b6570]"
                      }
                    >
                      Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode(true)}
                      className={
                        previewMode
                          ? "font-semibold text-[#0d141a] underline underline-offset-8"
                          : "text-[#5b6570]"
                      }
                    >
                      Pratinjau
                    </button>
                  </div>
                </div>

                {previewMode ? (
                  <div className="py-4 space-y-4">
                    <div className="text-[12px] font-medium uppercase tracking-[0.12em] text-[#5b6570]">
                      {articleForm.category}
                    </div>
                    <h3 className="text-[28px] font-semibold tracking-tight text-[#0d141a]">
                      {articleForm.title || "Judul artikel"}
                    </h3>
                    <p className="text-[16px] text-[#5b6570]">{articleForm.excerpt}</p>
                    <div className="border-t border-[#e5e8ee] pt-6">
                      <SafeMarkdown content={articleForm.content} />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="art-title" className={LABEL_CLASS}>
                          Judul
                        </label>
                        <input
                          id="art-title"
                          type="text"
                          required
                          value={articleForm.title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setArticleForm((prev) => ({
                              ...prev,
                              title: val,
                              slug: prev.id ? prev.slug : slugify(val),
                            }));
                          }}
                          placeholder="Judul artikel"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label htmlFor="art-slug" className={LABEL_CLASS}>
                          Slug URL
                        </label>
                        <input
                          id="art-slug"
                          type="text"
                          required
                          value={articleForm.slug}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, slug: slugify(e.target.value) })
                          }
                          placeholder="keunggulan-danza-d9"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="art-cat" className={LABEL_CLASS}>
                          Kategori
                        </label>
                        <select
                          id="art-cat"
                          value={articleForm.category}
                          onChange={(e) =>
                            setArticleForm({
                              ...articleForm,
                              category: e.target.value as ArticleCategory,
                            })
                          }
                          className={INPUT_CLASS}
                        >
                          {ARTICLE_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="art-cover" className={LABEL_CLASS}>
                          Gambar sampul
                        </label>
                        <select
                          aria-label="Pilih preset foto"
                          value={
                            COVER_PRESETS.some((p) => p.value === articleForm.cover_image)
                              ? articleForm.cover_image
                              : ""
                          }
                          onChange={(e) => {
                            if (e.target.value)
                              setArticleForm({ ...articleForm, cover_image: e.target.value });
                          }}
                          className={`${INPUT_CLASS} mb-2`}
                        >
                          <option value="">Pilih foto kendaraan...</option>
                          {COVER_PRESETS.map((p) => (
                            <option key={p.value} value={p.value}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                        <input
                          id="art-cover"
                          type="text"
                          value={articleForm.cover_image}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, cover_image: e.target.value })
                          }
                          className={`${INPUT_CLASS} text-[13px]`}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="art-excerpt" className={LABEL_CLASS}>
                        Ringkasan (SEO)
                      </label>
                      <textarea
                        id="art-excerpt"
                        rows={2}
                        required
                        value={articleForm.excerpt}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, excerpt: e.target.value })
                        }
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="art-content" className={LABEL_CLASS}>
                        Isi artikel (Markdown)
                      </label>
                      <textarea
                        id="art-content"
                        rows={12}
                        required
                        value={articleForm.content}
                        onChange={(e) =>
                          setArticleForm({ ...articleForm, content: e.target.value })
                        }
                        className={`${INPUT_CLASS} font-mono text-[13px] leading-relaxed`}
                      />
                    </div>

                    <div className="flex flex-wrap gap-6 text-[13px] text-[#1d1e20]">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={articleForm.is_published}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, is_published: e.target.checked })
                          }
                          className="h-4 w-4 accent-[#0d141a]"
                        />
                        <span>Terbitkan sekarang</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={articleForm.is_featured}
                          onChange={(e) =>
                            setArticleForm({ ...articleForm, is_featured: e.target.checked })
                          }
                          className="h-4 w-4 accent-[#0d141a]"
                        />
                        <span>Tandai unggulan</span>
                      </label>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4 border-t border-[#e5e8ee] pt-6">
                  <button
                    type="submit"
                    disabled={savingArticle}
                    className="btn-press rounded-full bg-[#0d141a] px-7 py-2.5 text-[13px] font-medium text-white hover:bg-[#1a2d3c] disabled:opacity-60"
                  >
                    {savingArticle ? "Menyimpan..." : "Simpan artikel"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingArticle(false)}
                    className="text-[13px] font-medium text-[#5b6570] hover:text-[#0d141a]"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* 3. KATALOG */}
        {activeTab === "catalog" && (
          <div>
            {editingVehicleSlug && vehicleDraft ? (
              <form onSubmit={handleSaveVehicle} className="max-w-[760px] space-y-5">
                <h2 className="border-b border-[#e5e8ee] pb-4 text-[20px] font-semibold text-[#0d141a]">
                  {VEHICLES.find((v) => v.slug === editingVehicleSlug)?.name}
                </h2>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <div>
                    <label htmlFor="veh-price" className={LABEL_CLASS}>
                      Harga OTR (Rp)
                    </label>
                    <input
                      id="veh-price"
                      type="number"
                      step={1000000}
                      required
                      value={vehicleDraft.starting_price}
                      onChange={(e) =>
                        setVehicleDraft({
                          ...vehicleDraft,
                          starting_price: Number(e.target.value),
                        })
                      }
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label htmlFor="veh-fee" className={LABEL_CLASS}>
                      Booking fee (Rp)
                    </label>
                    <input
                      id="veh-fee"
                      type="number"
                      step={1000000}
                      required
                      value={vehicleDraft.booking_fee}
                      onChange={(e) =>
                        setVehicleDraft({
                          ...vehicleDraft,
                          booking_fee: Number(e.target.value),
                        })
                      }
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                  </div>
                  <div>
                    <label htmlFor="veh-badge" className={LABEL_CLASS}>
                      Label badge
                    </label>
                    <select
                      id="veh-badge"
                      value={vehicleDraft.badge}
                      onChange={(e) =>
                        setVehicleDraft({
                          ...vehicleDraft,
                          badge: e.target.value as VehicleModel["badge"],
                        })
                      }
                      className={INPUT_CLASS}
                    >
                      {BADGE_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="veh-tagline" className={LABEL_CLASS}>
                    Tagline
                  </label>
                  <input
                    id="veh-tagline"
                    type="text"
                    required
                    value={vehicleDraft.tagline}
                    onChange={(e) =>
                      setVehicleDraft({ ...vehicleDraft, tagline: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="veh-note" className={LABEL_CLASS}>
                    Catatan advisor
                  </label>
                  <textarea
                    id="veh-note"
                    rows={3}
                    required
                    value={vehicleDraft.advisor_note}
                    onChange={(e) =>
                      setVehicleDraft({ ...vehicleDraft, advisor_note: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <label className="inline-flex items-center gap-2 text-[13px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vehicleDraft.is_featured}
                    onChange={(e) =>
                      setVehicleDraft({ ...vehicleDraft, is_featured: e.target.checked })
                    }
                    className="h-4 w-4 accent-[#0d141a]"
                  />
                  <span>Tampilkan di showcase utama beranda</span>
                </label>
                <div className="flex items-center gap-4 border-t border-[#e5e8ee] pt-6">
                  <button
                    type="submit"
                    disabled={savingVehicle}
                    className="btn-press rounded-full bg-[#0d141a] px-7 py-2.5 text-[13px] font-medium text-white hover:bg-[#1a2d3c] disabled:opacity-60"
                  >
                    {savingVehicle ? "Menyimpan..." : "Simpan perubahan"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingVehicleSlug(null);
                      setVehicleDraft(null);
                    }}
                    className="text-[13px] font-medium text-[#5b6570] hover:text-[#0d141a]"
                  >
                    Batal
                  </button>
                </div>
              </form>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-[#e5e8ee] text-[12px] font-medium text-[#5b6570]">
                      <th className="py-3 pr-4 font-medium">Model</th>
                      <th className="py-3 px-4 font-medium">Segmen</th>
                      <th className="py-3 px-4 font-medium">Badge</th>
                      <th className="py-3 px-4 font-medium text-right">Harga mulai</th>
                      <th className="py-3 px-4 font-medium">Sumber</th>
                      <th className="py-3 pl-4 font-medium text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef1f5]">
                    {VEHICLES.map((v) => {
                      const ov = overrides[v.slug];
                      const price = ov ? ov.starting_price : v.startingPrice;
                      const badge = ov ? ov.badge : v.badge;
                      return (
                        <tr key={v.slug} className="hover:bg-[#fafbfc]">
                          <td className="py-3.5 pr-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={v.image}
                                alt={v.name}
                                className="h-9 w-14 rounded-sm object-cover bg-[#f1f3f6]"
                              />
                              <span className="font-medium text-[#0d141a]">{v.name}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-[13px] text-[#5b6570]">
                            {v.segment}
                          </td>
                          <td className="py-3.5 px-4 text-[12px] tracking-[0.06em] text-[#4a5460]">
                            {badge}
                          </td>
                          <td className="py-3.5 px-4 text-right font-medium tabular-nums text-[#0d141a]">
                            {formatRupiah(price)}
                          </td>
                          <td className="py-3.5 px-4 text-[12px]">
                            <span className={ov ? "text-[#008361] font-medium" : "text-[#8c96a3]"}>
                              {ov ? "Custom" : "Default"}
                            </span>
                          </td>
                          <td className="py-3.5 pl-4 text-right whitespace-nowrap text-[13px]">
                            <div className="inline-flex items-center gap-4">
                              <button
                                type="button"
                                onClick={() => startEditVehicle(v)}
                                className="font-medium text-[#0d141a] hover:underline underline-offset-4"
                              >
                                Edit
                              </button>
                              {ov && (
                                <button
                                  type="button"
                                  onClick={() => handleResetVehicle(v.slug)}
                                  className="text-[#7a8491] hover:text-red-700"
                                >
                                  Reset
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 4. LEADS */}
        {activeTab === "leads" && (
          <div>
            <div className="pb-6">
              <div className="relative w-full sm:w-[260px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c96a3]" />
                <input
                  type="search"
                  value={leadQuery}
                  onChange={(e) => setLeadQuery(e.target.value)}
                  placeholder="Cari nama atau model..."
                  className="w-full rounded-md border border-[#d4dae2] bg-white pl-9 pr-3 py-2 text-[13px] text-[#0d141a] focus:border-[#0d141a] focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto border-t border-[#e5e8ee]">
              {filteredLeads.length === 0 ? (
                <p className="py-12 text-center text-[14px] text-[#7a8491]">
                  Belum ada leads masuk.
                </p>
              ) : (
                <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-[#e5e8ee] text-[12px] font-medium text-[#5b6570]">
                      <th className="py-3 pr-4 font-medium">Kontak</th>
                      <th className="py-3 px-4 font-medium">Model</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      <th className="py-3 px-4 font-medium">Tanggal</th>
                      <th className="py-3 pl-4 font-medium text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef1f5]">
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-[#fafbfc]">
                        <td className="py-4 pr-4">
                          <div className="font-medium text-[#0d141a]">{lead.full_name}</div>
                          <div className="text-[12px] text-[#5b6570]">{lead.phone}</div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-[#0d141a]">{lead.interested_model}</div>
                          <div className="text-[12px] text-[#7a8491]">{lead.inquiry_type}</div>
                        </td>
                        <td className="py-4 px-4">
                          <select
                            aria-label={`Status lead ${lead.full_name}`}
                            value={lead.status}
                            onChange={(e) =>
                              handleLeadStatusChange(
                                lead.id,
                                e.target.value as LeadRecord["status"]
                              )
                            }
                            className="rounded-md border border-[#d4dae2] bg-white px-2.5 py-1.5 text-[12px] text-[#0d141a] focus:border-[#0d141a] focus:outline-none"
                          >
                            {LEAD_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-4 px-4 text-[13px] text-[#5b6570] whitespace-nowrap">
                          {formatDateID(lead.created_at)}
                        </td>
                        <td className="py-4 pl-4 text-right whitespace-nowrap text-[13px]">
                          <div className="inline-flex items-center gap-4">
                            <a
                              href={toWaFollowUp(
                                lead.phone,
                                lead.full_name,
                                lead.interested_model
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-[#008361] hover:underline underline-offset-4"
                            >
                              WhatsApp
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteLead(lead)}
                              className="text-[#7a8491] hover:text-red-700"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* 5. PENGATURAN */}
        {activeTab === "settings" && (
          <form onSubmit={handleSaveSettings} className="max-w-[780px] space-y-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="set-eyebrow" className={LABEL_CLASS}>
                  Eyebrow hero
                </label>
                <input
                  id="set-eyebrow"
                  type="text"
                  required
                  value={settings.hero_eyebrow}
                  onChange={(e) => setSettings({ ...settings, hero_eyebrow: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="set-name" className={LABEL_CLASS}>
                  Nama advisor
                </label>
                <input
                  id="set-name"
                  type="text"
                  required
                  value={settings.advisor_name}
                  onChange={(e) => setSettings({ ...settings, advisor_name: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label htmlFor="set-hero-sub" className={LABEL_CLASS}>
                Subtitle hero
              </label>
              <textarea
                id="set-hero-sub"
                rows={2}
                required
                value={settings.hero_subtitle}
                onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="set-title" className={LABEL_CLASS}>
                  Jabatan
                </label>
                <input
                  id="set-title"
                  type="text"
                  required
                  value={settings.advisor_title}
                  onChange={(e) => setSettings({ ...settings, advisor_title: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="set-email" className={LABEL_CLASS}>
                  Email resmi
                </label>
                <input
                  id="set-email"
                  type="email"
                  required
                  value={settings.email_display}
                  onChange={(e) => setSettings({ ...settings, email_display: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="set-phone" className={LABEL_CLASS}>
                  Nomor telepon (tampilan)
                </label>
                <input
                  id="set-phone"
                  type="text"
                  required
                  value={settings.phone_display}
                  onChange={(e) => setSettings({ ...settings, phone_display: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="set-wa" className={LABEL_CLASS}>
                  Nomor WhatsApp (628...)
                </label>
                <input
                  id="set-wa"
                  type="text"
                  required
                  value={settings.whatsapp_number}
                  onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label htmlFor="set-tagline" className={LABEL_CLASS}>
                Tagline profil
              </label>
              <textarea
                id="set-tagline"
                rows={2}
                required
                value={settings.advisor_tagline}
                onChange={(e) => setSettings({ ...settings, advisor_tagline: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="set-address" className={LABEL_CLASS}>
                Alamat Head Office
              </label>
              <textarea
                id="set-address"
                rows={2}
                required
                value={settings.head_office_address}
                onChange={(e) =>
                  setSettings({ ...settings, head_office_address: e.target.value })
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="set-highlights" className={LABEL_CLASS}>
                  Nilai tambah Head Office (1 poin per baris)
                </label>
                <textarea
                  id="set-highlights"
                  rows={6}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className={`${INPUT_CLASS} text-[13px] leading-relaxed`}
                />
              </div>
              <div>
                <label htmlFor="set-promos" className={LABEL_CLASS}>
                  Program promo (1 poin per baris)
                </label>
                <textarea
                  id="set-promos"
                  rows={6}
                  value={promosText}
                  onChange={(e) => setPromosText(e.target.value)}
                  className={`${INPUT_CLASS} text-[13px] leading-relaxed`}
                />
              </div>
            </div>

            <div className="border-t border-[#e5e8ee] pt-6">
              <button
                type="submit"
                disabled={savingSettings || !supabaseEnabled}
                className="btn-press rounded-full bg-[#0d141a] px-7 py-2.5 text-[13px] font-medium text-white hover:bg-[#1a2d3c] disabled:opacity-60"
              >
                {savingSettings ? "Menyimpan..." : "Simpan pengaturan"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
