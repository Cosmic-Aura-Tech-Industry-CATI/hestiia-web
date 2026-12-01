import { ApiClient } from './apiClient';
import type { BillQuoteBreakdown } from '../types/api';

export const pricingService = {
  calculateBillQuote: async (payload: {
    items: Array<{ dishId?: string; name: string; price: number; quantity: number }>;
    fulfillmentType?: 'delivery' | 'dine-in' | 'pickup';
    couponCode?: string;
    pincode?: string;
    loyaltyPointsToRedeem?: number;
  }): Promise<BillQuoteBreakdown> => {
    return ApiClient.post<BillQuoteBreakdown>('/customer/pricing/calculate', payload);
  },

  getPublicRules: async () => {
    return ApiClient.get<{ success?: boolean; count: number; rules: any[] }>('/customer/pricing/rules');
  },
};
