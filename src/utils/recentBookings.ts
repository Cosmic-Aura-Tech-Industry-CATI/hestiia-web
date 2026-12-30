export interface RecentBookingEntry {
  bookingRef: string;
  trackingToken?: string;
  date: string;
  time: string;
  guests: number | string;
  occasion?: string;
  createdAt: string;
}

const STORAGE_KEY = 'hestiiya_recent_bookings';
const MAX_ENTRIES = 5;

export function getRecentBookings(): RecentBookingEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_ENTRIES) : [];
  } catch {
    return [];
  }
}

export function saveRecentBooking(entry: RecentBookingEntry): void {
  if (typeof window === 'undefined' || !entry.bookingRef) return;
  try {
    const cleanRef = entry.bookingRef.replace(/^#/, '').trim().toUpperCase();
    const existing = getRecentBookings().filter(
      (item) => item.bookingRef.replace(/^#/, '').trim().toUpperCase() !== cleanRef
    );
    const updated: RecentBookingEntry[] = [
      { ...entry, bookingRef: cleanRef },
      ...existing,
    ].slice(0, MAX_ENTRIES);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota / private mode errors
  }
}
