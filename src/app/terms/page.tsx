import type { Metadata } from 'next'
import TermsView from '../../views/Terms'
import BreadcrumbJsonLd from '../../components/seo/BreadcrumbJsonLd'

export const metadata: Metadata = {
  title: 'Terms & Conditions | Hestiia Restaurant Kanpur',
  description: 'Party booking terms and conditions for Hestiia Restaurant, Shyam Nagar, Kanpur.',
  alternates: {
    canonical: '/terms',
  },
}

export default function TermsPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Terms of Service', url: '/terms' },
        ]}
      />
      <TermsView />
    </>
  )
}
