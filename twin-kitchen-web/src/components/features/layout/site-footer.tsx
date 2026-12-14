import type { ReactElement } from "react";
import Link from "next/link";
import { TwinDumplingsMark } from "@/components/ui/twin-dumplings-mark";

export function SiteFooter(): ReactElement {
  return (
    <footer className="border-t-2 border-charcoal-ink bg-ink text-surface">
      <div className="mx-auto max-w-[1200px] px-4 py-12 md:px-6">
        <div className="grid grid-cols-1 gap-8 border-b border-outline pb-10 md:grid-cols-12">
          <div className="flex flex-col gap-3 md:col-span-5">
            <div className="flex items-center gap-2.5">
              <TwinDumplingsMark size={36} inverted />
              <span className="font-display text-xl font-semibold text-surface">
                Twin Kitchen
              </span>
            </div>
            <p className="max-w-sm text-sm leading-6 text-surface-alt">
              Gigitan Hangat, Bahagia Sekeluarga. Dimsum buatan tangan setiap pagi dari dapur keluarga di Kecamatan Taraju, Kabupaten Tasikmalaya dengan 100% bahan halal, tanpa babi, tanpa mirin, dan tanpa pengawet.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 md:col-span-3">
            <h3 className="font-display text-base font-semibold text-warning">
              Navigasi
            </h3>
            <ul className="flex flex-col gap-1.5 text-sm">
              <li>
                <Link href="/#menu" className="inline-flex min-h-11 items-center text-surface hover:text-warning">
                  Menu Dimsum
                </Link>
              </li>
              <li>
                <Link href="/tentang-kami" className="inline-flex min-h-11 items-center text-surface hover:text-warning">
                  Cerita &amp; Bahan Halal
                </Link>
              </li>
              <li>
                <Link href="/kontak" className="inline-flex min-h-11 items-center text-surface hover:text-warning">
                  Kontak, Pick-up &amp; Acara
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2.5 md:col-span-4">
            <h3 className="font-display text-base font-semibold text-warning">
              Info Dapur &amp; Pengiriman
            </h3>
            <p className="text-sm leading-6 text-surface-alt">
              Kecamatan Taraju, Kabupaten Tasikmalaya, Jawa Barat 46474
            </p>
            <p className="text-sm leading-6 text-surface-alt">
              <strong className="font-semibold text-surface">Lokal Taraju:</strong>{" "}
              Ambil di Dapur &amp; Kurir Lokal (Kukus &amp; Frozen)
            </p>
            <p className="text-sm leading-6 text-surface-alt">
              <strong className="font-semibold text-surface">Luar Kecamatan / Kota:</strong>{" "}
              Batch Frozen Rabu &amp; Sabtu serta Ekspedisi Next-Day
            </p>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 pt-6 text-xs text-surface-alt sm:flex-row sm:items-center">
          <span>© 2026 Twin Kitchen Taraju. Usaha Kuliner Keluarga Indonesia.</span>
          <span>Pembayaran instan QRIS, VA &amp; e-Wallet via Midtrans Snap + COD Lokal</span>
        </div>
      </div>
    </footer>
  );
}
