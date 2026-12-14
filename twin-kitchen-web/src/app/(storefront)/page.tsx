import type { ReactElement } from "react";
import { HeroTwinKitchen } from "@/components/features/hero/hero-twin-kitchen";
import { BrandStorySection } from "@/components/features/home/brand-story-section";
import { PromoBundleSection } from "@/components/features/home/promo-bundle-section";
import { BestSellerSection } from "@/components/features/menu/best-seller-section";
import { MenuCatalog } from "@/components/features/menu/menu-catalog";
import { getStorefrontCatalog } from "@/lib/data/storefront";

export default async function HomePage(): Promise<ReactElement> {
  const { products, isSampleData } = await getStorefrontCatalog();
  const bestSellers = products.filter((product) => product.isBestSeller);

  return (
    <>
      <HeroTwinKitchen />
      <BestSellerSection products={bestSellers} />
      <MenuCatalog products={products} isSampleData={isSampleData} />
      <BrandStorySection />
      <PromoBundleSection />
    </>
  );
}
