import { ApiClient } from './apiClient';
import type { WishlistResponse } from '../types/api';

export const wishlistService = {
  getWishlist: async (): Promise<WishlistResponse> => {
    return ApiClient.get<WishlistResponse>('/customer/wishlist');
  },

  addItem: async (menuItemId: string) => {
    return ApiClient.post<{
      success?: boolean;
      alreadyExists?: boolean;
      totalItems?: number;
      message?: string;
    }>(`/customer/wishlist/items/${encodeURIComponent(menuItemId)}`, {});
  },

  removeItem: async (menuItemId: string) => {
    return ApiClient.delete<{
      success?: boolean;
      totalItems?: number;
      message?: string;
    }>(`/customer/wishlist/items/${encodeURIComponent(menuItemId)}`);
  },

  clearWishlist: async () => {
    return ApiClient.delete<{ success?: boolean; message?: string }>('/customer/wishlist');
  },
};
