import { ApiClient } from './apiClient';
import type { Promotion, PromotionsApiResponse } from '../types/api';
import { OFFERS_CONFIG } from '../content/offers';

export const DEFAULT_PROMOTION_IMAGE = '/gallery/north-indian-curry-feast.webp';

/**
 * Cleaner & Normalizer for a single promotion record from backend or fallback.
 */
export function cleanPromotionItem(raw: any, fallbackIndex = 0): Promotion {
  if (!raw || typeof raw !== 'object') {
    return {
      id: `promo-fallback-${fallbackIndex}`,
      title: 'Chef Special Dining Deal',
      subtitle: 'Freshly prepared pure vegetarian delicacies.',
      price: 0,
      originalPrice: 0,
      serves: '2 Guests',
      badge: 'Special Offer',
      items: [],
      image: DEFAULT_PROMOTION_IMAGE,
      isActive: true,
      displayOrder: fallbackIndex,
    };
  }

  const id = String(raw.id || raw._id || `promo-${fallbackIndex}`);
  const title = String(raw.title || 'Curated Dining Offer').trim();
  const subtitle = String(raw.subtitle || raw.description || '').trim();
  const price = Math.max(0, Number(raw.price) || 0);
  const originalPrice = raw.originalPrice ? Math.max(0, Number(raw.originalPrice)) : price;

  let discountPercent: number | undefined = undefined;
  if (originalPrice > price && price > 0) {
    discountPercent = Math.round(((originalPrice - price) / originalPrice) * 100);
  }

  // Sanitize items array (can come as array or newline/comma string from admin inputs)
  let items: string[] = [];
  if (Array.isArray(raw.items)) {
    items = raw.items.map((i: any) => String(i).trim()).filter(Boolean);
  } else if (typeof raw.items === 'string' && raw.items.trim()) {
    items = raw.items
      .split(/[\n,]/)
      .map((s: string) => s.trim())
      .filter(Boolean);
  } else if (Array.isArray(raw.terms)) {
    items = raw.terms.map((t: any) => String(t).trim()).filter(Boolean);
  }

  // Validate image URL
  const image =
    typeof raw.image === 'string' && raw.image.trim().length > 0
      ? raw.image.trim()
      : DEFAULT_PROMOTION_IMAGE;

  // Validate active dates
  let isActive = raw.isActive !== false;
  if (raw.endDate) {
    const end = new Date(raw.endDate).getTime();
    if (!isNaN(end) && end < Date.now()) {
      isActive = false; // Expired
    }
  }

  return {
    id,
    _id: raw._id ? String(raw._id) : id,
    title,
    subtitle,
    price,
    originalPrice,
    discountPercent,
    serves: String(raw.serves || '2 Guests').trim(),
    badge: String(raw.badge || raw.code || 'Special Offer').trim(),
    items,
    image,
    startDate: raw.startDate,
    endDate: raw.endDate,
    isActive,
    displayOrder: typeof raw.displayOrder === 'number' ? raw.displayOrder : fallbackIndex,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

/**
 * Sanitizes and filters an array of raw promotions.
 */
export function cleanPromotionsList(rawList: any[]): Promotion[] {
  if (!Array.isArray(rawList)) return [];

  return rawList
    .map((item, idx) => cleanPromotionItem(item, idx))
    .filter((p) => p.isActive)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export const promotionsService = {
  getPromotions: async (): Promise<Promotion[]> => {
    try {
      const res = await ApiClient.get<PromotionsApiResponse>('/promotions');
      if (res && res.success && Array.isArray(res.promotions) && res.promotions.length > 0) {
        return cleanPromotionsList(res.promotions);
      }
      throw new Error('No active backend promotions');
    } catch {
      // Fallback to local configuration if present
      if (
        OFFERS_CONFIG &&
        OFFERS_CONFIG.enabled &&
        Array.isArray(OFFERS_CONFIG.items) &&
        OFFERS_CONFIG.items.length > 0
      ) {
        return cleanPromotionsList(OFFERS_CONFIG.items);
      }
      return [];
    }
  },
};
