import { redirect } from 'next/navigation'

export default function TrackBookingPage() {
  redirect('/track-order?tab=bookings')
}
