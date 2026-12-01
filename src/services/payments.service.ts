import { ApiClient } from './apiClient';

export const paymentsService = {
  submitManualUpi: async (payload: {
    orderId: string;
    orderNumber?: string;
    upiUtr: string;
  }) => {
    return ApiClient.post<{ success?: boolean; message?: string; payment?: any }>(
      '/customer/orders/submit-upi',
      payload
    );
  },
};
