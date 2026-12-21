"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { AuthContext } from "@/context/AuthContext";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  specs: string;
  image: string;
  type?: "PCB" | "3D_PRINT" | string;
  params?: any;
  uploadFileId?: string;
  uploadFileName?: string;
}

interface CartContextType {
  cart: CartItem[];
  wishlist: string[];
  pincode: string;
  setPincode: (pin: string) => void;
  couponCode: string;
  promoCode: string;
  discountPercentage: number;
  applyCoupon: (code: string) => boolean;
  applyPromoCode: (code: string) => boolean;
  removeCoupon?: () => void;
  discountLabel?: string | null;
  addToCart: (
    item: {
      id: string;
      name: string;
      price: number;
      originalPrice?: number;
      specs: string;
      image: string;
      quantity?: number;
      type?: "PCB" | "3D_PRINT" | string;
      params?: any;
      uploadFileId?: string;
      uploadFileName?: string;
    },
    openDrawer?: boolean
  ) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  toggleWishlist: (id: string) => void;
  isWishlisted: (id: string) => boolean;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  subtotal: number;
  discountAmount: number;
  gstAmount: number;
  shippingFee: number;
  grandTotal: number;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

function normalizeItemKey(raw: CartItem): string {
  const isCustom = Boolean(raw.type || raw.uploadFileId || (raw as { quote?: unknown }).quote);
  if (isCustom) return `id:${raw.id}`;
  const cleanName = String(raw.name || "")
    .replace(/&#x2F;/gi, "/")
    .replace(/&amp;/gi, "&")
    .trim()
    .toLowerCase();
  return cleanName ? `catalog:${cleanName}::${Number(raw.price) || 0}` : `id:${raw.id}`;
}

function deduplicateCartItems(items: CartItem[]): CartItem[] {
  const byId = new Map<string, CartItem>();
  for (const raw of items) {
    if (!raw || typeof raw !== "object" || !raw.id) continue;
    const qty = Math.min(99, Math.max(1, Math.floor(Number(raw.quantity) || 1)));
    const key = byId.has(raw.id) ? raw.id : normalizeItemKey(raw);
    const existing =
      byId.get(raw.id) ||
      Array.from(byId.values()).find((item) => normalizeItemKey(item) === key);
    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + qty);
    } else {
      byId.set(raw.id, { ...raw, quantity: qty });
    }
  }
  return Array.from(byId.values());
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useContext(AuthContext);
  const user = auth?.user || null;

  // Production Store: Starts empty and loads user's real cart from localStorage
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const isSyncingServer = useRef(false);

  // 1. Initial Load from Local Storage (Fast local restore)
  useEffect(() => {
    try {
      const saved = localStorage.getItem("partsly_cart_items");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCart(deduplicateCartItems(parsed));
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // 2. Cross-Device Server Sync (Flipkart-Style)
  useEffect(() => {
    if (!user || !isInitialized) return;

    let isCancelled = false;
    async function syncDatabaseCart() {
      try {
        const res = await fetch("/api/cart");
        if (res.ok && !isCancelled) {
          const data = await res.json();
          if (data.success && Array.isArray(data.items) && data.items.length > 0) {
            setCart((currentLocal) => {
              const merged = deduplicateCartItems(currentLocal);
              for (const serverItem of data.items) {
                if (!serverItem?.id) continue;
                const serverQty = Math.min(99, Math.max(1, Math.floor(Number(serverItem.quantity) || 1)));
                const serverKey = normalizeItemKey(serverItem);
                const idx = merged.findIndex(
                  (i) => i.id === serverItem.id || normalizeItemKey(i) === serverKey
                );
                if (idx >= 0) {
                  merged[idx] = {
                    ...merged[idx],
                    quantity: Math.max(merged[idx].quantity, serverQty),
                  };
                } else {
                  merged.push({ ...serverItem, quantity: serverQty });
                }
              }
              return merged;
            });
          }
        }
      } catch {
        // Fall back to local items silently
      }
    }

    syncDatabaseCart();

    return () => {
      isCancelled = true;
    };
  }, [user?.id, isInitialized]);

  // 3. Persist cart changes to LocalStorage and Database
  useEffect(() => {
    if (!isInitialized) return;

    try {
      localStorage.setItem("partsly_cart_items", JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }

    if (user && !isSyncingServer.current) {
      const timer = setTimeout(async () => {
        try {
          isSyncingServer.current = true;
          const res = await fetch("/api/cart", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: cart }),
          });
          if (!res.ok) {
            console.warn("[OPTIMISTIC CART SYNC] Server sync returned status:", res.status);
          }
        } catch (err) {
          console.warn("[OPTIMISTIC CART SYNC] Network background sync deferred:", err);
        } finally {
          isSyncingServer.current = false;
        }
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [cart, isInitialized, user?.id]);

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [pincode, setPincode] = useState("560001");
  const [couponCode, setCouponCode] = useState("");
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [fixedDiscount, setFixedDiscount] = useState(0);
  const [maxDiscountCap, setMaxDiscountCap] = useState<number | null>(null);
  const [minCouponOrderAmount, setMinCouponOrderAmount] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const applyCoupon = (code: string): boolean => {
    const formatted = code.trim().toUpperCase();
    if (formatted === "PARTSLY10" || formatted === "WELCOME10" || formatted === "MAKER10") {
      setCouponCode(formatted);
      setDiscountPercentage(10);
      setFixedDiscount(0);
      setMaxDiscountCap(500);
      setMinCouponOrderAmount(499);
      return true;
    } else if (formatted === "PARTSLY20") {
      setCouponCode(formatted);
      setDiscountPercentage(20);
      setFixedDiscount(0);
      setMaxDiscountCap(null);
      setMinCouponOrderAmount(0);
      return true;
    } else if (formatted === "VIP200" || formatted === "WELCOME200" || formatted === "LAUNCH200") {
      setCouponCode(formatted);
      setFixedDiscount(200);
      setDiscountPercentage(0);
      setMaxDiscountCap(null);
      setMinCouponOrderAmount(499);
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setCouponCode("");
    setDiscountPercentage(0);
    setFixedDiscount(0);
    setMaxDiscountCap(null);
    setMinCouponOrderAmount(0);
  };

  const addToCart = (
    item: {
      id: string;
      name: string;
      price: number;
      originalPrice?: number;
      specs: string;
      image: string;
      quantity?: number;
      type?: "PCB" | "3D_PRINT" | string;
      params?: any;
      uploadFileId?: string;
      uploadFileName?: string;
    },
    openDrawer: boolean = false
  ) => {
    const qtyToAdd = item.quantity || 1;
    const incomingKey = normalizeItemKey({ ...item, quantity: qtyToAdd });
    setCart((prev) => {
      const existing = prev.find(
        (c) => c.id === item.id || normalizeItemKey(c) === incomingKey
      );
      if (existing) {
        return prev.map((c) =>
          c.id === existing.id
            ? { ...c, quantity: Math.min(99, c.quantity + qtyToAdd) }
            : c
        );
      }
      return [...prev, { ...item, quantity: qtyToAdd }];
    });
    if (openDrawer) {
      setIsCartOpen(true);
    }
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, quantity: Math.min(99, Math.max(1, c.quantity + delta)) } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const setQuantity = (id: string, quantity: number) => {
    const validQty = Math.min(99, Math.max(1, Math.floor(quantity)));
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, quantity: validQty } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const toggleWishlist = (id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((w) => w !== id) : [...prev, id]
    );
  };

  const isWishlisted = (id: string) => wishlist.includes(id);

  const clearCart = () => {
    setCart([]);
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const meetsCouponMin = subtotal >= minCouponOrderAmount;
  const rawDiscountAmount = !meetsCouponMin
    ? 0
    : fixedDiscount > 0
      ? Math.min(subtotal, fixedDiscount)
      : Math.round((subtotal * discountPercentage) / 100);
  const discountAmount =
    maxDiscountCap !== null ? Math.min(rawDiscountAmount, maxDiscountCap) : rawDiscountAmount;
  const netItemsAmount = Math.max(0, subtotal - discountAmount);
  // Catalog prices are GST-inclusive: Extract 18% GST rather than double-charging
  const taxableAmount = Math.round((netItemsAmount / 1.18) * 100) / 100;
  const gstAmount = Math.round((netItemsAmount - taxableAmount) * 100) / 100;
  const shippingFee = 0;
  const grandTotal = netItemsAmount;

  const discountLabel =
    fixedDiscount > 0
      ? `₹${fixedDiscount} OFF`
      : discountPercentage > 0
        ? `${discountPercentage}% OFF`
        : null;

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        pincode,
        setPincode,
        couponCode,
        promoCode: couponCode,
        discountPercentage,
        applyCoupon,
        applyPromoCode: applyCoupon,
        removeCoupon,
        discountLabel,
        addToCart,
        removeFromCart,
        updateQuantity,
        setQuantity,
        toggleWishlist,
        isWishlisted,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        subtotal,
        discountAmount,
        gstAmount,
        shippingFee,
        grandTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
