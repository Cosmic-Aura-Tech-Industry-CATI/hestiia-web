import northIndianImg from '../assets/images/cuisine_north_indian.webp'
import chineseImg from '../assets/images/cuisine_chinese.webp'
import continentalImg from '../assets/images/cuisine_continental.webp'
import beveragesDessertsImg from '../assets/images/cuisine_beverages_desserts.webp'

export interface CuisineCategory {
  id: string
  title: string
  subtitle: string
  description: string
  image: string
  order: number
  highlights: string[]
}

export const CUISINES: CuisineCategory[] = [
  {
    id: 'north-indian',
    title: 'North Indian',
    subtitle: 'Traditional Indian & Tandoor',
    description:
      'Rich paneer gravies, slow-cooked Dal Makhani, smoky Paneer Tikka, aromatic biryanis, and freshly baked tandoori breads.',
    image: northIndianImg.src,
    order: 1,
    highlights: ['Paneer Butter Masala', 'Dal Makhani', 'Paneer Tikka', 'Butter Naan & Biryani'],
  },
  {
    id: 'chinese',
    title: 'Chinese Cuisine',
    subtitle: 'Starters & Main Course',
    description:
      'Sizzling Hakka noodles, fiery Chilli Paneer, crispy spring rolls, Veg Manchurian, fried rice, and Hestiia special Chinese platters.',
    image: chineseImg.src,
    order: 2,
    highlights: ['Hakka Noodles', 'Crispy Chilli Paneer', 'Spring Rolls', 'Veg Manchurian'],
  },
  {
    id: 'continental',
    title: 'Continental',
    subtitle: 'Pizza, Pasta & Burgers',
    description:
      'Freshly baked loaded pizzas, rich creamy pasta, gourmet cottage cheese burgers, grilled sandwiches, and garlic bread.',
    image: continentalImg.src,
    order: 3,
    highlights: ['Loaded Veg Pizza', 'White Sauce Pasta', 'Cottage Cheese Burger', 'Garlic Bread'],
  },
  {
    id: 'beverages-desserts',
    title: 'Beverages & Desserts',
    subtitle: 'Mocktails, Shakes & Sweets',
    description:
      'Signature mocktails like Blue Ice, thick shakes, rich Kesariya Kheer, hot chocolate brownie with ice cream, and sweet treats.',
    image: beveragesDessertsImg.src,
    order: 4,
    highlights: ['Blue Ice Mocktail', 'Oreo Shake', 'Kesariya Kheer', 'Brownie & Gulab Jamun'],
  },
]
