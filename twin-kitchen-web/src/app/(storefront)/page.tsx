import type { ReactElement } from "react";
import { HeroTwinKitchen } from "@/components/features/hero/hero-twin-kitchen";
import { BrandStorySection } from "@/components/features/home/brand-story-section";
import { PromoBundleSection } from "@/components/features/home/promo-bundle-section";
import { BestSellerSection } from "@/components/features/menu/best-seller-section";
import { MenuCatalog } from "@/components/features/menu/menu-catalog";
import { ReviewsSection } from "@/components/features/reviews/reviews-section";
import { getApprovedReviewsSummary } from "@/lib/data/reviews";
import { getStorefrontCatalog } from "@/lib/data/storefront";

export default async function HomePage(): Promise<ReactElement> {
  const [{ products, isSampleData }, reviewsSummary] = await Promise.all([
    getStorefrontCatalog(),
    getApprovedReviewsSummary(),
  ]);

  const bestSellers = products.filter((product) => product.isBestSeller);
  const productOptions = products.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
  }));

  return (
    <>
      <HeroTwinKitchen />
      <BestSellerSection products={bestSellers} />
      <MenuCatalog products={products} isSampleData={isSampleData} />
      <BrandStorySection />
      <PromoBundleSection />
      <ReviewsSection summary={reviewsSummary} productOptions={productOptions} />
    </>
  );
}
