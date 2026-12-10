import type { Metadata } from 'next'
import PrivacyView from '../../views/Privacy'
import BreadcrumbJsonLd from '../../components/seo/BreadcrumbJsonLd'

export const metadata: Metadata = {
  title: 'Privacy Policy | Hestiia Restaurant Kanpur',
  description:
    'How Hestiia Restaurant in Shyam Nagar, Kanpur collects, uses and protects your personal information when you order, book a table or contact us.',
  alternates: {
    canonical: '/privacy',
  },
}

export default function PrivacyPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Privacy Policy', url: '/privacy' },
        ]}
      />
      <PrivacyView />
    </>
  )
}
