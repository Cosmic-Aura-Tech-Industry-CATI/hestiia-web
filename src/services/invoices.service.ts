import { ApiClient } from './apiClient';
import type { PublicInvoiceResponse } from '../types/api';

export const invoicesService = {
  getInvoiceDetails: async (identifier: string): Promise<PublicInvoiceResponse> => {
    const res = await ApiClient.get<PublicInvoiceResponse>(
      `/customer/invoices/${encodeURIComponent(identifier.trim())}`
    );
    if (res.invoice) {
      res.invoice = {
        ...res.invoice,
        id: res.invoice.id || res.invoice._id || res.invoice.invoiceNumber,
      };
    }
    return res;
  },
};
