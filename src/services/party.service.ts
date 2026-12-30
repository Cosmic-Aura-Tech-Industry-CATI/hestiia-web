import { ApiClient } from './apiClient';
import type { CreatePartyInquiryDto, PartyInquiryApiResponse } from '../types/api';

export type { PartyInquiryApiResponse };

/**
 * Cleaner / sanitizer for party inquiry payload before submitting to backend POST /api/party
 */
export function cleanPartyInquiryPayload(dto: CreatePartyInquiryDto): CreatePartyInquiryDto {
  const allowedEvents: CreatePartyInquiryDto['eventType'][] = [
    'birthday',
    'anniversary',
    'corporate',
    'family_gathering',
    'other',
  ];

  const cleanedGuestCount = Math.max(1, Math.min(500, parseInt(String(dto.guestCount), 10) || 10));

  return {
    customerName: dto.customerName.trim(),
    phone: dto.phone.trim(),
    email: dto.email?.trim() || undefined,
    eventType: allowedEvents.includes(dto.eventType) ? dto.eventType : 'other',
    preferredDate: dto.preferredDate.trim(),
    guestCount: cleanedGuestCount,
    budgetRange: dto.budgetRange?.trim() || undefined,
    specialRequirements: dto.specialRequirements?.trim() || undefined,
  };
}

export const partyService = {
  createInquiry: async (dto: CreatePartyInquiryDto): Promise<PartyInquiryApiResponse> => {
    const cleaned = cleanPartyInquiryPayload(dto);
    return ApiClient.post<PartyInquiryApiResponse>('/party', cleaned);
  },

  getMyInquiriesByPhone: async (
    phone: string
  ): Promise<{ success: boolean; count: number; inquiries: any[] }> => {
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    return ApiClient.get<{ success: boolean; count: number; inquiries: any[] }>(
      `/party/my-inquiries?phone=${encodeURIComponent(cleanPhone)}`
    );
  },

  trackInquiry: async (id: string): Promise<{ success: boolean; inquiry: any }> => {
    const cleanId = String(id || '').trim().replace(/^#/, '').trim();
    return ApiClient.get<{ success: boolean; inquiry: any }>(
      `/party/track/${encodeURIComponent(cleanId)}`
    );
  },
};
