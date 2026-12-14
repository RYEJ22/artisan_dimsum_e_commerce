"use client";

import { useEffect, useId, useRef, type ReactElement } from "react";
import Link from "next/link";
import { ArrowRight, Flame, Minus, Plus, ShoppingBag, Snowflake, Trash2, X } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { useCart } from "./cart-provider";
import { FULFILLMENT_TYPES } from "./cart-state";
import styles from "./cart-drawer.module.css";

export function CartDrawer(): ReactElement {
  const {
    items,
    subtotal,
    containsSteamed,
    isDrawerOpen,
    closeDrawer,
    updateQty,
    removeItem,
  } = useCart();

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isDrawerOpen && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = "hidden";
    } else if (!isDrawerOpen && dialog.open) {
      dialog.close();
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isDrawerOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={closeDrawer}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          closeDrawer();
        }
      }}
      className={styles.drawer}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-ink bg-surface-low px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 id={titleId} className="font-display text-xl font-semibold text-ink">
              Keranjang Belanja
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Tutup keranjang belanja"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface ink-outline text-ink transition-colors duration-150 hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-surface-alt ink-outline text-ink-muted">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="font-display text-lg font-semibold text-ink">
                Keranjang masih kosong
              </p>
              <p className="max-w-xs text-sm text-ink-muted">
                Pilih dimsum kukus hangat atau frozen vakum favorit keluarga Anda terlebih dahulu.
              </p>
            </div>
          ) : (
            <>
              {containsSteamed ? (
                <div className="rounded-xl border border-ink bg-warning-container px-3.5 py-2.5 text-xs leading-5 text-on-warning-container">
                  <strong className="font-semibold">Info Pengiriman Taraju:</strong>{" "}
                  Keranjang Anda berisi menu <strong>Kukus</strong>, sehingga pengiriman hanya tersedia untuk <em>Ambil di Dapur Taraju</em> &amp; <em>Kurir Lokal Taraju</em>.
                </div>
              ) : (
                <div className="rounded-xl border border-success bg-success-container px-3.5 py-2.5 text-xs leading-5 text-on-success-container">
                  <strong className="font-semibold">Siap Kirim Lokal &amp; Luar Kota:</strong>{" "}
                  Semua item berjenis <strong>Frozen Vakum</strong>—tersedia untuk lokal, <em>batch</em> Rabu &amp; Sabtu, maupun ekspedisi <em>next-day</em>.
                </div>
              )}

              {items.map((item) => {
                const isSteamed = item.fulfillmentType === FULFILLMENT_TYPES.STEAMED;
                return (
                  <article
                    key={item.variantId}
                    className="flex flex-col gap-3 rounded-2xl bg-surface-alt/70 p-3.5 ink-outline"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-1">
                        <h3 className="font-display text-base font-semibold leading-snug text-ink">
                          {item.productName}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={isSteamed ? "warning" : "success"}>
                            {isSteamed ? (
                              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {isSteamed ? "Kukus" : "Frozen"}
                          </Badge>
                          <span className="text-xs text-ink-muted">
                            {item.variantLabel}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        aria-label={`Hapus ${item.productName} dari keranjang`}
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors duration-150 hover:bg-danger-container hover:text-on-danger-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                      <span className="text-sm font-semibold tabular-nums text-ink">
                        {formatRupiah(item.unitPrice * item.qty)}
                      </span>
                      <div className="inline-flex items-center gap-1 rounded-full bg-surface ink-outline p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQty(item.variantId, -1)}
                          aria-label={`Kurangi ${item.productName}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-7 text-center text-sm font-semibold tabular-nums text-ink">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.variantId, 1)}
                          aria-label={`Tambah ${item.productName}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </>
          )}
        </div>

        <footer className="flex flex-col gap-3 border-t border-ink bg-surface-low p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-ink-muted">Subtotal Pesanan</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-ink">
              {formatRupiah(subtotal)}
            </span>
          </div>
          {items.length > 0 ? (
            <Link
              href="/checkout"
              onClick={closeDrawer}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-base font-semibold text-accent-ink cta-offset transition-[transform,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
            >
              <span>Lanjut ke Checkout</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={closeDrawer}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-surface px-6 py-3 text-sm font-semibold text-ink ink-outline hover:bg-surface-alt"
            >
              Lihat Daftar Menu
            </button>
          )}
        </footer>
      </div>
    </dialog>
  );
}
