"use client";

import { useMemo, useState, type ReactElement } from "react";
import { Badge } from "@/components/ui/badge";
import type {
  MenuCategoryId,
  ProductItem,
} from "@/components/features/home/home-content";
import { CategoryFilter } from "./category-filter";
import { ProductCard } from "./product-card";

export interface MenuCatalogProps {
  readonly products: readonly ProductItem[];
  readonly isSampleData?: boolean;
}

export function MenuCatalog({
  products,
  isSampleData = false,
}: MenuCatalogProps): ReactElement {
  const [activeCategory, setActiveCategory] = useState<MenuCategoryId>("semua");

  const filteredProducts = useMemo(() => {
    if (activeCategory === "semua") {
      return products;
    }
    return products.filter((product) => product.category === activeCategory);
  }, [activeCategory, products]);

  return (
    <section
      id="menu"
      className="mx-auto max-w-[1200px] scroll-mt-24 px-4 py-16 md:px-6"
    >
      <div className="mb-8 flex flex-col gap-5">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-headline text-[28px] font-semibold leading-[34px] text-ink md:text-[36px] md:leading-[44px]">
                Menu Lengkap
              </h2>
              {isSampleData ? (
                <Badge variant="sample">Data Sampel Pratinjau</Badge>
              ) : null}
            </div>
            <p className="max-w-xl text-sm leading-6 text-ink-muted">
              Pilih kategori, tentukan varian kukus atau frozen vakum, atur porsi, lalu tambahkan ke keranjang Anda.
            </p>
          </div>

          <CategoryFilter
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
          />
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="rounded-[20px] border border-border bg-surface-low p-8 text-center">
          <p className="font-display text-lg font-semibold text-ink">
            Belum ada menu di kategori ini
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Silakan pilih kategori lain untuk melihat pilihan dimsum Twin Kitchen.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-stretch gap-x-6 gap-y-10 py-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </section>
  );
}
