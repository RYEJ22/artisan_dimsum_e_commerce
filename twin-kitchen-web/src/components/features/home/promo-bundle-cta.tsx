"use client";

import type { ReactElement } from "react";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/features/cart/cart-provider";
import { PROMO_BUNDLE_CONTENT } from "./home-content";

export function PromoBundleCta(): ReactElement {
  const { addItem } = useCart();

  return (
    <Button
      variant="primary"
      size="lg"
      onClick={() =>
        addItem({
          variantId: PROMO_BUNDLE_CONTENT.variantId,
          productSlug: PROMO_BUNDLE_CONTENT.productSlug,
          productName: PROMO_BUNDLE_CONTENT.productName,
          variantLabel: PROMO_BUNDLE_CONTENT.variantLabel,
          fulfillmentType: PROMO_BUNDLE_CONTENT.fulfillmentType,
          unitPrice: PROMO_BUNDLE_CONTENT.price,
          qty: 1,
        })
      }
    >
      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
      <span>Pesan Paket Hemat</span>
    </Button>
  );
}
