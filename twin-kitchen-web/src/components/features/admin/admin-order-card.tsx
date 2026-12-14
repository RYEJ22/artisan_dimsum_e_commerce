"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { AdminOrderSummary } from "@/lib/admin/types";
import { buildWhatsAppUrl, formatRupiah } from "@/lib/format";
import type { OrderStatus } from "@/types/database.types";

export interface AdminOrderCardProps {
  readonly order: AdminOrderSummary;
  readonly isPending: boolean;
  readonly onUpdateStatus: (
    orderId: string,
    orderCode: string,
    nextStatus: OrderStatus,
  ) => void;
}

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: "Pesanan Baru",
  steaming: "Sedang Dikukus",
  delivering: "Diantar / Siap Ambil",
  completed: "Selesai",
  cancelled: "Dibatalkan",
};

const NEXT_STATUS_ACTION: Partial<
  Record<OrderStatus, { readonly next: OrderStatus; readonly label: string }>
> = {
  new: { next: "steaming", label: "Mulai Kukus" },
  steaming: { next: "delivering", label: "Diantar / Siap Ambil" },
  delivering: { next: "completed", label: "Tandai Selesai" },
};

function normalizeIndonesianWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/[^0-9]/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

function getOrderBadgeVariant(
  status: OrderStatus,
): "success" | "warning" | "danger" | "neutral" {
  switch (status) {
    case "completed":
      return "success";
    case "steaming":
    case "delivering":
      return "warning";
    case "cancelled":
      return "danger";
    default:
      return "neutral";
  }
}

function parseOrderStatus(raw: string): OrderStatus | null {
  switch (raw) {
    case "new":
    case "steaming":
    case "delivering":
    case "completed":
    case "cancelled":
      return raw;
    default:
      return null;
  }
}

export function AdminOrderCard({
  order,
  isPending,
  onUpdateStatus,
}: AdminOrderCardProps): ReactElement {
  const quickAction = NEXT_STATUS_ACTION[order.orderStatus];
  const buyerPhone = normalizeIndonesianWhatsApp(order.customerWhatsapp);
  const buyerWhatsappUrl = buildWhatsAppUrl(
    buyerPhone,
    `Halo Kak ${order.customerName}, ini dari dapur Twin Kitchen Taraju terkait pesanan ${order.orderCode} (${ORDER_STATUS_LABELS[order.orderStatus]}).`,
  );

  return (
    <article className="flex flex-col justify-between gap-4 rounded-[20px] bg-surface ink-outline p-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href={`/order/${order.orderCode}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-ink bg-surface-alt px-3 py-1 font-mono text-xs font-semibold text-ink hover:bg-warning-container"
          >
            <span>{order.orderCode}</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </Link>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant={
                order.paymentStatus === "paid"
                  ? "success"
                  : order.paymentStatus === "pending"
                    ? "warning"
                    : "danger"
              }
            >
              {order.paymentStatus === "paid"
                ? "Lunas"
                : order.paymentMethod === "cod"
                  ? "COD"
                  : "Pending"}
            </Badge>
            <Badge variant={getOrderBadgeVariant(order.orderStatus)}>
              {ORDER_STATUS_LABELS[order.orderStatus]}
            </Badge>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="font-display text-lg font-bold text-ink">
            {order.customerName} ·{" "}
            <span className="font-normal text-ink-muted">
              {order.shippingZoneName}
            </span>
          </h3>
          <p className="text-xs leading-5 text-ink-muted">
            {order.shippingAddress}
          </p>
        </div>

        <ul className="flex flex-col gap-1 rounded-[14px] border border-border bg-surface-low p-3 text-xs text-ink">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-2">
              <span>
                {item.productName} ({item.variantLabel}) x{item.qty}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">
                {formatRupiah(item.lineTotal)}
              </span>
            </li>
          ))}
          <li className="mt-1 flex justify-between border-t border-border pt-1.5 font-semibold">
            <span>Total ({order.paymentMethod.toUpperCase()})</span>
            <span className="tabular-nums">
              {formatRupiah(order.totalAmount)}
            </span>
          </li>
        </ul>

        {order.kitchenNote ? (
          <p className="rounded-[12px] border border-border bg-warning-container/60 px-3 py-2 text-xs text-on-warning-container">
            <strong className="font-semibold">Catatan:</strong>{" "}
            {order.kitchenNote}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2.5 border-t border-border pt-3">
        {quickAction ? (
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              onUpdateStatus(order.id, order.orderCode, quickAction.next)
            }
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-ink cta-offset transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink disabled:opacity-55"
          >
            <span>{quickAction.label}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={`Ubah status pesanan ${order.orderCode}`}
            disabled={isPending}
            value={order.orderStatus}
            onChange={(event) => {
              const nextStatus = parseOrderStatus(event.target.value);
              if (nextStatus) {
                onUpdateStatus(order.id, order.orderCode, nextStatus);
              }
            }}
            className="min-h-11 flex-1 rounded-full border-[1.5px] border-ink bg-surface px-3.5 py-2 text-xs font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink disabled:opacity-55"
          >
            <option value="new">Pesanan Baru</option>
            <option value="steaming">Sedang Dikukus</option>
            <option value="delivering">Diantar / Siap Ambil</option>
            <option value="completed">Selesai</option>
            <option value="cancelled">Dibatalkan</option>
          </select>

          <a
            href={buyerWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-ink bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
          >
            <MessageCircle
              className="h-4 w-4 text-accent"
              aria-hidden="true"
            />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
}
