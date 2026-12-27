"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  LogOut,
  Database,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileText,
  Users,
  ExternalLink,
} from "lucide-react";
import { ARTICLE_CATEGORIES, type ArticleCategory } from "@/lib/site-config";
import { SEED_ARTICLES, type ArticleRecord } from "@/lib/seed-articles";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { estimateReadingTime, formatDateID, slugify } from "@/lib/utils";
import { SafeMarkdown } from "./SafeMarkdown";

interface LeadRecord {
  id: string;
  full_name: string;
  phone: string;
  interested_model: string;
  inquiry_type: string;
  notes: string | null;
  status: string;
  created_at: string;
}

const COVER_PRESETS = [
  { label: "Denza Z9 GT", value: "/images/denza-z9-gt.jpg" },
  { label: "Denza D9", value: "/images/denza-d9.jpg" },
  { label: "Denza B5", value: "/images/denza-b5.jpg" },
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

const DEMO_STORAGE_KEY = "biru_haka_demo_articles_v1";

interface FormState {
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

const EMPTY_FORM: FormState = {
  id: null,
  title: "",
  slug: "",
  category: "Review Model",
  excerpt: "",
  content: "## Pendahuluan\n\nTulis pembahasan utama Anda di sini...\n\n- Poin penting pertama\n- Poin penting kedua",
  cover_image: "/images/denza-z9-gt.jpg",
  is_published: true,
  is_featured: false,
};

export function AdminConsole({ supabaseEnabled }: { supabaseEnabled: boolean }) {
  const supabase = useMemo(
    () => (supabaseEnabled ? createSupabaseBrowserClient() : null),
    [supabaseEnabled]
  );

  const [authLoading, setAuthLoading] = useState(supabaseEnabled);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<"articles" | "leads">("articles");
  const [articles, setArticles] = useState<ArticleRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  const [editing, setEditing] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Check Supabase session OR initialize Demo Mode
  useEffect(() => {
    let active = true;
    if (!supabaseEnabled || !supabase) {
      queueMicrotask(() => {
        if (!active) return;
        try {
          const stored = localStorage.getItem(DEMO_STORAGE_KEY);
          if (stored) {
            setArticles(JSON.parse(stored) as ArticleRecord[]);
          } else {
            setArticles(SEED_ARTICLES);
          }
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

  // Fetch articles & leads once signed in
  useEffect(() => {
    if (!supabaseEnabled || !userEmail) return;
    let active = true;
    async function loadData() {
      setDataLoading(true);
      try {
        const [artJson, leadJson] = await Promise.all([
          fetch("/api/articles?all=1").then((r) => r.json()),
          fetch("/api/leads").then((r) => r.json()),
        ]);
        if (!active) return;
        if (Array.isArray(artJson.articles)) setArticles(artJson.articles);
        if (Array.isArray(leadJson.leads)) setLeads(leadJson.leads);
      } finally {
        if (active) setDataLoading(false);
      }
    }
    void loadData();
    return () => {
      active = false;
    };
  }, [supabaseEnabled, userEmail]);

  function saveDemoList(next: ArticleRecord[]) {
    setArticles(next);
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota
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
      setAuthError("Email atau kata sandi admin tidak valid.");
      return;
    }
    setUserEmail(data.user.email ?? null);
  }

  async function handleLogout() {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUserEmail(null);
    setArticles([]);
    setLeads([]);
  }

  function startCreate() {
    setForm(EMPTY_FORM);
    setPreviewMode(false);
    setFeedback(null);
    setEditing(true);
  }

  function startEdit(article: ArticleRecord) {
    setForm({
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
    setEditing(true);
  }

  async function handleSaveArticle(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const cleanSlug = slugify(form.slug || form.title);
    if (form.title.trim().length < 4 || !cleanSlug) {
      setFeedback({ type: "err", text: "Judul minimal 4 karakter dan slug harus valid." });
      return;
    }
    if (form.excerpt.trim().length < 10 || form.content.trim().length < 20) {
      setFeedback({
        type: "err",
        text: "Ringkasan minimal 10 karakter dan isi artikel minimal 20 karakter.",
      });
      return;
    }

    setSaving(true);

    // Demo Mode (localStorage) when Supabase env is not yet filled
    if (!supabaseEnabled) {
      const now = new Date().toISOString();
      if (form.id) {
        const next: ArticleRecord[] = articles.map((a) =>
          a.id === form.id
            ? {
                ...a,
                title: form.title.trim(),
                slug: cleanSlug,
                category: form.category,
                excerpt: form.excerpt.trim(),
                content: form.content.trim(),
                cover_image: form.cover_image.trim(),
                is_published: form.is_published,
                is_featured: form.is_featured,
                reading_time_min: estimateReadingTime(form.content),
                published_at: form.is_published ? a.published_at || now : null,
                updated_at: now,
              }
            : a
        );
        saveDemoList(next);
        setFeedback({ type: "ok", text: "Artikel diperbarui di Mode Demo Lokal." });
      } else {
        const created: ArticleRecord = {
          id: `demo-${Date.now()}`,
          title: form.title.trim(),
          slug: cleanSlug,
          category: form.category,
          excerpt: form.excerpt.trim(),
          content: form.content.trim(),
          cover_image: form.cover_image.trim(),
          author_name: "Biru — Head Office HAKA AUTO",
          reading_time_min: estimateReadingTime(form.content),
          is_published: form.is_published,
          is_featured: form.is_featured,
          published_at: form.is_published ? now : null,
          created_at: now,
          updated_at: now,
        };
        saveDemoList([created, ...articles]);
        setFeedback({ type: "ok", text: "Artikel baru disimpan di Mode Demo Lokal." });
      }
      setSaving(false);
      setEditing(false);
      return;
    }

    // Live Supabase API
    try {
      const endpoint = form.id ? `/api/articles/${form.id}` : "/api/articles";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          slug: cleanSlug,
          category: form.category,
          excerpt: form.excerpt.trim(),
          content: form.content.trim(),
          cover_image: form.cover_image.trim(),
          is_published: form.is_published,
          is_featured: form.is_featured,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: json.error || "Gagal menyimpan artikel." });
        setSaving(false);
        return;
      }

      if (form.id) {
        setArticles((prev) => prev.map((a) => (a.id === form.id ? json.article : a)));
      } else {
        setArticles((prev) => [json.article, ...prev]);
      }
      setFeedback({ type: "ok", text: "Artikel berhasil tersimpan permanen di Supabase." });
      setEditing(false);
    } catch {
      setFeedback({ type: "err", text: "Terjadi gangguan jaringan saat menyimpan artikel." });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(article: ArticleRecord) {
    const confirmed = window.confirm(`Hapus artikel "${article.title}"?`);
    if (!confirmed) return;

    if (!supabaseEnabled) {
      saveDemoList(articles.filter((a) => a.id !== article.id));
      setFeedback({ type: "ok", text: "Artikel dihapus dari Mode Demo Lokal." });
      return;
    }

    const res = await fetch(`/api/articles/${article.id}`, { method: "DELETE" });
    if (res.ok) {
      setArticles((prev) => prev.filter((a) => a.id !== article.id));
      setFeedback({ type: "ok", text: "Artikel berhasil dihapus dari Supabase." });
    } else {
      setFeedback({ type: "err", text: "Gagal menghapus artikel." });
    }
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-[#5b6570]">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Memeriksa sesi admin...
      </div>
    );
  }

  // Supabase Login Gate
  if (supabaseEnabled && !userEmail) {
    return (
      <div className="mx-auto max-w-[440px] rounded-2xl border border-[#e2e6ec] bg-white p-8">
        <div className="mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5b6570]">
            Autentikasi Supabase
          </p>
          <h2 className="mt-2 text-[24px] font-semibold text-[#0d141a]">
            Login Admin Artikel
          </h2>
          <p className="mt-1.5 text-[14px] text-[#5b6570]">
            Masuk menggunakan akun email &amp; kata sandi yang terdaftar di Supabase Auth proyek
            Anda.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="mb-1 block text-[13px] font-medium text-[#0d141a]">
              Email Admin
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="w-full rounded-[10px] border border-[#b8c0cc] px-4 py-2.5 text-[14px] text-[#0d141a]"
            />
          </div>
          <div>
            <label htmlFor="admin-pass" className="mb-1 block text-[13px] font-medium text-[#0d141a]">
              Kata Sandi
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              className="w-full rounded-[10px] border border-[#b8c0cc] px-4 py-2.5 text-[14px] text-[#0d141a]"
            />
          </div>
          {authError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-[13px] text-red-700">
              {authError}
            </p>
          )}
          <button
            type="submit"
            disabled={authSubmitting}
            className="btn-press w-full rounded-full bg-[#0d141a] px-6 py-3 text-[14px] font-medium text-white hover:bg-[#1a2d3c] disabled:opacity-60"
          >
            {authSubmitting ? "Memproses..." : "Masuk ke Panel Admin"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      {!supabaseEnabled ? (
        <div className="rounded-2xl border border-[#d6dee7] bg-[#f0f4f8] p-5 flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
          <Database className="h-5 w-5 text-[#1a2d3c] shrink-0 mt-0.5" />
          <div className="text-[13px] leading-relaxed text-[#28313b]">
            <strong className="text-[#0d141a]">Mode Pratinjau Lokal (Supabase Belum Dihubungkan):</strong>{" "}
            Anda tetap dapat mencoba membuat, mengedit, dan menghapus artikel sekarang (disimpan di
            browser lokal). Untuk penyimpanan cloud permanen lintas perangkat &amp; login aman di
            Vercel, isi <code className="rounded bg-white px-1.5 py-0.5 text-[12px]">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
            <code className="rounded bg-white px-1.5 py-0.5 text-[12px]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
            serta jalankan <code className="rounded bg-white px-1.5 py-0.5 text-[12px]">supabase/schema.sql</code> di Supabase Dashboard.
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#cfe5dd] bg-[#f4fbf8] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[13px] text-[#1a2d3c]">
            <CheckCircle2 className="h-4 w-4 text-[#008361]" />
            <span>
              Terhubung ke <strong>Supabase Cloud</strong> &middot; Login sebagai{" "}
              <strong>{userEmail}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#0d141a]/20 bg-white px-4 py-1.5 text-[12px] font-medium text-[#0d141a] hover:bg-[#f5f6f8]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      )}

      {/* Feedback Toast */}
      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl px-4 py-3 text-[13px] font-medium ${
            feedback.type === "ok"
              ? "bg-[#e8f6f0] text-[#006c4f]"
              : "bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Top Controls */}
      {!editing && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("articles")}
              className={`btn-press inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium border ${
                activeTab === "articles"
                  ? "border-[#0d141a] bg-[#0d141a] text-white"
                  : "border-[#d3d9e2] bg-white text-[#1d1e20]"
              }`}
            >
              <FileText className="h-4 w-4" />
              <span>Artikel ({articles.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("leads")}
              className={`btn-press inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium border ${
                activeTab === "leads"
                  ? "border-[#0d141a] bg-[#0d141a] text-white"
                  : "border-[#d3d9e2] bg-white text-[#1d1e20]"
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Leads Masuk ({leads.length})</span>
            </button>
          </div>

          {activeTab === "articles" && (
            <button
              type="button"
              onClick={startCreate}
              className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-[#008361] px-6 py-2.5 text-[13px] font-medium text-white hover:bg-[#006c4f]"
            >
              <Plus className="h-4 w-4" />
              <span>Tulis Artikel Baru</span>
            </button>
          )}
        </div>
      )}

      {/* Article Editor */}
      {editing ? (
        <form
          onSubmit={handleSaveArticle}
          className="rounded-2xl border border-[#e2e6ec] bg-white p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eef1f5] pb-4">
            <h2 className="text-[20px] font-semibold text-[#0d141a]">
              {form.id ? "Edit Artikel" : "Tulis Artikel Baru"}
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPreviewMode(false)}
                className={`rounded-full px-4 py-1.5 text-[12px] font-medium ${
                  !previewMode ? "bg-[#0d141a] text-white" : "bg-[#f5f6f8] text-[#5b6570]"
                }`}
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode(true)}
                className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-[12px] font-medium ${
                  previewMode ? "bg-[#0d141a] text-white" : "bg-[#f5f6f8] text-[#5b6570]"
                }`}
              >
                <Eye className="h-3.5 w-3.5" /> Pratinjau Aman
              </button>
            </div>
          </div>

          {previewMode ? (
            <div className="rounded-xl border border-[#e2e6ec] bg-[#fafbfc] p-6 sm:p-8">
              <span className="inline-block bg-[#0d141a] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-white">
                {form.category}
              </span>
              <h3 className="mt-3 text-[26px] font-semibold text-[#0d141a]">
                {form.title || "Judul Artikel"}
              </h3>
              <p className="mt-2 text-[15px] text-[#5b6570]">{form.excerpt}</p>
              <div className="mt-6">
                <SafeMarkdown content={form.content} />
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="art-title" className="mb-1.5 block text-[13px] font-semibold text-[#0d141a]">
                    Judul Artikel *
                  </label>
                  <input
                    id="art-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title: val,
                        slug: prev.id ? prev.slug : slugify(val),
                      }));
                    }}
                    placeholder="Contoh: Keunggulan Denza D9 untuk Direksi Jakarta"
                    className="w-full rounded-[10px] border border-[#b8c0cc] px-4 py-2.5 text-[14px] text-[#0d141a]"
                  />
                </div>
                <div>
                  <label htmlFor="art-slug" className="mb-1.5 block text-[13px] font-semibold text-[#0d141a]">
                    Slug URL *
                  </label>
                  <input
                    id="art-slug"
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                    placeholder="keunggulan-denza-d9-direksi"
                    className="w-full rounded-[10px] border border-[#b8c0cc] px-4 py-2.5 text-[14px] text-[#0d141a]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label htmlFor="art-cat" className="mb-1.5 block text-[13px] font-semibold text-[#0d141a]">
                    Kategori
                  </label>
                  <select
                    id="art-cat"
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as ArticleCategory })
                    }
                    className="w-full rounded-[10px] border border-[#b8c0cc] bg-white px-4 py-2.5 text-[14px] text-[#0d141a]"
                  >
                    {ARTICLE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="art-cover" className="mb-1.5 block text-[13px] font-semibold text-[#0d141a]">
                    Gambar Sampul (Preset / URL HTTPS)
                  </label>
                  <select
                    id="art-cover-preset"
                    aria-label="Pilih preset gambar sampul"
                    value={COVER_PRESETS.some((p) => p.value === form.cover_image) ? form.cover_image : ""}
                    onChange={(e) => {
                      if (e.target.value) setForm({ ...form, cover_image: e.target.value });
                    }}
                    className="mb-2 w-full rounded-[10px] border border-[#b8c0cc] bg-white px-4 py-2 text-[13px] text-[#0d141a]"
                  >
                    <option value="">-- Pilih foto kendaraan --</option>
                    {COVER_PRESETS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                  <input
                    id="art-cover"
                    type="text"
                    value={form.cover_image}
                    onChange={(e) => setForm({ ...form, cover_image: e.target.value })}
                    placeholder="/images/denza-z9-gt.jpg atau https://..."
                    className="w-full rounded-[10px] border border-[#b8c0cc] px-4 py-2 text-[13px] text-[#0d141a]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="art-excerpt" className="mb-1.5 block text-[13px] font-semibold text-[#0d141a]">
                  Ringkasan Singkat (SEO Meta Description) *
                </label>
                <textarea
                  id="art-excerpt"
                  rows={2}
                  required
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  placeholder="1–2 kalimat menarik untuk tampil di kartu artikel dan hasil pencarian Google."
                  className="w-full rounded-[10px] border border-[#b8c0cc] px-4 py-2.5 text-[14px] text-[#0d141a]"
                />
              </div>

              <div>
                <label htmlFor="art-content" className="mb-1.5 block text-[13px] font-semibold text-[#0d141a]">
                  Isi Artikel (Mendukung Markdown: ## Subjudul, **tebal**, - poin) *
                </label>
                <textarea
                  id="art-content"
                  rows={12}
                  required
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full rounded-[10px] border border-[#b8c0cc] px-4 py-3 text-[14px] leading-relaxed font-mono text-[#0d141a]"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-1 text-[14px]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                    className="h-4 w-4 accent-[#0d141a]"
                  />
                  <span>Publikasikan sekarang</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="h-4 w-4 accent-[#0d141a]"
                  />
                  <span>Tandai sebagai Artikel Unggulan</span>
                </label>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 border-t border-[#eef1f5] pt-5">
            <button
              type="submit"
              disabled={saving}
              className="btn-press inline-flex items-center gap-2 rounded-full bg-[#0d141a] px-8 py-3 text-[14px] font-medium text-white hover:bg-[#1a2d3c] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{form.id ? "Simpan Perubahan" : "Simpan Artikel"}</span>
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="btn-press rounded-full border border-[#d3d9e2] px-6 py-3 text-[14px] font-medium text-[#1d1e20] hover:bg-[#f5f6f8]"
            >
              Batal
            </button>
          </div>
        </form>
      ) : activeTab === "articles" ? (
        <div className="overflow-x-auto rounded-2xl border border-[#e2e6ec] bg-white">
          {dataLoading ? (
            <div className="p-12 text-center text-[#5b6570]">Memuat daftar artikel...</div>
          ) : articles.length === 0 ? (
            <div className="p-12 text-center text-[#5b6570]">
              Belum ada artikel. Klik &ldquo;Tulis Artikel Baru&rdquo; untuk memulai.
            </div>
          ) : (
            <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
              <thead className="border-b border-[#e2e6ec] bg-[#f5f6f8] text-[12px] uppercase tracking-[0.08em] text-[#5b6570]">
                <tr>
                  <th className="p-4 font-semibold">Judul</th>
                  <th className="p-4 font-semibold">Kategori</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold">Tanggal</th>
                  <th className="p-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef1f5]">
                {articles.map((article) => (
                  <tr key={article.id} className="hover:bg-[#fafbfc]">
                    <td className="p-4">
                      <div className="font-semibold text-[#0d141a]">{article.title}</div>
                      <div className="text-[12px] text-[#7a8491]">/artikel/{article.slug}</div>
                    </td>
                    <td className="p-4 text-[#5b6570]">{article.category}</td>
                    <td className="p-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold ${
                          article.is_published
                            ? "bg-[#e8f6f0] text-[#006c4f]"
                            : "bg-[#f1f3f6] text-[#5b6570]"
                        }`}
                      >
                        {article.is_published ? "Terbit" : "Draft"}
                      </span>
                    </td>
                    <td className="p-4 text-[#5b6570] text-[13px]">
                      {formatDateID(article.published_at || article.created_at)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        {article.is_published && (
                          <Link
                            href={`/artikel/${article.slug}`}
                            target="_blank"
                            aria-label="Lihat artikel"
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e2e6ec] text-[#5b6570] hover:text-[#0d141a]"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => startEdit(article)}
                          aria-label="Edit artikel"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e2e6ec] text-[#0d141a] hover:bg-[#f5f6f8]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(article)}
                          aria-label="Hapus artikel"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e2e6ec] text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e2e6ec] bg-white">
          {leads.length === 0 ? (
            <div className="p-12 text-center text-[#5b6570] text-[14px]">
              {supabaseEnabled
                ? "Belum ada lead yang masuk."
                : "Daftar lead akan muncul secara otomatis setelah database Supabase dihubungkan."}
            </div>
          ) : (
            <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
              <thead className="border-b border-[#e2e6ec] bg-[#f5f6f8] text-[12px] uppercase tracking-[0.08em] text-[#5b6570]">
                <tr>
                  <th className="p-4 font-semibold">Nama</th>
                  <th className="p-4 font-semibold">WhatsApp</th>
                  <th className="p-4 font-semibold">Model</th>
                  <th className="p-4 font-semibold">Kebutuhan</th>
                  <th className="p-4 font-semibold">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef1f5]">
                {leads.map((lead) => (
                  <tr key={lead.id}>
                    <td className="p-4 font-semibold text-[#0d141a]">{lead.full_name}</td>
                    <td className="p-4 text-[#008361] font-medium">{lead.phone}</td>
                    <td className="p-4">{lead.interested_model}</td>
                    <td className="p-4 text-[#5b6570]">{lead.inquiry_type}</td>
                    <td className="p-4 text-[#7a8491] text-[12px]">
                      {formatDateID(lead.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
