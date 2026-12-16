import { ApiClient } from './apiClient';
import type { ApiFoodItem, ApiCategory } from '../types/api';
import {
  resolveCategoryGroup,
  type Dish,
  type MenuCategory,
} from '../types/menu';

const BRAND_FALLBACK_IMAGE = '/brand/logo.webp';

/**
 * Normalizes a string into a URL-friendly slug.
 */
function toSlug(val: string): string {
  return String(val || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Cleaner: Normalizes a raw backend dish document into strongly typed ApiFoodItem.
 */
export function cleanApiFoodItem(raw: any, fallbackIndex = 0): ApiFoodItem {
  const id = String(raw?.id || raw?._id || `dish_${fallbackIndex}`);
  const name = typeof raw?.name === 'string' && raw.name.trim() ? raw.name.trim() : 'Artisanal Pure Veg Dish';
  const slug = typeof raw?.slug === 'string' && raw.slug.trim() ? raw.slug.trim() : toSlug(name);
  const category = typeof raw?.category === 'string' && raw.category.trim() ? raw.category.trim() : 'Specials';
  const description = typeof raw?.description === 'string' ? raw.description.trim() : '';
  const fullDescription = typeof raw?.fullDescription === 'string' && raw.fullDescription.trim()
    ? raw.fullDescription.trim()
    : undefined;

  const rawFullPrice = Number(raw?.fullPrice);
  const fullPrice = raw?.fullPrice !== undefined && raw?.fullPrice !== null && !isNaN(rawFullPrice) && rawFullPrice >= 0
    ? rawFullPrice
    : undefined;

  const rawHalfPrice = Number(raw?.halfPrice);
  const halfPrice = raw?.halfPrice !== undefined && raw?.halfPrice !== null && !isNaN(rawHalfPrice) && rawHalfPrice >= 0
    ? rawHalfPrice
    : undefined;

  const rawPrice = Number(raw?.price);
  const hasBasePrice = raw?.price !== undefined && raw?.price !== null && !isNaN(rawPrice) && rawPrice >= 0;
  const price = hasBasePrice ? rawPrice : (fullPrice ?? halfPrice ?? 0);

  const rawCompare = Number(raw?.compareAtPrice);
  const compareAtPrice =
    raw?.compareAtPrice !== undefined && raw?.compareAtPrice !== null && !isNaN(rawCompare) && rawCompare > 0
      ? rawCompare
      : undefined;

  const rawImg = typeof raw?.image === 'string' ? raw.image.trim() : '';
  const image = rawImg && !rawImg.includes('default-dish.webp') ? rawImg : BRAND_FALLBACK_IMAGE;

  const rawSpice = Number(raw?.spiceLevel);
  const spiceLevel: 1 | 2 | 3 = rawSpice === 2 || rawSpice === 3 ? rawSpice : 1;

  const ingredients = Array.isArray(raw?.ingredients)
    ? raw.ingredients.map((i: any) => String(i).trim()).filter(Boolean)
    : [];

  return {
    id,
    name,
    slug,
    category,
    description,
    fullDescription,
    price,
    fullPrice,
    halfPrice,
    compareAtPrice,
    image,
    isVeg: raw?.isVeg !== false,
    isSignature: Boolean(raw?.isSignature),
    spiceLevel,
    preparationTime: typeof raw?.preparationTime === 'string' && raw.preparationTime.trim()
      ? raw.preparationTime.trim()
      : '15-20 mins',
    ingredients,
    chefNote: typeof raw?.chefNote === 'string' && raw.chefNote.trim() ? raw.chefNote.trim() : undefined,
    available: raw?.available !== false,
    displayOrder: Number(raw?.displayOrder) || fallbackIndex,
  };
}

/**
 * Cleaner: Normalizes a raw backend category document into strongly typed ApiCategory.
 */
export function cleanApiCategory(raw: any, fallbackIndex = 0): ApiCategory {
  const name = typeof raw?.name === 'string' && raw.name.trim() ? raw.name.trim() : 'Culinary Selection';
  const slug = typeof raw?.slug === 'string' && raw.slug.trim() ? raw.slug.trim() : toSlug(name);
  const id = String(raw?.id || raw?._id || slug || `cat_${fallbackIndex}`);

  return {
    id,
    name,
    slug,
    description: typeof raw?.description === 'string' ? raw.description.trim() : undefined,
    displayOrder: Number(raw?.displayOrder) || fallbackIndex + 1,
    isActive: raw?.isActive !== false,
  };
}

/**
 * Centralized Mapper: Converts ApiCategory into UI MenuCategory.
 */
export function toViewCategory(apiCat: ApiCategory, index = 0): MenuCategory {
  const catSlug = apiCat.slug || toSlug(apiCat.name);
  const groupId = resolveCategoryGroup(catSlug || apiCat.name);

  return {
    id: catSlug,
    name: apiCat.name,
    groupId,
    order: apiCat.displayOrder || index + 1,
    seoIntro: apiCat.description || `Pure vegetarian ${apiCat.name} crafted fresh daily at Hestiia.`,
    fallbackImage: {
      src: BRAND_FALLBACK_IMAGE,
      srcSmall: BRAND_FALLBACK_IMAGE,
      alt: `${apiCat.name} at Hestiia Kanpur`,
      isIllustrative: true,
    },
  };
}

/**
 * Centralized Mapper: Converts ApiFoodItem into UI Dish.
 */
export function toViewDish(apiDish: ApiFoodItem, categories: ApiCategory[] = []): Dish {
  const matchedCat = categories.find(
    (c) =>
      c.name.toLowerCase() === apiDish.category.toLowerCase() ||
      c.slug.toLowerCase() === apiDish.category.toLowerCase() ||
      toSlug(c.name) === toSlug(apiDish.category)
  );

  const catId = matchedCat?.slug || toSlug(apiDish.category) || 'specials';
  const imageSrc = apiDish.image || BRAND_FALLBACK_IMAGE;

  return {
    id: apiDish.id,
    slug: apiDish.slug,
    name: apiDish.name,
    suggestedName: null,
    categoryId: catId,
    price: apiDish.price,
    fullPrice: apiDish.fullPrice,
    halfPrice: apiDish.halfPrice,
    compareAtPrice: apiDish.compareAtPrice,
    isVeg: true,
    description: apiDish.description || `Freshly prepared ${apiDish.name} at Hestiia.`,
    sourceDescription: null,
    portion: null,
    options: null,
    spiceLevel: apiDish.spiceLevel || 1,
    popular: Boolean(apiDish.isSignature),
    tags: apiDish.isSignature ? ['pure-veg', 'signature'] : ['pure-veg'],
    image: {
      src: imageSrc,
      srcSmall: imageSrc,
      alt: `${apiDish.name} - pure vegetarian dining at Hestiia`,
      isIllustrative: imageSrc === BRAND_FALLBACK_IMAGE,
    },
    seo: {
      title: `${apiDish.name} - Pure Veg at Hestiia Kanpur`,
      metaDescription: apiDish.description || `${apiDish.name} at Hestiia Restaurant Kanpur`,
      keywords: [apiDish.name, 'Kanpur', 'pure veg', apiDish.category],
    },
    detail: {
      story: apiDish.fullDescription || apiDish.description || `Handcrafted pure vegetarian ${apiDish.name} prepared fresh to order.`,
      ingredients:
        apiDish.ingredients && apiDish.ingredients.length > 0
          ? apiDish.ingredients
          : ['Fresh Seasonal Ingredients'],
      servesPeople: 2,
      pairsWith: [],
    },
    available: apiDish.available !== false,
  };
}

export interface DishPriceOption {
  key: 'base' | 'full' | 'half';
  label: string;
  shortLabel: string;
  price: number;
}

/**
 * Returns the distinct, non-duplicate price options configured for a dish
 * across its normal selling price, full plate price, and half plate price.
 */
export function getDishPriceOptions(
  dish?: Pick<Dish, 'price' | 'fullPrice' | 'halfPrice'> | null
): DishPriceOption[] {
  if (!dish) return [];
  const hasFull = typeof dish.fullPrice === 'number' && dish.fullPrice >= 0;
  const hasHalf = typeof dish.halfPrice === 'number' && dish.halfPrice >= 0;
  const hasBase = typeof dish.price === 'number' && dish.price >= 0;

  const options: DishPriceOption[] = [];

  if (
    hasBase &&
    (!hasFull || dish.price !== dish.fullPrice) &&
    (!hasHalf || dish.price !== dish.halfPrice || hasFull)
  ) {
    options.push({ key: 'base', label: 'Price', shortLabel: 'Price', price: dish.price });
  }
  if (hasFull) {
    options.push({ key: 'full', label: 'Full Plate', shortLabel: 'Full', price: dish.fullPrice! });
  }
  if (hasHalf) {
    options.push({ key: 'half', label: 'Half Plate', shortLabel: 'Half', price: dish.halfPrice! });
  }

  if (options.length === 0) {
    options.push({ key: 'base', label: 'Price', shortLabel: 'Price', price: dish.price ?? 0 });
  }

  return options;
}

/**
 * Server-side direct fetch helper for Next.js SSR, Metadata & Sitemap.
 * Uses BACKEND_URL directly on server with 60s ISR revalidation.
 */
export async function fetchLiveMenuServer(): Promise<ApiFoodItem[]> {
  const defaultBackend =
    process.env.NODE_ENV === 'production'
      ? 'https://api.hestiiarestaurant.com'
      : 'http://localhost:5000';
  const backendOrigin = (process.env.BACKEND_URL || defaultBackend).replace(/\/$/, '');

  try {
    const res = await fetch(`${backendOrigin}/api/v1/menu`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (data?.success && Array.isArray(data.dishes)) {
      return data.dishes.map((d: any, idx: number) => cleanApiFoodItem(d, idx));
    }
    return [];
  } catch {
    return [];
  }
}

export const menuService = {
  /**
   * Fetch live available dishes from MongoDB backend (Zero static dummy fallback).
   */
  getDishes: async (params?: { category?: string; search?: string }): Promise<ApiFoodItem[]> => {
    const query = new URLSearchParams();
    if (params?.category) query.set('category', params.category);
    if (params?.search) query.set('search', params.search);

    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await ApiClient.get<{ success: boolean; dishes: any[] }>(`/menu${qs}`);

    if (res?.success && Array.isArray(res.dishes)) {
      return res.dishes.map((d, idx) => cleanApiFoodItem(d, idx));
    }
    return [];
  },

  /**
   * Fetch active categories from MongoDB backend (Zero static dummy fallback).
   */
  getCategories: async (): Promise<ApiCategory[]> => {
    const res = await ApiClient.get<{ success: boolean; categories: any[] }>('/categories');
    if (res?.success && Array.isArray(res.categories)) {
      return res.categories
        .map((c, idx) => cleanApiCategory(c, idx))
        .filter((c) => c.isActive !== false);
    }
    return [];
  },

  /**
   * Resolves a single dish by slug or id from live dishes.
   */
  getDishBySlug: async (slugOrId: string): Promise<{ dish: Dish | null; category: MenuCategory | null }> => {
    const [fetchedDishes, fetchedCategories] = await Promise.all([
      menuService.getDishes(),
      menuService.getCategories(),
    ]);

    const normSlug = String(slugOrId || '').toLowerCase().trim();
    const match = fetchedDishes.find(
      (d) =>
        d.slug.toLowerCase() === normSlug ||
        d.id.toLowerCase() === normSlug ||
        toSlug(d.name) === normSlug
    );

    if (!match) {
      return { dish: null, category: null };
    }

    const dish = toViewDish(match, fetchedCategories);
    const matchedCat = fetchedCategories.find(
      (c) =>
        c.slug.toLowerCase() === dish.categoryId.toLowerCase() ||
        c.name.toLowerCase() === match.category.toLowerCase()
    );
    const category = matchedCat ? toViewCategory(matchedCat) : null;

    return { dish, category };
  },
};
