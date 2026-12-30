import type { Metadata } from 'next'
import { Suspense } from 'react'
import TrackHub from '../../views/TrackHub'

export const metadata: Metadata = {
  title: 'Track Orders, Bookings & Inquiries | Hestiia Restaurant',
  description: 'Live tracking for food orders, table reservations, and party inquiries at Hestiia Restaurant Kanpur.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '70vh', backgroundColor: '#16110E' }} />}>
      <TrackHub />
    </Suspense>
  )
}
