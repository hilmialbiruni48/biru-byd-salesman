"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/#katalog", label: "Model 2026" },
  { href: "/perbandingan", label: "Perbandingan" },
  { href: "/simulasi-kredit", label: "Simulasi Kredit" },
  { href: "/artikel", label: "Artikel" },
  { href: "/#profil-biru", label: "Profil Biru" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const waUrl = buildWhatsAppUrl(
    `Halo Biru (Head Office HAKA AUTO), saya ingin konsultasi unit BYD / Denza 2026.`
  );

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-shadow duration-200 border-b ${
        scrolled
          ? "border-[#e2e6ec] shadow-[0_6px_14px_rgba(0,0,0,0.08)]"
          : "border-[#eef1f5]"
      }`}
    >
      <div className="mx-auto flex h-[80px] max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* Left: Minimalist Emblem & Brand Lockup */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#0d141a] bg-[#0d141a] text-white text-xs font-semibold tracking-wider transition-transform duration-200 group-hover:scale-105">
            HA
          </span>
          <div className="leading-tight">
            <div className="text-[13px] font-semibold tracking-[0.14em] text-[#0d141a]">
              BYD &middot; DENZA
            </div>
            <div className="text-[11px] font-medium tracking-[0.12em] text-[#5b6570]">
              {SITE_CONFIG.dealerGroup} &middot; HEAD OFFICE
            </div>
          </div>
        </Link>

        {/* Center: Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-[14px] whitespace-nowrap transition-colors hover:text-[#0d141a] ${
                isActive(item.href)
                  ? "font-semibold text-[#0d141a] underline underline-offset-8 decoration-[1.5px]"
                  : "font-normal text-[#3b444e]"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right: Admin subtle link + Consultation CTA */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          <Link
            href="/admin"
            className={`text-[13px] font-medium transition-colors hover:text-[#0d141a] ${
              pathname.startsWith("/admin") ? "text-[#0d141a] underline underline-offset-4" : "text-[#5b6570]"
            }`}
          >
            Kelola Artikel
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-press inline-flex items-center gap-2 rounded-full bg-[#0d141a] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#1a2d3c]"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>Hubungi Biru</span>
          </a>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#e2e6ec] text-[#0d141a] lg:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-[#e2e6ec] bg-white lg:hidden">
          <nav className="mx-auto max-w-[1320px] flex flex-col px-5 py-4 gap-1" aria-label="Navigasi seluler">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`rounded-lg px-3 py-3 text-[15px] ${
                  isActive(item.href)
                    ? "bg-[#f5f6f8] font-semibold text-[#0d141a]"
                    : "font-normal text-[#1d1e20] hover:bg-[#f5f6f8]"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-3 text-[15px] text-[#5b6570] hover:bg-[#f5f6f8]"
            >
              Kelola Artikel (Admin)
            </Link>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="btn-press mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#008361] px-5 py-3.5 text-[14px] font-medium text-white hover:bg-[#006c4f]"
            >
              <Phone className="h-4 w-4" />
              <span>WhatsApp Biru ({SITE_CONFIG.phoneDisplay})</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
