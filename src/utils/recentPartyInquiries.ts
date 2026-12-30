export interface RecentPartyInquiryEntry {
  id: string;
  eventType: string;
  preferredDate: string;
  guestCount: number;
  createdAt: string | Date;
}

const STORAGE_KEY = 'hestiiya_recent_party_inquiries';
const MAX_ENTRIES = 5;

export function getRecentPartyInquiries(): RecentPartyInquiryEntry[] {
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

export function saveRecentPartyInquiry(entry: RecentPartyInquiryEntry): void {
  if (typeof window === 'undefined' || !entry.id) return;
  try {
    const cleanId = String(entry.id).trim();
    const existing = getRecentPartyInquiries().filter((item) => item.id !== cleanId);
    const updated: RecentPartyInquiryEntry[] = [
      { ...entry, id: cleanId },
      ...existing,
    ].slice(0, MAX_ENTRIES);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}
