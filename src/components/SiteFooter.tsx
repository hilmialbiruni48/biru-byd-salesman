import Link from "next/link";
import { MapPin, Clock, Phone, Mail } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/utils";

export function SiteFooter() {
  const waUrl = buildWhatsAppUrl(
    "Halo Biru, saya ingin informasi harga dan ketersediaan unit BYD & Danza 2026 di HAKA AUTO."
  );

  return (
    <footer className="bg-[#1a2d3c] text-white">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
          {/* Col 1: Brand & Head Office */}
          <div className="space-y-4">
            <div>
              <h3 className="flex flex-wrap items-center gap-2.5 text-[20px] font-semibold tracking-[0.06em] text-white">
                <img
                  src="/images/byd-logo-white.png"
                  alt="BYD"
                  className="h-[16px] w-auto object-contain"
                />
                <span className="text-white/40">|</span>
                <img
                  src="/images/danza-logo.png"
                  alt="Logo Danza"
                  className="h-[22px] w-[22px] object-contain"
                />
                <span>DANZA &middot; {SITE_CONFIG.dealerGroup}</span>
              </h3>
              <p className="mt-1 text-[13px] font-medium text-white/75">
                {SITE_CONFIG.legalEntity}
              </p>
            </div>
            <p className="flex items-start gap-2.5 text-[14px] leading-relaxed text-white/80">
              <MapPin className="h-4 w-4 mt-1 shrink-0 text-white/70" />
              <span>{SITE_CONFIG.headOfficeAddress}</span>
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-2 text-[13px] text-white/80">
              <Link href="/#katalog" className="whitespace-nowrap hover:text-white underline-offset-4 hover:underline">
                Model 2026
              </Link>
              <Link href="/perbandingan" className="whitespace-nowrap hover:text-white underline-offset-4 hover:underline">
                Perbandingan
              </Link>
              <Link href="/simulasi-kredit" className="whitespace-nowrap hover:text-white underline-offset-4 hover:underline">
                Simulasi Kredit
              </Link>
              <Link href="/artikel" className="whitespace-nowrap hover:text-white underline-offset-4 hover:underline">
                Artikel
              </Link>
              <Link href="/admin" className="whitespace-nowrap hover:text-white underline-offset-4 hover:underline">
                Admin
              </Link>
            </div>
          </div>

          {/* Col 2: Operational Hour & Direct Contact */}
          <div className="space-y-5">
            <div>
              <h4 className="text-[14px] font-semibold tracking-[0.1em] uppercase text-white/90">
                Jam Layanan
              </h4>
              <ul className="mt-3 space-y-2.5 text-[14px] text-white/80">
                {SITE_CONFIG.operationalHours.map((item) => (
                  <li key={item.label} className="flex items-start gap-2.5">
                    <Clock className="h-4 w-4 mt-0.5 shrink-0 text-white/70" />
                    <div>
                      <div className="font-medium text-white">{item.label}</div>
                      <div>{item.hours}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-[14px] font-semibold tracking-[0.1em] uppercase text-white/90">
                Kontak Langsung — {SITE_CONFIG.advisorName}
              </h4>
              <div className="mt-3 space-y-2 text-[14px] text-white/85">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-white"
                >
                  <Phone className="h-4 w-4 text-white/70" />
                  <span>{SITE_CONFIG.phoneDisplay} (WhatsApp / Telepon)</span>
                </a>
                <a
                  href={`mailto:${SITE_CONFIG.emailDisplay}`}
                  className="flex items-center gap-2.5 hover:text-white"
                >
                  <Mail className="h-4 w-4 text-white/70" />
                  <span>{SITE_CONFIG.emailDisplay}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Col 3: Embedded Google Maps */}
          <div className="space-y-3">
            <h4 className="text-[14px] font-semibold tracking-[0.1em] uppercase text-white/90">
              Lokasi Head Office
            </h4>
            <div className="overflow-hidden rounded-lg border border-white/15 bg-[#13222e]">
              <iframe
                title="Peta Head Office HAKA AUTO Cyber 2 Tower Kuningan"
                src={`https://maps.google.com/maps?q=${SITE_CONFIG.mapsEmbedQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                className="h-[190px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/15 pt-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between text-[12px] text-white/65">
          <p>
            &copy; 2026 {SITE_CONFIG.advisorName} &mdash; {SITE_CONFIG.dealerGroup}. Harga OTR Jakarta bersifat estimasi &amp; dapat berubah.
          </p>
          <p className="shrink-0">Foto kendaraan: Wikimedia Commons (CC BY-SA).</p>
        </div>
      </div>
    </footer>
  );
}
