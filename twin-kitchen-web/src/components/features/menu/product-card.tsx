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
  readonly index?: number;
}

export function ProductCard({
  product,
  compact = false,
  index = 0,
}: ProductCardProps): ReactElement {
  const primaryVariant = product.variants[0];
  const isSoldOut = primaryVariant.stockStatus === STOCK_STATUSES.SOLD_OUT;

  const tiltStaggerClass =
    index % 2 === 0
      ? "motion-safe:lg:-translate-y-2 motion-safe:-rotate-1 motion-safe:hover:rotate-0 motion-safe:hover:-translate-y-3"
      : "motion-safe:lg:translate-y-3 motion-safe:rotate-1 motion-safe:hover:rotate-0 motion-safe:hover:translate-y-1";

  return (
    <article
      className={`relative z-0 hover:z-10 focus-within:z-10 flex h-full flex-col justify-between gap-4 rounded-[20px] p-4 transition-transform duration-150 ease-out ${
        isSoldOut
          ? "border-2 border-outline-variant bg-surface-container-low opacity-85 motion-safe:lg:-translate-y-1 motion-safe:rotate-1"
          : `border-2 border-charcoal-ink bg-surface-container cartoon-card-shadow ${tiltStaggerClass}`
      }`}
    >
      <div className="flex flex-col gap-3">
        <Link
          href={`/menu/${product.slug}`}
          className="group relative block h-52 w-full overflow-hidden rounded-[14px] border border-outline-variant bg-surface"
        >
          <Image
            src={product.imagePath}
            alt={product.imageAlt}
            fill
            sizes="(max-width: 768px) 84vw, (max-width: 1024px) 45vw, 360px"
            className={`object-cover transition-transform duration-150 ease-out group-hover:scale-[1.03] ${
              isSoldOut ? "grayscale" : ""
            }`}
          />
          {product.highlightBadge && !isSoldOut ? (
            <div className="absolute left-2.5 top-2.5">
              <Badge variant="warning">{product.highlightBadge}</Badge>
            </div>
          ) : null}
        </Link>

        <div className="flex items-center justify-between gap-2 pt-0.5">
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
          className="font-title text-xl font-semibold leading-7 text-ink transition-colors duration-150 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          {product.name}
        </Link>

        <p className="text-sm leading-6 text-ink-muted">{product.description}</p>
      </div>

      <ProductCardActions product={product} compact={compact} />
    </article>
  );
}
