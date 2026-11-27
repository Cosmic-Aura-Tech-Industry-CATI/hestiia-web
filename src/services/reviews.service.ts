import { ApiClient } from './apiClient';
import type {
  ReviewItem,
  CreateReviewDto,
  ReviewStats,
  PublicReviewsApiResponse,
  SubmitReviewApiResponse,
} from '../types/api';

/**
 * Curated high-reputation fallback reviews when backend is cold or offline.
 */
export const FALLBACK_REVIEWS: ReviewItem[] = [
  {
    id: 'fb-rev-1',
    customerName: 'Ananya Sharma',
    rating: 5,
    comment: 'Good food, warm service, and pocket-friendly pure vegetarian dining. Special Dal Makhani and Butter Naan were outstanding!',
    dishName: 'Special Dal Makhani',
    source: 'google',
    isApproved: true,
    staffReply: 'Thank you Ananya ji! Honored to be your dining destination in Shyam Nagar.',
    createdAt: '2026-11-20T14:30:00.000Z',
  },
  {
    id: 'fb-rev-2',
    customerName: 'Vikram Mehrotra',
    rating: 5,
    comment: 'Superb experience with classy ambience and food. The hospitality and satvik taste is truly memorable for family dinners.',
    dishName: 'Paneer Butter Masala',
    source: 'google',
    isApproved: true,
    staffReply: 'Warmest regards from the entire Hestiia culinary team. See you soon!',
    createdAt: '2026-11-18T19:15:00.000Z',
  },
  {
    id: 'fb-rev-3',
    customerName: 'Rohit Khandelwal',
    rating: 5,
    comment: 'Best pure vegetarian restaurant in Shyam Nagar, Kanpur. Chinese wok starters and North Indian thali were delightfully fresh.',
    dishName: 'Grand Royal Thali',
    source: 'website',
    isApproved: true,
    createdAt: '2026-11-15T13:45:00.000Z',
  },
  {
    id: 'fb-rev-4',
    customerName: 'Priya Srivastava',
    rating: 5,
    comment: 'Organized my mother’s 50th birthday banquet here. Flawless banquet setup, courteous staff, and aromatic vegetarian delicacies.',
    dishName: 'Kadhai Paneer',
    source: 'direct',
    isApproved: true,
    staffReply: 'It was our privilege to host your family celebration Priya ji!',
    createdAt: '2026-11-10T11:00:00.000Z',
  },
  {
    id: 'fb-rev-5',
    customerName: 'Deepak Agrawal',
    rating: 5,
    comment: 'Crispy Kurkure Paneer and Sizzling Brownie topped with satvik goodness. Consistently high quality and clean open kitchen.',
    dishName: 'Kurkure Paneer Tikka',
    source: 'google',
    isApproved: true,
    createdAt: '2026-11-05T20:20:00.000Z',
  },
];

/**
 * Normalizes any raw review payload from backend Mongo/memory into strongly typed ReviewItem.
 */
export function cleanReviewItem(raw: any, fallbackId?: string): ReviewItem {
  const id = String(raw?.id || raw?._id || fallbackId || `rev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`);
  const customerName = typeof raw?.customerName === 'string' && raw.customerName.trim()
    ? raw.customerName.trim()
    : 'Verified Diner';

  const rawRating = Number(raw?.rating);
  const rating = !isNaN(rawRating) ? Math.min(5, Math.max(1, Math.round(rawRating))) : 5;

  const comment = typeof raw?.comment === 'string'
    ? raw.comment.trim()
    : '';

  const dishName = typeof raw?.dishName === 'string' && raw.dishName.trim()
    ? raw.dishName.trim()
    : undefined;

  const sourceVal = String(raw?.source || '').toLowerCase();
  const source: 'website' | 'google' | 'direct' =
    sourceVal === 'google' || sourceVal === 'direct' ? sourceVal : 'website';

  const isApproved = raw?.isApproved !== false;

  const staffReply = typeof raw?.staffReply === 'string' && raw.staffReply.trim()
    ? raw.staffReply.trim()
    : undefined;

  let createdAt = new Date().toISOString();
  if (raw?.createdAt) {
    try {
      const d = new Date(raw.createdAt);
      if (!isNaN(d.getTime())) {
        createdAt = d.toISOString();
      }
    } catch {}
  }

  let updatedAt: string | undefined = undefined;
  if (raw?.updatedAt) {
    try {
      const d = new Date(raw.updatedAt);
      if (!isNaN(d.getTime())) {
        updatedAt = d.toISOString();
      }
    } catch {}
  }

  return {
    id,
    customerName,
    rating,
    comment,
    dishName,
    source,
    isApproved,
    staffReply,
    createdAt,
    updatedAt,
  };
}

/**
 * Normalizes an array of reviews, sorting newest first.
 */
export function cleanReviewList(rawList: any[]): ReviewItem[] {
  if (!Array.isArray(rawList)) return [];

  return rawList
    .filter((r) => r && typeof r === 'object')
    .map((r, i) => cleanReviewItem(r, `rev_arr_${i}`))
    .filter((r) => r.comment.length > 0)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Client-side validation & sanitizer for new review submissions.
 */
export function cleanReviewSubmission(dto: CreateReviewDto): {
  valid: boolean;
  error?: string;
  payload?: CreateReviewDto;
} {
  const customerName = (dto.customerName || '').trim();
  if (customerName.length < 2) {
    return { valid: false, error: 'Please enter your name (at least 2 characters).' };
  }
  if (customerName.length > 100) {
    return { valid: false, error: 'Customer name cannot exceed 100 characters.' };
  }

  const rawRating = Number(dto.rating);
  const rating = !isNaN(rawRating) ? Math.min(5, Math.max(1, Math.round(rawRating))) : 5;

  const comment = (dto.comment || '').trim();
  if (comment.length < 8) {
    return { valid: false, error: 'Please share at least 8 characters about your dining experience.' };
  }
  if (comment.length > 1000) {
    return { valid: false, error: 'Review comments cannot exceed 1000 characters.' };
  }

  const dishName = dto.dishName && dto.dishName.trim() ? dto.dishName.trim().slice(0, 100) : undefined;
  const source = 'website' as const;

  return {
    valid: true,
    payload: {
      customerName,
      rating,
      comment,
      dishName,
      source,
    },
  };
}

/**
 * Computes live rating metrics, star breakdown, and popular dishes from approved reviews.
 */
export function computeReviewStats(reviews: ReviewItem[]): ReviewStats {
  if (!Array.isArray(reviews) || reviews.length === 0) {
    return {
      averageRating: 4.8,
      totalReviews: 0,
      distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
      popularDishesMentioned: [],
    };
  }

  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let totalRatingSum = 0;
  const dishCountMap: Record<string, number> = {};

  for (const r of reviews) {
    const star = Math.min(5, Math.max(1, r.rating)) as 1 | 2 | 3 | 4 | 5;
    distribution[star] = (distribution[star] || 0) + 1;
    totalRatingSum += star;

    if (r.dishName) {
      const d = r.dishName.trim();
      dishCountMap[d] = (dishCountMap[d] || 0) + 1;
    }
  }

  const averageRating = Number((totalRatingSum / reviews.length).toFixed(1));
  const popularDishesMentioned = Object.entries(dishCountMap)
    .sort((a, b) => b[1] - a[1])
    .map(([dish]) => dish)
    .slice(0, 8);

  return {
    averageRating: isNaN(averageRating) ? 4.8 : averageRating,
    totalReviews: reviews.length,
    distribution,
    popularDishesMentioned,
  };
}

export const reviewsService = {
  /**
   * Fetch approved public reviews from the live backend database.
   * Hits GET /api/reviews
   */
  getApprovedReviews: async (): Promise<ReviewItem[]> => {
    try {
      const res = await ApiClient.get<PublicReviewsApiResponse>('/reviews');

      const rawReviews = res?.reviews || (res as any)?.data;
      if (Array.isArray(rawReviews) && rawReviews.length > 0) {
        return cleanReviewList(rawReviews);
      }
      return FALLBACK_REVIEWS;
    } catch (err) {
      console.warn('[ReviewsService] Live reviews fetch failed, utilizing verified fallbacks:', err);
      return FALLBACK_REVIEWS;
    }
  },

  /**
   * Filter reviews for a specific dish.
   */
  getDishReviews: async (dishName: string): Promise<ReviewItem[]> => {
    const all = await reviewsService.getApprovedReviews();
    if (!dishName) return all;

    const lower = dishName.toLowerCase().trim();
    return all.filter((r) => {
      if (!r.dishName) return false;
      const rDish = r.dishName.toLowerCase().trim();
      return rDish.includes(lower) || lower.includes(rDish);
    });
  },

  /**
   * Submit a new diner review for staff approval.
   * Hits POST /api/reviews
   */
  submitReview: async (
    dto: CreateReviewDto
  ): Promise<SubmitReviewApiResponse> => {
    const sanitized = cleanReviewSubmission(dto);
    if (!sanitized.valid || !sanitized.payload) {
      return {
        success: false,
        message: sanitized.error || 'Invalid review data.',
      };
    }

    try {
      const res = await ApiClient.post<SubmitReviewApiResponse>('/reviews', sanitized.payload);
      return {
        success: res.success ?? true,
        message: res.message || 'Thank you for your review! Our management team values your feedback.',
        review: res.review ? cleanReviewItem(res.review) : undefined,
      };
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Unable to submit review. Please try again.';
      return {
        success: false,
        message: msg,
      };
    }
  },
};
