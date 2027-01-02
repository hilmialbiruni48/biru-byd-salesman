import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://biru-hakaauto.vercel.app"
  ),
  title: {
    default: "BYD & Danza 2026 | Biru — Head Office HAKA AUTO",
    template: "%s | Biru — HAKA AUTO",
  },
  description:
    "Katalog resmi BYD & Danza 2026 bersama Biru (Head Office Representative & EV Advisory HAKA AUTO). Perbandingan kompetitor, simulasi kredit 50:50 & Balloon Payment, serta artikel EV terbaru.",
  openGraph: {
    title: "BYD & Danza 2026 | Biru — Head Office HAKA AUTO",
    description:
      "Konsultasi pembelian BYD & Danza 2026 langsung dari Head Office HAKA AUTO (Cyber 2 Tower, Kuningan). Bandingkan model, hitung simulasi kredit, dan jadwalkan test drive.",
    type: "website",
    locale: "id_ID",
    images: [{ url: "/images/denza-z9-gt.jpg", width: 1280, height: 720 }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={montserrat.variable}>
      <head>
        <noscript>
          <style>{`.reveal-item{opacity:1!important;transform:none!important}.hero-enter{opacity:1!important;transform:none!important;animation:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-screen flex flex-col bg-white text-[#1d1e20]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#0d141a] focus:text-white focus:px-4 focus:py-2 focus:rounded-full focus:text-sm"
        >
          Lewati ke konten utama
        </a>
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
