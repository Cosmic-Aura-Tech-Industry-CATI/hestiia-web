import { ApiClient } from './apiClient';

export interface OrderMessage {
  id?: string;
  _id?: string;
  orderNumber: string;
  sender: 'customer' | 'admin' | 'staff';
  message: string;
  isRead?: boolean;
  createdAt?: string;
}

export const conversationsService = {
  getMessagesByOrder: async (orderNumber: string) => {
    return ApiClient.get<{ success?: boolean; messages: OrderMessage[] }>(
      `/conversations/${encodeURIComponent(orderNumber)}`
    );
  },

  sendMessage: async (orderNumber: string, payload: { message: string; senderName?: string }) => {
    return ApiClient.post<{ success?: boolean; messageData?: OrderMessage; message?: string }>(
      `/conversations/${encodeURIComponent(orderNumber)}`,
      payload
    );
  },

  markAsRead: async (orderNumber: string) => {
    return ApiClient.patch<{ success?: boolean; message?: string }>(
      `/conversations/${encodeURIComponent(orderNumber)}/read`,
      {}
    );
  },
};
