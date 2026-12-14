"use client";

import { useState, useTransition, type ReactElement } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  LogOut,
  PackageCheck,
  Settings,
  Store,
  Wallet,
} from "lucide-react";
import {
  signOutAdminAction,
  toggleStoreOpenAction,
  updateOrderStatusAction,
  updateStoreAndShippingAction,
  updateVariantStockAction,
} from "@/app/admin/actions";
import {
  MENU_CATEGORIES,
  type MenuCategoryId,
} from "@/components/features/home/home-content";
import { Badge } from "@/components/ui/badge";
import { TwinDumplingsMark } from "@/components/ui/twin-dumplings-mark";
import type {
  AdminActionResult,
  AdminDashboardData,
  AdminOrderSummary,
  AdminStoreSettings,
  AdminVariantRow,
} from "@/lib/admin/types";
import { formatRupiah } from "@/lib/format";
import type { OrderStatus, VariantStatus } from "@/types/database.types";
import { AdminOrderCard } from "./admin-order-card";
import {
  AdminSettingsPanel,
  type AdminSettingsSubmitInput,
} from "./admin-settings-panel";
import { StockToggleRow } from "./stock-toggle-row";

export interface AdminDashboardClientProps {
  readonly initialData: AdminDashboardData;
}

type AdminTab = "menu" | "orders" | "settings";
type OrderFilter = "all" | "active" | "done";

export function AdminDashboardClient({
  initialData,
}: AdminDashboardClientProps): ReactElement {
  const [storeSettings, setStoreSettings] = useState<AdminStoreSettings>(
    initialData.storeSettings,
  );
  const [variants, setVariants] = useState<readonly AdminVariantRow[]>(
    initialData.variants,
  );
  const [orders, setOrders] = useState<readonly AdminOrderSummary[]>(
    initialData.orders,
  );
  const [shippingZones, setShippingZones] = useState(
    initialData.shippingZones,
  );

  const [activeTab, setActiveTab] = useState<AdminTab>("menu");
  const [selectedCategory, setSelectedCategory] =
    useState<MenuCategoryId>("semua");
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("all");
  const [feedback, setFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  const [isPending, startTransition] = useTransition();

  const availableVariantCount = variants.filter(
    (variant) => variant.status === "available",
  ).length;
  const activeOrdersCount = orders.filter(
    (order) =>
      order.orderStatus !== "completed" && order.orderStatus !== "cancelled",
  ).length;
  const steamingCount = orders.filter(
    (order) => order.orderStatus === "steaming",
  ).length;
  const totalOrderValue = orders
    .filter((order) => order.orderStatus !== "cancelled")
    .reduce((sum, order) => sum + order.totalAmount, 0);

  const filteredVariants =
    selectedCategory === "semua"
      ? variants
      : variants.filter((variant) => variant.category === selectedCategory);

  const filteredOrders = orders.filter((order) => {
    if (orderFilter === "active") {
      return (
        order.orderStatus !== "completed" && order.orderStatus !== "cancelled"
      );
    }
    if (orderFilter === "done") {
      return (
        order.orderStatus === "completed" || order.orderStatus === "cancelled"
      );
    }
    return true;
  });

  function applyResultFeedback(result: AdminActionResult): void {
    if (result.ok) {
      setFeedback({ ok: true, text: result.message });
    } else {
      setFeedback({ ok: false, text: result.error });
    }
  }

  function handleToggleStore(): void {
    const previousOpen = storeSettings.isOpen;
    const nextOpen = !previousOpen;

    setStoreSettings((prev) => ({ ...prev, isOpen: nextOpen }));

    startTransition(async () => {
      const result = await toggleStoreOpenAction(nextOpen);
      if (!result.ok) {
        setStoreSettings((prev) => ({ ...prev, isOpen: previousOpen }));
      }
      applyResultFeedback(result);
    });
  }

  function handleUpdateVariant(
    variantId: string,
    nextStockQty: number,
    nextStatus: VariantStatus,
  ): void {
    const previousVariants = variants;
    setVariants((prev) =>
      prev.map((item) =>
        item.id === variantId
          ? { ...item, stockQty: nextStockQty, status: nextStatus }
          : item,
      ),
    );

    startTransition(async () => {
      const result = await updateVariantStockAction({
        variantId,
        stockQty: nextStockQty,
        status: nextStatus,
      });
      if (!result.ok) {
        setVariants(previousVariants);
      }
      applyResultFeedback(result);
    });
  }

  function handleUpdateOrderStatus(
    orderId: string,
    orderCode: string,
    nextStatus: OrderStatus,
  ): void {
    const previousOrders = orders;
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, orderStatus: nextStatus } : order,
      ),
    );

    startTransition(async () => {
      const result = await updateOrderStatusAction({
        orderId,
        orderCode,
        orderStatus: nextStatus,
      });
      if (!result.ok) {
        setOrders(previousOrders);
      }
      applyResultFeedback(result);
    });
  }

  function handleSaveSettings(input: AdminSettingsSubmitInput): void {
    const previousSettings = storeSettings;
    const previousZones = shippingZones;

    setStoreSettings((prev) => ({
      ...prev,
      whatsappNumber: input.whatsappNumber,
      operationalHours: input.operationalHours,
      pickupAddress: input.pickupAddress,
      frozenBatchSchedule: input.frozenBatchSchedule,
    }));

    const feeMap = new Map(input.zoneFees.map((z) => [z.id, z.flatFee]));
    setShippingZones((prev) =>
      prev.map((zone) => {
        const nextFee = feeMap.get(zone.id);
        return nextFee !== undefined ? { ...zone, flatFee: nextFee } : zone;
      }),
    );

    startTransition(async () => {
      const result = await updateStoreAndShippingAction(input);
      if (!result.ok) {
        setStoreSettings(previousSettings);
        setShippingZones(previousZones);
      }
      applyResultFeedback(result);
    });
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface pb-24 md:pb-12">
      {/* Floating Pill Admin Header */}
      <header className="sticky top-3 z-40 px-4 pointer-events-none">
        <div className="pointer-events-auto mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 rounded-full bg-surface ink-outline px-4 py-2 shadow-sm sm:px-5">
          <div className="flex items-center gap-2.5">
            <TwinDumplingsMark size={32} />
            <div className="flex flex-col">
              <span className="font-display text-base font-bold leading-none text-ink sm:text-lg">
                Twin Kitchen
              </span>
              <span className="text-xs font-medium text-ink-muted">
                Panel Admin Dapur
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={handleToggleStore}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink disabled:opacity-60 sm:text-sm ${
                storeSettings.isOpen
                  ? "border-[1.5px] border-success bg-success-container text-on-success-container hover:bg-success/15"
                  : "border-[1.5px] border-danger bg-danger-container text-on-danger-container hover:bg-danger/15"
              }`}
            >
              <Store className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {storeSettings.isOpen ? "Toko Buka" : "Toko Tutup"}
              </span>
            </button>

            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-surface-low px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink sm:text-sm"
            >
              <span>Lihat Toko</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            {initialData.mode === "live" ? (
              <form action={signOutAdminAction}>
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-ink bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-danger-container hover:text-on-danger-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </form>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-6 px-4 pt-6 md:px-6 md:pt-8">
        {initialData.mode === "preview" ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border-[1.5px] border-ink bg-warning-container px-4 py-3 text-xs leading-5 text-on-warning-container sm:text-sm">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="sample">Mode Pratinjau (Data Sampel)</Badge>
              <span>
                Autentikasi &amp; database Supabase belum dihubungkan. Perubahan di sini bersifat simulasi lokal untuk uji kontrol Operate.
              </span>
            </div>
            <Link
              href="/admin/login"
              className="font-semibold text-ink underline underline-offset-4"
            >
              Cek Halaman Login Admin
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
            <span>
              Masuk sebagai admin:{" "}
              <strong className="font-semibold text-ink">
                {initialData.adminEmail}
              </strong>
            </span>
          </div>
        )}

        {feedback ? (
          <div
            role={feedback.ok ? "status" : "alert"}
            className={`flex items-center gap-2 rounded-[14px] border px-4 py-3 text-sm font-medium ${
              feedback.ok
                ? "border-success bg-success-container text-on-success-container"
                : "border-danger bg-danger-container text-on-danger-container"
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{feedback.text}</span>
          </div>
        ) : null}

        {/* Top KPI Cards */}
        <section
          aria-label="Ringkasan operasional dapur"
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <div className="flex items-center justify-between rounded-[20px] bg-surface-alt/75 ink-outline p-5">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Pesanan Aktif
              </span>
              <span className="font-display text-3xl font-bold tabular-nums text-ink">
                {activeOrdersCount}
              </span>
              <span className="text-xs text-ink-muted">
                {steamingCount} sedang dikukus
              </span>
            </div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-ink bg-warning-container text-on-warning-container">
              <ClipboardList className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-[20px] bg-surface-alt/75 ink-outline p-5">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Nilai Pesanan
              </span>
              <span className="font-display text-3xl font-bold tabular-nums text-ink">
                {formatRupiah(totalOrderValue)}
              </span>
              <span className="text-xs text-ink-muted">
                Dari {orders.length} pesanan tercatat
              </span>
            </div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-success bg-success-container text-on-success-container">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-[20px] bg-surface-alt/75 ink-outline p-5">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Varian Tersedia
              </span>
              <span className="font-display text-3xl font-bold tabular-nums text-ink">
                {availableVariantCount} / {variants.length}
              </span>
              <span className="text-xs text-ink-muted">
                {variants.length - availableVariantCount} tidak aktif / habis
              </span>
            </div>
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-ink bg-surface text-ink">
              <PackageCheck className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* Desktop Tab Bar */}
        <div
          role="tablist"
          aria-label="Bagian Panel Admin"
          className="hidden flex-wrap gap-2.5 md:flex"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "menu"}
            onClick={() => setActiveTab("menu")}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
              activeTab === "menu"
                ? "bg-ink text-surface ink-outline"
                : "border border-ink bg-surface text-ink hover:bg-surface-alt"
            }`}
          >
            <PackageCheck className="h-4 w-4" aria-hidden="true" />
            <span>Kelola Stok Menu</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "orders"}
            onClick={() => setActiveTab("orders")}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
              activeTab === "orders"
                ? "bg-ink text-surface ink-outline"
                : "border border-ink bg-surface text-ink hover:bg-surface-alt"
            }`}
          >
            <ClipboardList className="h-4 w-4" aria-hidden="true" />
            <span>Pesanan Masuk ({orders.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "settings"}
            onClick={() => setActiveTab("settings")}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
              activeTab === "settings"
                ? "bg-ink text-surface ink-outline"
                : "border border-ink bg-surface text-ink hover:bg-surface-alt"
            }`}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span>Pengaturan &amp; Zona Taraju</span>
          </button>
        </div>

        {/* Panel 1: Stock Management */}
        {activeTab === "menu" ? (
          <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="font-display text-2xl font-bold text-ink">
                  Stok Harian &amp; Status Varian
                </h1>
                <p className="text-sm text-ink-muted">
                  Ketuk tanda minus/plus atau status untuk memperbarui ketersediaan menu seketika.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {MENU_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`inline-flex min-h-11 items-center rounded-full px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                        isActive
                          ? "bg-ink text-surface ink-outline"
                          : "border border-border bg-surface text-ink-muted hover:border-ink hover:text-ink"
                      }`}
                    >
                      {category.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {filteredVariants.map((variant) => (
                <StockToggleRow
                  key={variant.id}
                  variant={variant}
                  isPending={isPending}
                  onUpdate={handleUpdateVariant}
                />
              ))}
            </div>
          </section>
        ) : null}

        {/* Panel 2: Orders */}
        {activeTab === "orders" ? (
          <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="font-display text-2xl font-bold text-ink">
                  Daftar Pesanan Dapur
                </h1>
                <p className="text-sm text-ink-muted">
                  Perbarui progres dapur dalam 1 ketukan atau hubungi pembeli lewat WhatsApp.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "all", label: "Semua" },
                    { id: "active", label: "Perlu Diproses" },
                    { id: "done", label: "Selesai / Batal" },
                  ] as const
                ).map((filter) => {
                  const isActive = orderFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setOrderFilter(filter.id)}
                      className={`inline-flex min-h-11 items-center rounded-full px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink ${
                        isActive
                          ? "bg-ink text-surface ink-outline"
                          : "border border-border bg-surface text-ink-muted hover:border-ink hover:text-ink"
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-[20px] border border-border bg-surface-low p-8 text-center text-sm text-ink-muted">
                Belum ada pesanan pada kategori filter ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {filteredOrders.map((order) => (
                  <AdminOrderCard
                    key={order.id}
                    order={order}
                    isPending={isPending}
                    onUpdateStatus={handleUpdateOrderStatus}
                  />
                ))}
              </div>
            )}
          </section>
        ) : null}

        {/* Panel 3: Settings */}
        {activeTab === "settings" ? (
          <section>
            <AdminSettingsPanel
              storeSettings={storeSettings}
              shippingZones={shippingZones}
              isPending={isPending}
              onSave={handleSaveSettings}
            />
          </section>
        ) : null}
      </main>

      {/* Mobile Sticky Bottom Navigation */}
      <nav
        aria-label="Navigasi Admin Mobile"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-ink bg-surface px-2 pb-[env(safe-area-inset-bottom)] pt-1 md:hidden"
      >
        <button
          type="button"
          onClick={() => setActiveTab("menu")}
          className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold ${
            activeTab === "menu" ? "text-accent" : "text-ink-muted"
          }`}
        >
          <PackageCheck className="h-5 w-5" aria-hidden="true" />
          <span>Stok</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold ${
            activeTab === "orders" ? "text-accent" : "text-ink-muted"
          }`}
        >
          <ClipboardList className="h-5 w-5" aria-hidden="true" />
          <span>Pesanan ({activeOrdersCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("settings")}
          className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold ${
            activeTab === "settings" ? "text-accent" : "text-ink-muted"
          }`}
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
          <span>Pengaturan</span>
        </button>
      </nav>
    </div>
  );
}
