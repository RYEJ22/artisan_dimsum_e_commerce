"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ORDER_CODE_REGEX } from "@/lib/checkout/schema";
import type {
  SubmitReviewActionState,
  SubmitReviewFieldErrors,
} from "@/lib/reviews/types";
import { createAdminClient } from "@/lib/supabase/admin";
import { readOptionalSupabasePublicEnv } from "@/lib/supabase/env";

const reviewPayloadSchema = z.object({
  productId: z
    .string()
    .trim()
    .min(1, "Pilih menu dimsum yang ingin Anda beri rating."),
  customerName: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(60, "Nama maksimal 60 karakter."),
  orderCode: z
    .string()
    .trim()
    .transform((val) => val.toUpperCase())
    .refine(
      (val) => val.length === 0 || ORDER_CODE_REGEX.test(val),
      "Format kode pesanan tidak valid (contoh: TK-2026-AB12).",
    ),
  rating: z.coerce
    .number()
    .int("Rating harus bilangan bulat.")
    .min(1, "Pilih minimal 1 bintang.")
    .max(5, "Maksimal rating 5 bintang."),
  comment: z
    .string()
    .trim()
    .min(10, "Ceritakan pengalaman rasa minimal 10 karakter.")
    .max(500, "Ulasan maksimal 500 karakter."),
  tasteMetric1Label: z.string().trim().min(2).max(40),
  tasteMetric1Score: z.coerce.number().int().min(1).max(5),
  tasteMetric2Label: z.string().trim().min(2).max(40),
  tasteMetric2Score: z.coerce.number().int().min(1).max(5),
});

function readFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function submitReviewAction(
  _prevState: SubmitReviewActionState,
  formData: FormData,
): Promise<SubmitReviewActionState> {
  // Hidden honeypot check against automated spam submissions
  const honeypot = readFormString(formData, "company_website").trim();
  if (honeypot.length > 0) {
    return {
      status: "success",
      message:
        "Terima kasih! Ulasan Anda sudah diterima dan menunggu moderasi.",
    };
  }

  const parsed = reviewPayloadSchema.safeParse({
    productId: readFormString(formData, "productId"),
    customerName: readFormString(formData, "customerName"),
    orderCode: readFormString(formData, "orderCode"),
    rating: readFormString(formData, "rating"),
    comment: readFormString(formData, "comment"),
    tasteMetric1Label:
      readFormString(formData, "tasteMetric1Label") || "Tekstur & Isian",
    tasteMetric1Score: readFormString(formData, "tasteMetric1Score") || "5",
    tasteMetric2Label:
      readFormString(formData, "tasteMetric2Label") || "Rasa & Aroma",
    tasteMetric2Score: readFormString(formData, "tasteMetric2Score") || "5",
  });

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !(key in errors)) {
        errors[key] = issue.message;
      }
    }

    const fieldErrors: SubmitReviewFieldErrors = {
      ...(errors.productId ? { productId: errors.productId } : {}),
      ...(errors.customerName ? { customerName: errors.customerName } : {}),
      ...(errors.orderCode ? { orderCode: errors.orderCode } : {}),
      ...(errors.rating ? { rating: errors.rating } : {}),
      ...(errors.comment ? { comment: errors.comment } : {}),
      ...(errors.tasteMetric1Score
        ? { tasteMetric1Score: errors.tasteMetric1Score }
        : {}),
      ...(errors.tasteMetric2Score
        ? { tasteMetric2Score: errors.tasteMetric2Score }
        : {}),
    };

    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Periksa kembali isian formulir ulasan Anda.",
      ...(Object.keys(fieldErrors).length > 0 ? { fieldErrors } : {}),
    };
  }

  const publicEnv = readOptionalSupabasePublicEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!publicEnv || !serviceRoleKey) {
    return {
      status: "error",
      message:
        "Database ulasan Supabase belum terhubung. Ulasan baru dapat dikirim setelah koneksi Supabase aktif.",
    };
  }

  const data = parsed.data;
  const supabaseAdmin = createAdminClient();

  try {
    const { data: product, error: productError } = await supabaseAdmin
      .from("products")
      .select("id")
      .eq("id", data.productId)
      .eq("is_active", true)
      .maybeSingle();

    if (productError || !product) {
      return {
        status: "error",
        message: "Menu yang dipilih tidak valid atau sudah tidak tersedia.",
        fieldErrors: { productId: "Pilih menu yang tersedia." },
      };
    }

    let isVerifiedBuyer = false;
    if (data.orderCode.length > 0) {
      const { data: paidOrder } = await supabaseAdmin
        .from("orders")
        .select("id")
        .eq("order_code", data.orderCode)
        .eq("payment_status", "paid")
        .maybeSingle();

      isVerifiedBuyer = Boolean(paidOrder);
    }

    // Force status = 'pending' and server-verified buyer flag regardless of client input
    const { error: insertError } = await supabaseAdmin
      .from("product_reviews")
      .insert({
        product_id: product.id,
        order_code: data.orderCode.length > 0 ? data.orderCode : null,
        customer_name: data.customerName,
        rating: data.rating,
        comment: data.comment,
        taste_metric_1_label: data.tasteMetric1Label,
        taste_metric_1_score: data.tasteMetric1Score,
        taste_metric_2_label: data.tasteMetric2Label,
        taste_metric_2_score: data.tasteMetric2Score,
        is_verified_buyer: isVerifiedBuyer,
        status: "pending",
      });

    if (insertError) {
      return {
        status: "error",
        message: "Gagal menyimpan ulasan ke server. Silakan coba sesaat lagi.",
      };
    }

    revalidatePath("/");

    return {
      status: "success",
      message: isVerifiedBuyer
        ? "Terima kasih! Ulasan Pembeli Terverifikasi Anda sudah diterima dan akan tampil setelah disetujui admin."
        : "Terima kasih! Ulasan Anda sudah diterima dan sedang menunggu moderasi admin dapur.",
    };
  } catch {
    return {
      status: "error",
      message: "Terjadi kendala saat mengirim ulasan. Silakan coba lagi.",
    };
  }
}
