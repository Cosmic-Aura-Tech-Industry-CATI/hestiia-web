'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import type { ApiFoodItem, CartFulfillmentType, ServerCart } from '../types/api';
import { cartService } from '../services/cart.service';

export interface CartItem {
  id: string; // Unique cart line item ID
  dishId: string;
  serverDishId?: string; // MongoDB ObjectId if resolved by backend
  name: string;
  price: number;
  quantity: number;
  image?: string;
  isVeg: boolean;
  isMrp?: boolean;
  portion?: 'base' | 'full' | 'half';
  notes?: string;
}

export interface CartContextType {
  items: CartItem[];
  isHydrated: boolean;
  isSyncing: boolean;
  cartError: string | null;
  clearCartError: () => void;
  fulfillmentType: CartFulfillmentType;
  setFulfillmentType: (type: CartFulfillmentType) => void;
  addToCart: (
    dish:
      | ApiFoodItem
      | {
          id: string;
          serverDishId?: string;
          name: string;
          price: number;
          image?: string;
          isVeg?: boolean;
          isMrp?: boolean;
          portion?: 'base' | 'full' | 'half';
        },
    quantity?: number,
    notes?: string
  ) => void;
  removeFromCart: (dishId: string) => void;
  updateQuantity: (dishId: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  subtotal: number;
  taxAmount: number;
  deliveryCharge: number;
  grandTotal: number;
  totalItemCount: number;
  getItemQuantity: (dishId: string) => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'hestiiya_web_cart';
const TAX_PERCENT = 5; // 5% GST on Restaurant Dining/Takeaway

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [fulfillmentType, setFulfillmentTypeState] = useState<CartFulfillmentType>('delivery');
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);
  const hasHydratedRef = useRef(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const syncQueueRef = useRef<Promise<any>>(Promise.resolve());

  const enqueueCartSync = useCallback(<T,>(task: () => Promise<T>): Promise<T> => {
    const next = syncQueueRef.current.then(task, task);
    syncQueueRef.current = next.catch(() => {});
    return next;
  }, []);

  const clearCartError = useCallback(() => setCartError(null), []);

  /**
   * Reconciles server cart state while preserving local dishId slugs for MenuPreview UI match.
   */
  const syncFromServerCart = useCallback((serverCart: ServerCart) => {
    if (!serverCart || !Array.isArray(serverCart.items)) return;

    setItems((prevLocal) =>
      serverCart.items.map((si) => {
        const localMatch = prevLocal.find(
          (li) =>
            li.name.toLowerCase() === si.name.toLowerCase() ||
            (li.dishId === si.dishId && !li.portion) ||
            (li.serverDishId === si.dishId && !li.portion)
        );
        return {
          id: localMatch?.id || `srv-${si.dishId}`,
          dishId: localMatch?.dishId || si.dishId,
          serverDishId: si.dishId,
          name: si.name,
          price: si.price,
          quantity: si.quantity,
          image: si.image || localMatch?.image,
          isVeg: localMatch ? localMatch.isVeg : true,
          isMrp: localMatch?.isMrp,
          portion: localMatch?.portion,
          notes: si.notes ?? localMatch?.notes,
        };
      })
    );

    if (serverCart.fulfillmentType) {
      setFulfillmentTypeState(serverCart.fulfillmentType);
    }
  }, []);

  // 1. Instant Local Hydration + Background Server Cart Sync
  useEffect(() => {
    let localItems: CartItem[] = [];
    let localFulfillment: CartFulfillmentType = 'delivery';

    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          localItems = parsed;
          setItems(parsed);
        } else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.items)) {
          localItems = parsed.items;
          setItems(parsed.items);
          if (parsed.fulfillmentType) {
            const normalizedFulfillment: CartFulfillmentType =
              parsed.fulfillmentType === 'pickup' ? 'pickup' : 'delivery';
            localFulfillment = normalizedFulfillment;
            setFulfillmentTypeState(normalizedFulfillment);
          }
        }
      }
    } catch {
      // Storage unavailable
    } finally {
      hasHydratedRef.current = true;
      setIsHydrated(true);
    }

    // Background sync with backend /api/cart (queued to prevent 409 duplicate Cart.create race)
    let isMounted = true;
    enqueueCartSync(async () => {
      try {
        const serverCart = await cartService.getCart();
        if (!isMounted || !serverCart) return;

        if (serverCart.items.length > 0) {
          syncFromServerCart(serverCart);
        } else if (localItems.length > 0) {
          // Push offline/local items to initialize server cart
          for (const li of localItems) {
            await cartService.addItem(li.serverDishId || li.dishId, li.quantity, li.notes);
          }
          if (localFulfillment !== 'delivery') {
            await cartService.updateFulfillment(localFulfillment);
          }
          const refreshed = await cartService.getCart();
          if (isMounted && refreshed && refreshed.items.length > 0) {
            syncFromServerCart(refreshed);
          }
        }
      } catch {
        // Fallback silently to local cart if backend unavailable
      }
    });

    return () => {
      isMounted = false;
    };
  }, [syncFromServerCart, enqueueCartSync]);

  // 2. Persist state to localStorage on changes
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify({
          items,
          fulfillmentType,
        })
      );
    } catch {
      // Storage unavailable or quota exceeded
    }
  }, [items, fulfillmentType]);

  // 3. Optimistic Add to Cart + Live Server Validation
  const addToCart = useCallback(
    (
      dish:
        | ApiFoodItem
        | {
            id: string;
            serverDishId?: string;
            name: string;
            price: number;
            image?: string;
            isVeg?: boolean;
            isMrp?: boolean;
            portion?: 'base' | 'full' | 'half';
          },
      quantity = 1,
      notes?: string
    ) => {
      setCartError(null);
      const dishPortion = (dish as any).portion as 'full' | 'half' | undefined;
      const baseServerId = (dish as any).serverDishId || dish.id.split('::')[0];
      let resolvedServerDishId: string | undefined = baseServerId;

      setItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) =>
            item.dishId === dish.id ||
            (item.name.toLowerCase() === dish.name.toLowerCase() && item.portion === dishPortion)
        );
        if (existingIndex > -1) {
          resolvedServerDishId = prev[existingIndex].serverDishId || baseServerId;
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
            notes: notes || updated[existingIndex].notes,
          };
          return updated;
        }

        const dishImage =
          typeof dish.image === 'string'
            ? dish.image
            : (dish.image as any)?.srcSmall || (dish.image as any)?.src || '';

        const newItem: CartItem = {
          id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          dishId: dish.id,
          serverDishId: baseServerId,
          name: dish.name,
          price: dish.price,
          quantity,
          image: dishImage,
          isVeg: (dish as any).isVeg !== false,
          isMrp: Boolean((dish as any).isMrp),
          portion: dishPortion,
          notes,
        };
        return [...prev, newItem];
      });

      // Background sync with backend /api/cart/items (serialized via queue)
      setIsSyncing(true);
      enqueueCartSync(() => cartService.addItem(resolvedServerDishId || baseServerId, quantity, notes))
        .then((res) => {
          if (res.success && res.cart) {
            syncFromServerCart(res.cart);
          } else if (!res.success && res.message) {
            const msgLower = res.message.toLowerCase();
            if (msgLower.includes('sold out') || msgLower.includes('unavailable')) {
              setCartError(res.message);
              // Rollback optimistic addition for sold-out dish
              setItems((prev) => prev.filter((item) => item.dishId !== dish.id));
            }
          }
        })
        .finally(() => setIsSyncing(false));
    },
    [syncFromServerCart, enqueueCartSync]
  );

  // 4. Optimistic Remove Item + Server Sync
  const removeFromCart = useCallback(
    (dishId: string) => {
      setCartError(null);
      let targetServerId = dishId;

      setItems((prev) => {
        const found = prev.find((i) => i.dishId === dishId || i.serverDishId === dishId);
        if (found?.serverDishId) targetServerId = found.serverDishId;
        return prev.filter((item) => item.dishId !== dishId && item.serverDishId !== dishId);
      });

      enqueueCartSync(() => cartService.removeItem(targetServerId)).then((res) => {
        if (res.success && res.cart) {
          syncFromServerCart(res.cart);
        }
      });
    },
    [syncFromServerCart, enqueueCartSync]
  );

  // 5. Optimistic Update Quantity + Server Sync
  const updateQuantity = useCallback(
    (dishId: string, quantity: number) => {
      setCartError(null);
      let targetServerId = dishId;

      if (quantity <= 0) {
        removeFromCart(dishId);
        return;
      }

      setItems((prev) =>
        prev.map((item) => {
          if (item.dishId === dishId || item.serverDishId === dishId) {
            if (item.serverDishId) targetServerId = item.serverDishId;
            return { ...item, quantity };
          }
          return item;
        })
      );

      enqueueCartSync(() => cartService.updateItem(targetServerId, { quantity })).then((res) => {
        if (res.success && res.cart) {
          syncFromServerCart(res.cart);
        }
      });
    },
    [removeFromCart, syncFromServerCart, enqueueCartSync]
  );

  // 6. Clear Cart
  const clearCart = useCallback(() => {
    setItems([]);
    setCartError(null);
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Ignore
    }
    enqueueCartSync(() => cartService.clearCart()).catch(() => {});
  }, [enqueueCartSync]);

  // 7. Update Fulfillment Type ('delivery' | 'pickup')
  const setFulfillmentType = useCallback(
    (type: CartFulfillmentType) => {
      setFulfillmentTypeState(type);
      enqueueCartSync(() => cartService.updateFulfillment(type)).then((res) => {
        if (res.success && res.cart) {
          syncFromServerCart(res.cart);
        }
      });
    },
    [syncFromServerCart, enqueueCartSync]
  );

  const getItemQuantity = useCallback(
    (dishId: string) => {
      const found = items.find((item) => item.dishId === dishId || item.serverDishId === dishId);
      return found ? found.quantity : 0;
    },
    [items]
  );

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [items]);

  const taxableSubtotal = useMemo(() => {
    return items.reduce((acc, item) => (item.isMrp ? acc : acc + item.price * item.quantity), 0);
  }, [items]);

  const taxableAmount = subtotal;
  const taxableForGst = taxableSubtotal;

  const taxAmount = useMemo(() => {
    return Math.round((taxableForGst * TAX_PERCENT) / 100);
  }, [taxableForGst]);

  // Delivery charge applies STRICTLY to Home Delivery; Takeaway Pickup is always FREE (₹0)
  const deliveryCharge = useMemo(() => {
    if (subtotal === 0) return 0;
    if (fulfillmentType !== 'delivery') return 0;
    return subtotal >= 499 ? 0 : 40;
  }, [subtotal, fulfillmentType]);

  const grandTotal = useMemo(() => {
    if (subtotal === 0) return 0;
    return taxableAmount + taxAmount + deliveryCharge;
  }, [subtotal, taxableAmount, taxAmount, deliveryCharge]);

  const totalItemCount = useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isHydrated,
        isSyncing,
        cartError,
        clearCartError,
        fulfillmentType,
        setFulfillmentType,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        subtotal,
        taxAmount,
        deliveryCharge,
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
