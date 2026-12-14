import type { Metadata } from "next";
import type { ReactElement } from "react";
import { ChevronDown, Clock, MapPin, MessageCircle } from "lucide-react";
import { CONTACT_FAQS } from "@/components/features/contact/contact-content";
import { ContactWhatsappForm } from "@/components/features/contact/contact-whatsapp-form";
import { Badge } from "@/components/ui/badge";
import { getStoreSettings } from "@/lib/data/storefront";
import { buildWhatsAppUrl } from "@/lib/format";

export const metadata: Metadata = {
  title: "Kontak, Pick-up Taraju & Pesanan Acara | Twin Kitchen",
  description:
    "Hubungi dapur Twin Kitchen di Kecamatan Taraju, Tasikmalaya untuk pengambilan di tempat, kurir lokal, jadwal batch frozen, dan pesanan acara keluarga.",
};

function formatDisplayWhatsapp(raw: string): string {
  if (raw.startsWith("62")) {
    return `+${raw.slice(0, 2)} ${raw.slice(2, 5)}-${raw.slice(5, 9)}-${raw.slice(9)}`;
  }
  return raw;
}

export default async function ContactPage(): Promise<ReactElement> {
  const storeSettings = await getStoreSettings();
  const directWhatsappUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    "Halo Twin Kitchen Taraju! Saya ingin bertanya seputar menu dan pemesanan dimsum.",
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10 md:px-6 md:py-14">
      <header className="mb-10 flex flex-col gap-4 border-b border-border pb-8">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant={storeSettings.isOpen ? "success" : "danger"}>
            {storeSettings.isOpen ? "Dapur Buka" : "Sedang Tutup Sementara"} ·{" "}
            {storeSettings.operationalHours}
          </Badge>
          {storeSettings.isSampleData ? (
            <Badge variant="sample">Data Sampel Pratinjau</Badge>
          ) : null}
        </div>

        <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-5xl">
          Kontak, Pick-up Taraju &amp; Pesanan Acara
        </h1>
        <p className="max-w-2xl text-base leading-7 text-ink-muted">
          Punya pertanyaan soal stok harian, jadwal ambil langsung di dapur Kecamatan Taraju, atau ingin pesan porsi besar untuk pengajian dan arisan keluarga? Hubungi kami dengan mudah di bawah ini.
        </p>
      </header>

      <section
        aria-label="Informasi Dapur Twin Kitchen"
        className="mb-12 grid grid-cols-1 gap-5 md:grid-cols-3"
      >
        <div className="flex flex-col justify-between gap-4 rounded-[20px] bg-surface-alt/75 ink-outline p-6">
          <div className="flex flex-col gap-2">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink bg-accent-container text-on-accent-container">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-display text-xl font-semibold text-ink">
              WhatsApp Dapur
            </h2>
            <p className="text-sm font-medium text-ink">
              {formatDisplayWhatsapp(storeSettings.whatsappNumber)}
            </p>
            <p className="text-sm leading-6 text-ink-muted">
              Respon cepat untuk cek stok harian, konsultasi acara, dan info batch frozen.
            </p>
          </div>
          <a
            href={directWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-ink bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-warning-container"
          >
            Chat via WhatsApp
          </a>
        </div>

        <div className="flex flex-col gap-2 rounded-[20px] bg-surface-alt/75 ink-outline p-6">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink bg-warning-container text-on-warning-container">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-xl font-semibold text-ink">
            Lokasi Pick-up Dapur
          </h2>
          <p className="text-sm font-medium leading-6 text-ink">
            {storeSettings.pickupAddress}
          </p>
          <p className="text-sm leading-6 text-ink-muted">
            Melayani Ambil di Dapur &amp; Kurir Lokal Kecamatan Taraju untuk varian kukus hangat maupun frozen vakum.
          </p>
        </div>

        <div className="flex flex-col gap-2 rounded-[20px] bg-surface-alt/75 ink-outline p-6">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink bg-success-container text-on-success-container">
            <Clock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-xl font-semibold text-ink">
            Jam Buka &amp; Batch Frozen
          </h2>
          <p className="text-sm font-medium leading-6 text-ink">
            {storeSettings.operationalHours}
          </p>
          <p className="text-sm leading-6 text-ink-muted">
            {storeSettings.frozenBatchSchedule}. Tersedia juga ekspedisi next-day untuk luar kota.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <ContactWhatsappForm
            storeWhatsappNumber={storeSettings.whatsappNumber}
          />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-2xl font-bold text-ink">
              Pertanyaan Umum (FAQ)
            </h2>
            <p className="text-sm text-ink-muted">
              Jawaban singkat seputar pengukusan, bahan halal, jadwal batch frozen, dan pembayaran.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {CONTACT_FAQS.map((faq) => (
              <details
                key={faq.id}
                className="group rounded-[16px] bg-surface ink-outline open:bg-surface-alt/65"
              >
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-ink marker:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink">
                  <span>{faq.question}</span>
                  <ChevronDown
                    className="h-4 w-4 shrink-0 text-ink transition-transform duration-150 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="border-t border-border px-4 py-3 text-sm leading-6 text-ink-muted">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
