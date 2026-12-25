import { ApiClient } from './apiClient';
import type { BillQuoteBreakdown } from '../types/api';

export const pricingService = {
  calculateBillQuote: async (payload: {
    items: Array<{ dishId?: string; name: string; price: number; quantity: number }>;
    fulfillmentType?: 'delivery' | 'pickup';
    couponCode?: string;
    pincode?: string;
    customerLat?: number;
    customerLng?: number;
    loyaltyPointsToRedeem?: number;
  }): Promise<BillQuoteBreakdown> => {
    return ApiClient.post<BillQuoteBreakdown>('/pricing/calculate', payload);
  },

  getPublicRules: async () => {
    return ApiClient.get<{ success?: boolean; count: number; rules: any[] }>('/pricing/rules');
  },

  getTaxEstimate: async (subtotal?: number) => {
    const qs = subtotal !== undefined ? `?subtotal=${encodeURIComponent(String(subtotal))}` : '';
    return ApiClient.get<{ success?: boolean; [key: string]: any }>(`/pricing/tax-estimate${qs}`);
  },

  getStatus: async () => {
    return ApiClient.get<{ success?: boolean; status: string; [key: string]: any }>('/pricing/status');
  },
};
