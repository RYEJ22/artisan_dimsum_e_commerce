import type { ReactElement } from "react";
import { HeroTwinKitchen } from "@/components/features/hero/hero-twin-kitchen";
import { BrandStorySection } from "@/components/features/home/brand-story-section";
import { SAMPLE_CATALOG_PRODUCTS } from "@/components/features/home/home-content";
import { PromoBundleSection } from "@/components/features/home/promo-bundle-section";
import { BestSellerSection } from "@/components/features/menu/best-seller-section";
import { MenuCatalog } from "@/components/features/menu/menu-catalog";

export default function HomePage(): ReactElement {
  const bestSellers = SAMPLE_CATALOG_PRODUCTS.filter(
    (product) => product.isBestSeller,
  );

  return (
    <>
      <HeroTwinKitchen />
      <BestSellerSection products={bestSellers} />
      <MenuCatalog products={SAMPLE_CATALOG_PRODUCTS} isSampleData />
      <BrandStorySection />
      <PromoBundleSection />
    </>
  );
}
