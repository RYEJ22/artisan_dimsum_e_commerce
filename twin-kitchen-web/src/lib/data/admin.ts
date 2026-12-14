import "server-only";

import { SAMPLE_CATALOG_PRODUCTS } from "@/components/features/home/home-content";
import type { AdminSession } from "@/lib/admin/auth";
import type {
  AdminDashboardData,
  AdminOrderItemSummary,
  AdminOrderSummary,
  AdminShippingZone,
  AdminVariantRow,
} from "@/lib/admin/types";
import {
  SAMPLE_SHIPPING_ZONES,
  SAMPLE_STORE_SETTINGS,
} from "@/lib/data/storefront";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];

const PREVIEW_SAMPLE_ORDERS: readonly AdminOrderSummary[] = [
  {
    id: "preview-order-demo",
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
    createdAt: "2026-12-14T02:15:00.000Z",
    items: [
      {
        id: "demo-1",
        productName: "Siomay Ayam Udang",
        variantLabel: "Kukus 4 pcs",
        fulfillmentType: "steamed",
        qty: 2,
        lineTotal: 36000,
      },
      {
        id: "demo-2",
        productName: "Hakau Udang Utuh",
        variantLabel: "Kukus 4 pcs",
        fulfillmentType: "steamed",
        qty: 1,
        lineTotal: 24000,
      },
      {
        id: "demo-3",
        productName: "Chili Oil Toples 150g",
        variantLabel: "Pedas Sedang (150g)",
        fulfillmentType: "frozen",
        qty: 1,
        lineTotal: 28000,
      },
    ],
  },
  {
    id: "preview-order-419",
    orderCode: "TK-2026-0419",
    customerName: "Kang Dedi",
    customerWhatsapp: "085211223344",
    shippingAddress:
      "Ambil di Dapur Keluarga Taraju (rencana ambil pukul 15.30 WIB)",
    kitchenNote: "Buat acara pengajian sore keluarga.",
    shippingZoneName: "Ambil di Dapur Taraju",
    shippingFee: 0,
    subtotalAmount: 190000,
    totalAmount: 190000,
    paymentMethod: "cod",
    paymentStatus: "pending",
    orderStatus: "new",
    createdAt: "2026-12-14T01:40:00.000Z",
    items: [
      {
        id: "demo-419-1",
        productName: "Paket Hemat Keluarga",
        variantLabel: "Siap Santap (Kukus)",
        fulfillmentType: "steamed",
        qty: 2,
        lineTotal: 190000,
      },
    ],
  },
  {
    id: "preview-order-420",
    orderCode: "TK-2026-0420",
    customerName: "Ibu Susi",
    customerWhatsapp: "081398765432",
    shippingAddress:
      "Jl. Raya Singaparna No. 48, Cikunir, Singaparna, Kab. Tasikmalaya",
    kitchenNote: "Kirim ikut batch frozen Rabu ya.",
    shippingZoneName: "Batch Frozen Singaparna / Tasikmalaya",
    shippingFee: 15000,
    subtotalAmount: 143000,
    totalAmount: 158000,
    paymentMethod: "midtrans",
    paymentStatus: "paid",
    orderStatus: "delivering",
    createdAt: "2026-12-13T08:10:00.000Z",
    items: [
      {
        id: "demo-420-1",
        productName: "Dimsum Frozen Mix Vakum",
        variantLabel: "Frozen 20 pcs",
        fulfillmentType: "frozen",
        qty: 1,
        lineTotal: 88000,
      },
      {
        id: "demo-420-2",
        productName: "Dimsum Frozen Mix Vakum",
        variantLabel: "Frozen 12 pcs",
        fulfillmentType: "frozen",
        qty: 1,
        lineTotal: 55000,
      },
    ],
  },
];

function buildPreviewDashboardData(): AdminDashboardData {
  const variants: AdminVariantRow[] = [];
  for (const product of SAMPLE_CATALOG_PRODUCTS) {
    for (const variant of product.variants) {
      variants.push({
        id: variant.id,
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        category: product.category,
        sku: variant.id.toUpperCase(),
        label: variant.label,
        fulfillmentType: variant.fulfillmentType,
        price: variant.price,
        stockQty: variant.stockCount,
        status: variant.stockStatus,
      });
    }
  }

  const shippingZones: AdminShippingZone[] = SAMPLE_SHIPPING_ZONES.map(
    (zone) => ({
      ...zone,
      isActive: true,
    }),
  );

  return {
    mode: "preview",
    adminEmail: null,
    storeSettings: {
      storeName: SAMPLE_STORE_SETTINGS.storeName,
      isOpen: SAMPLE_STORE_SETTINGS.isOpen,
      whatsappNumber: SAMPLE_STORE_SETTINGS.whatsappNumber,
      pickupAddress: SAMPLE_STORE_SETTINGS.pickupAddress,
      operationalHours: SAMPLE_STORE_SETTINGS.operationalHours,
      frozenBatchSchedule: SAMPLE_STORE_SETTINGS.frozenBatchSchedule,
    },
    variants,
    orders: PREVIEW_SAMPLE_ORDERS,
    shippingZones,
  };
}

export async function getAdminDashboardData(
  session: AdminSession,
): Promise<AdminDashboardData> {
  if (session.mode === "preview") {
    return buildPreviewDashboardData();
  }

  const supabase = await createClient();

  const [
    { data: settingsRow },
    { data: productRows },
    { data: variantRows },
    { data: zoneRows },
    { data: orderRows },
  ] = await Promise.all([
    supabase.from("store_settings").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("product_variants")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("shipping_zones")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const productMap = new Map<string, ProductRow>();
  for (const product of productRows ?? []) {
    productMap.set(product.id, product);
  }

  const variants: AdminVariantRow[] = [];
  for (const variant of variantRows ?? []) {
    const parent = productMap.get(variant.product_id);
    if (!parent) {
      continue;
    }
    variants.push({
      id: variant.id,
      productId: parent.id,
      productName: parent.name,
      productSlug: parent.slug,
      category: parent.category,
      sku: variant.sku,
      label: variant.label,
      fulfillmentType: variant.fulfillment_type,
      price: variant.price,
      stockQty: variant.stock_qty,
      status: variant.status,
    });
  }

  const orderIds = (orderRows ?? []).map((row) => row.id);
  const itemsByOrderId = new Map<string, AdminOrderItemSummary[]>();

  if (orderIds.length > 0) {
    const { data: orderItemRows } = await supabase
      .from("order_items")
      .select("*")
      .in("order_id", orderIds)
      .order("created_at", { ascending: true });

    for (const itemRow of orderItemRows ?? []) {
      const list = itemsByOrderId.get(itemRow.order_id) ?? [];
      list.push({
        id: itemRow.id,
        productName: itemRow.product_name_snapshot,
        variantLabel: itemRow.variant_label_snapshot,
        fulfillmentType: itemRow.fulfillment_type_snapshot,
        qty: itemRow.qty,
        lineTotal: itemRow.line_total,
      });
      itemsByOrderId.set(itemRow.order_id, list);
    }
  }

  const orders: AdminOrderSummary[] = (orderRows ?? []).map((orderRow) => ({
    id: orderRow.id,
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
    items: itemsByOrderId.get(orderRow.id) ?? [],
  }));

  const shippingZones: AdminShippingZone[] = (zoneRows ?? []).map((zone) => ({
    id: zone.id,
    code: zone.code,
    name: zone.name,
    description: zone.description,
    flatFee: zone.flat_fee,
    supportsSteamed: zone.supports_steamed,
    supportsCod: zone.supports_cod,
    isActive: zone.is_active,
  }));

  const storeSettings = settingsRow
    ? {
        storeName: settingsRow.store_name,
        isOpen: settingsRow.is_open,
        whatsappNumber: settingsRow.whatsapp_number,
        pickupAddress: settingsRow.pickup_address,
        operationalHours: settingsRow.operational_hours,
        frozenBatchSchedule: settingsRow.frozen_batch_schedule,
      }
    : {
        storeName: SAMPLE_STORE_SETTINGS.storeName,
        isOpen: SAMPLE_STORE_SETTINGS.isOpen,
        whatsappNumber: SAMPLE_STORE_SETTINGS.whatsappNumber,
        pickupAddress: SAMPLE_STORE_SETTINGS.pickupAddress,
        operationalHours: SAMPLE_STORE_SETTINGS.operationalHours,
        frozenBatchSchedule: SAMPLE_STORE_SETTINGS.frozenBatchSchedule,
      };

  return {
    mode: "live",
    adminEmail: session.email,
    storeSettings,
    variants,
    orders,
    shippingZones,
  };
}
