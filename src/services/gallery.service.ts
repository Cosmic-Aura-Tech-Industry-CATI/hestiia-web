import { ApiClient } from './apiClient';
import type { GallerySection, PublicPhotosApiResponse, PublicSectionsApiResponse } from '../types/api';
import { GALLERY_ITEMS, type GalleryItem } from '../content/gallery';

export const DEFAULT_GALLERY_IMAGE = '/gallery/dining-hall-perspective.webp';

export const FALLBACK_SECTIONS: GallerySection[] = [
  { id: 'sec-all', name: 'All Moments', slug: 'all', displayOrder: 0, isActive: true },
  { id: 'sec-ambience', name: 'Ambience', slug: 'ambiance', displayOrder: 1, isActive: true },
  { id: 'sec-curries', name: 'Curries & Breads', slug: 'curries-breads', displayOrder: 2, isActive: true },
  { id: 'sec-snacks', name: 'Snacks & Starters', slug: 'starters-snacks', displayOrder: 3, isActive: true },
  { id: 'sec-celebrations', name: 'Celebrations', slug: 'celebrations-banquets', displayOrder: 4, isActive: true },
  { id: 'sec-customer', name: 'Guest Moments', slug: 'customer-moments', displayOrder: 5, isActive: true },
];

/**
 * Sanitizes and normalizes a single gallery photo from live MongoDB or fallback store
 */
export function cleanGalleryItem(raw: any, fallbackIndex = 0): GalleryItem {
  if (!raw || typeof raw !== 'object') {
    const fallback = GALLERY_ITEMS[fallbackIndex % GALLERY_ITEMS.length] || {
      id: `photo-fallback-${fallbackIndex}`,
      src: DEFAULT_GALLERY_IMAGE,
      alt: 'Hestiia Pure Vegetarian Dining Hall',
      title: 'Dining Sanctuary',
      category: 'Ambience',
      width: 1200,
      height: 800,
      caption: 'Pure vegetarian dining sanctuary in Shyam Nagar, Kanpur.',
    };
    return {
      id: fallback.id,
      src: fallback.src,
      alt: fallback.alt,
      title: fallback.title,
      category: fallback.category,
      width: fallback.width,
      height: fallback.height,
      caption: fallback.caption,
    };
  }

  const id = String(raw.id || raw._id || `gallery-${fallbackIndex}`);
  const src = String(raw.imageUrl || raw.src || raw.image || DEFAULT_GALLERY_IMAGE).trim();
  const title = String(raw.title || 'Hestiia Dining Sanctuary').trim();
  const alt = String(raw.altText || raw.alt || raw.description || title).trim();
  const category = String(raw.category || raw.sectionName || raw.sectionSlug || 'Ambience').trim();
  const caption = String(raw.caption || raw.description || alt).trim();
  const width = Math.max(320, Number(raw.width) || 1200);
  const height = Math.max(240, Number(raw.height) || 800);

  return {
    id,
    src,
    alt,
    title,
    category,
    width,
    height,
    caption,
  };
}

/**
 * Sanitizes an array of gallery photos
 */
export function cleanGalleryList(rawList: any[]): GalleryItem[] {
  if (!Array.isArray(rawList)) return [];
  return rawList.map((item, idx) => cleanGalleryItem(item, idx));
}

/**
 * Sanitizes a gallery category/section
 */
export function cleanGallerySection(raw: any, fallbackIndex = 0): GallerySection {
  return {
    id: String(raw?.id || raw?._id || `sec-${fallbackIndex}`),
    name: String(raw?.name || 'Category').trim(),
    slug: String(raw?.slug || `category-${fallbackIndex}`).toLowerCase().trim(),
    description: raw?.description ? String(raw.description).trim() : undefined,
    displayOrder: typeof raw?.displayOrder === 'number' ? raw.displayOrder : fallbackIndex,
    isActive: raw?.isActive !== false,
  };
}

export const galleryService = {
  /**
   * Fetch active category sections from live MongoDB Atlas
   */
  getSections: async (): Promise<GallerySection[]> => {
    try {
      const res = await ApiClient.get<PublicSectionsApiResponse>('/gallery/sections');
      if (res && res.success && Array.isArray(res.sections) && res.sections.length > 0) {
        return res.sections.map((s, idx) => cleanGallerySection(s, idx));
      }
      return FALLBACK_SECTIONS;
    } catch {
      return FALLBACK_SECTIONS;
    }
  },

  /**
   * Fetch published & approved photos from live backend database
   */
  getPhotos: async (options?: { section?: string; page?: number; limit?: number }): Promise<GalleryItem[]> => {
    try {
      const params = new URLSearchParams();
      if (options?.section && options.section !== 'all') {
        params.set('section', options.section);
      }
      if (options?.page) {
        params.set('page', String(options.page));
      }
      if (options?.limit) {
        params.set('limit', String(options.limit));
      }

      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await ApiClient.get<PublicPhotosApiResponse>(`/gallery/photos${qs}`);

      // Backend returns { success: true, photos: [...] }
      const rawPhotos = res?.photos || (res as any)?.gallery || (res as any)?.data;
      if (Array.isArray(rawPhotos) && rawPhotos.length > 0) {
        return cleanGalleryList(rawPhotos);
      }

      // Filter static curated items if section is specified
      if (options?.section && options.section !== 'all') {
        const sec = options.section.toLowerCase();
        const filtered = GALLERY_ITEMS.filter((item) =>
          item.category.toLowerCase().includes(sec) || sec.includes(item.category.toLowerCase())
        );
        return filtered.length > 0 ? filtered : GALLERY_ITEMS;
      }

      return GALLERY_ITEMS;
    } catch {
      // Graceful fallback to static high-resolution curated gallery items
      if (options?.section && options.section !== 'all') {
        const sec = options.section.toLowerCase();
        const filtered = GALLERY_ITEMS.filter((item) =>
          item.category.toLowerCase().includes(sec) || sec.includes(item.category.toLowerCase())
        );
        return filtered.length > 0 ? filtered : GALLERY_ITEMS;
      }
      return GALLERY_ITEMS;
    }
  },

  /**
   * Fetch single photo details
   */
  getPhotoById: async (id: string): Promise<GalleryItem | null> => {
    if (!id) return null;
    try {
      const res = await ApiClient.get<{ success: boolean; photo: any }>(`/gallery/photos/${encodeURIComponent(id)}`);
      if (res?.success && res.photo) {
        return cleanGalleryItem(res.photo);
      }
      return GALLERY_ITEMS.find((item) => item.id === id) || null;
    } catch {
      return GALLERY_ITEMS.find((item) => item.id === id) || null;
    }
  },

  /**
   * Fetch current guest's uploaded photos (X-Guest-ID)
   */
  getMyUploads: async (): Promise<any[]> => {
    try {
      const res = await ApiClient.get<{ success?: boolean; uploads?: any[]; photos?: any[]; data?: any[] }>(
        '/gallery/my-uploads'
      );
      return res?.uploads || res?.photos || res?.data || [];
    } catch {
      return [];
    }
  },

  /**
   * Delete one of the current guest's uploaded photos
   */
  deleteMyUpload: async (id: string): Promise<{ success: boolean; message?: string }> => {
    return ApiClient.delete<{ success: boolean; message?: string }>(
      `/gallery/my-uploads/${encodeURIComponent(id)}`
    );
  },
};

export default galleryService;
