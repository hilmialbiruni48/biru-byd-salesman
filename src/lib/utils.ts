import { SITE_CONFIG } from "./site-config";

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatRupiahShort(value: number): string {
  if (value >= 1_000_000_000) {
    const num = value / 1_000_000_000;
    return `Rp ${num.toFixed(num % 1 === 0 ? 0 : 2).replace(".", ",")} M`;
  }
  return `Rp ${Math.round(value / 1_000_000)} Jt`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function estimateReadingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith("/images/")) return !url.includes("..");
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function formatDateID(dateStr: string | null | undefined): string {
  if (!dateStr) return "Draft";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}
