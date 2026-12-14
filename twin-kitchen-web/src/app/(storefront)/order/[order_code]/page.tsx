import type { Metadata } from "next";
import type { ReactElement } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Flame,
  Home,
  MessageCircle,
  PartyPopper,
  Snowflake,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { TwinDumplingsMark } from "@/components/ui/twin-dumplings-mark";
import { getOrderByCode, type OrderTrackingData } from "@/lib/data/orders";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/format";

export const dynamic = "force-dynamic";

export interface OrderTrackingPageProps {
  readonly params: Promise<{ readonly order_code: string }>;
}

export async function generateMetadata({
  params,
}: OrderTrackingPageProps): Promise<Metadata> {
  const { order_code } = await params;
  const result = await getOrderByCode(order_code);

  if (!result) {
    return {
      title: "Pesanan Tidak Ditemukan | Twin Kitchen",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `Pesanan ${result.order.orderCode} | Twin Kitchen Taraju`,
    description: `Pantau status dapur dan pengiriman pesanan ${result.order.orderCode} di Twin Kitchen Taraju.`,
    robots: { index: false, follow: false },
  };
}

interface ProgressStepDefinition {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}

const KITCHEN_PROGRESS_STEPS: readonly ProgressStepDefinition[] = [
  {
    id: "awaiting_payment",
    title: "1. Menunggu Bayar",
    description: "Selesaikan pembayaran melalui Midtrans Snap.",
  },
  {
    id: "new",
    title: "2. Pesanan Baru",
    description: "Pesanan masuk ke antrean dapur Twin Kitchen Taraju.",
  },
  {
    id: "steaming",
    title: "3. Sedang Dikukus",
    description: "Dimsum sedang disiapkan & dikukus segar / dikemas vakum.",
  },
  {
    id: "delivering",
    title: "4. Diantar / Siap Ambil",
    description: "Kurir dalam perjalanan atau pesanan siap diambil di dapur.",
  },
  {
    id: "completed",
    title: "5. Selesai",
    description: "Pesanan tiba. Selamat menikmati hangat bersama keluarga!",
  },
];

function getActiveStepIndex(order: OrderTrackingData): number {
  if (order.paymentMethod === "midtrans" && order.paymentStatus === "pending") {
    return 0;
  }

  switch (order.orderStatus) {
    case "new":
      return 1;
    case "steaming":
      return 2;
    case "delivering":
      return 3;
    case "completed":
      return 4;
    case "cancelled":
      return -1;
  }
}

function renderStepIcon(stepId: string, className: string): ReactElement {
  switch (stepId) {
    case "awaiting_payment":
      return <Clock className={className} aria-hidden="true" />;
    case "new":
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case "steaming":
      return <Flame className={className} aria-hidden="true" />;
    case "delivering":
      return <Truck className={className} aria-hidden="true" />;
    default:
      return <PartyPopper className={className} aria-hidden="true" />;
  }
}

function getPaymentBadge(order: OrderTrackingData): {
  readonly variant: "success" | "warning" | "danger";
  readonly label: string;
} {
  if (order.paymentStatus === "paid") {
    return { variant: "success", label: "Pembayaran Lunas" };
  }
  if (order.paymentStatus === "expired") {
    return { variant: "danger", label: "Pembayaran Kedaluwarsa" };
  }
  if (order.paymentStatus === "failed") {
    return { variant: "danger", label: "Pembayaran Gagal" };
  }
  return {
    variant: "warning",
    label:
      order.paymentMethod === "cod"
        ? "COD — Bayar saat Terima"
        : "Menunggu Pembayaran",
  };
}

export default async function OrderTrackingPage({
  params,
}: OrderTrackingPageProps): Promise<ReactElement> {
  const { order_code } = await params;
  const result = await getOrderByCode(order_code);

  if (!result) {
    notFound();
  }

  const { order, storeSettings } = result;
  const paymentBadge = getPaymentBadge(order);
  const activeStepIndex = getActiveStepIndex(order);
  const isCancelledOrFailed =
    order.orderStatus === "cancelled" ||
    order.paymentStatus === "expired" ||
    order.paymentStatus === "failed";

  const whatsappConfirmUrl = buildWhatsAppUrl(
    storeSettings.whatsappNumber,
    `Halo Twin Kitchen Taraju! Saya *${order.customerName}* ingin konfirmasi pesanan *${order.orderCode}* (Total ${formatRupiah(order.totalAmount)} - ${order.shippingZoneName}).`,
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 md:px-6 md:py-12">
      {/* Confirmation / Status Banner */}
      <section className="mb-8 flex flex-col items-start justify-between gap-6 rounded-[28px] bg-warning-container ink-outline p-6 md:flex-row md:items-center md:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="shrink-0">
            <TwinDumplingsMark size={64} />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={paymentBadge.variant}>{paymentBadge.label}</Badge>
              <span className="rounded-full border border-ink bg-surface px-3 py-1 font-mono text-xs font-semibold text-ink">
                {order.orderCode}
              </span>
              {order.isSampleData ? (
                <Badge variant="sample">Data Sampel Pratinjau</Badge>
              ) : null}
            </div>

            <h1 className="font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
              Terima Kasih, {order.customerName}!
            </h1>

            <p className="max-w-xl text-sm leading-6 text-ink-muted sm:text-base">
              {isCancelledOrFailed
                ? "Pesanan ini dibatalkan atau pembayaran telah kedaluwarsa. Anda bisa membuat pesanan baru dari katalog menu."
                : order.orderStatus === "completed"
                  ? "Pesanan Anda telah selesai dan diterima. Terima kasih telah mempercayakan sajian hangat keluarga kepada Twin Kitchen Taraju."
                  : "Dapur kami memantau pesanan Anda secara berkala. Simpan atau catat kode pesanan di atas untuk konfirmasi cepat."}
            </p>
          </div>
        </div>

        <a
          href={whatsappConfirmUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink cta-offset transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          <span>Hubungi Dapur via WhatsApp</span>
        </a>
      </section>

      {/* Progress Stepper */}
      <section className="mb-8 rounded-[24px] bg-surface-alt/75 ink-outline p-6 md:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-ink">
            Status Dapur &amp; Pengiriman
          </h2>
          <span className="text-xs font-medium text-ink-muted">
            Zona: {order.shippingZoneName}
          </span>
        </div>

        {isCancelledOrFailed ? (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-[18px] border border-danger bg-danger-container p-5 text-sm text-on-danger-container"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <p className="font-display text-base font-semibold">
                  Pesanan Dibatalkan / Tidak Berlaku
                </p>
                <p>
                  Jika Anda sudah terlanjur melakukan pembayaran namun status belum berubah, silakan hubungi WhatsApp dapur kami sambil menyertakan kode{" "}
                  <strong className="font-mono">{order.orderCode}</strong>.
                </p>
              </div>
            </div>
            <div>
              <Link
                href="/#menu"
                className="inline-flex min-h-11 items-center rounded-full border border-ink bg-surface px-5 py-2 text-xs font-semibold text-ink hover:bg-surface-alt"
              >
                Pesan Ulang dari Menu
              </Link>
            </div>
          </div>
        ) : (
          <ol className="grid grid-cols-1 gap-3 md:grid-cols-5">
            {KITCHEN_PROGRESS_STEPS.map((step, index) => {
              const isCompleted = index < activeStepIndex;
              const isActive = index === activeStepIndex;

              return (
                <li
                  key={step.id}
                  aria-current={isActive ? "step" : undefined}
                  className={`flex flex-col gap-1.5 rounded-[16px] p-4 ${
                    isActive
                      ? "bg-warning-container ink-outline"
                      : isCompleted
                        ? "border-[1.5px] border-ink bg-surface"
                        : "border border-border bg-surface-low text-ink-muted opacity-75"
                  }`}
                >
                  {renderStepIcon(
                    step.id,
                    `h-5 w-5 ${
                      isActive
                        ? "text-accent"
                        : isCompleted
                          ? "text-success"
                          : "text-ink-muted"
                    }`,
                  )}
                  <span className="font-display text-sm font-bold text-ink">
                    {step.title}
                  </span>
                  <span className="text-xs leading-5 text-ink-muted">
                    {step.description}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Details & Receipt */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <section className="flex flex-col gap-3 rounded-[24px] bg-surface-alt/75 ink-outline p-6 md:col-span-6">
          <h2 className="border-b border-border pb-3 font-display text-xl font-bold text-ink">
            Alamat &amp; Pengiriman
          </h2>
          <p className="text-sm font-semibold text-ink">
            {order.customerName} ·{" "}
            <span className="tabular-nums font-normal text-ink-muted">
              {order.customerWhatsapp}
            </span>
          </p>
          <p className="text-sm leading-6 text-ink-muted">
            {order.shippingAddress}
          </p>
          <p className="text-sm font-medium text-ink">
            Metode Pengiriman: {order.shippingZoneName}
          </p>
          {order.kitchenNote ? (
            <div className="mt-1 rounded-[12px] border border-border bg-surface px-3.5 py-2.5 text-xs leading-5 text-ink">
              <strong className="font-semibold">Catatan Dapur:</strong>{" "}
              {order.kitchenNote}
            </div>
          ) : null}
        </section>

        <section className="flex flex-col gap-3 rounded-[24px] bg-surface-alt/75 ink-outline p-6 md:col-span-6">
          <h2 className="border-b border-border pb-3 font-display text-xl font-bold text-ink">
            Rincian Pembayaran (
            {order.paymentMethod === "cod" ? "COD Lokal" : "Midtrans Snap"})
          </h2>

          <div className="flex flex-col gap-2.5">
            {order.items.map((item) => {
              const isSteamed = item.fulfillmentType === "steamed";
              return (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 text-sm"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-ink">
                      {item.productName}{" "}
                      <span className="text-ink-muted">
                        ({item.variantLabel}) x{item.qty}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      {isSteamed ? (
                        <Flame className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      ) : (
                        <Snowflake className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
                      )}
                      {isSteamed ? "Kukus Siap Santap" : "Frozen Vakum"}
                    </span>
                  </div>
                  <span className="shrink-0 font-semibold tabular-nums text-ink">
                    {formatRupiah(item.lineTotal)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex flex-col gap-1.5 border-t border-border pt-3 text-sm">
            <div className="flex items-center justify-between text-ink-muted">
              <span>Subtotal Produk</span>
              <span className="tabular-nums text-ink">
                {formatRupiah(order.subtotalAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-ink-muted">
              <span>Ongkos Kirim</span>
              <span className="tabular-nums text-ink">
                {order.shippingFee === 0
                  ? "Gratis"
                  : formatRupiah(order.shippingFee)}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between border-t border-border pt-2.5">
              <span className="font-display text-lg font-bold text-ink">
                Total Pesanan
              </span>
              <span className="font-display text-2xl font-bold tabular-nums text-ink">
                {formatRupiah(order.totalAmount)}
              </span>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-8 flex justify-start">
        <ButtonLink href="/" variant="secondary" size="md">
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </ButtonLink>
      </div>
    </div>
  );
}
