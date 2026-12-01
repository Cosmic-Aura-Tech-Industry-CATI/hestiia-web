import { ApiClient, setStoredGuestId } from './apiClient';
import type {
  CartFulfillmentType,
  ServerCart,
  ServerCartItem,
  CartApiResponse,
} from '../types/api';

/**
 * Cleaner: Normalizes a single server cart item into a clean, safe object.
 */
export function cleanCartItem(raw: any): ServerCartItem {
  const dishId = String(raw?.dishId || raw?.id || raw?._id || '').trim();
  const name = typeof raw?.name === 'string' && raw.name.trim() ? raw.name.trim() : 'Artisanal Dish';
  const rawPrice = Number(raw?.price);
  const price = !isNaN(rawPrice) && rawPrice >= 0 ? rawPrice : 0;

  const rawQty = parseInt(String(raw?.quantity ?? 1), 10);
  const quantity = !isNaN(rawQty) && rawQty >= 1 ? rawQty : 1;

  const rawTotal = Number(raw?.total);
  const total = !isNaN(rawTotal) && rawTotal >= 0 ? rawTotal : price * quantity;

  let image = typeof raw?.image === 'string' ? raw.image.trim() : '';
  if (!image || image.includes('default-dish.webp')) {
    image = '/brand/logo.webp';
  }

  const notes = typeof raw?.notes === 'string' ? raw.notes.trim() : undefined;

  return {
    dishId,
    name,
    price,
    quantity,
    total,
    image,
    notes: notes || undefined,
    addedAt: raw?.addedAt ? String(raw.addedAt) : undefined,
  };
}

/**
 * Cleaner: Normalizes backend cart payload into strongly typed ServerCart.
 * Also persists server-issued guestId in local storage.
 */
export function cleanCartResponse(raw: any): ServerCart | null {
  if (!raw || typeof raw !== 'object') return null;

  const cartObj = raw?.cart || raw?.data?.cart || raw;
  if (!cartObj || typeof cartObj !== 'object') return null;

  if (cartObj.guestId && typeof cartObj.guestId === 'string') {
    setStoredGuestId(cartObj.guestId);
  }

  const rawItems = Array.isArray(cartObj.items) ? cartObj.items : [];
  const items = rawItems
    .filter((i: any) => i && typeof i === 'object' && (i.dishId || i.id || i._id))
    .map(cleanCartItem);

  const rawFulfillment = String(cartObj.fulfillmentType || 'delivery').toLowerCase();
  const fulfillmentType: CartFulfillmentType =
    rawFulfillment === 'dine-in' || rawFulfillment === 'pickup' ? rawFulfillment : 'delivery';

  const subtotal = Number(cartObj.subtotal) || 0;
  const taxAmount = Number(cartObj.taxAmount) || 0;
  const deliveryCharge = Number(cartObj.deliveryCharge) || 0;
  const discountAmount = Number(cartObj.discountAmount) || 0;
  const grandTotal = Number(cartObj.grandTotal) || Math.max(0, subtotal + taxAmount + deliveryCharge - discountAmount);

  return {
    id: cartObj.id || cartObj._id,
    guestId: String(cartObj.guestId || ''),
    fulfillmentType,
    items,
    subtotal,
    taxAmount,
    deliveryCharge,
    discountAmount,
    grandTotal,
    appliedCoupon: typeof cartObj.appliedCoupon === 'string' ? cartObj.appliedCoupon.trim() : '',
  };
}

export const cartService = {
  /**
   * 1. Fetch or Initialize persistent guest cart from backend
   * GET /api/cart
   */
  getCart: async (): Promise<ServerCart | null> => {
    try {
      const res = await ApiClient.get<CartApiResponse>('/cart');
      return cleanCartResponse(res);
    } catch {
      return null;
    }
  },

  /**
   * 2. Add a dish to server cart (validates availability & live price)
   * POST /api/cart/items
   */
  addItem: async (
    dishId: string,
    quantity = 1,
    notes?: string
  ): Promise<{ success: boolean; cart?: ServerCart | null; message?: string }> => {
    try {
      const res = await ApiClient.post<CartApiResponse>('/cart/items', {
        dishId,
        quantity,
        notes,
      });
      return {
        success: true,
        cart: cleanCartResponse(res),
        message: res?.message,
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Unable to add item to tray.',
      };
    }
  },

  /**
   * 3. Update item quantity or special cooking notes
   * PATCH /api/cart/items/:dishId
   */
  updateItem: async (
    dishId: string,
    updates: { quantity?: number; notes?: string }
  ): Promise<{ success: boolean; cart?: ServerCart | null; message?: string }> => {
    try {
      const res = await ApiClient.patch<CartApiResponse>(`/cart/items/${encodeURIComponent(dishId)}`, updates);
      return {
        success: true,
        cart: cleanCartResponse(res),
        message: res?.message,
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Unable to update item.',
      };
    }
  },

  /**
   * 4. Remove single item from cart
   * DELETE /api/cart/items/:dishId
   */
  removeItem: async (dishId: string): Promise<{ success: boolean; cart?: ServerCart | null }> => {
    try {
      const res = await ApiClient.delete<CartApiResponse>(`/cart/items/${encodeURIComponent(dishId)}`);
      return {
        success: true,
        cart: cleanCartResponse(res),
      };
    } catch {
      return { success: false };
    }
  },

  /**
   * 5. Clear entire server cart
   * DELETE /api/cart
   */
  clearCart: async (): Promise<{ success: boolean; cart?: ServerCart | null }> => {
    try {
      const res = await ApiClient.delete<CartApiResponse>('/cart');
      return {
        success: true,
        cart: cleanCartResponse(res),
      };
    } catch {
      return { success: false };
    }
  },

  /**
   * 6. Switch Fulfillment Type ('delivery' | 'dine-in' | 'pickup')
   * PATCH /api/cart/fulfillment
   */
  updateFulfillment: async (
    fulfillmentType: CartFulfillmentType
  ): Promise<{ success: boolean; cart?: ServerCart | null; message?: string }> => {
    try {
      const res = await ApiClient.patch<CartApiResponse>('/cart/fulfillment', { fulfillmentType });
      return {
        success: true,
        cart: cleanCartResponse(res),
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Failed to update service type.',
      };
    }
  },

  /**
   * 7. Apply Promotional Coupon on Server Cart
   * POST /api/cart/coupon
   */
  applyCoupon: async (
    couponCode: string
  ): Promise<{ success: boolean; cart?: ServerCart | null; discountAmount?: number; message?: string }> => {
    try {
      const res = await ApiClient.post<any>('/cart/coupon', { couponCode: couponCode.trim().toUpperCase() });
      const cleanedCart = cleanCartResponse(res?.cart || res?.data?.cart || res);
      return {
        success: true,
        cart: cleanedCart,
        discountAmount: Number(res?.discountAmount ?? res?.data?.discountAmount ?? cleanedCart?.discountAmount ?? 0),
        message: res?.message || 'Promotional offer applied.',
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'Invalid or expired coupon code.',
      };
    }
  },
};
