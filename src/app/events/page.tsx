import type { Metadata } from 'next'
import EventsView from '../../views/Events'
import BreadcrumbJsonLd from '../../components/seo/BreadcrumbJsonLd'

export const metadata: Metadata = {
  title: 'Events Showcase & Booking | Hestiia Restaurant Kanpur',
  description:
    'Explore curated events, wedding receptions, corporate galas, and private celebrations hosted at Hestiia Restaurant in Kanpur, and submit your event booking inquiry.',
  alternates: {
    canonical: '/events',
  },
  openGraph: {
    title: 'Events Showcase & Booking | Hestiia Restaurant Kanpur',
    description:
      'Discover our hosted events portfolio and inquire for your next pure vegetarian celebration in Kanpur.',
    url: 'https://hestiiarestaurant.com/events',
  },
}

export default function EventsPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: '/' },
          { name: 'Events', url: '/events' },
        ]}
      />
      <EventsView />
    </>
  )
}
