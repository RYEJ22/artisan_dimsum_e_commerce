"use client";

import { useState, type ReactElement } from "react";
import { Flame, ShoppingBag, Snowflake } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { useCart } from "@/components/features/cart/cart-provider";
import { FULFILLMENT_TYPES } from "@/components/features/cart/cart-state";
import {
  STOCK_STATUSES,
  type ProductItem,
  type ProductVariantItem,
} from "@/components/features/home/home-content";

export interface ProductCardActionsProps {
  readonly product: ProductItem;
  readonly compact?: boolean;
}

export function ProductCardActions({
  product,
  compact = false,
}: ProductCardActionsProps): ReactElement {
  const { addItem } = useCart();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantItem>(
    product.variants[0],
  );
  const [qty, setQty] = useState(1);

  const isSoldOut = selectedVariant.stockStatus === STOCK_STATUSES.SOLD_OUT;
  const isSteamed =
    selectedVariant.fulfillmentType === FULFILLMENT_TYPES.STEAMED;

  function handleAdd(): void {
    if (isSoldOut) {
      return;
    }
    addItem({
      variantId: selectedVariant.id,
      productSlug: product.slug,
      productName: product.name,
      variantLabel: selectedVariant.label,
      fulfillmentType: selectedVariant.fulfillmentType,
      unitPrice: selectedVariant.price,
      qty: compact ? 1 : qty,
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {!compact && product.variants.length > 1 ? (
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={`Pilih varian ${product.name}`}
        >
          {product.variants.map((variant) => {
            const isSelected = variant.id === selectedVariant.id;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => setSelectedVariant(variant)}
                className={`min-h-11 rounded-full border-2 px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                  isSelected
                    ? "border-charcoal-ink bg-charcoal-ink text-surface"
                    : "border-outline-variant bg-surface text-ink hover:border-charcoal-ink"
                }`}
              >
                {variant.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1 font-medium">
          {isSteamed ? (
            <Flame className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          ) : (
            <Snowflake className="h-3.5 w-3.5 text-success" aria-hidden="true" />
          )}
          {isSteamed ? "Kukus (Lokal Taraju)" : "Frozen (Lokal & Luar Kota)"}
        </span>
        <span className="font-sans text-base font-bold tabular-nums text-ink">
          {formatRupiah(selectedVariant.price)}
        </span>
      </div>

      <footer className="flex items-center justify-between gap-2 border-t border-outline-variant pt-3">
        {!compact && !isSoldOut ? (
          <QuantityStepper
            value={qty}
            max={Math.max(1, Math.min(20, selectedVariant.stockCount))}
            onChange={setQty}
            itemLabel={product.name}
          />
        ) : null}

        <Button
          variant={isSoldOut ? "secondary" : "primary"}
          size="md"
          fullWidth={compact || isSoldOut}
          disabled={isSoldOut}
          onClick={handleAdd}
          className={!compact && !isSoldOut ? "flex-1" : ""}
        >
          {isSoldOut ? (
            <span>Habis Terjual</span>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>{compact ? "+ Tambah" : "Tambah"}</span>
            </>
          )}
        </Button>
      </footer>
    </div>
  );
}
