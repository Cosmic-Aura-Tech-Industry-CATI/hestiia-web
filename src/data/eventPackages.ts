export type EventPackageId = '699' | '799' | '949'

export interface EventPackageCourse {
  label: string
  rule?: string
  items: string[]
}

export interface EventMenuPackage {
  id: EventPackageId
  name: string
  tagline: string
  pricePerGuest: number
  gstNote: string
  badge?: string
  highlighted?: boolean
  courses: EventPackageCourse[]
  includes: string
}

export const EVENT_MENU_PACKAGES: EventMenuPackage[] = [
  {
    id: '699',
    name: 'Classic Event Menu',
    tagline: 'Ideal for intimate full-restaurant family celebrations & birthdays',
    pricePerGuest: 699,
    gstNote: '+ GST',
    courses: [
      {
        label: 'Welcome Drink',
        rule: 'Any One',
        items: ['Cold Drink', 'Hot Coffee'],
      },
      {
        label: 'Starter',
        rule: 'Any Two',
        items: ['Honey Chilli Potato', 'Spring Roll', 'French Fries'],
      },
      {
        label: 'Main Course',
        items: [
          'Kadhai Paneer / Handi Paneer (Any One)',
          'Veg. Kofta / Chhola (Any One)',
          'Mix Veg. / Aloo Matar Gobhi (Any One)',
          'Dal Fry / Chana Masala Dal (Any One)',
          'Roti, Naan, Missi',
          'Jeera Rice / Steam Rice (Any One)',
          'Boondi Raita / Fruit Raita (Any One)',
          'Salad, Papad, Achar',
        ],
      },
      {
        label: 'Dessert',
        rule: 'Any One',
        items: ['Gulab Jamun / Ice Cream (Vanilla / Strawberry)'],
      },
    ],
    includes: 'Water Bottle (200ml)',
  },
  {
    id: '799',
    name: 'Signature Event Menu',
    tagline: 'Most popular full-restaurant banquet spread with soup & paneer starters',
    pricePerGuest: 799,
    gstNote: '+ GST',
    badge: 'Most Popular',
    highlighted: true,
    courses: [
      {
        label: 'Welcome Drink',
        rule: 'Any Two',
        items: ['Cold Drink / Hot Coffee', 'Manchow Soup / Hot & Sour Soup'],
      },
      {
        label: 'Snacks',
        rule: 'Any Four',
        items: [
          'Paneer Tikka / Chilli Paneer (Any One)',
          'Honey Chilli Potato / French Fries',
          'Spring Roll / Hara Bhara Kebab',
        ],
      },
      {
        label: 'Main Course',
        items: [
          'Kadhai Paneer / Handi Paneer / Paneer Butter Masala (Any One)',
          'Veg. Kofta / Chhola / Matar Mushroom (Any One)',
          'Mix Veg. / Aloo Matar Gobhi / Veg. Jhalfrezi (Any One)',
          'Dal Fry / Chana Masala Dal / Dal Makhani (Any One)',
          'Roti, Naan, Missi, Laccha',
          'Jeera Rice / Matar Pulao / Veg. Pulao (Any One)',
          'Boondi Raita / Fruit Raita (Any One)',
          'Salad, Papad, Achar',
        ],
      },
      {
        label: 'Dessert',
        rule: 'Any Two',
        items: [
          'Gulab Jamun / Chhena',
          'Ice Cream (Vanilla, Strawberry, Butter Scotch)',
        ],
      },
    ],
    includes: 'Water Bottle (200ml)',
  },
  {
    id: '949',
    name: 'Royal Grand Event Menu',
    tagline: 'All-inclusive luxury full-restaurant feast with mocktails, Chinese & biryani',
    pricePerGuest: 949,
    gstNote: '+ GST',
    badge: 'Grand Feast',
    courses: [
      {
        label: 'Welcome Drink',
        rule: 'All Included',
        items: [
          'Cold Drink (Mix), Hot Coffee',
          'Manchow Soup, Hot & Sour Soup',
          'Mocktail (Single Flavor)',
        ],
      },
      {
        label: 'Snacks',
        rule: 'All Included',
        items: [
          'Paneer Tikka / Chilli Paneer (Any One)',
          'Honey Chilli Potato, Dahi Kebab, French Fries',
          'Spring Roll, Hara Bhara Kebab',
        ],
      },
      {
        label: 'Main Course',
        items: [
          'Kadhai Paneer / Handi Paneer / Paneer Butter Masala (Any One)',
          'Veg. Manchurian / Chilli Chaap Gravy (Any One)',
          'Veg. Fried Rice / Veg. Noodles (Any One)',
          'Veg. Kofta / Chhola / Matar Mushroom / Dum Aloo (Any One)',
          'Mix Veg. / Aloo Matar Gobhi / Veg. Jhalfrezi (Any One)',
          'Dal Fry / Dal Makhani (Any One)',
          'Chana Masala Dal / Veg. Biryani (Any One)',
          'Roti, Naan, Missi, Laccha',
          'Jeera Rice / Matar Pulao / Veg. Pulao (Any One)',
          'Boondi Raita / Fruit Raita (Any One)',
          'Salad, Papad, Achar',
        ],
      },
      {
        label: 'Dessert',
        items: [
          'Gulab Jamun / Chhena / Ras Malai (Any Two)',
          'Ice Cream — Vanilla / Butter Scotch / Chocolate / Strawberry (Any Two)',
        ],
      },
    ],
    includes: 'Water Bottle (200ml)',
  },
]

export function formatPackageBudgetLabel(pkg: EventMenuPackage): string {
  return `Full Restaurant Event Menu — ₹${pkg.pricePerGuest}/guest (${pkg.gstNote})`
}
