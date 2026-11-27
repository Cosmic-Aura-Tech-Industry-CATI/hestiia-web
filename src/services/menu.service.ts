import { ApiClient } from './apiClient';
import type { ApiFoodItem, ApiCategory } from '../types/api';
import {
  resolveCategoryGroup,
  type Dish,
  type MenuCategory,
} from '../types/menu';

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

  const rawPrice = Number(raw?.price);
  const price = !isNaN(rawPrice) && rawPrice >= 0 ? rawPrice : 0;

  const rawCompare = Number(raw?.compareAtPrice);
  const compareAtPrice = !isNaN(rawCompare) && rawCompare > price ? rawCompare : undefined;

  const image = typeof raw?.image === 'string' && raw.image.trim()
    ? raw.image.trim()
    : '/uploads/menu/default-dish.webp';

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
      src: '/menu/category-paneer.webp',
      srcSmall: '/menu/category-paneer-sm.webp',
      alt: `${apiCat.name} at Hestiia Kanpur`,
      isIllustrative: true,
    },
  };
}

/**
 * Centralized Mapper: Converts ApiFoodItem into UI Dish.
 * Eliminates duplicate mapping logic across MenuPreview, SignatureDishes, Cuisines, and DishDetail.
 */
export function toViewDish(apiDish: ApiFoodItem, categories: ApiCategory[] = []): Dish {
  const matchedCat = categories.find(
    (c) =>
      c.name.toLowerCase() === apiDish.category.toLowerCase() ||
      c.slug.toLowerCase() === apiDish.category.toLowerCase() ||
      toSlug(c.name) === toSlug(apiDish.category)
  );

  const catId = matchedCat?.slug || toSlug(apiDish.category) || 'specials';
  const imageSrc = apiDish.image || '/uploads/menu/default-dish.webp';

  return {
    id: apiDish.id,
    slug: apiDish.slug,
    name: apiDish.name,
    suggestedName: null,
    categoryId: catId,
    price: apiDish.price,
    isVeg: true,
    description: apiDish.description || `Freshly prepared ${apiDish.name} at Hestiia.`,
    sourceDescription: null,
    portion: null,
    options: null,
    spiceLevel: apiDish.spiceLevel || 1,
    popular: Boolean(apiDish.isSignature),
    tags: apiDish.isSignature ? ['pure-veg', 'signature'] : ['pure-veg'],
    image: imageSrc
      ? {
          src: imageSrc,
          srcSmall: imageSrc,
          alt: `${apiDish.name} - pure vegetarian dining at Hestiia`,
          isIllustrative: false,
        }
      : null,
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

export const menuService = {
  /**
   * Fetch live available dishes from MongoDB backend.
   * Lazy-loads static fallback ONLY if backend is unreachable.
   */
  getDishes: async (params?: { category?: string; search?: string }): Promise<ApiFoodItem[]> => {
    try {
      const query = new URLSearchParams();
      if (params?.category) query.set('category', params.category);
      if (params?.search) query.set('search', params.search);

      const qs = query.toString() ? `?${query.toString()}` : '';
      const res = await ApiClient.get<{ success: boolean; dishes: any[] }>(`/menu${qs}`);

      if (res?.success && Array.isArray(res.dishes)) {
        return res.dishes.map((d, idx) => cleanApiFoodItem(d, idx));
      }
      throw new Error('Unexpected response format from /menu');
    } catch {
      // Lazy fallback: keeps menu.ts out of initial client bundle
      const { DISHES } = await import('../content/menu');
      return DISHES.map((d, index) => ({
        id: d.id,
        name: d.name,
        slug: d.slug,
        category: d.categoryId,
        description: d.description,
        fullDescription: d.detail?.story,
        price: d.price,
        compareAtPrice: undefined,
        image: d.image?.srcSmall || d.image?.src || '',
        isVeg: true,
        isSignature: d.popular,
        spiceLevel: (d.spiceLevel as 1 | 2 | 3) || 1,
        preparationTime: '15-20 mins',
        ingredients: d.detail?.ingredients || [],
        chefNote: undefined,
        available: true,
        displayOrder: index,
      }));
    }
  },

  /**
   * Fetch active categories from MongoDB backend.
   * Lazy-loads static fallback ONLY if backend is unreachable.
   */
  getCategories: async (): Promise<ApiCategory[]> => {
    try {
      const res = await ApiClient.get<{ success: boolean; categories: any[] }>('/categories');
      if (res?.success && Array.isArray(res.categories)) {
        return res.categories
          .map((c, idx) => cleanApiCategory(c, idx))
          .filter((c) => c.isActive !== false);
      }
      throw new Error('Unexpected response format from /categories');
    } catch {
      const { MENU_CATEGORIES } = await import('../content/menu');
      return MENU_CATEGORIES.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.id,
        description: c.seoIntro,
        displayOrder: c.order,
        isActive: true,
      }));
    }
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
