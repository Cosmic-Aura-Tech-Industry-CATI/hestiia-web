import { ApiClient } from './apiClient';
import type { PublicTaxConfig } from '../types/api';

export const taxService = {
  getConfig: async (): Promise<{ success?: boolean; config: PublicTaxConfig }> => {
    return ApiClient.get<{ success?: boolean; config: PublicTaxConfig }>('/tax/config');
  },
};
