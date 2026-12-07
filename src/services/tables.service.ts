import { ApiClient } from './apiClient';
import type { PublicTableZoneSummary, PublicTableStats } from '../types/api';

export const tablesService = {
  getTables: async () => {
    return ApiClient.get<{ success?: boolean; tables: any[] }>('/tables');
  },

  getTableById: async (id: string) => {
    return ApiClient.get<{ success?: boolean; table: any }>(`/tables/${encodeURIComponent(id)}`);
  },

  getZones: async (): Promise<{ count: number; zones: PublicTableZoneSummary[] }> => {
    return ApiClient.get<{ success?: boolean; count: number; zones: PublicTableZoneSummary[] }>(
      '/tables/zones'
    );
  },

  getStats: async (): Promise<PublicTableStats> => {
    return ApiClient.get<PublicTableStats & { success?: boolean }>('/tables/stats');
  },
};
