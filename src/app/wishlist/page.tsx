import type { Metadata } from 'next'
import WishlistView from '../../views/Wishlist'
import BreadcrumbJsonLd from '../../components/seo/BreadcrumbJsonLd'

export const metadata: Metadata = {
  title: 'Saved Dishes & Favorites | Hestiia Restaurant Kanpur',
  description: 'View your saved favorite pure vegetarian dishes at Hestiia Restaurant, Kanpur.',
  alternates: {
    canonical: '/wishlist',
  },
}

export default function WishlistPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Saved Dishes', url: '/wishlist' },
        ]}
      />
      <WishlistView />
    </>
  )
}
