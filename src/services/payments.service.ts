import { ApiClient } from './apiClient';

export const paymentsService = {
  generateQrPayment: async (payload: {
    orderId?: string;
    orderNumber?: string;
    amount?: number;
  }) => {
    return ApiClient.post<{
      success?: boolean;
      qrUrl?: string;
      upiLink?: string;
      payment?: any;
      message?: string;
    }>('/payments/qr', payload);
  },

  submitManualUpi: async (payload: {
    orderId: string;
    orderNumber?: string;
    upiUtr: string;
  }) => {
    return ApiClient.post<{ success?: boolean; message?: string; payment?: any }>(
      '/payments/manual-upi',
      payload
    );
  },
};
