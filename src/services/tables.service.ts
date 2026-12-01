import { ApiClient } from './apiClient';
import type { PublicTableZoneSummary, PublicTableStats } from '../types/api';

export const tablesService = {
  getZones: async (): Promise<{ count: number; zones: PublicTableZoneSummary[] }> => {
    return ApiClient.get<{ success?: boolean; count: number; zones: PublicTableZoneSummary[] }>(
      '/customer/tables/zones'
    );
  },

  getStats: async (): Promise<PublicTableStats> => {
    return ApiClient.get<PublicTableStats & { success?: boolean }>('/customer/tables/stats');
  },
};
