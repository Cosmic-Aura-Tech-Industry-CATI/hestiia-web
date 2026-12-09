import { ApiClient } from './apiClient';
import type {
  LoyaltyProfileResponse,
  LoyaltyRewardsCatalogResponse,
  RedeemPointsResponse,
  RedeemVoucherResponse,
} from '../types/api';

export const loyaltyService = {
  getRewardsCatalog: async (): Promise<LoyaltyRewardsCatalogResponse> => {
    return ApiClient.get<LoyaltyRewardsCatalogResponse>('/loyalty/rewards');
  },

  getProfile: async (phone: string): Promise<LoyaltyProfileResponse> => {
    return ApiClient.get<LoyaltyProfileResponse>(
      `/loyalty/profile?phone=${encodeURIComponent(phone.trim())}`
    );
  },

  redeemPoints: async (payload: {
    phone: string;
    points: number;
    orderNumber?: string;
  }): Promise<RedeemPointsResponse> => {
    return ApiClient.post<RedeemPointsResponse>('/loyalty/redeem', payload);
  },

  redeemVoucher: async (payload: {
    phone: string;
    voucherId: string;
  }): Promise<RedeemVoucherResponse> => {
    return ApiClient.post<RedeemVoucherResponse>('/loyalty/vouchers/redeem', payload);
  },

  getStatus: async () => {
    return ApiClient.get<{ success?: boolean; status: string; [key: string]: any }>('/loyalty/status');
  },
};
