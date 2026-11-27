/**
 * Centralized API Client for Hestiiya Web
 * Communicates with hestiiya-backend
 */

export class ApiError extends Error {
  status: number;
  data: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const GUEST_ID_STORAGE_KEY = 'hestiiya_guest_id';
const GUEST_ID_REGEX = /^gst_[a-f0-9]{32}$/i;

/**
 * Retrieves or generates a cryptographically formatted guest identifier (`gst_<32-hex>`)
 * matching backend `guestIdentityMiddleware`.
 */
export function getOrCreateGuestId(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const existing = localStorage.getItem(GUEST_ID_STORAGE_KEY);
    if (existing && GUEST_ID_REGEX.test(existing.trim())) {
      return existing.trim();
    }

    const bytes = new Uint8Array(16);
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < 16; i++) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }

    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    const newGuestId = `gst_${hex}`;
    localStorage.setItem(GUEST_ID_STORAGE_KEY, newGuestId);
    return newGuestId;
  } catch {
    return null;
  }
}

export function setStoredGuestId(guestId: string): void {
  if (typeof window === 'undefined' || !guestId) return;
  try {
    if (GUEST_ID_REGEX.test(guestId.trim())) {
      localStorage.setItem(GUEST_ID_STORAGE_KEY, guestId.trim());
    }
  } catch {
    // Ignore storage errors
  }
}

export class ApiClient {
  private static baseURL = process.env.NEXT_PUBLIC_API_URL || '/api';

  public static async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers = new Headers(options.headers || {});
    if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    // Attach persistent X-Guest-ID header for cookie-resilient guest sessions (Cart, Wishlist, Uploads)
    const guestId = getOrCreateGuestId();
    if (guestId && !headers.has('X-Guest-ID')) {
      headers.set('X-Guest-ID', guestId);
    }

    const url = `${this.baseURL}${endpoint}`;

    try {
      const res = await fetch(url, {
        ...options,
        credentials: 'include',
        headers,
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new ApiError(data.message || `Request failed with status ${res.status}`, res.status, data);
      }

      return data as T;
    } catch (err: any) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(err.message || 'Unable to connect to Hestiiya backend service.', 0);
    }
  }

  public static get<T>(endpoint: string, headers?: HeadersInit): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', headers });
  }

  public static post<T>(endpoint: string, body?: any, headers?: HeadersInit): Promise<T> {
    const isFormData = body instanceof FormData;
    return this.request<T>(endpoint, {
      method: 'POST',
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
      headers,
    });
  }

  public static patch<T>(endpoint: string, body?: any, headers?: HeadersInit): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      headers,
    });
  }

  public static delete<T>(endpoint: string, headers?: HeadersInit): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE', headers });
  }
}
