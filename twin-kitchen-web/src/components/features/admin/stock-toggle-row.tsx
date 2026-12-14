"use client";

import type { ReactElement } from "react";
import { Flame, Minus, Plus, Snowflake } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AdminVariantRow } from "@/lib/admin/types";
import { formatRupiah } from "@/lib/format";
import type { VariantStatus } from "@/types/database.types";

export interface StockToggleRowProps {
  readonly variant: AdminVariantRow;
  readonly isPending: boolean;
  readonly onUpdate: (
    variantId: string,
    nextStockQty: number,
    nextStatus: VariantStatus,
  ) => void;
}

const STATUS_OPTIONS: readonly {
  readonly value: VariantStatus;
  readonly label: string;
}[] = [
  { value: "available", label: "Tersedia" },
  { value: "preorder", label: "Pre-Order" },
  { value: "sold_out", label: "Habis" },
];

export function StockToggleRow({
  variant,
  isPending,
  onUpdate,
}: StockToggleRowProps): ReactElement {
  const isSteamed = variant.fulfillmentType === "steamed";
  const isSoldOut = variant.status === "sold_out";

  function handleStep(delta: number): void {
    const nextQty = Math.max(0, Math.min(999, variant.stockQty + delta));
    let nextStatus: VariantStatus = variant.status;
    if (nextQty === 0) {
      nextStatus = "sold_out";
    } else if (variant.status === "sold_out" && nextQty > 0) {
      nextStatus = "available";
    }
    onUpdate(variant.id, nextQty, nextStatus);
  }

  function handleStatusSelect(nextStatus: VariantStatus): void {
    let nextQty = variant.stockQty;
    if (nextStatus === "available" && variant.stockQty === 0) {
      nextQty = 10;
    } else if (nextStatus === "sold_out") {
      nextQty = 0;
    }
    onUpdate(variant.id, nextQty, nextStatus);
  }

  return (
    <article
      className={`flex flex-col gap-3 rounded-[18px] p-4 transition-colors duration-150 md:flex-row md:items-center md:justify-between ${
        isSoldOut
          ? "border border-border bg-surface-low opacity-85"
          : "bg-surface ink-outline"
      }`}
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-base font-bold text-ink">
            {variant.productName}
          </h3>
          <Badge variant={isSteamed ? "warning" : "success"}>
            {isSteamed ? (
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {variant.label}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
          <span className="font-semibold tabular-nums text-ink">
            {formatRupiah(variant.price)}
          </span>
          <span className="font-mono">{variant.sku}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 md:border-t-0 md:pt-0">
        <div
          role="group"
          aria-label={`Atur stok ${variant.productName} ${variant.label}`}
          className="inline-flex items-center rounded-full bg-surface-alt ink-outline p-0.5"
        >
          <button
            type="button"
            disabled={isPending || variant.stockQty === 0}
            onClick={() => handleStep(-1)}
            aria-label={`Kurangi stok ${variant.productName} ${variant.label}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span
            className="min-w-11 text-center text-sm font-bold tabular-nums text-ink"
            aria-live="polite"
          >
            {variant.stockQty}
          </span>
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleStep(1)}
            aria-label={`Tambah stok ${variant.productName} ${variant.label}`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          role="group"
          aria-label={`Status ${variant.productName} ${variant.label}`}
          className="flex flex-wrap gap-1.5"
        >
          {STATUS_OPTIONS.map((option) => {
            const isSelected = variant.status === option.value;
            return (
              <button
                key={option.value}
                type="button"
                disabled={isPending}
                aria-pressed={isSelected}
                onClick={() => handleStatusSelect(option.value)}
                className={`inline-flex min-h-11 items-center rounded-full px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink disabled:opacity-55 ${
                  isSelected
                    ? option.value === "sold_out"
                      ? "border border-danger bg-danger-container text-on-danger-container"
                      : option.value === "preorder"
                        ? "border border-ink bg-warning-container text-on-warning-container"
                        : "border border-success bg-success-container text-on-success-container"
                    : "border border-border bg-surface text-ink-muted hover:border-ink hover:text-ink"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </article>
  );
}
