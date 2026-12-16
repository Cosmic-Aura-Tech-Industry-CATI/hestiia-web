/**
 * Lightweight Menu Types & Culinary Group Constants
 * Separated from static data (`src/content/menu.ts`) to keep client bundles ultra-light.
 */

export interface MenuGroup {
  id: string
  name: string
  description: string
  categoryIds: string[]
}

export interface MenuCategory {
  id: string
  name: string
  groupId: string
  order: number
  seoIntro: string
  fallbackImage: {
    src: string
    srcSmall: string
    alt: string
    isIllustrative: boolean
  }
}

export interface DishImage {
  src: string
  srcSmall: string
  alt: string
  isIllustrative: boolean
}

export interface DishSeo {
  title: string
  metaDescription: string
  keywords: string[]
}

export interface DishDetail {
  story: string
  ingredients: string[]
  servesPeople: number
  pairsWith: string[]
  reviewFlags?: string[]
}

export interface Dish {
  id: string
  slug: string
  name: string
  suggestedName: string | null
  categoryId: string
  price: number
  fullPrice?: number
  halfPrice?: number
  compareAtPrice?: number
  isVeg: true
  description: string
  sourceDescription: string | null
  portion: string | null
  options: string[] | null
  spiceLevel: number
  popular: boolean
  tags: string[]
  image: DishImage | null
  seo: DishSeo
  detail?: DishDetail
  available?: boolean
}

export const AUTHORITATIVE_MENU_URL = 'https://www.zomato.com/kanpur/hestiia-restaurant-shyam-nagar/menu'
export const MENU_DISCLAIMER =
  'Prices and seasonal dish availability are subject to daily kitchen updates. View our verified in-house menu for current prices.'

export const MENU_GROUPS: MenuGroup[] = [
  {
    id: 'north-indian',
    name: 'North Indian Delicacies',
    description: 'Slow-simmered rich curries, gravies, hand-rolled rotis, and aromatic rice specialities.',
    categoryIds: [
      'paneer',
      'veg-main-course',
      'dal',
      'rice-biryani',
      'breads',
      'tandoori-specials',
      'kebabs-starters',
      'salads-raita',
    ],
  },
  {
    id: 'chinese',
    name: 'Indo-Chinese Favourites',
    description: 'Fresh vegetables, tangy house-made sauces, and wok-seared noodles & starters.',
    categoryIds: ['chinese-starters', 'chinese-rice-noodles', 'soups'],
  },
  {
    id: 'fast-food',
    name: 'Quick Comforts & Snacks',
    description: 'Crispy snacks, gourmet sandwiches, and classic continental comfort eats.',
    categoryIds: ['sandwiches', 'burgers', 'pizza', 'pasta', 'sides-snacks'],
  },
  {
    id: 'desserts',
    name: 'Sweets & Refreshing Beverages',
    description: 'Handcrafted desserts, comforting hot brews, and refreshing iced mocktails.',
    categoryIds: ['desserts', 'beverages', 'mocktails', 'juices', 'shakes'],
  },
]

/**
 * Resolves which culinary group a category slug or name belongs to.
 */
export function resolveCategoryGroup(categorySlugOrName: string): string {
  const norm = (categorySlugOrName || '').toLowerCase().trim()
  for (const group of MENU_GROUPS) {
    if (group.categoryIds.some((cid) => norm === cid || norm.includes(cid) || cid.includes(norm))) {
      return group.id
    }
  }
  if (norm.includes('paneer') || norm.includes('dal') || norm.includes('roti') || norm.includes('naan') || norm.includes('thali') || norm.includes('biryani') || norm.includes('tandoor') || norm.includes('indian') || norm.includes('raita')) {
    return 'north-indian'
  }
  if (norm.includes('chinese') || norm.includes('noodle') || norm.includes('manchurian') || norm.includes('soup') || norm.includes('fried rice')) {
    return 'chinese'
  }
  if (norm.includes('dessert') || norm.includes('sweet') || norm.includes('beverage') || norm.includes('shake') || norm.includes('mocktail') || norm.includes('juice') || norm.includes('coffee') || norm.includes('tea')) {
    return 'desserts'
  }
  return 'fast-food'
}
