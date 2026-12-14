import "server-only";

import { ORDER_CODE_REGEX } from "@/lib/checkout/schema";
import { getStoreSettings, type StoreSettingsData } from "@/lib/data/storefront";
import { createAdminClient } from "@/lib/supabase/admin";
import { readOptionalSupabasePublicEnv } from "@/lib/supabase/env";
import type {
  FulfillmentType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "@/types/database.types";

export interface OrderDetailItem {
  readonly id: string;
  readonly productName: string;
  readonly variantLabel: string;
  readonly fulfillmentType: FulfillmentType;
  readonly unitPrice: number;
  readonly qty: number;
  readonly lineTotal: number;
}

export interface OrderTrackingData {
  readonly orderCode: string;
  readonly customerName: string;
  readonly customerWhatsapp: string;
  readonly shippingAddress: string;
  readonly kitchenNote: string;
  readonly shippingZoneName: string;
  readonly shippingFee: number;
  readonly subtotalAmount: number;
  readonly totalAmount: number;
  readonly paymentMethod: PaymentMethod;
  readonly paymentStatus: PaymentStatus;
  readonly orderStatus: OrderStatus;
  readonly createdAt: string;
  readonly items: readonly OrderDetailItem[];
  readonly isSampleData: boolean;
}

export interface OrderLookupResult {
  readonly order: OrderTrackingData;
  readonly storeSettings: StoreSettingsData;
}

const SAMPLE_DEMO_ORDER: OrderTrackingData = {
  orderCode: "TK-2026-DEMO",
  customerName: "Teh Rina",
  customerWhatsapp: "081234567890",
  shippingAddress:
    "Kp. Taraju Tengah RT 02/04, Kec. Taraju, Kab. Tasikmalaya 46474",
  kitchenNote: "Chili oil minta dipisah, kukus hangat pas mau diantar.",
  shippingZoneName: "Kurir Lokal Taraju",
  shippingFee: 8000,
  subtotalAmount: 88000,
  totalAmount: 96000,
  paymentMethod: "midtrans",
  paymentStatus: "paid",
  orderStatus: "steaming",
  createdAt: "2026-12-14T09:00:00.000Z",
  items: [
    {
      id: "demo-item-1",
      productName: "Siomay Ayam Udang",
      variantLabel: "Kukus 4 pcs",
      fulfillmentType: "steamed",
      unitPrice: 18000,
      qty: 2,
      lineTotal: 36000,
    },
    {
      id: "demo-item-2",
      productName: "Hakau Udang Utuh",
      variantLabel: "Kukus 4 pcs",
      fulfillmentType: "steamed",
      unitPrice: 24000,
      qty: 1,
      lineTotal: 24000,
    },
    {
      id: "demo-item-3",
      productName: "Chili Oil Toples 150g",
      variantLabel: "Pedas Sedang (150g)",
      fulfillmentType: "frozen",
      unitPrice: 28000,
      qty: 1,
      lineTotal: 28000,
    },
  ],
  isSampleData: true,
};

export async function getOrderByCode(
  rawCode: string,
): Promise<OrderLookupResult | null> {
  const orderCode = rawCode.trim().toUpperCase();
  if (!ORDER_CODE_REGEX.test(orderCode)) {
    return null;
  }

  const storeSettings = await getStoreSettings();
  const publicEnv = readOptionalSupabasePublicEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!publicEnv || !serviceRoleKey) {
    if (orderCode === "TK-2026-DEMO") {
      return {
        order: SAMPLE_DEMO_ORDER,
        storeSettings,
      };
    }
    return null;
  }

  try {
    const supabaseAdmin = createAdminClient();
    const { data: orderRow, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("order_code", orderCode)
      .maybeSingle();

    if (orderError || !orderRow) {
      return null;
    }

    const { data: itemRows, error: itemsError } = await supabaseAdmin
      .from("order_items")
      .select("*")
      .eq("order_id", orderRow.id)
      .order("created_at", { ascending: true });

    if (itemsError) {
      return null;
    }

    return {
      order: {
        orderCode: orderRow.order_code,
        customerName: orderRow.customer_name,
        customerWhatsapp: orderRow.customer_whatsapp,
        shippingAddress: orderRow.shipping_address,
        kitchenNote: orderRow.kitchen_note,
        shippingZoneName: orderRow.shipping_zone_name,
        shippingFee: orderRow.shipping_fee,
        subtotalAmount: orderRow.subtotal_amount,
        totalAmount: orderRow.total_amount,
        paymentMethod: orderRow.payment_method,
        paymentStatus: orderRow.payment_status,
        orderStatus: orderRow.order_status,
        createdAt: orderRow.created_at,
        items: (itemRows ?? []).map((item) => ({
          id: item.id,
          productName: item.product_name_snapshot,
          variantLabel: item.variant_label_snapshot,
          fulfillmentType: item.fulfillment_type_snapshot,
          unitPrice: item.unit_price_snapshot,
          qty: item.qty,
          lineTotal: item.line_total,
        })),
        isSampleData: false,
      },
      storeSettings,
    };
  } catch {
    return null;
  }
}
