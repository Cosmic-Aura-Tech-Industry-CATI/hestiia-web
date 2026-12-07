import { ApiClient } from './apiClient';
import type {
  Offer,
  OfferDiscountType,
  OfferFulfillmentType,
  OfferValidationResult,
  OffersApiResponse,
  OfferValidationPayload,
} from '../types/api';

// Canonical fallback offers matching backend seeding in case of offline/network failure
export const FALLBACK_OFFERS: Offer[] = [
  {
    id: 'off_welcome10',
    code: 'WELCOME10',
    title: 'First Dining Welcome Offer',
    description: 'Get 10% off on your order above ₹299 (Up to ₹150)',
    discountType: 'percentage',
    discountValue: 10,
    maxDiscountAmount: 150,
    minOrderValue: 299,
    applicableFulfillment: ['delivery', 'dine-in', 'pickup'],
    displayOnBanner: true,
    bannerText: 'Use code WELCOME10 for 10% off on your dining order!',
    isActive: true,
    usedCount: 0,
    perUserLimit: 1,
  },
  {
    id: 'off_hestiiya20',
    code: 'HESTIIA20',
    title: 'Fine Dining Feast 20% Off',
    description: 'Enjoy 20% off on premium dining orders above ₹999 (Up to ₹300)',
    discountType: 'percentage',
    discountValue: 20,
    maxDiscountAmount: 300,
    minOrderValue: 999,
    applicableFulfillment: ['delivery', 'dine-in', 'pickup'],
    displayOnBanner: true,
    bannerText: 'Royal Feast: 20% OFF on orders above ₹999 with code HESTIIA20',
    isActive: true,
    usedCount: 0,
    perUserLimit: 2,
  },
  {
    id: 'off_flat100',
    code: 'FLAT100',
    title: 'Flat ₹100 Off',
    description: 'Flat ₹100 discount on orders above ₹699',
    discountType: 'fixed',
    discountValue: 100,
    minOrderValue: 699,
    applicableFulfillment: ['delivery', 'dine-in', 'pickup'],
    displayOnBanner: false,
    isActive: true,
    usedCount: 0,
    perUserLimit: 1,
  },
  {
    id: 'off_freeship',
    code: 'FREESHIP',
    title: 'Complimentary Express Delivery',
    description: 'Free home delivery on all dining orders above ₹499',
    discountType: 'free_shipping',
    discountValue: 40,
    minOrderValue: 499,
    applicableFulfillment: ['delivery'],
    displayOnBanner: true,
    bannerText: 'Enjoy Free Delivery on orders above ₹499 with code FREESHIP',
    isActive: true,
    usedCount: 0,
    perUserLimit: 5,
  },
];

/**
 * Sanitizes and cleans a single offer object from live MongoDB or fallback store
 */
export function cleanOfferItem(raw: any, fallbackIndex = 0): Offer {
  if (!raw || typeof raw !== 'object') {
    return {
      ...FALLBACK_OFFERS[fallbackIndex % FALLBACK_OFFERS.length],
      id: `offer-fallback-${fallbackIndex}`,
    };
  }

  const code = String(raw.code || '').trim().toUpperCase();
  const rawType = String(raw.discountType || 'percentage').toLowerCase();
  const discountType: OfferDiscountType =
    rawType === 'fixed' || rawType === 'free_shipping' ? rawType : 'percentage';

  const discountValue = Math.max(0, Number(raw.discountValue) || 0);
  const minOrderValue = Math.max(0, Number(raw.minOrderValue) || 0);
  const maxDiscountAmount =
    raw.maxDiscountAmount !== undefined && raw.maxDiscountAmount !== null
      ? Math.max(0, Number(raw.maxDiscountAmount))
      : undefined;

  let applicableFulfillment: OfferFulfillmentType[] = ['delivery', 'dine-in', 'pickup'];
  if (Array.isArray(raw.applicableFulfillment) && raw.applicableFulfillment.length > 0) {
    const valid = raw.applicableFulfillment.filter((f: any) =>
      ['delivery', 'dine-in', 'pickup'].includes(String(f).toLowerCase())
    ) as OfferFulfillmentType[];
    if (valid.length > 0) applicableFulfillment = valid;
  }

  let isActive = raw.isActive !== false;
  if (raw.endDate) {
    const end = new Date(raw.endDate).getTime();
    if (!isNaN(end) && end < Date.now()) {
      isActive = false;
    }
  }

  return {
    id: String(raw.id || raw._id || `off_${code.toLowerCase() || fallbackIndex}`),
    _id: raw._id ? String(raw._id) : undefined,
    code: code || `OFFER${fallbackIndex + 1}`,
    title: String(raw.title || code || 'Dining Privilege Offer').trim(),
    description: String(raw.description || '').trim(),
    discountType,
    discountValue,
    maxDiscountAmount,
    minOrderValue,
    applicableFulfillment,
    displayOnBanner: Boolean(raw.displayOnBanner),
    bannerText: raw.bannerText ? String(raw.bannerText).trim() : undefined,
    startDate: raw.startDate,
    endDate: raw.endDate,
    usageLimit: raw.usageLimit ? Number(raw.usageLimit) : undefined,
    usedCount: Math.max(0, Number(raw.usedCount) || 0),
    perUserLimit: Math.max(1, Number(raw.perUserLimit) || 1),
    isActive,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

/**
 * Sanitizes an array of offers and filters by active & validity dates
 */
export function cleanOffersList(rawList: any[]): Offer[] {
  if (!Array.isArray(rawList)) return [];

  return rawList
    .map((item, idx) => cleanOfferItem(item, idx))
    .filter((o) => o.isActive)
    .sort((a, b) => a.minOrderValue - b.minOrderValue);
}

/**
 * Normalizes validation response from backend
 */
export function cleanValidationResult(raw: any, fallbackCode = ''): OfferValidationResult {
  const data = raw?.data || raw;
  const valid = Boolean(data?.valid ?? (data?.discountAmount !== undefined && data.discountAmount > 0));
  const code = String(data?.code || fallbackCode).trim().toUpperCase();
  const rawType = String(data?.discountType || 'percentage').toLowerCase();
  const discountType: OfferDiscountType =
    rawType === 'fixed' || rawType === 'free_shipping' ? rawType : 'percentage';

  const discountAmount = Math.max(0, Number(data?.discountAmount) || 0);
  const discountPaise =
    data?.discountPaise !== undefined
      ? Math.max(0, Number(data.discountPaise))
      : Math.round(discountAmount * 100);

  return {
    valid,
    code,
    discountType,
    discountValue: Number(data?.discountValue) || 0,
    discountPaise,
    discountAmount,
    message: String(
      data?.message ||
        raw?.message ||
        (valid ? `Coupon '${code}' applied successfully!` : `Invalid coupon code '${code}'`)
    ),
    offer: data?.offer ? cleanOfferItem(data.offer) : undefined,
  };
}

export const offersService = {
  /**
   * Fetch active public offers for diners (Cart & Checkout drawer)
   */
  getPublicOffers: async (): Promise<Offer[]> => {
    try {
      const res = await ApiClient.get<OffersApiResponse>('/offers');
      if (res && Array.isArray(res.offers) && res.offers.length > 0) {
        return cleanOffersList(res.offers);
      }
      return FALLBACK_OFFERS;
    } catch {
      return FALLBACK_OFFERS;
    }
  },

  /**
   * Fetch active banner announcements for homepage / ribbon
   */
  getBannerOffers: async (): Promise<Offer[]> => {
    try {
      const res = await ApiClient.get<OffersApiResponse>('/offers/banners');
      if (res && Array.isArray(res.banners) && res.banners.length > 0) {
        return cleanOffersList(res.banners);
      }
      const publicOffers = await offersService.getPublicOffers();
      return publicOffers.filter((o) => o.displayOnBanner && o.bannerText);
    } catch {
      return FALLBACK_OFFERS.filter((o) => o.displayOnBanner && o.bannerText);
    }
  },

  /**
   * Live Coupon Validation via MongoDB Atlas Engine
   */
  validateCoupon: async (payload: OfferValidationPayload): Promise<OfferValidationResult> => {
    const cleanCode = String(payload.code || '').trim().toUpperCase();
    if (!cleanCode) {
      return {
        valid: false,
        code: '',
        discountType: 'percentage',
        discountValue: 0,
        discountPaise: 0,
        discountAmount: 0,
        message: 'Please enter a coupon code.',
      };
    }

    try {
      const subtotalRupees = payload.subtotal ?? (payload.subtotalPaise ? payload.subtotalPaise / 100 : 0);
      const res = await ApiClient.post<any>('/offers/validate', {
        code: cleanCode,
        subtotal: subtotalRupees,
        subtotalPaise: payload.subtotalPaise ?? Math.round(subtotalRupees * 100),
        fulfillmentType: payload.fulfillmentType || 'delivery',
      });

      return cleanValidationResult(res, cleanCode);
    } catch (err: any) {
      // Return user-friendly error message from server
      const msg = err?.data?.message || err?.message || `Coupon '${cleanCode}' is invalid or expired.`;
      return {
        valid: false,
        code: cleanCode,
        discountType: 'percentage',
        discountValue: 0,
        discountPaise: 0,
        discountAmount: 0,
        message: msg,
      };
    }
  },

  getOfferByCode: async (code: string): Promise<Offer | null> => {
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!cleanCode) return null;
    try {
      const res = await ApiClient.get<{ success?: boolean; offer?: any }>(`/offers/${encodeURIComponent(cleanCode)}`);
      return res?.offer ? cleanOfferItem(res.offer) : null;
    } catch {
      return FALLBACK_OFFERS.find((o) => o.code === cleanCode) || null;
    }
  },

  getStatus: async () => {
    return ApiClient.get<{ success?: boolean; status: string; [key: string]: any }>('/offers/status');
  },
};

export default offersService;
