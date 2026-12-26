import type { Metadata } from 'next'
import MenuView from '../../views/Menu'
import BreadcrumbJsonLd from '../../components/seo/BreadcrumbJsonLd'

export const metadata: Metadata = {
  title: 'Pure Vegetarian Menu | Hestiia Restaurant Kanpur',
  description:
    'Explore our full pure vegetarian menu in Shyam Nagar, Kanpur: slow-cooked North Indian curries, tandoori breads, sizzling Indo-Chinese wok, continental classics, and rich desserts.',
  alternates: {
    canonical: '/menu',
  },
  keywords: [
    'Hestiia menu',
    'vegetarian restaurant menu Kanpur',
    'North Indian thali menu',
    'Chinese veg menu Kanpur',
    'food delivery Shyam Nagar',
    'paneer dishes menu',
  ],
  openGraph: {
    title: 'Pure Vegetarian Menu | Hestiia Restaurant Kanpur',
    description: 'Authentic pure vegetarian dishes prepared fresh daily in Shyam Nagar, Kanpur.',
    url: 'https://hestiiarestaurant.com/menu',
  },
}

export default function MenuPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Full Menu', url: '/menu' },
        ]}
      />
      <MenuView />
    </>
  )
}
