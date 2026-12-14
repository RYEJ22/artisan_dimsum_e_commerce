export const FULFILLMENT_TYPES = {
  STEAMED: "steamed",
  FROZEN: "frozen",
} as const;

export type FulfillmentType =
  (typeof FULFILLMENT_TYPES)[keyof typeof FULFILLMENT_TYPES];

export interface CartItem {
  readonly variantId: string;
  readonly productSlug: string;
  readonly productName: string;
  readonly variantLabel: string;
  readonly fulfillmentType: FulfillmentType;
  readonly unitPrice: number;
  readonly qty: number;
}

export interface CartState {
  readonly items: readonly CartItem[];
}

export type CartAction =
  | { readonly type: "HYDRATE"; readonly items: readonly CartItem[] }
  | { readonly type: "ADD_ITEM"; readonly item: CartItem }
  | { readonly type: "UPDATE_QTY"; readonly variantId: string; readonly delta: number }
  | { readonly type: "REMOVE_ITEM"; readonly variantId: string }
  | { readonly type: "CLEAR" };

export const MAX_ITEM_QTY = 20;

export const INITIAL_CART_STATE: CartState = {
  items: [],
};

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "HYDRATE":
      return { items: action.items };

    case "ADD_ITEM": {
      const existing = state.items.find(
        (item) => item.variantId === action.item.variantId,
      );
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.variantId === action.item.variantId
              ? {
                  ...item,
                  qty: Math.min(MAX_ITEM_QTY, item.qty + action.item.qty),
                }
              : item,
          ),
        };
      }
      return {
        items: [
          ...state.items,
          {
            ...action.item,
            qty: Math.max(1, Math.min(MAX_ITEM_QTY, action.item.qty)),
          },
        ],
      };
    }

    case "UPDATE_QTY": {
      const nextItems = state.items
        .map((item) =>
          item.variantId === action.variantId
            ? { ...item, qty: Math.min(MAX_ITEM_QTY, item.qty + action.delta) }
            : item,
        )
        .filter((item) => item.qty > 0);
      return { items: nextItems };
    }

    case "REMOVE_ITEM":
      return {
        items: state.items.filter((item) => item.variantId !== action.variantId),
      };

    case "CLEAR":
      return INITIAL_CART_STATE;
  }
}

export function getCartSubtotal(items: readonly CartItem[]): number {
  return items.reduce((total, item) => total + item.unitPrice * item.qty, 0);
}

export function getCartTotalCount(items: readonly CartItem[]): number {
  return items.reduce((total, item) => total + item.qty, 0);
}

export function hasSteamedItem(items: readonly CartItem[]): boolean {
  return items.some((item) => item.fulfillmentType === FULFILLMENT_TYPES.STEAMED);
}

export function parseStoredCart(raw: string | null): readonly CartItem[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((entry): entry is CartItem => {
      if (typeof entry !== "object" || entry === null) {
        return false;
      }
      const record = entry as Record<string, unknown>;
      return (
        typeof record["variantId"] === "string" &&
        typeof record["productSlug"] === "string" &&
        typeof record["productName"] === "string" &&
        typeof record["variantLabel"] === "string" &&
        (record["fulfillmentType"] === FULFILLMENT_TYPES.STEAMED ||
          record["fulfillmentType"] === FULFILLMENT_TYPES.FROZEN) &&
        typeof record["unitPrice"] === "number" &&
        typeof record["qty"] === "number" &&
        record["qty"] > 0
      );
    });
  } catch {
    return [];
  }
}
