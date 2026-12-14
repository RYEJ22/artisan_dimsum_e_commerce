"use client";

import { useState, type ReactElement } from "react";
import { Flame, MessageCircle, ShoppingBag, Snowflake } from "lucide-react";
import { useCart } from "@/components/features/cart/cart-provider";
import { FULFILLMENT_TYPES } from "@/components/features/cart/cart-state";
import {
  STOCK_STATUSES,
  type ProductItem,
  type ProductVariantItem,
} from "@/components/features/home/home-content";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/format";

export interface ProductDetailActionsProps {
  readonly product: ProductItem;
  readonly whatsappNumber: string;
  readonly operationalHours: string;
  readonly frozenBatchSchedule: string;
}

export function ProductDetailActions({
  product,
  whatsappNumber,
  operationalHours,
  frozenBatchSchedule,
}: ProductDetailActionsProps): ReactElement {
  const { addItem } = useCart();

  const initialVariant =
    product.variants.find(
      (variant) => variant.stockStatus !== STOCK_STATUSES.SOLD_OUT,
    ) ?? product.variants[0];

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    initialVariant.id,
  );
  const [quantity, setQuantity] = useState<number>(1);

  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    product.variants[0];

  const isSoldOut = selectedVariant.stockStatus === STOCK_STATUSES.SOLD_OUT;
  const maxQty =
    selectedVariant.stockCount > 0 ? Math.min(20, selectedVariant.stockCount) : 1;
  const effectiveQty = Math.min(quantity, maxQty);
  const totalPrice = selectedVariant.price * effectiveQty;

  function handleSelectVariant(variant: ProductVariantItem): void {
    setSelectedVariantId(variant.id);
    const nextMax = variant.stockCount > 0 ? Math.min(20, variant.stockCount) : 1;
    setQuantity((prev) => Math.min(prev, nextMax));
  }

  function handleAddToCart(): void {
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
      qty: effectiveQty,
    });
  }

  const whatsappHref = buildWhatsAppUrl(
    whatsappNumber,
    `Halo Twin Kitchen! Saya mau tanya stok / pesan ${product.name} (${selectedVariant.label}) sebanyak ${effectiveQty} porsi.`,
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-4">
        <p className="font-display text-3xl font-bold tabular-nums text-ink">
          {formatRupiah(selectedVariant.price)}
        </p>

        {selectedVariant.stockStatus === STOCK_STATUSES.SOLD_OUT ? (
          <Badge variant="danger">Habis Terjual</Badge>
        ) : selectedVariant.stockStatus === STOCK_STATUSES.PREORDER ? (
          <Badge variant="warning">
            Pre-Order • Sisa {selectedVariant.stockCount} porsi
          </Badge>
        ) : (
          <Badge variant="success">
            Tersedia • Sisa {selectedVariant.stockCount} porsi
          </Badge>
        )}
      </div>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="text-sm font-semibold text-ink">
          Pilih Porsi &amp; Varian
        </legend>
        <div className="flex flex-wrap gap-2.5">
          {product.variants.map((variant) => {
            const isSelected = variant.id === selectedVariant.id;
            const variantSoldOut =
              variant.stockStatus === STOCK_STATUSES.SOLD_OUT;

            return (
              <button
                key={variant.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelectVariant(variant)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 ${
                  isSelected
                    ? "bg-ink text-surface ink-outline"
                    : "border border-ink bg-surface text-ink hover:bg-surface-alt"
                } ${variantSoldOut && !isSelected ? "opacity-65" : ""}`}
              >
                <span>{variant.label}</span>
                <span className="tabular-nums opacity-85">
                  · {formatRupiah(variant.price)}
                </span>
                {variantSoldOut ? (
                  <span className="text-xs font-medium">(Habis)</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div
        className={`flex items-start gap-3 rounded-[16px] border-[1.5px] border-ink p-4 text-sm leading-6 ${
          selectedVariant.fulfillmentType === FULFILLMENT_TYPES.STEAMED
            ? "bg-warning-container/70 text-on-warning-container"
            : "bg-surface-alt text-ink"
        }`}
      >
        {selectedVariant.fulfillmentType === FULFILLMENT_TYPES.STEAMED ? (
          <Flame className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
        ) : (
          <Snowflake className="mt-0.5 h-5 w-5 shrink-0 text-ink" aria-hidden="true" />
        )}
        <div className="flex flex-col gap-1">
          <p className="font-semibold text-ink">
            {selectedVariant.fulfillmentType === FULFILLMENT_TYPES.STEAMED
              ? "Varian Kukus Siap Santap — Khusus Area Taraju"
              : "Varian Frozen Vakum — Lokal Taraju & Luar Kota"}
          </p>
          <p className="text-ink-muted">
            {selectedVariant.fulfillmentType === FULFILLMENT_TYPES.STEAMED
              ? `Dikukus hangat setelah pesanan masuk. Melayani Ambil di Dapur & Kurir Lokal Kecamatan Taraju (${operationalHours}).`
              : `Dikemas vakum higienis & tahan di freezer. Siap untuk Ambil di Dapur, Kurir Lokal Taraju, ${frozenBatchSchedule}, dan ekspedisi next-day.`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] bg-surface-alt/75 ink-outline p-4">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            Jumlah Porsi
          </span>
          <span className="font-display text-lg font-semibold tabular-nums text-ink">
            Total {formatRupiah(totalPrice)}
          </span>
        </div>

        <QuantityStepper
          value={effectiveQty}
          min={1}
          max={maxQty}
          onChange={setQuantity}
          itemLabel={product.name}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={isSoldOut}
          onClick={handleAddToCart}
        >
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
          <span>
            {isSoldOut ? "Stok Varian Sedang Habis" : "Tambah ke Keranjang"}
          </span>
        </Button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-surface px-6 py-3 text-sm font-semibold text-ink ink-outline transition-colors duration-150 hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
        >
          <MessageCircle className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>Tanya via WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
