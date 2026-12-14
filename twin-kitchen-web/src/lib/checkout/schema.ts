import { z } from "zod";
import type { PaymentMethod } from "@/types/database.types";

export const ORDER_CODE_REGEX = /^TK-\d{4}-[A-Z0-9]{4,8}$/;
export const INDONESIAN_WHATSAPP_REGEX = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;

export const checkoutItemSchema = z.object({
  variant_id: z.string().trim().min(1, "Varian produk wajib dipilih."),
  qty: z
    .number()
    .int("Jumlah porsi harus berupa bilangan bulat.")
    .min(1, "Minimal 1 porsi per item.")
    .max(50, "Maksimal 50 porsi per varian dalam satu pesanan."),
});

export const checkoutCustomerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama penerima minimal 2 karakter.")
    .max(100, "Nama penerima maksimal 100 karakter."),
  whatsapp: z
    .string()
    .trim()
    .regex(
      INDONESIAN_WHATSAPP_REGEX,
      "Masukkan nomor WhatsApp Indonesia aktif (contoh: 081234567890).",
    ),
  address: z
    .string()
    .trim()
    .min(5, "Alamat lengkap atau patokan pengambilan minimal 5 karakter.")
    .max(300, "Alamat maksimal 300 karakter."),
  kitchen_note: z
    .string()
    .trim()
    .max(300, "Catatan dapur maksimal 300 karakter.")
    .optional()
    .default(""),
});

export const checkoutRequestSchema = z.object({
  idempotency_key: z.string().uuid("Kunci idempotensi pesanan tidak valid."),
  items: z
    .array(checkoutItemSchema)
    .min(1, "Keranjang tidak boleh kosong.")
    .max(30, "Maksimal 30 baris item dalam satu pesanan."),
  customer: checkoutCustomerSchema,
  shipping_zone_id: z.string().trim().min(1, "Pilih zona pengiriman."),
  payment_method: z.enum(["midtrans", "cod"], {
    error: "Pilih metode pembayaran yang valid.",
  }),
});

export const midtransWebhookSchema = z.object({
  order_id: z.string().trim().min(1),
  status_code: z.string().trim().min(1),
  gross_amount: z.union([z.string(), z.number()]).transform((val) => String(val)),
  signature_key: z.string().trim().min(1),
  transaction_status: z.string().trim().min(1),
  fraud_status: z.string().trim().optional(),
  transaction_id: z.string().trim().optional(),
});

export type CheckoutRequestInput = z.infer<typeof checkoutRequestSchema>;
export type MidtransWebhookPayload = z.infer<typeof midtransWebhookSchema>;

export interface CheckoutShippingZone {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string;
  readonly flatFee: number;
  readonly supportsSteamed: boolean;
  readonly supportsCod: boolean;
}

export interface CheckoutApiSuccess {
  readonly order_code: string;
  readonly payment_method: PaymentMethod;
  readonly snap_token: string | null;
  readonly redirect_url?: string;
  readonly total_amount: number;
}

export interface CheckoutApiError {
  readonly error: string;
  readonly code?:
    | "VALIDATION_ERROR"
    | "STORE_CLOSED"
    | "LOGISTICS_RULE_VIOLATION"
    | "OUT_OF_STOCK"
    | "BACKEND_NOT_CONFIGURED"
    | "MIDTRANS_NOT_CONFIGURED"
    | "SERVER_ERROR";
  readonly field_errors?: Record<string, string>;
  readonly whatsapp_fallback_message?: string;
}
