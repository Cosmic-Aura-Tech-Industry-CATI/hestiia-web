import { ApiClient } from './apiClient';

export interface GenerateQrPaymentResponse {
  success?: boolean;
  provider?: string;
  upiId?: string;
  payeeName?: string;
  merchantName?: string;
  amount?: number;
  upiUri?: string;
  upiLink?: string;
  qrUri?: string;
  qrUrl?: string;
  transactionReference?: string;
  paymentReference?: string;
  payment?: any;
  message?: string;
}

export const paymentsService = {
  generateQrPayment: async (payload: {
    orderId?: string;
    orderNumber?: string;
    phone?: string;
    trackingToken?: string;
    amount?: number;
  }): Promise<GenerateQrPaymentResponse> => {
    return ApiClient.post<GenerateQrPaymentResponse>('/payments/qr', payload);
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
