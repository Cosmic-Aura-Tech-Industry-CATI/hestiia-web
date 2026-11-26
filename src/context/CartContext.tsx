'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { ApiFoodItem, Offer } from '../types/api';
import { offersService } from '../services/offers.service';

export interface CartItem {
  id: string; // Unique cart line item ID
  dishId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  isVeg: boolean;
  notes?: string;
}

export interface CartContextType {
  items: CartItem[];
  isHydrated: boolean;
  addToCart: (dish: ApiFoodItem | { id: string; name: string; price: number; image?: string; isVeg?: boolean }, quantity?: number, notes?: string) => void;
  removeFromCart: (dishId: string) => void;
  updateQuantity: (dishId: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  subtotal: number;
  taxAmount: number;
  deliveryCharge: number;
  discountAmount: number;
  promoCode: string;
  appliedOffer?: Offer | null;
  applyPromoCode: (code: string, fulfillmentType?: string) => Promise<{ success: boolean; message: string; discountAmount?: number }>;
  removePromoCode: () => void;
  grandTotal: number;
  totalItemCount: number;
  getItemQuantity: (dishId: string) => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'hestiiya_web_cart';
const TAX_PERCENT = 5; // 5% GST on Restaurant Dining/Takeaway

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const hasHydratedRef = useRef(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [appliedOffer, setAppliedOffer] = useState<Offer | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        } else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.items)) {
          setItems(parsed.items);
          if (parsed.promoCode) setPromoCode(parsed.promoCode);
        }
      }
    } catch {
      // Storage unavailable
    } finally {
      hasHydratedRef.current = true;
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify({
          items,
          promoCode,
        })
      );
    } catch {
      // Storage unavailable or quota exceeded
    }
  }, [items, promoCode]);

  const addToCart = useCallback(
    (dish: ApiFoodItem | { id: string; name: string; price: number; image?: string; isVeg?: boolean }, quantity = 1, notes?: string) => {
      setItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.dishId === dish.id);
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
            notes: notes || updated[existingIndex].notes,
          };
          return updated;
        }

        const dishImage = typeof dish.image === 'string' ? dish.image : (dish.image as any)?.srcSmall || (dish.image as any)?.src || '';

        const newItem: CartItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          dishId: dish.id,
          name: dish.name,
          price: dish.price,
          quantity,
          image: dishImage,
          isVeg: (dish as any).isVeg !== false,
          notes,
        };
        return [...prev, newItem];
      });
    },
    []
  );

  const removeFromCart = useCallback((dishId: string) => {
    setItems((prev) => prev.filter((item) => item.dishId !== dishId));
  }, []);

  const updateQuantity = useCallback((dishId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.dishId !== dishId));
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.dishId === dishId ? { ...item, quantity } : item))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCode('');
    setAppliedOffer(null);
    setDiscountAmount(0);
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const getItemQuantity = useCallback(
    (dishId: string) => {
      const found = items.find((item) => item.dishId === dishId);
      return found ? found.quantity : 0;
    },
    [items]
  );

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [items]);

  // Re-calculate dynamic discount when subtotal or applied offer changes
  useEffect(() => {
    if (!promoCode || !appliedOffer) {
      setDiscountAmount(0);
      return;
    }

    if (subtotal === 0) {
      setDiscountAmount(0);
      return;
    }

    // Auto-revoke coupon if order subtotal falls below minimum requirement
    if (appliedOffer.minOrderValue && subtotal < appliedOffer.minOrderValue) {
      setPromoCode('');
      setAppliedOffer(null);
      setDiscountAmount(0);
      return;
    }

    if (appliedOffer.discountType === 'percentage') {
      let disc = Math.round((subtotal * appliedOffer.discountValue) / 100);
      if (appliedOffer.maxDiscountAmount) {
        disc = Math.min(disc, appliedOffer.maxDiscountAmount);
      }
      setDiscountAmount(disc);
    } else if (appliedOffer.discountType === 'fixed') {
      setDiscountAmount(Math.min(subtotal, appliedOffer.discountValue));
    } else if (appliedOffer.discountType === 'free_shipping') {
      setDiscountAmount(appliedOffer.discountValue || 40);
    }
  }, [subtotal, appliedOffer, promoCode]);

  const isFreeDeliveryCoupon = appliedOffer?.discountType === 'free_shipping';

  const taxableAmount = Math.max(
    0,
    subtotal - (isFreeDeliveryCoupon ? 0 : discountAmount)
  );

  const taxAmount = useMemo(() => {
    return Math.round((taxableAmount * TAX_PERCENT) / 100);
  }, [taxableAmount]);

  const deliveryCharge = useMemo(() => {
    if (subtotal === 0) return 0;
    if (isFreeDeliveryCoupon) return 0;
    return subtotal >= 499 ? 0 : 40; // Free delivery above Rs. 499 or with FREESHIP coupon
  }, [subtotal, isFreeDeliveryCoupon]);

  const grandTotal = useMemo(() => {
    if (subtotal === 0) return 0;
    return taxableAmount + taxAmount + deliveryCharge;
  }, [subtotal, taxableAmount, taxAmount, deliveryCharge]);

  const totalItemCount = useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  const applyPromoCode = useCallback(
    async (code: string, fulfillmentType = 'delivery') => {
      const clean = code.trim().toUpperCase();
      if (!clean) {
        return { success: false, message: 'Please enter a coupon code.' };
      }

      if (subtotal === 0) {
        return { success: false, message: 'Your cart is empty. Please add items before applying a coupon.' };
      }

      try {
        const result = await offersService.validateCoupon({
          code: clean,
          subtotal,
          fulfillmentType,
        });

        if (result.valid) {
          setPromoCode(result.code);
          setDiscountAmount(result.discountAmount);
          if (result.offer) {
            setAppliedOffer(result.offer as Offer);
          } else {
            setAppliedOffer({
              id: `off_${result.code.toLowerCase()}`,
              code: result.code,
              title: result.code,
              discountType: result.discountType,
              discountValue: result.discountValue,
              minOrderValue: 0,
              applicableFulfillment: ['delivery', 'dine-in', 'pickup'],
              displayOnBanner: false,
              isActive: true,
              usedCount: 0,
              perUserLimit: 1,
            });
          }
          return {
            success: true,
            message: result.message || `Coupon '${result.code}' applied successfully!`,
            discountAmount: result.discountAmount,
          };
        } else {
          return {
            success: false,
            message: result.message || `Coupon '${clean}' is invalid or expired.`,
          };
        }
      } catch (err: any) {
        return {
          success: false,
          message: err?.message || `Coupon '${clean}' could not be applied.`,
        };
      }
    },
    [subtotal]
  );

  const removePromoCode = useCallback(() => {
    setPromoCode('');
    setAppliedOffer(null);
    setDiscountAmount(0);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        isHydrated,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        toggleCart: () => setIsCartOpen((prev) => !prev),
        subtotal,
        taxAmount,
        deliveryCharge,
        discountAmount,
        promoCode,
        appliedOffer,
        applyPromoCode,
        removePromoCode,
        grandTotal,
        totalItemCount,
        getItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
