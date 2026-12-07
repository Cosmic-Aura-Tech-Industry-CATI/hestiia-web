import { ApiClient } from './apiClient';

export const restaurantService = {
  getPublicProfile: async () => {
    return ApiClient.get<{ success?: boolean; restaurant?: any; profile?: any }>('/restaurant');
  },

  getOperationalStatus: async () => {
    return ApiClient.get<{
      success?: boolean;
      orderAcceptanceEnabled?: boolean;
      tableReservationEnabled?: boolean;
      status?: string;
      [key: string]: any;
    }>('/restaurant/status');
  },
};
