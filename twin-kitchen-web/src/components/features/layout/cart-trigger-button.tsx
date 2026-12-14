"use client";

import type { ReactElement } from "react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/features/cart/cart-provider";

export function CartTriggerButton(): ReactElement {
  const { totalCount, openDrawer } = useCart();

  return (
    <button
      type="button"
      onClick={openDrawer}
      aria-label={`Buka keranjang belanja (${totalCount} item)`}
      className="relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-low text-ink ink-outline transition-colors duration-150 hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
    >
      <ShoppingBag className="h-5 w-5" aria-hidden="true" />
      {totalCount > 0 ? (
        <span
          role="status"
          className="absolute -right-1.5 -top-1.5 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold tabular-nums text-accent-ink ink-outline"
        >
          {totalCount}
        </span>
      ) : null}
    </button>
  );
}
