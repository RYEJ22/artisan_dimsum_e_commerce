import type { MenuCategoryId } from "@/components/features/home/home-content";
import type {
  FulfillmentType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  VariantStatus,
} from "@/types/database.types";

export type AdminMode = "live" | "preview";

export interface AdminVariantRow {
  readonly id: string;
  readonly productId: string;
  readonly productName: string;
  readonly productSlug: string;
  readonly category: Exclude<MenuCategoryId, "semua">;
  readonly sku: string;
  readonly label: string;
  readonly fulfillmentType: FulfillmentType;
  readonly price: number;
  readonly stockQty: number;
  readonly status: VariantStatus;
}

export interface AdminOrderItemSummary {
  readonly id: string;
  readonly productName: string;
  readonly variantLabel: string;
  readonly fulfillmentType: FulfillmentType;
  readonly qty: number;
  readonly lineTotal: number;
}

export interface AdminOrderSummary {
  readonly id: string;
  readonly orderCode: string;
  readonly customerName: string;
  readonly customerWhatsapp: string;
  readonly shippingAddress: string;
  readonly kitchenNote: string;
  readonly shippingZoneName: string;
  readonly shippingFee: number;
  readonly subtotalAmount: number;
  readonly totalAmount: number;
  readonly paymentMethod: PaymentMethod;
  readonly paymentStatus: PaymentStatus;
  readonly orderStatus: OrderStatus;
  readonly createdAt: string;
  readonly items: readonly AdminOrderItemSummary[];
}

export interface AdminShippingZone {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly description: string;
  readonly flatFee: number;
  readonly supportsSteamed: boolean;
  readonly supportsCod: boolean;
  readonly isActive: boolean;
}

export interface AdminStoreSettings {
  readonly storeName: string;
  readonly isOpen: boolean;
  readonly whatsappNumber: string;
  readonly pickupAddress: string;
  readonly operationalHours: string;
  readonly frozenBatchSchedule: string;
}

export interface AdminDashboardData {
  readonly mode: AdminMode;
  readonly adminEmail: string | null;
  readonly storeSettings: AdminStoreSettings;
  readonly variants: readonly AdminVariantRow[];
  readonly orders: readonly AdminOrderSummary[];
  readonly shippingZones: readonly AdminShippingZone[];
}

export type AdminActionResult =
  | { readonly ok: true; readonly mode: AdminMode; readonly message: string }
  | { readonly ok: false; readonly error: string };
