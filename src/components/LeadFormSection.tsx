"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, MessageCircle, Loader2 } from "lucide-react";
import { VEHICLES } from "@/lib/vehicles";
import { buildWhatsAppUrl } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";

const INQUIRY_TYPES = [
  "Retail / Pribadi",
  "VIP / Executive",
  "Corporate / Fleet",
  "Trade-In",
  "Test Drive",
] as const;

export function LeadFormSection() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [model, setModel] = useState("Denza D9");
  const [inquiryType, setInquiryType] = useState<(typeof INQUIRY_TYPES)[number]>("Test Drive");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string | null>(null);
  const [savedToDb, setSavedToDb] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) {
      setError("Mohon masukkan nama lengkap Anda.");
      return;
    }
    if (phone.trim().length < 8) {
      setError("Mohon masukkan nomor WhatsApp / telepon yang valid.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          phone: phone.trim(),
          interested_model: model,
          inquiry_type: inquiryType,
          notes: notes.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok && json.error) {
        setError(json.error);
        setLoading(false);
        return;
      }

      const message = [
        `Halo ${SITE_CONFIG.advisorName} (Head Office HAKA AUTO),`,
        `Nama: ${fullName.trim()}`,
        `No. WA: ${phone.trim()}`,
        `Model Diminati: ${model}`,
        `Kebutuhan: ${inquiryType}`,
        notes.trim() ? `Catatan: ${notes.trim()}` : null,
        `Mohon info penawaran terbaik dan jadwal konsultasi/test drive.`,
      ]
        .filter(Boolean)
        .join("\n");

      setSavedToDb(Boolean(json.savedToDatabase));
      setSubmittedWaUrl(buildWhatsAppUrl(message));
    } catch {
      setError("Terjadi kendala koneksi. Silakan langsung hubungi WhatsApp Biru.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="penawaran" className="bg-white py-20 lg:py-24 border-t border-[#eef1f5]">
      <div className="mx-auto max-w-[760px] px-5 sm:px-8">
        <div className="text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#5b6570]">
            Konsultasi Prioritas Head Office
          </p>
          <h2 className="mt-3 text-[30px] sm:text-[38px] font-semibold tracking-tight text-[#0d141a]">
            DAPATKAN PENAWARAN MENARIK
          </h2>
          <p className="mt-3 text-[15px] sm:text-[16px] text-[#5b6570]">
            Isi data di bawah untuk booking, simulasi pembiayaan khusus, pengadaan corporate fleet,
            atau jadwal private test drive bersama {SITE_CONFIG.advisorName}.
          </p>
        </div>

        {submittedWaUrl ? (
          <div className="mt-10 rounded-2xl border border-[#d6e9e3] bg-[#f4fbf8] p-8 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#008361]" />
            <h3 className="mt-4 text-[20px] font-semibold text-[#0d141a]">
              Terima kasih, {fullName}
            </h3>
            <p className="mt-2 text-[14px] text-[#3b444e]">
              {savedToDb
                ? "Permintaan Anda telah tercatat di sistem Head Office HAKA AUTO."
                : "Permintaan Anda telah disiapkan."}{" "}
              Klik tombol di bawah untuk langsung melanjutkan diskusi via WhatsApp bersama Biru.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={submittedWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#008361] px-7 py-3.5 text-[14px] font-medium text-white hover:bg-[#006c4f]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Lanjut ke WhatsApp Biru</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmittedWaUrl(null);
                  setFullName("");
                  setPhone("");
                  setNotes("");
                }}
                className="btn-press inline-flex w-full sm:w-auto items-center justify-center rounded-full border border-[#0d141a] px-6 py-3.5 text-[14px] font-medium text-[#0d141a] hover:bg-[#f5f6f8]"
              >
                Kirim Permintaan Lain
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-10 space-y-5" noValidate>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="lead-name"
                  className="mb-1.5 block text-[13px] font-medium text-[#0d141a]"
                >
                  Nama Lengkap *
                </label>
                <input
                  id="lead-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full rounded-[10px] border border-[#b8c0cc] bg-white px-4 py-3 text-[15px] text-[#0d141a] placeholder:text-[#8c96a3] focus:border-[#0d141a] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="lead-phone"
                  className="mb-1.5 block text-[13px] font-medium text-[#0d141a]"
                >
                  Nomor WhatsApp / Telepon *
                </label>
                <input
                  id="lead-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full rounded-[10px] border border-[#b8c0cc] bg-white px-4 py-3 text-[15px] text-[#0d141a] placeholder:text-[#8c96a3] focus:border-[#0d141a] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="lead-model"
                  className="mb-1.5 block text-[13px] font-medium text-[#0d141a]"
                >
                  Model yang Diminati
                </label>
                <select
                  id="lead-model"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full rounded-[10px] border border-[#b8c0cc] bg-white px-4 py-3 text-[15px] text-[#0d141a] focus:border-[#0d141a] focus:outline-none"
                >
                  {VEHICLES.map((v) => (
                    <option key={v.slug} value={v.name}>
                      {v.name} ({v.powertrain})
                    </option>
                  ))}
                  <option value="Konsultasi Beberapa Model">Belum yakin / butuh rekomendasi</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="lead-type"
                  className="mb-1.5 block text-[13px] font-medium text-[#0d141a]"
                >
                  Jenis Kebutuhan
                </label>
                <select
                  id="lead-type"
                  value={inquiryType}
                  onChange={(e) =>
                    setInquiryType(e.target.value as (typeof INQUIRY_TYPES)[number])
                  }
                  className="w-full rounded-[10px] border border-[#b8c0cc] bg-white px-4 py-3 text-[15px] text-[#0d141a] focus:border-[#0d141a] focus:outline-none"
                >
                  {INQUIRY_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="lead-notes"
                className="mb-1.5 block text-[13px] font-medium text-[#0d141a]"
              >
                Catatan Tambahan (Opsional)
              </label>
              <textarea
                id="lead-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: lokasi test drive, jumlah unit fleet perusahaan, atau rencana trade-in."
                className="w-full rounded-[10px] border border-[#b8c0cc] bg-white px-4 py-3 text-[15px] text-[#0d141a] placeholder:text-[#8c96a3] focus:border-[#0d141a] focus:outline-none"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-2.5 text-[13px] font-medium text-red-700">
                {error}
              </p>
            )}

            <div className="pt-2 text-center">
              <button
                type="submit"
                disabled={loading}
                className="btn-press inline-flex items-center justify-center gap-2 rounded-full bg-[#0d141a] px-12 py-3.5 text-[15px] font-medium text-white hover:bg-[#1a2d3c] disabled:opacity-60"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{loading ? "Mengirim..." : "Kirim Permintaan"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
