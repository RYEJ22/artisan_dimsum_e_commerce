import type { Metadata } from "next";
import type { ReactElement } from "react";
import { CheckoutClient } from "@/components/features/checkout/checkout-client";
import { getShippingZones, getStoreSettings } from "@/lib/data/storefront";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout Pesanan | Twin Kitchen Taraju",
  description:
    "Lengkapi alamat pengiriman dan pilih metode pembayaran Midtrans Snap atau COD lokal Kecamatan Taraju.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function CheckoutPage(): Promise<ReactElement> {
  const [shippingResult, storeSettings] = await Promise.all([
    getShippingZones(),
    getStoreSettings(),
  ]);

  const midtransClientKey =
    process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY?.trim() || null;
  const midtransIsProduction =
    process.env.NEXT_PUBLIC_MIDTRANS_IS_PRODUCTION === "true";

  return (
    <CheckoutClient
      zones={shippingResult.zones}
      storeIsOpen={storeSettings.isOpen}
      storeWhatsappNumber={storeSettings.whatsappNumber}
      pickupAddress={storeSettings.pickupAddress}
      operationalHours={storeSettings.operationalHours}
      isSampleData={shippingResult.isSampleData || storeSettings.isSampleData}
      midtransClientKey={midtransClientKey}
      midtransIsProduction={midtransIsProduction}
    />
  );
}
