import { ApiClient } from './apiClient';
import type {
  PublicEventsListResponse,
  PublicEventDetailResponse,
  CreateEventInquiryDto,
  EventInquiryResponse,
} from '../types/api';

export const eventsService = {
  getPublishedEvents: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<PublicEventsListResponse> => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.search?.trim()) query.set('search', params.search.trim());
    const qs = query.toString() ? `?${query.toString()}` : '';

    const res = await ApiClient.get<PublicEventsListResponse>(`/events${qs}`);
    return {
      ...res,
      events: (res.events || []).map((ev) => ({
        ...ev,
        id: ev.id || ev._id || '',
        media: (ev.media || []).map((m) => ({ ...m, id: m.id || m._id || '' })),
      })),
    };
  },

  getPublishedEventById: async (id: string): Promise<PublicEventDetailResponse> => {
    const res = await ApiClient.get<PublicEventDetailResponse>(`/events/${encodeURIComponent(id)}`);
    if (res.event) {
      res.event = {
        ...res.event,
        id: res.event.id || res.event._id || id,
        media: (res.event.media || []).map((m) => ({ ...m, id: m.id || m._id || '' })),
      };
    }
    return res;
  },

  submitEventInquiry: async (
    dto: CreateEventInquiryDto
  ): Promise<{ success?: boolean; inquiry: EventInquiryResponse; message?: string }> => {
    const payload: CreateEventInquiryDto = {
      customer_name: dto.customer_name.trim(),
      phone: dto.phone.trim(),
      email: dto.email?.trim() || undefined,
      event_type: dto.event_type.trim() || 'Private Event',
      preferred_date: dto.preferred_date.trim(),
      expected_attendees: Math.max(1, parseInt(String(dto.expected_attendees), 10) || 10),
      requirements: dto.requirements?.trim() || undefined,
      message: dto.message?.trim() || undefined,
    };

    return ApiClient.post<{ success?: boolean; inquiry: EventInquiryResponse; message?: string }>(
      '/event-inquiries',
      payload
    );
  },
};
