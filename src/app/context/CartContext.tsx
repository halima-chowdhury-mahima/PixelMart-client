
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export interface CartItem {
  id: string;
  title: string;
  category: string;
  price: number;
  thumbnail: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  cartCount: number;
  subtotal: number;
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "pixelmart-cart";
const EMPTY_CART: CartItem[] = [];

let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;

const listeners = new Set<() => void>();

function isCartItem(item: unknown): item is CartItem {
  if (!item || typeof item !== "object") return false;

  const value = item as Record<string, unknown>;

  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.category === "string" &&
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    typeof value.thumbnail === "string" &&
    typeof value.quantity === "number" &&
    Number.isInteger(value.quantity) &&
    value.quantity >= 1 &&
    value.quantity <= 10
  );
}

function getRawCart(): string | null {
  if (typeof window === "undefined") return null;

  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getSnapshot(): CartItem[] {
  const raw = getRawCart();

  if (raw === cachedRaw) return cachedItems;

  cachedRaw = raw;

  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];

    cachedItems = Array.isArray(parsed)
      ? parsed.filter(isCartItem)
      : EMPTY_CART;
  } catch {
    cachedItems = EMPTY_CART;
  }

  return cachedItems;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function subscribe(callback: () => void) {
  listeners.add(callback);

  if (typeof window !== "undefined") {
    window.addEventListener("storage", callback);
  }

  return () => {
    listeners.delete(callback);

    if (typeof window !== "undefined") {
      window.removeEventListener("storage", callback);
    }
  };
}

function saveCart(items: CartItem[]) {
  try {
    const raw = JSON.stringify(items);
    localStorage.setItem(STORAGE_KEY, raw);

    cachedRaw = raw;
    cachedItems = items;

    listeners.forEach((listener) => listener());
  } catch (error) {
    console.error("Could not save cart:", error);
  }
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const addToCart = useCallback(
    (item: Omit<CartItem, "quantity">) => {
      const current = getSnapshot();
      const existing = current.find((cartItem) => cartItem.id === item.id);

      if (existing) {
        if (existing.quantity >= 10) return;

        saveCart(
          current.map((cartItem) =>
            cartItem.id === item.id
              ? { ...cartItem, quantity: cartItem.quantity + 1 }
              : cartItem
          )
        );
        return;
      }

      saveCart([...current, { ...item, quantity: 1 }]);
    },
    []
  );

  const updateQuantity = useCallback((id: string, quantity: number) => {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return;

    const current = getSnapshot();

    saveCart(
      current.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((id: string) => {
    saveCart(getSnapshot().filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    saveCart([]);
  }, []);

  const cartCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const value = useMemo(
    () => ({
      items,
      cartCount,
      subtotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }),
    [
      items,
      cartCount,
      subtotal,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }

  return context;
}
