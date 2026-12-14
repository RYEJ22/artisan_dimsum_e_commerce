/**
 * Schema-aligned Supabase Database types for Twin Kitchen.
 *
 * IMPORTANT: Do NOT manually diverge this file from SQL migrations.
 * Once the hosted/local Supabase project is linked, regenerate with:
 *   npx supabase gen types typescript --project-id <project-ref> > src/types/database.types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProductCategory =
  | "dimsum-kukus"
  | "dimsum-frozen"
  | "paket-hemat"
  | "pelengkap";

export type FulfillmentType = "steamed" | "frozen";
export type VariantStatus = "available" | "sold_out" | "preorder";
export type PaymentMethod = "midtrans" | "cod";
export type PaymentStatus = "pending" | "paid" | "expired" | "failed";
export type OrderStatus =
  | "new"
  | "steaming"
  | "delivering"
  | "completed"
  | "cancelled";
export type ReviewStatus = "pending" | "approved" | "rejected";

export interface Database {
  public: {
    Tables: {
      store_settings: {
        Row: {
          id: number;
          store_name: string;
          is_open: boolean;
          whatsapp_number: string;
          pickup_address: string;
          operational_hours: string;
          frozen_batch_schedule: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          store_name: string;
          is_open?: boolean;
          whatsapp_number: string;
          pickup_address: string;
          operational_hours: string;
          frozen_batch_schedule: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          store_name?: string;
          is_open?: boolean;
          whatsapp_number?: string;
          pickup_address?: string;
          operational_hours?: string;
          frozen_batch_schedule?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      shipping_zones: {
        Row: {
          id: string;
          code: string;
          name: string;
          description: string;
          flat_fee: number;
          supports_steamed: boolean;
          supports_cod: boolean;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          name: string;
          description?: string;
          flat_fee: number;
          supports_steamed?: boolean;
          supports_cod?: boolean;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          name?: string;
          description?: string;
          flat_fee?: number;
          supports_steamed?: boolean;
          supports_cod?: boolean;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          slug: string;
          name: string;
          category: ProductCategory;
          description: string;
          ingredients: string;
          serving_suggestion: string;
          image_url: string | null;
          is_best_seller: boolean;
          highlight_badge: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          category: ProductCategory;
          description: string;
          ingredients?: string;
          serving_suggestion?: string;
          image_url?: string | null;
          is_best_seller?: boolean;
          highlight_badge?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          category?: ProductCategory;
          description?: string;
          ingredients?: string;
          serving_suggestion?: string;
          image_url?: string | null;
          is_best_seller?: boolean;
          highlight_badge?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      product_variants: {
        Row: {
          id: string;
          product_id: string;
          sku: string;
          label: string;
          fulfillment_type: FulfillmentType;
          price: number;
          stock_qty: number;
          status: VariantStatus;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          sku: string;
          label: string;
          fulfillment_type: FulfillmentType;
          price: number;
          stock_qty?: number;
          status?: VariantStatus;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          sku?: string;
          label?: string;
          fulfillment_type?: FulfillmentType;
          price?: number;
          stock_qty?: number;
          status?: VariantStatus;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          id: string;
          order_code: string;
          idempotency_key: string;
          customer_name: string;
          customer_whatsapp: string;
          shipping_address: string;
          kitchen_note: string;
          shipping_zone_id: string;
          shipping_zone_name: string;
          shipping_fee: number;
          subtotal_amount: number;
          total_amount: number;
          payment_method: PaymentMethod;
          payment_status: PaymentStatus;
          order_status: OrderStatus;
          midtrans_snap_token: string | null;
          midtrans_transaction_id: string | null;
          stock_deducted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_code: string;
          idempotency_key: string;
          customer_name: string;
          customer_whatsapp: string;
          shipping_address: string;
          kitchen_note?: string;
          shipping_zone_id: string;
          shipping_zone_name: string;
          shipping_fee: number;
          subtotal_amount: number;
          total_amount: number;
          payment_method: PaymentMethod;
          payment_status?: PaymentStatus;
          order_status?: OrderStatus;
          midtrans_snap_token?: string | null;
          midtrans_transaction_id?: string | null;
          stock_deducted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_code?: string;
          idempotency_key?: string;
          customer_name?: string;
          customer_whatsapp?: string;
          shipping_address?: string;
          kitchen_note?: string;
          shipping_zone_id?: string;
          shipping_zone_name?: string;
          shipping_fee?: number;
          subtotal_amount?: number;
          total_amount?: number;
          payment_method?: PaymentMethod;
          payment_status?: PaymentStatus;
          order_status?: OrderStatus;
          midtrans_snap_token?: string | null;
          midtrans_transaction_id?: string | null;
          stock_deducted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orders_shipping_zone_id_fkey";
            columns: ["shipping_zone_id"];
            isOneToOne: false;
            referencedRelation: "shipping_zones";
            referencedColumns: ["id"];
          },
        ];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          variant_id: string;
          product_name_snapshot: string;
          variant_label_snapshot: string;
          fulfillment_type_snapshot: FulfillmentType;
          unit_price_snapshot: number;
          qty: number;
          line_total: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          variant_id: string;
          product_name_snapshot: string;
          variant_label_snapshot: string;
          fulfillment_type_snapshot: FulfillmentType;
          unit_price_snapshot: number;
          qty: number;
          line_total: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          variant_id?: string;
          product_name_snapshot?: string;
          variant_label_snapshot?: string;
          fulfillment_type_snapshot?: FulfillmentType;
          unit_price_snapshot?: number;
          qty?: number;
          line_total?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_variant_id_fkey";
            columns: ["variant_id"];
            isOneToOne: false;
            referencedRelation: "product_variants";
            referencedColumns: ["id"];
          },
        ];
      };
      product_reviews: {
        Row: {
          id: string;
          product_id: string;
          order_code: string | null;
          customer_name: string;
          rating: number;
          comment: string;
          taste_metric_1_label: string;
          taste_metric_1_score: number;
          taste_metric_2_label: string;
          taste_metric_2_score: number;
          is_verified_buyer: boolean;
          status: ReviewStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          order_code?: string | null;
          customer_name: string;
          rating: number;
          comment: string;
          taste_metric_1_label?: string;
          taste_metric_1_score: number;
          taste_metric_2_label?: string;
          taste_metric_2_score: number;
          is_verified_buyer?: boolean;
          status?: ReviewStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          order_code?: string | null;
          customer_name?: string;
          rating?: number;
          comment?: string;
          taste_metric_1_label?: string;
          taste_metric_1_score?: number;
          taste_metric_2_label?: string;
          taste_metric_2_score?: number;
          is_verified_buyer?: boolean;
          status?: ReviewStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "product_reviews_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      deduct_order_stock: {
        Args: {
          p_order_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];

export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
