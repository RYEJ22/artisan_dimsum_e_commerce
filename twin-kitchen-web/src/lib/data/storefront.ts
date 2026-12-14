import "server-only";

import type { ProductItem, ProductVariantItem } from "@/components/features/home/home-content";
import { SAMPLE_CATALOG_PRODUCTS } from "@/components/features/home/home-content";
import { readOptionalSupabasePublicEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type ProductVariantRow = Database["public"]["Tables"]["product_variants"]["Row"];
type StoreSettingsRow = Database["public"]["Tables"]["store_settings"]["Row"];
type ShippingZoneRow = Database["public"]["Tables"]["shipping_zones"]["Row"];

export interface ShippingZoneData {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string;
  readonly flatFee: number;
  readonly supportsSteamed: boolean;
  readonly supportsCod: boolean;
}

export interface ShippingZonesResult {
  readonly zones: readonly ShippingZoneData[];
  readonly isSampleData: boolean;
}

export interface StoreSettingsData {
  readonly storeName: string;
  readonly isOpen: boolean;
  readonly whatsappNumber: string;
  readonly pickupAddress: string;
  readonly operationalHours: string;
  readonly frozenBatchSchedule: string;
  readonly isSampleData: boolean;
}

export interface StorefrontCatalogResult {
  readonly products: readonly ProductItem[];
  readonly isSampleData: boolean;
}

export interface ProductDetailResult {
  readonly product: ProductItem;
  readonly relatedProducts: readonly ProductItem[];
  readonly storeSettings: StoreSettingsData;
  readonly isSampleData: boolean;
}

export const SAMPLE_STORE_SETTINGS: StoreSettingsData = {
  storeName: "Twin Kitchen",
  isOpen: true,
  whatsappNumber: "6281234567890",
  pickupAddress:
    "Dapur Keluarga Twin Kitchen, Kecamatan Taraju, Kabupaten Tasikmalaya, Jawa Barat 46474",
  operationalHours: "Selasa–Minggu, 09.00–20.00 WIB",
  frozenBatchSchedule:
    "Batch Frozen Singaparna & Tasikmalaya dikirim setiap Rabu & Sabtu",
  isSampleData: true,
};

export const SAMPLE_SHIPPING_ZONES: readonly ShippingZoneData[] = [
  {
    id: "taraju_pickup",
    code: "taraju_pickup",
    name: "Ambil di Dapur Taraju",
    description:
      "Ambil langsung di dapur keluarga Twin Kitchen, Kec. Taraju 46474 (kukus hangat & frozen).",
    flatFee: 0,
    supportsSteamed: true,
    supportsCod: true,
  },
  {
    id: "taraju_local",
    code: "taraju_local",
    name: "Kurir Lokal Taraju",
    description:
      "Diantar langsung oleh kurir lokal area Kecamatan Taraju & sekitarnya (kukus hangat & frozen).",
    flatFee: 8000,
    supportsSteamed: true,
    supportsCod: true,
  },
  {
    id: "tasik_batch",
    code: "tasik_batch",
    name: "Batch Frozen Singaparna / Tasikmalaya",
    description:
      "Pengiriman terjadwal setiap Rabu & Sabtu khusus kemasan frozen vakum.",
    flatFee: 15000,
    supportsSteamed: false,
    supportsCod: false,
  },
  {
    id: "luar_kota_nextday",
    code: "luar_kota_nextday",
    name: "Ekspedisi Next-Day Luar Kota",
    description:
      "Pengiriman Bandung & luar kota via ekspedisi next-day khusus kemasan frozen vakum.",
    flatFee: 25000,
    supportsSteamed: false,
    supportsCod: false,
  },
];

function mapVariantRow(row: ProductVariantRow): ProductVariantItem {
  return {
    id: row.id,
    label: row.label,
    price: row.price,
    fulfillmentType: row.fulfillment_type,
    stockStatus: row.status,
    stockCount: row.stock_qty,
  };
}

const PRODUCT_IMAGE_BY_SLUG: Record<string, string> = {
  "siomay-ayam-udang": "/images/menu/siomay-ayam-udang.jpg",
  "hakau-udang-utuh": "/images/menu/hakau-udang-utuh.jpg",
  "lumpia-kulit-tahu": "/images/menu/lumpia-kulit-tahu.jpg",
  "ekado-telur-puyuh": "/images/menu/ekado-telur-puyuh.jpg",
  "dimsum-frozen-mix": "/images/menu/dimsum-frozen-mix.jpg",
  "paket-hemat-keluarga": "/images/menu/paket-hemat-keluarga.jpg",
  "chili-oil-toples-150g": "/images/menu/chili-oil-toples.jpg",
};

function mapProductRow(
  row: ProductRow,
  variantRows: readonly ProductVariantRow[],
): ProductItem | null {
  const mappedVariants = variantRows.map(mapVariantRow);
  const firstVariant = mappedVariants[0];
  if (!firstVariant) {
    return null;
  }

  const fallbackImage =
    PRODUCT_IMAGE_BY_SLUG[row.slug] ?? "/images/menu/siomay-ayam-udang.jpg";
  const imagePath =
    row.image_url && row.image_url.trim().length > 0
      ? row.image_url
      : fallbackImage;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    description: row.description,
    ingredients: row.ingredients,
    servingSuggestion: row.serving_suggestion,
    imagePath,
    imageAlt: `${row.name} Twin Kitchen`,
    isBestSeller: row.is_best_seller,
    ...(row.highlight_badge ? { highlightBadge: row.highlight_badge } : {}),
    variants: [firstVariant, ...mappedVariants.slice(1)],
  };
}

function mapStoreSettingsRow(row: StoreSettingsRow): StoreSettingsData {
  return {
    storeName: row.store_name,
    isOpen: row.is_open,
    whatsappNumber: row.whatsapp_number,
    pickupAddress: row.pickup_address,
    operationalHours: row.operational_hours,
    frozenBatchSchedule: row.frozen_batch_schedule,
    isSampleData: false,
  };
}

export async function getStorefrontCatalog(): Promise<StorefrontCatalogResult> {
  const env = readOptionalSupabasePublicEnv();
  if (!env) {
    return {
      products: SAMPLE_CATALOG_PRODUCTS,
      isSampleData: true,
    };
  }

  try {
    const supabase = await createClient();
    const [{ data: productRows, error: productsError }, { data: variantRows, error: variantsError }] =
      await Promise.all([
        supabase
          .from("products")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("product_variants")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
      ]);

    if (productsError || variantsError || !productRows || productRows.length === 0) {
      return {
        products: SAMPLE_CATALOG_PRODUCTS,
        isSampleData: true,
      };
    }

    const variantsByProductId = new Map<string, ProductVariantRow[]>();
    for (const variant of variantRows ?? []) {
      const existing = variantsByProductId.get(variant.product_id);
      if (existing) {
        existing.push(variant);
      } else {
        variantsByProductId.set(variant.product_id, [variant]);
      }
    }

    const mappedProducts: ProductItem[] = [];
    for (const productRow of productRows) {
      const productVariants = variantsByProductId.get(productRow.id) ?? [];
      const mapped = mapProductRow(productRow, productVariants);
      if (mapped) {
        mappedProducts.push(mapped);
      }
    }

    if (mappedProducts.length === 0) {
      return {
        products: SAMPLE_CATALOG_PRODUCTS,
        isSampleData: true,
      };
    }

    return {
      products: mappedProducts,
      isSampleData: false,
    };
  } catch {
    return {
      products: SAMPLE_CATALOG_PRODUCTS,
      isSampleData: true,
    };
  }
}

export async function getStoreSettings(): Promise<StoreSettingsData> {
  const env = readOptionalSupabasePublicEnv();
  if (!env) {
    return SAMPLE_STORE_SETTINGS;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      return SAMPLE_STORE_SETTINGS;
    }

    return mapStoreSettingsRow(data);
  } catch {
    return SAMPLE_STORE_SETTINGS;
  }
}

export async function getProductBySlug(
  slug: string,
): Promise<ProductDetailResult | null> {
  const [catalog, storeSettings] = await Promise.all([
    getStorefrontCatalog(),
    getStoreSettings(),
  ]);

  const product = catalog.products.find((item) => item.slug === slug);
  if (!product) {
    return null;
  }

  const others = catalog.products.filter((item) => item.slug !== product.slug);
  const prioritized = [
    ...others.filter((item) => item.category === "pelengkap" || item.isBestSeller),
    ...others.filter((item) => item.category !== "pelengkap" && !item.isBestSeller),
  ];

  const uniqueRelated: ProductItem[] = [];
  const seenSlugs = new Set<string>();
  for (const candidate of prioritized) {
    if (!seenSlugs.has(candidate.slug)) {
      seenSlugs.add(candidate.slug);
      uniqueRelated.push(candidate);
    }
    if (uniqueRelated.length === 3) {
      break;
    }
  }

  return {
    product,
    relatedProducts: uniqueRelated,
    storeSettings,
    isSampleData: catalog.isSampleData,
  };
}

function mapShippingZoneRow(row: ShippingZoneRow): ShippingZoneData {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    flatFee: row.flat_fee,
    supportsSteamed: row.supports_steamed,
    supportsCod: row.supports_cod,
  };
}

export async function getShippingZones(): Promise<ShippingZonesResult> {
  const env = readOptionalSupabasePublicEnv();
  if (!env) {
    return {
      zones: SAMPLE_SHIPPING_ZONES,
      isSampleData: true,
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("shipping_zones")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return {
        zones: SAMPLE_SHIPPING_ZONES,
        isSampleData: true,
      };
    }

    return {
      zones: data.map(mapShippingZoneRow),
      isSampleData: false,
    };
  } catch {
    return {
      zones: SAMPLE_SHIPPING_ZONES,
      isSampleData: true,
    };
  }
}
