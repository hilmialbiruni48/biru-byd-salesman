"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";

export function FloatingWhatsApp() {
  const url = buildWhatsAppUrl(
    `Halo ${SITE_CONFIG.advisorName}, saya ingin info promo, simulasi kredit, atau jadwal test drive BYD & Denza 2026.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat WhatsApp dengan ${SITE_CONFIG.advisorName} (${SITE_CONFIG.phoneDisplay})`}
      className="btn-press fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex h-12 w-12 sm:h-15 sm:w-15 items-center justify-center rounded-full bg-[#008361] text-white shadow-[0_8px_24px_rgba(0,131,97,0.38)] hover:bg-[#006c4f] hover:scale-105"
    >
      <MessageCircle className="h-6 w-6 sm:h-7 sm:w-7 fill-current" strokeWidth={1.75} />
    </a>
  );
}
