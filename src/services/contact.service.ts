import { ApiClient } from './apiClient';
import type { CreateContactInquiryDto, ContactInquiryResponse } from '../types/api';

export const contactService = {
  submitInquiry: async (dto: CreateContactInquiryDto) => {
    const res = await ApiClient.post<{
      success: boolean;
      inquiry?: ContactInquiryResponse;
      message: string;
    }>('/contact', dto);
    if (res.inquiry) {
      res.inquiry = { ...res.inquiry, id: res.inquiry.id || res.inquiry._id || '' };
    }
    return res;
  },

  getStatus: async () => {
    return ApiClient.get<{
      success: boolean;
      module: string;
      status: string;
      database: string;
      timestamp: string;
    }>('/contact/status');
  },
};
