import { ApiClient } from './apiClient';
import type {
  DeliveryTracking,
  DeliveryZone,
  ServiceabilityCheckResult,
} from '../types/api';

export const deliveryService = {
  checkServiceability: async (pincode: string, address?: string) => {
    const query = new URLSearchParams();
    query.set('pincode', pincode.trim());
    if (address?.trim()) {
      query.set('address', address.trim());
    }
    return ApiClient.get<ServiceabilityCheckResult>(`/delivery/serviceability?${query.toString()}`);
  },

  getDeliveryZones: async () => {
    return ApiClient.get<{ success: boolean; zones: DeliveryZone[] }>('/delivery/zones');
  },

  getStatus: async () => {
    return ApiClient.get<{ success: boolean; status: string; [key: string]: any }>('/delivery/status');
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

  geocodeLocation: async (
    address?: string,
    pincode?: string,
    signal?: AbortSignal
  ): Promise<{
    success?: boolean;
    found: boolean;
    lat?: number;
    lng?: number;
    displayName?: string;
    distanceKm?: number;
    deliveryFee: number;
    isFreeDelivery: boolean;
    freeDeliveryRadiusKm?: number;
    extraKmDeliveryCharge?: number;
    reason?: string;
  }> => {
    const query = new URLSearchParams();
    if (address?.trim()) query.set('address', address.trim());
    if (pincode?.trim()) query.set('pincode', pincode.trim());
    return ApiClient.request(`/delivery/geocode?${query.toString()}`, {
      method: 'GET',
      signal,
    });
  },
};
