"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  cartReducer,
  getCartSubtotal,
  getCartTotalCount,
  hasSteamedItem,
  parseStoredCart,
  type CartAction,
  type CartItem,
} from "./cart-state";

const STORAGE_KEY = "twin-kitchen-cart-v1";
const CART_EVENT = "twin-kitchen-cart-change";
const EMPTY_ITEMS: readonly CartItem[] = [];

let cachedRaw: string | null = null;
let cachedParsed: readonly CartItem[] = EMPTY_ITEMS;

function subscribeCartStore(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const onStorage = (event: StorageEvent): void => {
    if (event.key === null || event.key === STORAGE_KEY) {
      callback();
    }
  };
  const onCustom = (): void => callback();
  window.addEventListener("storage", onStorage);
  window.addEventListener(CART_EVENT, onCustom);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CART_EVENT, onCustom);
  };
}

function getCartSnapshot(): readonly CartItem[] {
  if (typeof window === "undefined") {
    return EMPTY_ITEMS;
  }
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedParsed = parseStoredCart(raw);
  }
  return cachedParsed;
}

function getCartServerSnapshot(): readonly CartItem[] {
  return EMPTY_ITEMS;
}

function dispatchCartAction(action: CartAction): void {
  const current = getCartSnapshot();
  const next = cartReducer({ items: current }, action);
  const serialized = JSON.stringify(next.items);
  cachedRaw = serialized;
  cachedParsed = next.items;
  window.localStorage.setItem(STORAGE_KEY, serialized);
  window.dispatchEvent(new Event(CART_EVENT));
}

interface CartContextValue {
  readonly items: readonly CartItem[];
  readonly totalCount: number;
  readonly subtotal: number;
  readonly containsSteamed: boolean;
  readonly isDrawerOpen: boolean;
  readonly openDrawer: () => void;
  readonly closeDrawer: () => void;
  readonly addItem: (item: CartItem) => void;
  readonly updateQty: (variantId: string, delta: number) => void;
  readonly removeItem: (variantId: string) => void;
  readonly clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export interface CartProviderProps {
  readonly children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps): ReactElement {
  const items = useSyncExternalStore(
    subscribeCartStore,
    getCartSnapshot,
    getCartServerSnapshot,
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((item: CartItem) => {
    dispatchCartAction({ type: "ADD_ITEM", item });
    setIsDrawerOpen(true);
  }, []);

  const updateQty = useCallback((variantId: string, delta: number) => {
    dispatchCartAction({ type: "UPDATE_QTY", variantId, delta });
  }, []);

  const removeItem = useCallback((variantId: string) => {
    dispatchCartAction({ type: "REMOVE_ITEM", variantId });
  }, []);

  const clearCart = useCallback(() => {
    dispatchCartAction({ type: "CLEAR" });
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount: getCartTotalCount(items),
      subtotal: getCartSubtotal(items),
      containsSteamed: hasSteamedItem(items),
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQty,
      removeItem,
      clearCart,
    }),
    [
      items,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQty,
      removeItem,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
