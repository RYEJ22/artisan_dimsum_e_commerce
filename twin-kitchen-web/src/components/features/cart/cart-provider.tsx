"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  cartReducer,
  getCartSubtotal,
  getCartTotalCount,
  hasSteamedItem,
  INITIAL_CART_STATE,
  parseStoredCart,
  type CartItem,
} from "./cart-state";

const STORAGE_KEY = "twin-kitchen-cart-v1";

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
  const [state, dispatch] = useReducer(cartReducer, INITIAL_CART_STATE);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const stored = parseStoredCart(window.localStorage.getItem(STORAGE_KEY));
    if (stored.length > 0) {
      dispatch({ type: "HYDRATE", items: stored });
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
  }, [isHydrated, state.items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((item: CartItem) => {
    dispatch({ type: "ADD_ITEM", item });
    setIsDrawerOpen(true);
  }, []);

  const updateQty = useCallback((variantId: string, delta: number) => {
    dispatch({ type: "UPDATE_QTY", variantId, delta });
  }, []);

  const removeItem = useCallback((variantId: string) => {
    dispatch({ type: "REMOVE_ITEM", variantId });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR" });
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      totalCount: getCartTotalCount(state.items),
      subtotal: getCartSubtotal(state.items),
      containsSteamed: hasSteamedItem(state.items),
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQty,
      removeItem,
      clearCart,
    }),
    [
      state.items,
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
