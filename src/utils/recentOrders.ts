export interface RecentOrderSummary {
  orderNumber: string
  grandTotal?: number
  savedAt: string
}

const STORAGE_KEY = 'hestiia_recent_orders'
const MAX_RECENT_ORDERS = 5

/**
 * Retrieve recently placed or tracked order numbers from localStorage.
 */
export function getRecentOrders(): RecentOrderSummary[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is RecentOrderSummary => Boolean(item && typeof item.orderNumber === 'string'))
  } catch {
    return []
  }
}

/**
 * Persist an order reference in localStorage (most recent first, max 5).
 */
export function saveRecentOrder(orderNumber: string, grandTotal?: number): RecentOrderSummary[] {
  if (typeof window === 'undefined' || !orderNumber.trim()) return []
  const cleanNumber = orderNumber.trim()
  const existing = getRecentOrders().filter((o) => o.orderNumber !== cleanNumber)
  const updated: RecentOrderSummary[] = [
    { orderNumber: cleanNumber, grandTotal, savedAt: new Date().toISOString() },
    ...existing,
  ].slice(0, MAX_RECENT_ORDERS)

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // Ignore storage quota or private mode errors
  }

  return updated
}
