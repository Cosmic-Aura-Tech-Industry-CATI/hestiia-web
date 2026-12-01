import type { Metadata } from 'next'
import LoyaltyView from '../../views/Loyalty'
import BreadcrumbJsonLd from '../../components/seo/BreadcrumbJsonLd'

export const metadata: Metadata = {
  title: 'Hestiia Loyalty Club & Rewards | Hestiia Restaurant Kanpur',
  description:
    'Check your Hestiia Dining Club points, VIP tier privileges, and redeem dining reward vouchers online.',
  alternates: {
    canonical: '/loyalty',
  },
}

export default function LoyaltyPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Loyalty Club', url: '/loyalty' },
        ]}
      />
      <LoyaltyView />
    </>
  )
}
