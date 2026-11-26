import { ApiClient } from './apiClient';
import type { ProcessedUploadResult, UploadValidationResult, CustomerPhotoSubmission } from '../types/api';

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB maximum matching backend upload middleware
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
];

/**
 * Validates a file on the client side before network transmission.
 */
export function validateUploadFile(file: File): UploadValidationResult {
  if (!file) {
    return { valid: false, error: 'No file was selected.' };
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Unsupported image format. Please select a JPEG, PNG, WEBP, or AVIF image.',
    };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File size (${sizeInMB} MB) exceeds the maximum allowed 5 MB limit.`,
    };
  }

  return { valid: true };
}

/**
 * Formats bytes into a human-readable file size string (e.g., '1.8 MB', '420 KB').
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Normalizes backend upload response into ProcessedUploadResult.
 */
export function cleanUploadResponse(raw: any, originalFile?: File): ProcessedUploadResult {
  const data = raw?.data || raw;
  const sub = data?.submission || {};

  const url = data?.url || sub?.imageUrl || data?.imageUrl || '';
  const filename = data?.filename || sub?.filename || originalFile?.name || 'uploaded-file.jpg';
  const size = Number(data?.size || sub?.fileSize || originalFile?.size) || 0;
  const provider = (data?.provider || sub?.storageProvider || (url.includes('cloudinary') ? 'cloudinary' : 'local')) as 'cloudinary' | 'local';

  return {
    url,
    filename,
    size,
    provider,
    publicId: data?.publicId || sub?.publicId,
    format: data?.format || filename.split('.').pop() || 'jpg',
    width: data?.width || sub?.width,
    height: data?.height || sub?.height,
    mimeType: data?.mimeType || originalFile?.type || 'image/jpeg',
    originalName: originalFile?.name || data?.originalName,
    message: data?.message || raw?.message || 'File uploaded successfully.',
  };
}

export const uploadService = {
  /**
   * Upload an image file from the public client.
   * Uses the public guest upload route (`/gallery/uploads`), returning the hosted CDN / storage URL.
   */
  uploadImage: async (
    file: File,
    options: { folder?: string; caption?: string; sectionId?: string } = {}
  ): Promise<ProcessedUploadResult> => {
    const validation = validateUploadFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const formData = new FormData();
    // Provide both 'image' and 'photo' for maximum compatibility with backend multer configs
    formData.append('image', file);
    formData.append('photo', file);

    if (options.caption) {
      formData.append('caption', options.caption.trim());
    }
    if (options.sectionId) {
      formData.append('sectionId', options.sectionId);
    }
    if (options.folder) {
      formData.append('folder', options.folder);
    }

    try {
      // Primary: public guest upload endpoint with guest identity session
      const res = await ApiClient.post<any>('/gallery/uploads', formData);
      return cleanUploadResponse(res, file);
    } catch {
      // Fallback: try root upload endpoint
      try {
        const res = await ApiClient.post<any>('/upload', formData);
        return cleanUploadResponse(res, file);
      } catch (err: any) {
        throw new Error(err?.data?.message || err?.message || 'Failed to upload image. Please try again.');
      }
    }
  },

  /**
   * Submit a customer dining moment directly to the guest moderation queue.
   */
  submitCustomerPhoto: async (
    file: File,
    caption: string,
    sectionId?: string
  ): Promise<{ success: boolean; submission?: CustomerPhotoSubmission; message: string }> => {
    const validation = validateUploadFile(file);
    if (!validation.valid) {
      return { success: false, message: validation.error || 'Invalid file' };
    }

    const formData = new FormData();
    formData.append('photo', file);
    formData.append('image', file);
    formData.append('caption', caption.trim() || 'Diner Experience');
    if (sectionId) formData.append('sectionId', sectionId);

    try {
      const res = await ApiClient.post<any>('/gallery/uploads', formData);
      const submission = res?.data?.submission || res?.submission;
      return {
        success: true,
        submission,
        message: 'Your photograph was submitted successfully for staff review!',
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.data?.message || err?.message || 'Failed to submit photograph. Please try again.',
      };
    }
  },
};

export default uploadService;
