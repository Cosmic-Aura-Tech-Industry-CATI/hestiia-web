import type { Metadata } from 'next'
import HomeView from '../views/Home'

export const metadata: Metadata = {
  title: {
    absolute: 'Best Pure Vegetarian Dining in Shyam Nagar, Kanpur | Hestiia',
  },
  description:
    'Hestiia Restaurant in Shyam Nagar, Kanpur offers 100% pure vegetarian family dining, North Indian curries, Indo-Chinese, tandoori breads & fast delivery.',
  keywords: [
    'Best restaurant in Shyam Nagar Kanpur',
    'Restaurants in Shyam Nagar Kanpur',
    'Best family restaurant in Shyam Nagar',
    'Best veg restaurant in Kanpur',
    'Pure veg restaurant in Shyam Nagar Kanpur',
    'Birthday party restaurant in Shyam Nagar',
    'Family dinner restaurant in Kanpur',
    'Food delivery near Shyam Nagar',
    'North Indian restaurant in Kanpur',
    'Chinese restaurant in Shyam Nagar',
    'Hestiia Restaurant Shyam Nagar',
  ],
}

export default function HomePage() {
  return <HomeView />
}
