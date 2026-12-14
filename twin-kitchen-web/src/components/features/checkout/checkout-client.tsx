"use client";

import {
  useRef,
  useState,
  type FormEvent,
  type ReactElement,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CreditCard,
  ExternalLink,
  Flame,
  Lock,
  MessageCircle,
  ShoppingBag,
  Snowflake,
  Truck,
  Wallet,
} from "lucide-react";
import { useCart } from "@/components/features/cart/cart-provider";
import { FULFILLMENT_TYPES } from "@/components/features/cart/cart-state";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import type {
  CheckoutApiError,
  CheckoutApiSuccess,
  CheckoutShippingZone,
} from "@/lib/checkout/schema";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/format";
import type { PaymentMethod } from "@/types/database.types";

interface MidtransSnapCallbacks {
  readonly onSuccess?: () => void;
  readonly onPending?: () => void;
  readonly onError?: () => void;
  readonly onClose?: () => void;
}

declare global {
  interface Window {
    snap?: {
      pay: (token: string, callbacks: MidtransSnapCallbacks) => void;
    };
  }
}

export interface CheckoutClientProps {
  readonly zones: readonly CheckoutShippingZone[];
  readonly storeIsOpen: boolean;
  readonly storeWhatsappNumber: string;
  readonly pickupAddress: string;
  readonly operationalHours: string;
  readonly isSampleData: boolean;
  readonly midtransClientKey: string | null;
  readonly midtransIsProduction: boolean;
}

interface FieldErrors {
  readonly name?: string;
  readonly whatsapp?: string;
  readonly address?: string;
  readonly kitchen_note?: string;
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseCheckoutSuccess(value: unknown): CheckoutApiSuccess | null {
  if (!isObjectRecord(value)) {
    return null;
  }
  const orderCode = value.order_code;
  const paymentMethod = value.payment_method;
  const snapToken = value.snap_token;
  const totalAmount = value.total_amount;
  const redirectUrl = value.redirect_url;

  if (
    typeof orderCode !== "string" ||
    (paymentMethod !== "midtrans" && paymentMethod !== "cod") ||
    (snapToken !== null && typeof snapToken !== "string") ||
    typeof totalAmount !== "number"
  ) {
    return null;
  }

  return {
    order_code: orderCode,
    payment_method: paymentMethod,
    snap_token: snapToken,
    total_amount: totalAmount,
    ...(typeof redirectUrl === "string" ? { redirect_url: redirectUrl } : {}),
  };
}

function parseCheckoutError(value: unknown): CheckoutApiError | null {
  if (!isObjectRecord(value) || typeof value.error !== "string") {
    return null;
  }

  const fieldErrors: Record<string, string> = {};
  if (isObjectRecord(value.field_errors)) {
    for (const [key, msg] of Object.entries(value.field_errors)) {
      if (typeof msg === "string") {
        fieldErrors[key] = msg;
      }
    }
  }

  const code = value.code;
  const validCode =
    code === "VALIDATION_ERROR" ||
    code === "STORE_CLOSED" ||
    code === "LOGISTICS_RULE_VIOLATION" ||
    code === "OUT_OF_STOCK" ||
    code === "BACKEND_NOT_CONFIGURED" ||
    code === "MIDTRANS_NOT_CONFIGURED" ||
    code === "SERVER_ERROR"
      ? code
      : undefined;

  return {
    error: value.error,
    ...(validCode ? { code: validCode } : {}),
    ...(Object.keys(fieldErrors).length > 0 ? { field_errors: fieldErrors } : {}),
    ...(typeof value.whatsapp_fallback_message === "string"
      ? { whatsapp_fallback_message: value.whatsapp_fallback_message }
      : {}),
  };
}

function loadMidtransSnapScript(
  clientKey: string,
  isProduction: boolean,
): Promise<boolean> {
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }
  if (window.snap) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-midtrans-snap="true"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.snap)), {
        once: true,
      });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = isProduction
      ? "https://app.midtrans.com/snap/snap.js"
      : "https://app.sandbox.midtrans.com/snap/snap.js";
    script.setAttribute("data-client-key", clientKey);
    script.setAttribute("data-midtrans-snap", "true");
    script.async = true;
    script.onload = () => resolve(Boolean(window.snap));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

export function CheckoutClient({
  zones,
  storeIsOpen,
  storeWhatsappNumber,
  pickupAddress,
  operationalHours,
  isSampleData,
  midtransClientKey,
  midtransIsProduction,
}: CheckoutClientProps): ReactElement {
  const router = useRouter();
  const { items, subtotal, containsSteamed, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerWhatsapp, setCustomerWhatsapp] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [kitchenNote, setKitchenNote] = useState("");
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    zones[0]?.id ?? "",
  );
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("midtrans");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [whatsappFallbackUrl, setWhatsappFallbackUrl] = useState<string | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const idempotencyRef = useRef<{
    readonly signature: string;
    readonly key: string;
  } | null>(null);

  function isZoneAllowed(zone: CheckoutShippingZone): boolean {
    return !containsSteamed || zone.supportsSteamed;
  }

  const effectiveZone =
    zones.find((zone) => zone.id === selectedZoneId && isZoneAllowed(zone)) ??
    zones.find(isZoneAllowed) ??
    zones[0];

  const effectivePaymentMethod: PaymentMethod =
    effectiveZone && !effectiveZone.supportsCod && paymentMethod === "cod"
      ? "midtrans"
      : paymentMethod;

  const shippingFee = effectiveZone?.flatFee ?? 0;
  const grandTotal = subtotal + shippingFee;

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!storeIsOpen || !effectiveZone || items.length === 0) {
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    setWhatsappFallbackUrl(null);
    setIsSubmitting(true);

    const cartSignature = `${items
      .map((item) => `${item.variantId}:${item.qty}`)
      .join("|")}::${effectiveZone.id}::${effectivePaymentMethod}`;

    if (
      !idempotencyRef.current ||
      idempotencyRef.current.signature !== cartSignature
    ) {
      idempotencyRef.current = {
        signature: cartSignature,
        key: crypto.randomUUID(),
      };
    }

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotency_key: idempotencyRef.current.key,
          items: items.map((item) => ({
            variant_id: item.variantId,
            qty: item.qty,
          })),
          customer: {
            name: customerName,
            whatsapp: customerWhatsapp,
            address: shippingAddress,
            kitchen_note: kitchenNote,
          },
          shipping_zone_id: effectiveZone.id,
          payment_method: effectivePaymentMethod,
        }),
      });

      const rawBody: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const parsedError = parseCheckoutError(rawBody);
        if (parsedError?.field_errors) {
          setFieldErrors({
            ...(parsedError.field_errors["customer.name"]
              ? { name: parsedError.field_errors["customer.name"] }
              : {}),
            ...(parsedError.field_errors["customer.whatsapp"]
              ? { whatsapp: parsedError.field_errors["customer.whatsapp"] }
              : {}),
            ...(parsedError.field_errors["customer.address"]
              ? { address: parsedError.field_errors["customer.address"] }
              : {}),
            ...(parsedError.field_errors["customer.kitchen_note"]
              ? {
                  kitchen_note:
                    parsedError.field_errors["customer.kitchen_note"],
                }
              : {}),
          });
        }

        if (parsedError?.whatsapp_fallback_message) {
          setWhatsappFallbackUrl(
            buildWhatsAppUrl(
              storeWhatsappNumber,
              parsedError.whatsapp_fallback_message,
            ),
          );
        }

        setSubmitError(
          parsedError?.error ??
            "Pesanan belum dapat diproses. Silakan periksa kembali isian Anda.",
        );
        return;
      }

      const success = parseCheckoutSuccess(rawBody);
      if (!success) {
        setSubmitError("Respons server checkout tidak lengkap. Silakan coba lagi.");
        return;
      }

      if (success.payment_method === "cod") {
        clearCart();
        idempotencyRef.current = null;
        router.push(`/order/${success.order_code}`);
        return;
      }

      if (success.snap_token && midtransClientKey) {
        const loaded = await loadMidtransSnapScript(
          midtransClientKey,
          midtransIsProduction,
        );
        if (loaded && window.snap) {
          window.snap.pay(success.snap_token, {
            onSuccess: () => {
              clearCart();
              idempotencyRef.current = null;
              router.push(`/order/${success.order_code}`);
            },
            onPending: () => {
              clearCart();
              idempotencyRef.current = null;
              router.push(`/order/${success.order_code}`);
            },
            onError: () => {
              router.push(`/order/${success.order_code}`);
            },
            onClose: () => {
              router.push(`/order/${success.order_code}`);
            },
          });
          return;
        }
      }

      if (success.redirect_url) {
        clearCart();
        idempotencyRef.current = null;
        window.location.href = success.redirect_url;
        return;
      }

      clearCart();
      idempotencyRef.current = null;
      router.push(`/order/${success.order_code}`);
    } catch {
      setSubmitError(
        "Koneksi ke server checkout gagal. Periksa internet Anda lalu coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 md:px-6 md:py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/#menu"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Menu</span>
        </Link>

        {isSampleData ? (
          <Badge variant="sample">Data Sampel Pratinjau</Badge>
        ) : null}
      </div>

      <header className="mb-8 flex flex-col gap-2 border-b border-border pb-6">
        <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
          Lengkapi Data Pengiriman
        </h1>
        <p className="max-w-2xl text-sm leading-6 text-ink-muted sm:text-base">
          Aturan pengantaran Taraju otomatis menyesuaikan isi keranjang Anda. Pembayaran online didukung oleh Midtrans Snap (QRIS, VA, E-Wallet) dan COD khusus area lokal Kecamatan Taraju.
        </p>
      </header>

      {!storeIsOpen ? (
        <div
          role="alert"
          className="mb-8 flex items-start gap-3 rounded-[20px] border-[1.5px] border-danger bg-danger-container p-5 text-sm leading-6 text-on-danger-container"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div className="flex flex-col gap-1">
            <p className="font-display text-base font-semibold">
              Dapur Twin Kitchen Sedang Tutup Sementara
            </p>
            <p>
              Checkout dinonaktifkan sementara di luar jam produksi ({operationalHours}). Anda masih dapat menghubungi kami lewat WhatsApp di halaman{" "}
              <Link href="/kontak" className="font-semibold underline">
                Kontak
              </Link>
              .
            </p>
          </div>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-[24px] bg-surface-alt/75 ink-outline p-10 text-center">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-ink bg-surface text-ink-muted">
            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl font-bold text-ink">
            Keranjang Belanja Masih Kosong
          </h2>
          <p className="max-w-md text-sm leading-6 text-ink-muted">
            Pilih dimsum kukus hangat atau kemasan frozen vakum terlebih dahulu sebelum melanjutkan proses checkout.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <ButtonLink href="/#menu" variant="primary" size="lg">
              Lihat Daftar Menu
            </ButtonLink>
            {isSampleData ? (
              <ButtonLink href="/order/TK-2026-DEMO" variant="secondary" size="lg">
                Lihat Contoh Status Pesanan
              </ButtonLink>
            ) : null}
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
        >
          <div className="flex flex-col gap-6 lg:col-span-7">
            {/* 1. Alamat Penerima */}
            <section className="flex flex-col gap-4 rounded-[24px] bg-surface-alt/75 ink-outline p-6">
              <h2 className="font-display text-xl font-bold text-ink">
                1. Alamat &amp; Penerima
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="checkout-name"
                    className="text-sm font-semibold text-ink"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="checkout-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Contoh: Teh Rina"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={
                      fieldErrors.name ? "checkout-name-error" : undefined
                    }
                    className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                  />
                  {fieldErrors.name ? (
                    <p
                      id="checkout-name-error"
                      className="text-xs font-medium text-danger"
                    >
                      {fieldErrors.name}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="checkout-whatsapp"
                    className="text-sm font-semibold text-ink"
                  >
                    Nomor WhatsApp Aktif
                  </label>
                  <input
                    id="checkout-whatsapp"
                    name="whatsapp"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="081234567890"
                    value={customerWhatsapp}
                    onChange={(event) => setCustomerWhatsapp(event.target.value)}
                    aria-invalid={Boolean(fieldErrors.whatsapp)}
                    aria-describedby={
                      fieldErrors.whatsapp
                        ? "checkout-whatsapp-error"
                        : undefined
                    }
                    className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm tabular-nums text-ink placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                  />
                  {fieldErrors.whatsapp ? (
                    <p
                      id="checkout-whatsapp-error"
                      className="text-xs font-medium text-danger"
                    >
                      {fieldErrors.whatsapp}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="checkout-address"
                  className="text-sm font-semibold text-ink"
                >
                  {effectiveZone?.code === "taraju_pickup"
                    ? "Perkiraan Jam Ambil & Catatan Lokasi"
                    : "Alamat Lengkap & Patokan"}
                </label>
                <textarea
                  id="checkout-address"
                  name="address"
                  rows={3}
                  placeholder={
                    effectiveZone?.code === "taraju_pickup"
                      ? `Ambil di ${pickupAddress} (tuliskan jam ambil yang diinginkan, misal pukul 16.00 WIB)`
                      : "Contoh: Kp. Taraju Tengah RT 02/04, Kec. Taraju, Kab. Tasikmalaya (dekat Masjid Jami)"
                  }
                  value={shippingAddress}
                  onChange={(event) => setShippingAddress(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.address)}
                  aria-describedby={
                    fieldErrors.address ? "checkout-address-error" : undefined
                  }
                  className="w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm leading-6 text-ink placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                />
                {fieldErrors.address ? (
                  <p
                    id="checkout-address-error"
                    className="text-xs font-medium text-danger"
                  >
                    {fieldErrors.address}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="checkout-note"
                  className="text-sm font-semibold text-ink"
                >
                  Catatan untuk Dapur (Opsional)
                </label>
                <input
                  id="checkout-note"
                  name="kitchen_note"
                  type="text"
                  placeholder="Contoh: Chili oil dipisah, kukus hangat pas mau dikirim"
                  value={kitchenNote}
                  onChange={(event) => setKitchenNote(event.target.value)}
                  className="min-h-11 w-full rounded-[12px] border-[1.5px] border-ink bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                />
              </div>
            </section>

            {/* 2. Zona Pengiriman Taraju */}
            <section className="flex flex-col gap-4 rounded-[24px] bg-surface-alt/75 ink-outline p-6">
              <div className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-accent" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-ink">
                  2. Zona Pengiriman Taraju
                </h2>
              </div>

              {containsSteamed ? (
                <div className="rounded-[14px] border border-ink bg-warning-container p-3.5 text-xs leading-5 text-on-warning-container">
                  <strong className="font-semibold">
                    Keranjang memuat Dimsum Kukus:
                  </strong>{" "}
                  Pengiriman luar kecamatan/kota otomatis dikunci agar kualitas dimsum tetap hangat. Hapus item kukus jika ingin mengirim kemasan frozen ke luar kota.
                </div>
              ) : null}

              <div
                role="radiogroup"
                aria-label="Zona pengiriman Twin Kitchen"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {zones.map((zone) => {
                  const allowed = isZoneAllowed(zone);
                  const isSelected = effectiveZone?.id === zone.id;

                  return (
                    <button
                      key={zone.id}
                      type="button"
                      disabled={!allowed}
                      aria-pressed={isSelected}
                      onClick={() => setSelectedZoneId(zone.id)}
                      className={`flex min-h-11 flex-col items-start justify-between gap-2 rounded-[16px] p-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                        !allowed
                          ? "cursor-not-allowed border border-border bg-surface-low text-ink-muted opacity-60"
                          : isSelected
                            ? "bg-ink text-surface ink-outline"
                            : "border-[1.5px] border-ink bg-surface text-ink hover:bg-surface-low"
                      }`}
                    >
                      <div className="flex w-full items-start justify-between gap-2">
                        <span className="font-display text-base font-semibold leading-snug">
                          {zone.name}
                        </span>
                        <span
                          className={`shrink-0 text-sm font-bold tabular-nums ${
                            isSelected ? "text-warning" : "text-ink"
                          }`}
                        >
                          {zone.flatFee === 0
                            ? "Gratis"
                            : formatRupiah(zone.flatFee)}
                        </span>
                      </div>

                      <p
                        className={`text-xs leading-5 ${
                          isSelected ? "text-surface-alt" : "text-ink-muted"
                        }`}
                      >
                        {zone.description}
                      </p>

                      {!allowed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-danger">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          Khusus varian Frozen
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 3. Metode Pembayaran */}
            <section className="flex flex-col gap-4 rounded-[24px] bg-surface-alt/75 ink-outline p-6">
              <div className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-accent" aria-hidden="true" />
                <h2 className="font-display text-xl font-bold text-ink">
                  3. Metode Pembayaran
                </h2>
              </div>

              <div
                role="radiogroup"
                aria-label="Metode pembayaran"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                <button
                  type="button"
                  aria-pressed={effectivePaymentMethod === "midtrans"}
                  onClick={() => setPaymentMethod("midtrans")}
                  className={`flex min-h-11 flex-col items-start gap-1.5 rounded-[16px] p-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                    effectivePaymentMethod === "midtrans"
                      ? "bg-ink text-surface ink-outline"
                      : "border-[1.5px] border-ink bg-surface text-ink hover:bg-surface-low"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    <span className="font-display text-base font-semibold">
                      Midtrans Snap
                    </span>
                  </div>
                  <p
                    className={`text-xs leading-5 ${
                      effectivePaymentMethod === "midtrans"
                        ? "text-surface-alt"
                        : "text-ink-muted"
                    }`}
                  >
                    Bayar praktis via QRIS, Virtual Account Bank, GoPay, atau ShopeePay.
                  </p>
                </button>

                <button
                  type="button"
                  disabled={!effectiveZone?.supportsCod}
                  aria-pressed={effectivePaymentMethod === "cod"}
                  onClick={() => setPaymentMethod("cod")}
                  className={`flex min-h-11 flex-col items-start gap-1.5 rounded-[16px] p-4 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                    !effectiveZone?.supportsCod
                      ? "cursor-not-allowed border border-border bg-surface-low text-ink-muted opacity-60"
                      : effectivePaymentMethod === "cod"
                        ? "bg-ink text-surface ink-outline"
                        : "border-[1.5px] border-ink bg-surface text-ink hover:bg-surface-low"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4" aria-hidden="true" />
                    <span className="font-display text-base font-semibold">
                      Bayar di Tempat (COD)
                    </span>
                  </div>
                  <p
                    className={`text-xs leading-5 ${
                      effectivePaymentMethod === "cod"
                        ? "text-surface-alt"
                        : "text-ink-muted"
                    }`}
                  >
                    {effectiveZone?.supportsCod
                      ? "Bayar tunai saat mengambil di dapur atau ketika kurir Taraju tiba."
                      : "COD terkunci — hanya tersedia untuk zona Ambil di Dapur & Kurir Lokal Taraju."}
                  </p>
                </button>
              </div>
            </section>
          </div>

          {/* Ringkasan Pesanan (Sticky) */}
          <aside className="flex flex-col gap-4 rounded-[24px] bg-surface-alt/75 ink-outline p-6 lg:sticky lg:top-24 lg:col-span-5">
            <h2 className="border-b border-border pb-3 font-display text-xl font-bold text-ink">
              Ringkasan Pesanan
            </h2>

            <div className="flex flex-col gap-3">
              {items.map((item) => {
                const isSteamed =
                  item.fulfillmentType === FULFILLMENT_TYPES.STEAMED;
                return (
                  <div
                    key={item.variantId}
                    className="flex items-start justify-between gap-3 rounded-[14px] border border-border bg-surface p-3"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-display text-sm font-semibold text-ink">
                        {item.productName}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={isSteamed ? "warning" : "success"}>
                          {isSteamed ? (
                            <Flame className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <Snowflake className="h-3 w-3" aria-hidden="true" />
                          )}
                          {isSteamed ? "Kukus" : "Frozen"}
                        </Badge>
                        <span className="text-xs text-ink-muted">
                          {item.variantLabel} · x{item.qty}
                        </span>
                      </div>
                    </div>

                    <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                      {formatRupiah(item.unitPrice * item.qty)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between text-ink-muted">
                <span>Subtotal Produk</span>
                <span className="font-semibold tabular-nums text-ink">
                  {formatRupiah(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-ink-muted">
                <span>{effectiveZone?.name ?? "Ongkos Kirim"}</span>
                <span className="font-semibold tabular-nums text-ink">
                  {shippingFee === 0 ? "Gratis" : formatRupiah(shippingFee)}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between border-t border-border pt-3">
                <span className="font-display text-lg font-bold text-ink">
                  Total Bayar
                </span>
                <span className="font-display text-2xl font-bold tabular-nums text-ink">
                  {formatRupiah(grandTotal)}
                </span>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              disabled={isSubmitting || !storeIsOpen || !effectiveZone}
            >
              <span>
                {isSubmitting
                  ? "Memproses Pesanan..."
                  : effectivePaymentMethod === "cod"
                    ? "Konfirmasi Pesanan COD"
                    : "Bayar via Midtrans"}
              </span>
            </Button>

            {submitError ? (
              <div
                role="alert"
                className="flex flex-col gap-2 rounded-[16px] border border-danger bg-danger-container p-4 text-xs leading-5 text-on-danger-container"
              >
                <p className="font-semibold">{submitError}</p>

                {whatsappFallbackUrl ? (
                  <div className="flex flex-col gap-2 pt-1">
                    <a
                      href={whatsappFallbackUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-alt"
                    >
                      <MessageCircle
                        className="h-4 w-4 text-accent"
                        aria-hidden="true"
                      />
                      <span>Kirim Pesanan via WhatsApp</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <Link
                      href="/order/TK-2026-DEMO"
                      className="inline-flex min-h-11 items-center justify-center rounded-full border border-ink bg-warning-container px-4 py-2 text-xs font-semibold text-on-warning-container hover:bg-warning"
                    >
                      Lihat Preview Halaman Pelacakan Order
                    </Link>
                  </div>
                ) : null}
              </div>
            ) : null}
          </aside>
        </form>
      )}
    </div>
  );
}
