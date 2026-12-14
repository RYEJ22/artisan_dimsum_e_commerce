import { randomInt } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  SAMPLE_CATALOG_PRODUCTS,
  type ProductItem,
  type ProductVariantItem,
} from "@/components/features/home/home-content";
import { FULFILLMENT_TYPES } from "@/components/features/cart/cart-state";
import {
  checkoutRequestSchema,
  type CheckoutApiError,
  type CheckoutApiSuccess,
  type CheckoutRequestInput,
} from "@/lib/checkout/schema";
import { SAMPLE_SHIPPING_ZONES } from "@/lib/data/storefront";
import { formatRupiah } from "@/lib/format";
import {
  createMidtransSnapTransaction,
  isMidtransConfigured,
} from "@/lib/midtrans";
import { createAdminClient } from "@/lib/supabase/admin";
import { readOptionalSupabasePublicEnv } from "@/lib/supabase/env";
import type { Database } from "@/types/database.types";

type OrderInsert = Database["public"]["Tables"]["orders"]["Insert"];
type OrderItemInsert = Database["public"]["Tables"]["order_items"]["Insert"];
type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type ProductVariantRow = Database["public"]["Tables"]["product_variants"]["Row"];

const ORDER_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateOrderCode(): string {
  const year = new Date().getFullYear();
  let suffix = "";
  for (let idx = 0; idx < 4; idx += 1) {
    suffix += ORDER_CODE_ALPHABET.charAt(randomInt(ORDER_CODE_ALPHABET.length));
  }
  return `TK-${year}-${suffix}`;
}

function errorResponse(
  status: number,
  body: CheckoutApiError,
): NextResponse<CheckoutApiError> {
  return NextResponse.json(body, { status });
}

function mergeRequestedItems(
  items: CheckoutRequestInput["items"],
): { readonly merged: Map<string, number>; readonly error?: string } {
  const merged = new Map<string, number>();
  for (const item of items) {
    const nextQty = (merged.get(item.variant_id) ?? 0) + item.qty;
    if (nextQty > 50) {
      return {
        merged,
        error: "Jumlah maksimal per varian adalah 50 porsi dalam satu pesanan.",
      };
    }
    merged.set(item.variant_id, nextQty);
  }
  return { merged };
}

function buildSampleLookup(): Map<
  string,
  { readonly product: ProductItem; readonly variant: ProductVariantItem }
> {
  const map = new Map<
    string,
    { readonly product: ProductItem; readonly variant: ProductVariantItem }
  >();
  for (const product of SAMPLE_CATALOG_PRODUCTS) {
    for (const variant of product.variants) {
      map.set(variant.id, { product, variant });
    }
  }
  return map;
}

function validateAgainstSampleData(
  input: CheckoutRequestInput,
  mergedItems: Map<string, number>,
): NextResponse<CheckoutApiError> {
  const sampleZone = SAMPLE_SHIPPING_ZONES.find(
    (zone) =>
      zone.id === input.shipping_zone_id || zone.code === input.shipping_zone_id,
  );
  if (!sampleZone) {
    return errorResponse(400, {
      code: "VALIDATION_ERROR",
      error: "Zona pengiriman tidak ditemukan.",
    });
  }

  const lookup = buildSampleLookup();
  let subtotal = 0;
  let containsSteamed = false;
  const lineSummaries: string[] = [];

  for (const [variantId, qty] of mergedItems.entries()) {
    const entry = lookup.get(variantId);
    if (!entry) {
      return errorResponse(400, {
        code: "VALIDATION_ERROR",
        error: "Terdapat varian menu yang tidak ditemukan atau sudah tidak aktif.",
      });
    }

    if (
      entry.variant.stockStatus === "sold_out" ||
      entry.variant.stockCount < qty
    ) {
      return errorResponse(409, {
        code: "OUT_OF_STOCK",
        error: `Stok ${entry.product.name} (${entry.variant.label}) tersisa ${entry.variant.stockCount} porsi.`,
      });
    }

    if (entry.variant.fulfillmentType === FULFILLMENT_TYPES.STEAMED) {
      containsSteamed = true;
    }

    const lineTotal = entry.variant.price * qty;
    subtotal += lineTotal;
    lineSummaries.push(
      `- ${entry.product.name} (${entry.variant.label}) x${qty} = ${formatRupiah(lineTotal)}`,
    );
  }

  if (containsSteamed && !sampleZone.supportsSteamed) {
    return errorResponse(400, {
      code: "LOGISTICS_RULE_VIOLATION",
      error:
        "Pesanan berisi dimsum Kukus hanya tersedia untuk Ambil di Dapur Taraju atau Kurir Lokal Taraju.",
    });
  }

  if (input.payment_method === "cod" && !sampleZone.supportsCod) {
    return errorResponse(400, {
      code: "LOGISTICS_RULE_VIOLATION",
      error:
        "Metode Bayar di Tempat (COD) hanya tersedia untuk area Kecamatan Taraju.",
    });
  }

  const totalAmount = subtotal + sampleZone.flatFee;
  const shippingDisplay =
    sampleZone.flatFee === 0 ? "Gratis" : formatRupiah(sampleZone.flatFee);
  const paymentDisplay =
    input.payment_method === "cod"
      ? "Bayar di Tempat (COD)"
      : "Transfer / QRIS (Midtrans)";

  const whatsappFallbackMessage = [
    `Halo Twin Kitchen! Saya *${input.customer.name}* (${input.customer.whatsapp}).`,
    "",
    "Pesanan saya:",
    ...lineSummaries,
    "",
    `Pengiriman: ${sampleZone.name} (${shippingDisplay})`,
    `Alamat: ${input.customer.address}`,
    `Metode Bayar: ${paymentDisplay}`,
    ...(input.customer.kitchen_note
      ? [`Catatan Dapur: ${input.customer.kitchen_note}`]
      : []),
    `*Total Perkiraan: ${formatRupiah(totalAmount)}*`,
  ].join("\n");

  return errorResponse(503, {
    code: "BACKEND_NOT_CONFIGURED",
    error:
      "Database Supabase belum terhubung di server ini. Anda tetap bisa meneruskan pesanan sementara langsung lewat WhatsApp dapur.",
    whatsapp_fallback_message: whatsappFallbackMessage,
  });
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<CheckoutApiSuccess | CheckoutApiError>> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return errorResponse(400, {
      code: "VALIDATION_ERROR",
      error: "Format payload JSON checkout tidak valid.",
    });
  }

  const parsed = checkoutRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const pathKey = issue.path.join(".");
      if (pathKey && !(pathKey in fieldErrors)) {
        fieldErrors[pathKey] = issue.message;
      }
    }
    return errorResponse(400, {
      code: "VALIDATION_ERROR",
      error:
        parsed.error.issues[0]?.message ??
        "Periksa kembali data pengiriman yang Anda isi.",
      field_errors: fieldErrors,
    });
  }

  const data = parsed.data;
  const mergedResult = mergeRequestedItems(data.items);
  if (mergedResult.error) {
    return errorResponse(400, {
      code: "VALIDATION_ERROR",
      error: mergedResult.error,
    });
  }

  const publicEnv = readOptionalSupabasePublicEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!publicEnv || !serviceRoleKey) {
    return validateAgainstSampleData(data, mergedResult.merged);
  }

  const supabaseAdmin = createAdminClient();

  try {
    const { data: existingOrder, error: idempotencyError } = await supabaseAdmin
      .from("orders")
      .select("order_code, payment_method, midtrans_snap_token, total_amount")
      .eq("idempotency_key", data.idempotency_key)
      .maybeSingle();

    if (idempotencyError) {
      return errorResponse(500, {
        code: "SERVER_ERROR",
        error: "Gagal memeriksa status pesanan sebelumnya.",
      });
    }

    if (existingOrder) {
      return NextResponse.json(
        {
          order_code: existingOrder.order_code,
          payment_method: existingOrder.payment_method,
          snap_token: existingOrder.midtrans_snap_token,
          total_amount: existingOrder.total_amount,
        },
        { status: 200 },
      );
    }

    const [{ data: storeSettings, error: storeError }, { data: zone, error: zoneError }] =
      await Promise.all([
        supabaseAdmin
          .from("store_settings")
          .select("is_open")
          .eq("id", 1)
          .maybeSingle(),
        supabaseAdmin
          .from("shipping_zones")
          .select("*")
          .eq("id", data.shipping_zone_id)
          .eq("is_active", true)
          .maybeSingle(),
      ]);

    if (storeError) {
      return errorResponse(500, {
        code: "SERVER_ERROR",
        error: "Gagal membaca status operasional toko.",
      });
    }

    if (!storeSettings?.is_open) {
      return errorResponse(409, {
        code: "STORE_CLOSED",
        error:
          "Dapur Twin Kitchen sedang tutup sementara. Silakan coba kembali saat jam operasional.",
      });
    }

    if (zoneError || !zone) {
      return errorResponse(400, {
        code: "VALIDATION_ERROR",
        error: "Zona pengiriman tidak ditemukan atau sedang nonaktif.",
      });
    }

    const variantIds = Array.from(mergedResult.merged.keys());
    const { data: variantRows, error: variantsError } = await supabaseAdmin
      .from("product_variants")
      .select("*")
      .in("id", variantIds)
      .eq("is_active", true);

    if (variantsError || !variantRows) {
      return errorResponse(500, {
        code: "SERVER_ERROR",
        error: "Gagal membaca daftar varian produk.",
      });
    }

    const variantMap = new Map<string, ProductVariantRow>();
    const productIdSet = new Set<string>();
    for (const variantRow of variantRows) {
      variantMap.set(variantRow.id, variantRow);
      productIdSet.add(variantRow.product_id);
    }

    const { data: productRows, error: productsError } = await supabaseAdmin
      .from("products")
      .select("*")
      .in("id", Array.from(productIdSet))
      .eq("is_active", true);

    if (productsError || !productRows) {
      return errorResponse(500, {
        code: "SERVER_ERROR",
        error: "Gagal membaca data produk aktif.",
      });
    }

    const productMap = new Map<string, ProductRow>();
    for (const productRow of productRows) {
      productMap.set(productRow.id, productRow);
    }

    let subtotalAmount = 0;
    let containsSteamed = false;
    const preparedItems: Array<{
      readonly variantId: string;
      readonly productName: string;
      readonly variantLabel: string;
      readonly fulfillmentType: ProductVariantRow["fulfillment_type"];
      readonly unitPrice: number;
      readonly qty: number;
      readonly lineTotal: number;
    }> = [];

    for (const [variantId, qty] of mergedResult.merged.entries()) {
      const variant = variantMap.get(variantId);
      const product = variant ? productMap.get(variant.product_id) : undefined;

      if (!variant || !product) {
        return errorResponse(400, {
          code: "VALIDATION_ERROR",
          error: "Sebagian item di keranjang sudah tidak tersedia di menu.",
        });
      }

      if (variant.status === "sold_out" || variant.stock_qty < qty) {
        return errorResponse(409, {
          code: "OUT_OF_STOCK",
          error: `Maaf, stok ${product.name} (${variant.label}) hanya tersisa ${variant.stock_qty} porsi.`,
        });
      }

      if (variant.fulfillment_type === "steamed") {
        containsSteamed = true;
      }

      const lineTotal = variant.price * qty;
      subtotalAmount += lineTotal;
      preparedItems.push({
        variantId: variant.id,
        productName: product.name,
        variantLabel: variant.label,
        fulfillmentType: variant.fulfillment_type,
        unitPrice: variant.price,
        qty,
        lineTotal,
      });
    }

    if (containsSteamed && !zone.supports_steamed) {
      return errorResponse(400, {
        code: "LOGISTICS_RULE_VIOLATION",
        error:
          "Pesanan yang memuat dimsum Kukus hanya dapat dilayani untuk Ambil di Dapur atau Kurir Lokal Taraju.",
      });
    }

    if (data.payment_method === "cod" && !zone.supports_cod) {
      return errorResponse(400, {
        code: "LOGISTICS_RULE_VIOLATION",
        error:
          "Metode Bayar di Tempat (COD) hanya tersedia untuk zona Ambil di Dapur dan Kurir Lokal Taraju.",
      });
    }

    if (data.payment_method === "midtrans" && !isMidtransConfigured()) {
      return errorResponse(503, {
        code: "MIDTRANS_NOT_CONFIGURED",
        error:
          "Kunci server Midtrans Snap belum dikonfigurasi. Pilih metode COD (area Taraju) atau lengkapi environment Midtrans.",
      });
    }

    const shippingFee = zone.flat_fee;
    const totalAmount = subtotalAmount + shippingFee;

    let insertedOrder: Database["public"]["Tables"]["orders"]["Row"] | null =
      null;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      const candidateCode = generateOrderCode();
      const orderPayload: OrderInsert = {
        order_code: candidateCode,
        idempotency_key: data.idempotency_key,
        customer_name: data.customer.name,
        customer_whatsapp: data.customer.whatsapp,
        shipping_address: data.customer.address,
        kitchen_note: data.customer.kitchen_note,
        shipping_zone_id: zone.id,
        shipping_zone_name: zone.name,
        shipping_fee: shippingFee,
        subtotal_amount: subtotalAmount,
        total_amount: totalAmount,
        payment_method: data.payment_method,
        payment_status: "pending",
        order_status: "new",
      };

      const { data: createdOrder, error: insertOrderError } =
        await supabaseAdmin
          .from("orders")
          .insert(orderPayload)
          .select("*")
          .single();

      if (!insertOrderError && createdOrder) {
        insertedOrder = createdOrder;
        break;
      }

      if (insertOrderError?.code === "23505") {
        const { data: conflictOrder } = await supabaseAdmin
          .from("orders")
          .select(
            "order_code, payment_method, midtrans_snap_token, total_amount",
          )
          .eq("idempotency_key", data.idempotency_key)
          .maybeSingle();

        if (conflictOrder) {
          return NextResponse.json(
            {
              order_code: conflictOrder.order_code,
              payment_method: conflictOrder.payment_method,
              snap_token: conflictOrder.midtrans_snap_token,
              total_amount: conflictOrder.total_amount,
            },
            { status: 200 },
          );
        }
        continue;
      }

      return errorResponse(500, {
        code: "SERVER_ERROR",
        error: "Gagal menyimpan data pesanan baru.",
      });
    }

    if (!insertedOrder) {
      return errorResponse(500, {
        code: "SERVER_ERROR",
        error: "Gagal membuat kode pesanan unik. Silakan coba lagi.",
      });
    }

    const orderItemPayloads: OrderItemInsert[] = preparedItems.map((item) => ({
      order_id: insertedOrder.id,
      variant_id: item.variantId,
      product_name_snapshot: item.productName,
      variant_label_snapshot: item.variantLabel,
      fulfillment_type_snapshot: item.fulfillmentType,
      unit_price_snapshot: item.unitPrice,
      qty: item.qty,
      line_total: item.lineTotal,
    }));

    const { error: insertItemsError } = await supabaseAdmin
      .from("order_items")
      .insert(orderItemPayloads);

    if (insertItemsError) {
      await supabaseAdmin
        .from("orders")
        .update({ order_status: "cancelled", payment_status: "failed" })
        .eq("id", insertedOrder.id);

      return errorResponse(500, {
        code: "SERVER_ERROR",
        error: "Gagal menyimpan rincian item pesanan.",
      });
    }

    if (data.payment_method === "cod") {
      const { data: deducted, error: rpcError } = await supabaseAdmin.rpc(
        "deduct_order_stock",
        { p_order_id: insertedOrder.id },
      );

      if (rpcError || !deducted) {
        await supabaseAdmin
          .from("orders")
          .update({ order_status: "cancelled", payment_status: "failed" })
          .eq("id", insertedOrder.id);

        return errorResponse(409, {
          code: "OUT_OF_STOCK",
          error:
            "Sebagian stok menu baru saja habis saat pesanan diproses. Silakan muat ulang menu.",
        });
      }

      return NextResponse.json(
        {
          order_code: insertedOrder.order_code,
          payment_method: "cod",
          snap_token: null,
          total_amount: totalAmount,
        },
        { status: 201 },
      );
    }

    const finishUrl = `${request.nextUrl.origin}/order/${insertedOrder.order_code}`;

    try {
      const snap = await createMidtransSnapTransaction({
        orderCode: insertedOrder.order_code,
        grossAmount: totalAmount,
        shippingZoneName: zone.name,
        shippingFee,
        customerName: data.customer.name,
        customerWhatsapp: data.customer.whatsapp,
        shippingAddress: data.customer.address,
        finishUrl,
        items: preparedItems.map((item) => ({
          id: item.variantId,
          name: `${item.productName} (${item.variantLabel})`,
          price: item.unitPrice,
          quantity: item.qty,
        })),
      });

      await supabaseAdmin
        .from("orders")
        .update({ midtrans_snap_token: snap.token })
        .eq("id", insertedOrder.id);

      return NextResponse.json(
        {
          order_code: insertedOrder.order_code,
          payment_method: "midtrans",
          snap_token: snap.token,
          ...(snap.redirectUrl ? { redirect_url: snap.redirectUrl } : {}),
          total_amount: totalAmount,
        },
        { status: 201 },
      );
    } catch {
      await supabaseAdmin
        .from("orders")
        .update({ order_status: "cancelled", payment_status: "failed" })
        .eq("id", insertedOrder.id);

      return errorResponse(502, {
        code: "SERVER_ERROR",
        error:
          "Gagal terhubung ke gateway pembayaran Midtrans. Silakan coba sesaat lagi atau gunakan COD untuk area Taraju.",
      });
    }
  } catch {
    return errorResponse(500, {
      code: "SERVER_ERROR",
      error: "Terjadi kesalahan internal saat memproses pesanan.",
    });
  }
}
