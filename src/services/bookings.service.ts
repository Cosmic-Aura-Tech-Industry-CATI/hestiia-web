import { ApiClient } from './apiClient';
import type { CreateBookingDto, CreateBookingResponse, BookingConfirmationDetails } from '../types/api';

export const bookingsService = {
  createBooking: async (dto: CreateBookingDto): Promise<CreateBookingResponse> => {
    const payload = {
      ...dto,
      name: (dto as any).name || dto.customerName,
      customerName: dto.customerName || (dto as any).name,
      requests: (dto as any).requests || dto.specialRequests,
      specialRequests: dto.specialRequests || (dto as any).requests,
    };
    return ApiClient.post<CreateBookingResponse>('/bookings', payload);
  },

  verifyBooking: async (
    ref: string,
    opts?: { token?: string; phone?: string }
  ): Promise<{ success: boolean; confirmation: BookingConfirmationDetails }> => {
    const cleanRef = String(ref || '').trim().replace(/^#/, '').trim();
    const query = new URLSearchParams();
    if (opts?.token) query.set('token', opts.token);
    if (opts?.phone) query.set('phone', opts.phone);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return ApiClient.get<{ success: boolean; confirmation: BookingConfirmationDetails }>(
      `/bookings/verify/${encodeURIComponent(cleanRef)}${qs}`
    );
  },

  getMyBookingsByPhone: async (
    phone: string
  ): Promise<{ success: boolean; count: number; bookings: BookingConfirmationDetails[] }> => {
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    return ApiClient.get<{ success: boolean; count: number; bookings: BookingConfirmationDetails[] }>(
      `/bookings/my-bookings?phone=${encodeURIComponent(cleanPhone)}`
    );
  },
};
