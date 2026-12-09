import { ApiClient } from './apiClient';
import type { WishlistResponse } from '../types/api';

export const wishlistService = {
  getSession: async () => {
    return ApiClient.get<{ success?: boolean; guestId?: string }>('/wishlist/session');
  },

  getWishlist: async (): Promise<WishlistResponse> => {
    return ApiClient.get<WishlistResponse>('/wishlist');
  },

  checkStatus: async (menuItemId: string) => {
    return ApiClient.get<{ success?: boolean; inWishlist: boolean }>(
      `/wishlist/items/${encodeURIComponent(menuItemId)}/status`
    );
  },

  addItem: async (menuItemId: string) => {
    return ApiClient.post<{
      success?: boolean;
      alreadyExists?: boolean;
      totalItems?: number;
      message?: string;
    }>(`/wishlist/items/${encodeURIComponent(menuItemId)}`, {});
  },

  removeItem: async (menuItemId: string) => {
    return ApiClient.delete<{
      success?: boolean;
      totalItems?: number;
      message?: string;
    }>(`/wishlist/items/${encodeURIComponent(menuItemId)}`);
  },

  clearWishlist: async () => {
    return ApiClient.delete<{ success?: boolean; message?: string }>('/wishlist');
  },
};
