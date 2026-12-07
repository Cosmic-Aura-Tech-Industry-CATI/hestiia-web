import { ApiClient } from './apiClient';
import type { PublicTaxConfig } from '../types/api';

export const taxService = {
  calculateTax: async (payload: { subtotal: number; items?: any[] }) => {
    return ApiClient.post<{ success?: boolean; taxAmount: number; [key: string]: any }>('/tax/calculate', payload);
  },

  getEstimate: async (subtotal?: number) => {
    const qs = subtotal !== undefined ? `?subtotal=${encodeURIComponent(String(subtotal))}` : '';
    return ApiClient.get<{ success?: boolean; [key: string]: any }>(`/tax/estimate${qs}`);
  },

  getConfig: async (): Promise<{ success?: boolean; config: PublicTaxConfig }> => {
    return ApiClient.get<{ success?: boolean; config: PublicTaxConfig }>('/tax/config');
  },

  getStatus: async () => {
    return ApiClient.get<{ success?: boolean; status: string; [key: string]: any }>('/tax/status');
  },
};
