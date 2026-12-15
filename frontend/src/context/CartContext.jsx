import React, { createContext, useContext, useEffect, useState } from 'react';
import { useToast } from './ToastContext';
import { trackAddToCart } from '../utils/analytics';

const CartContext = createContext(null);
const CART_KEY = 'sghf_mern_cart_v2';
const PENDING_ORDER_KEY = 'sghf_pending_whatsapp_order_v1';
export const FREE_SHIPPING_THRESHOLD = 999;

export function CartProvider({ children }) {
  const { pushToast } = useToast();
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  });
  const [pendingOrder, setPendingOrder] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(PENDING_ORDER_KEY)) || null;
    } catch {
      return null;
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  useEffect(() => {
    try {
      if (pendingOrder) {
        localStorage.setItem(PENDING_ORDER_KEY, JSON.stringify(pendingOrder));
      } else {
        localStorage.removeItem(PENDING_ORDER_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [pendingOrder]);

  const addItem = (product, variantIndex = 0, qty = 1) => {
    const variant = product.variants?.[variantIndex] || product.variants?.[0];
    if (!variant) return;

    setItems((prev) => {
      const existingIdx = prev.findIndex((i) => i.slug === product.slug && i.size === variant.size);
      if (existingIdx > -1) {
        const next = [...prev];
        next[existingIdx] = { ...next[existingIdx], qty: next[existingIdx].qty + qty };
        return next;
      }
      return [
        ...prev,
        {
          productId: product._id || product.slug,
          slug: product.slug,
          name: product.name,
          teluguName: product.teluguName || '',
          image: product.image,
          isNonVeg: product.isNonVeg,
          size: variant.size,
          price: variant.price,
          mrp: variant.mrp,
          qty,
        },
      ];
    });
    trackAddToCart(product, variant, qty);
    pushToast(`Added ${product.name} (${variant.size}) to cart`);
  };

  const updateQty = (slug, size, delta) => {
    setItems((prev) =>
      prev
        .map((it) => (it.slug === slug && it.size === size ? { ...it, qty: it.qty + delta } : it))
        .filter((it) => it.qty > 0)
    );
  };

  const removeItem = (slug, size) => {
    setItems((prev) => prev.filter((it) => !(it.slug === slug && it.size === size)));
  };

  const clearCart = () => setItems([]);
  const clearPendingOrder = () => setPendingOrder(null);

  const itemCount = items.reduce((s, it) => s + it.qty, 0);
  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
  const totalMrp = items.reduce((s, it) => s + (it.mrp || it.price) * it.qty, 0);
  const mrpSavings = Math.max(0, totalMrp - subtotal);
  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        mrpSavings,
        freeShippingRemaining,
        pendingOrder,
        setPendingOrder,
        clearPendingOrder,
        drawerOpen,
        setDrawerOpen,
        quickViewProduct,
        setQuickViewProduct,
        addItem,
        updateQty,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
