"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  getAdminSession,
  hasAdminRole,
  isSupabaseAuthEnabled,
} from "@/lib/admin/auth";
import type { AdminActionResult } from "@/lib/admin/types";
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus, VariantStatus } from "@/types/database.types";

const updateVariantStockSchema = z.object({
  variantId: z.string().trim().min(1),
  stockQty: z.number().int().min(0).max(999),
  status: z.enum(["available", "sold_out", "preorder"]),
});

const updateOrderStatusSchema = z.object({
  orderId: z.string().trim().min(1),
  orderCode: z.string().trim().min(1),
  orderStatus: z.enum([
    "new",
    "steaming",
    "delivering",
    "completed",
    "cancelled",
  ]),
});

const updateStoreAndShippingSchema = z.object({
  whatsappNumber: z
    .string()
    .trim()
    .regex(
      /^[0-9]{10,15}$/,
      "Nomor WhatsApp harus berisi 10–15 digit angka (contoh: 6281234567890).",
    ),
  operationalHours: z
    .string()
    .trim()
    .min(3, "Jam operasional minimal 3 karakter.")
    .max(120, "Jam operasional maksimal 120 karakter."),
  pickupAddress: z
    .string()
    .trim()
    .min(5, "Alamat pick-up minimal 5 karakter.")
    .max(240, "Alamat pick-up maksimal 240 karakter."),
  frozenBatchSchedule: z
    .string()
    .trim()
    .min(3, "Jadwal batch frozen minimal 3 karakter.")
    .max(200, "Jadwal batch frozen maksimal 200 karakter."),
  zoneFees: z.array(
    z.object({
      id: z.string().trim().min(1),
      flatFee: z
        .number()
        .int("Tarif ongkir harus bilangan bulat.")
        .min(0, "Ongkir tidak boleh negatif.")
        .max(500000, "Tarif ongkir terlalu tinggi."),
    }),
  ),
});

const signInSchema = z.object({
  email: z.string().trim().email("Masukkan alamat email yang valid."),
  password: z.string().min(6, "Kata sandi minimal 6 karakter."),
});

export async function toggleStoreOpenAction(
  nextIsOpen: boolean,
): Promise<AdminActionResult> {
  if (typeof nextIsOpen !== "boolean") {
    return { ok: false, error: "Nilai status toko tidak valid." };
  }

  const session = await getAdminSession();
  if (!session) {
    return { ok: false, error: "Sesi admin tidak valid atau sudah berakhir." };
  }

  if (session.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: nextIsOpen
        ? "Pratinjau: Toko ditandai Buka & menerima pesanan."
        : "Pratinjau: Toko ditandai Tutup Sementara.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("store_settings")
    .update({ is_open: nextIsOpen })
    .eq("id", 1);

  if (error) {
    return { ok: false, error: "Gagal mengubah status operasional toko." };
  }

  revalidatePath("/");
  revalidatePath("/checkout");
  revalidatePath("/kontak");
  revalidatePath("/admin");

  return {
    ok: true,
    mode: "live",
    message: nextIsOpen
      ? "Toko dibuka. Checkout pelanggan kembali aktif."
      : "Toko ditutup sementara. Checkout pelanggan terkunci.",
  };
}

export async function updateVariantStockAction(input: {
  readonly variantId: string;
  readonly stockQty: number;
  readonly status: VariantStatus;
}): Promise<AdminActionResult> {
  const parsed = updateVariantStockSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data stok tidak valid.",
    };
  }

  const session = await getAdminSession();
  if (!session) {
    return { ok: false, error: "Sesi admin tidak valid atau sudah berakhir." };
  }

  if (session.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: "Pratinjau: Stok & status varian diperbarui di tampilan lokal.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("product_variants")
    .update({
      stock_qty: parsed.data.stockQty,
      status: parsed.data.status,
    })
    .eq("id", parsed.data.variantId);

  if (error) {
    return { ok: false, error: "Gagal memperbarui stok varian di database." };
  }

  revalidatePath("/");
  revalidatePath("/menu");
  revalidatePath("/admin");

  return {
    ok: true,
    mode: "live",
    message: "Stok & status varian berhasil disimpan.",
  };
}

export async function updateOrderStatusAction(input: {
  readonly orderId: string;
  readonly orderCode: string;
  readonly orderStatus: OrderStatus;
}): Promise<AdminActionResult> {
  const parsed = updateOrderStatusSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ?? "Status pesanan tidak dikenali.",
    };
  }

  const session = await getAdminSession();
  if (!session) {
    return { ok: false, error: "Sesi admin tidak valid atau sudah berakhir." };
  }

  if (session.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: `Pratinjau: Status ${parsed.data.orderCode} diperbarui di tampilan lokal.`,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("orders")
    .update({ order_status: parsed.data.orderStatus })
    .eq("id", parsed.data.orderId);

  if (error) {
    return { ok: false, error: "Gagal memperbarui status pesanan." };
  }

  revalidatePath("/admin");
  revalidatePath(`/order/${parsed.data.orderCode}`);

  return {
    ok: true,
    mode: "live",
    message: `Status pesanan ${parsed.data.orderCode} diperbarui.`,
  };
}

export async function updateStoreAndShippingAction(input: {
  readonly whatsappNumber: string;
  readonly operationalHours: string;
  readonly pickupAddress: string;
  readonly frozenBatchSchedule: string;
  readonly zoneFees: readonly { readonly id: string; readonly flatFee: number }[];
}): Promise<AdminActionResult> {
  const parsed = updateStoreAndShippingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Periksa kembali isian pengaturan toko.",
    };
  }

  const session = await getAdminSession();
  if (!session) {
    return { ok: false, error: "Sesi admin tidak valid atau sudah berakhir." };
  }

  if (session.mode === "preview") {
    return {
      ok: true,
      mode: "preview",
      message: "Pratinjau: Pengaturan toko & tarif ongkir diperbarui lokal.",
    };
  }

  const supabase = await createClient();
  const { error: settingsError } = await supabase
    .from("store_settings")
    .update({
      whatsapp_number: parsed.data.whatsappNumber,
      operational_hours: parsed.data.operationalHours,
      pickup_address: parsed.data.pickupAddress,
      frozen_batch_schedule: parsed.data.frozenBatchSchedule,
    })
    .eq("id", 1);

  if (settingsError) {
    return { ok: false, error: "Gagal menyimpan pengaturan toko." };
  }

  for (const zone of parsed.data.zoneFees) {
    const { error: zoneError } = await supabase
      .from("shipping_zones")
      .update({ flat_fee: zone.flatFee })
      .eq("id", zone.id);

    if (zoneError) {
      return { ok: false, error: "Sebagian tarif zona gagal diperbarui." };
    }
  }

  revalidatePath("/");
  revalidatePath("/checkout");
  revalidatePath("/kontak");
  revalidatePath("/admin");

  return {
    ok: true,
    mode: "live",
    message: "Pengaturan toko & tarif zona Taraju berhasil disimpan.",
  };
}

export async function signInAdminAction(input: {
  readonly email: string;
  readonly password: string;
}): Promise<{ readonly ok: true } | { readonly ok: false; readonly error: string }> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Email atau sandi tidak valid.",
    };
  }

  if (!isSupabaseAuthEnabled()) {
    return {
      ok: false,
      error:
        "Supabase Auth belum dikonfigurasi di .env.local. Anda tetap dapat masuk lewat Mode Pratinjau.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      error: "Email atau kata sandi admin salah.",
    };
  }

  if (!hasAdminRole(data.user.app_metadata)) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: "Akun ini tidak terdaftar sebagai admin Twin Kitchen.",
    };
  }

  return { ok: true };
}

export async function signOutAdminAction(): Promise<void> {
  if (isSupabaseAuthEnabled()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
