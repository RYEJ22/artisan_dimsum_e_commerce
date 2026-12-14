import "server-only";

import type {
  ApprovedReviewItem,
  ReviewsSummaryData,
} from "@/lib/reviews/types";
import { readOptionalSupabasePublicEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export async function getApprovedReviewsSummary(): Promise<ReviewsSummaryData> {
  const env = readOptionalSupabasePublicEnv();
  if (!env) {
    return {
      reviews: [],
      totalCount: 0,
      averageRating: null,
      isBackendConnected: false,
    };
  }

  try {
    const supabase = await createClient();
    const [{ data: reviewRows, error: reviewsError }, { data: productRows }] =
      await Promise.all([
        supabase
          .from("product_reviews")
          .select("*")
          .eq("status", "approved")
          .order("created_at", { ascending: false })
          .limit(30),
        supabase.from("products").select("id, slug, name").eq("is_active", true),
      ]);

    if (reviewsError || !reviewRows || reviewRows.length === 0) {
      return {
        reviews: [],
        totalCount: 0,
        averageRating: null,
        isBackendConnected: true,
      };
    }

    const productMap = new Map<
      string,
      { readonly slug: string; readonly name: string }
    >();
    for (const product of productRows ?? []) {
      productMap.set(product.id, { slug: product.slug, name: product.name });
    }

    const reviews: ApprovedReviewItem[] = reviewRows.map((row) => {
      const productInfo = productMap.get(row.product_id);
      return {
        id: row.id,
        productId: row.product_id,
        productSlug: productInfo?.slug ?? "siomay-ayam-udang",
        productName: productInfo?.name ?? "Menu Twin Kitchen",
        customerName: row.customer_name,
        rating: row.rating,
        comment: row.comment,
        tasteMetric1Label: row.taste_metric_1_label,
        tasteMetric1Score: row.taste_metric_1_score,
        tasteMetric2Label: row.taste_metric_2_label,
        tasteMetric2Score: row.taste_metric_2_score,
        isVerifiedBuyer: row.is_verified_buyer,
        createdAt: row.created_at,
      };
    });

    const totalCount = reviews.length;
    const ratingSum = reviews.reduce((acc, item) => acc + item.rating, 0);
    const averageRating =
      totalCount > 0 ? Math.round((ratingSum / totalCount) * 10) / 10 : null;

    return {
      reviews,
      totalCount,
      averageRating,
      isBackendConnected: true,
    };
  } catch {
    return {
      reviews: [],
      totalCount: 0,
      averageRating: null,
      isBackendConnected: false,
    };
  }
}
