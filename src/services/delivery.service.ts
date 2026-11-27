import { ApiClient } from './apiClient';
import type {
  DeliveryTracking,
  DeliveryZone,
  ServiceabilityCheckResult,
} from '../types/api';

export const deliveryService = {
  checkServiceability: async (pincode: string, address?: string) => {
    return ApiClient.post<ServiceabilityCheckResult>('/delivery/check', {
      pincode,
      address,
    });
  },

  getDeliveryZones: async () => {
    return ApiClient.get<{ success: boolean; zones: DeliveryZone[] }>('/delivery/zones');
  },

  trackOrderDelivery: async (orderNumber: string) => {
    const res = await ApiClient.get<{ success: boolean; tracking: DeliveryTracking }>(
      `/delivery/track/${encodeURIComponent(orderNumber)}`
    );
    if (res.tracking) {
      res.tracking = {
        ...res.tracking,
        id: res.tracking.id || res.tracking._id || res.tracking.orderNumber,
      };
    }
    return res;
  },
};
