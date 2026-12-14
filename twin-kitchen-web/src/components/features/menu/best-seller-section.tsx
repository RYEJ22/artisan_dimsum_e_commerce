import type { ReactElement } from "react";
import type { ProductItem } from "@/components/features/home/home-content";
import { ProductCard } from "./product-card";

export interface BestSellerSectionProps {
  readonly products: readonly ProductItem[];
}

export function BestSellerSection({
  products,
}: BestSellerSectionProps): ReactElement {
  return (
    <section className="border-y-2 border-charcoal-ink bg-surface-container-low py-16">
      <div className="mx-auto max-w-[1200px] px-4 md:px-6">
        <div className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <h2 className="font-headline text-[28px] font-semibold leading-[34px] text-ink md:text-[36px] md:leading-[44px]">
            Favorit Pelanggan
          </h2>
          <p className="max-w-md text-sm leading-6 text-ink-muted">
            Menu andalan yang paling sering dipesan keluarga di Taraju, lengkap dengan chili oil racikan dapur sendiri.
          </p>
        </div>

        <div className="flex items-stretch gap-5 overflow-x-auto no-scrollbar px-2 py-6 snap-x snap-mandatory md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-10 md:overflow-visible md:px-0 lg:grid-cols-4">
          {products.map((product, index) => (
            <div
              key={product.id}
              className="w-[276px] shrink-0 snap-start md:w-auto"
            >
              <ProductCard product={product} index={index} compact />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
