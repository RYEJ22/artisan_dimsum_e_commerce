"use client";

import type { ReactElement } from "react";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { useCart } from "@/components/features/cart/cart-provider";

export function MobileStickyCartBar(): ReactElement | null {
  const pathname = usePathname();
  const { totalCount, subtotal, openDrawer } = useCart();

  if (
    totalCount === 0 ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/order")
  ) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink bg-surface px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 md:hidden">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-xs font-medium text-ink-muted">
            {totalCount} item di keranjang
          </span>
          <span className="font-display text-lg font-semibold tabular-nums text-ink">
            {formatRupiah(subtotal)}
          </span>
        </div>
        <button
          type="button"
          onClick={openDrawer}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink cta-offset transition-colors duration-150 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>Lihat Keranjang</span>
        </button>
      </div>
    </div>
  );
}
