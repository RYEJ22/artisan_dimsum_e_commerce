import type { ReactElement } from "react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  STOCK_STATUSES,
  type ProductItem,
} from "@/components/features/home/home-content";
import { ProductCardActions } from "./product-card-actions";

export interface ProductCardProps {
  readonly product: ProductItem;
  readonly compact?: boolean;
}

export function ProductCard({
  product,
  compact = false,
}: ProductCardProps): ReactElement {
  const primaryVariant = product.variants[0];
  const isSoldOut = primaryVariant.stockStatus === STOCK_STATUSES.SOLD_OUT;

  return (
    <article
      className={`flex h-full flex-col justify-between gap-4 rounded-[20px] p-4 transition-transform duration-150 ease-out ${
        isSoldOut
          ? "border border-border bg-surface-low opacity-85"
          : "bg-surface-alt/75 ink-outline hover:-translate-y-0.5"
      }`}
    >
      <div className="flex flex-col gap-3">
        <Link
          href={`/menu/${product.slug}`}
          className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[14px] border border-border bg-surface"
        >
          <Image
            src={product.imagePath}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 768px) 80vw, (max-width: 1024px) 45vw, 320px"
            className={`object-contain p-3 transition-transform duration-150 ease-out group-hover:scale-[1.03] ${
              isSoldOut ? "grayscale" : ""
            }`}
          />
          {product.highlightBadge && !isSoldOut ? (
            <div className="absolute left-2.5 top-2.5">
              <Badge variant="warning">{product.highlightBadge}</Badge>
            </div>
          ) : null}
        </Link>

        <div className="flex items-center justify-between gap-2">
          <Badge variant={isSoldOut ? "danger" : "success"}>
            {isSoldOut ? "Habis Terjual" : "Tersedia"}
          </Badge>
          {!isSoldOut ? (
            <span className="text-xs font-medium tabular-nums text-ink-muted">
              Sisa {primaryVariant.stockCount} porsi
            </span>
          ) : null}
        </div>

        <Link
          href={`/menu/${product.slug}`}
          className="font-display text-xl font-semibold leading-7 text-ink transition-colors duration-150 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          {product.name}
        </Link>

        <p className="text-sm leading-6 text-ink-muted">{product.description}</p>
      </div>

      <ProductCardActions product={product} compact={compact} />
    </article>
  );
}
