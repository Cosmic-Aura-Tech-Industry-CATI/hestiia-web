export interface NavLinkItem {
  id: string
  label: string
  href: string
  order: number
}

// Primary links in desktop navbar for a balanced, premium layout (Reservations handled by prominent CTA button)
export const NAV_LINKS: NavLinkItem[] = [
  { id: 'about', label: 'Our Story', href: '/about', order: 1 },
  { id: 'cuisines', label: 'Cuisines', href: '/cuisines', order: 2 },
  { id: 'gallery', label: 'Gallery', href: '/gallery', order: 3 },
  { id: 'menu', label: 'Menu', href: '/menu', order: 4 },
  { id: 'offers', label: 'Offers', href: '/offers', order: 5 },
  { id: 'party', label: 'Party & Events', href: '/party', order: 6 },
]

// Navigation links for mobile slide-in drawer
export const MOBILE_NAV_LINKS: NavLinkItem[] = [
  { id: 'about', label: 'Our Story', href: '/about', order: 1 },
  { id: 'cuisines', label: 'Cuisines', href: '/cuisines', order: 2 },
  { id: 'gallery', label: 'Gallery', href: '/gallery', order: 3 },
  { id: 'menu', label: 'Menu', href: '/menu', order: 4 },
  { id: 'offers', label: 'Offers', href: '/offers', order: 5 },
  { id: 'loyalty', label: 'Loyalty Club', href: '/loyalty', order: 6 },
  { id: 'party', label: 'Parties & Events', href: '/party', order: 7 },
  { id: 'reviews', label: 'Reviews', href: '/reviews', order: 8 },
  { id: 'track-order', label: 'Track Order', href: '/track-order', order: 9 },
]

export interface RouteLink {
  label: string
  path: string
  category: 'main' | 'dining' | 'policies' | 'account'
}

export const ALL_ROUTES: RouteLink[] = [
  { label: 'Home', path: '/', category: 'main' },
  { label: 'Our Story & Experience', path: '/about', category: 'main' },
  { label: 'Cuisines', path: '/cuisines', category: 'dining' },
  { label: 'Full Menu', path: '/menu', category: 'dining' },
  { label: 'Ambience & Food Gallery', path: '/gallery', category: 'dining' },
  { label: 'Exclusive Offers', path: '/offers', category: 'main' },
  { label: 'Hestiia Loyalty Club', path: '/loyalty', category: 'main' },
  { label: 'Guest Reviews & Ratings', path: '/reviews', category: 'main' },
  { label: 'Parties & Private Dining', path: '/party', category: 'dining' },
  { label: 'Visit & Contact', path: '/contact', category: 'main' },
  { label: 'Your Cart', path: '/cart', category: 'account' },
  { label: 'Saved Dishes', path: '/wishlist', category: 'account' },
  { label: 'Checkout', path: '/checkout', category: 'account' },
  { label: 'Track Your Order', path: '/track-order', category: 'account' },
  { label: 'Order Confirmation', path: '/order-success', category: 'account' },
  { label: 'Terms & Conditions', path: '/terms', category: 'policies' },
  { label: 'Privacy Policy', path: '/privacy', category: 'policies' },
  { label: 'Refund & Cancellation Policy', path: '/refund-policy', category: 'policies' },
  { label: 'Delivery Policy', path: '/delivery-policy', category: 'policies' },
]
