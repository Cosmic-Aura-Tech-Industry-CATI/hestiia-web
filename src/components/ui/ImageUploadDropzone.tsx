'use client';

import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { validateUploadFile, formatFileSize } from '../../services/upload.service';

interface ImageUploadDropzoneProps {
  label?: string;
  helperText?: string;
  onFileSelected: (file: File | null) => void;
  isUploading?: boolean;
  uploadedUrl?: string | null;
  error?: string | null;
  compact?: boolean;
}

export const ImageUploadDropzone: React.FC<ImageUploadDropzoneProps> = ({
  label = 'Attach Photograph / Reference',
  helperText = 'JPEG, PNG, WEBP or AVIF up to 5 MB',
  onFileSelected,
  isUploading = false,
  uploadedUrl = null,
  error = null,
  compact = false,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFile = (file: File) => {
    setLocalError(null);
    const validation = validateUploadFile(file);
    if (!validation.valid) {
      setLocalError(validation.error || 'Invalid file');
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    const objUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(objUrl);
    onFileSelected(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setLocalError(null);
    if (inputRef.current) inputRef.current.value = '';
    onFileSelected(null);
  };

  const activeError = error || localError;

  return (
    <div style={{ width: '100%', marginBottom: compact ? '12px' : '20px' }}>
      {label && (
        <label
          style={{
            display: 'block',
            fontSize: '12px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            fontWeight: 600,
            color: 'var(--color-brass)',
            marginBottom: '8px',
          }}
        >
          {label}
        </label>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        onChange={handleChange}
        style={{ display: 'none' }}
      />

      {/* Dropzone container */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        style={{
          border: `1.5px dashed ${
            activeError
              ? '#EF4444'
              : dragActive
              ? 'var(--color-brass)'
              : 'rgba(184, 154, 100, 0.35)'
          }`,
          borderRadius: '12px',
          padding: compact ? '14px' : '22px 18px',
          backgroundColor: dragActive
            ? 'rgba(27, 77, 62, 0.2)'
            : 'rgba(14, 23, 19, 0.75)',
          cursor: isUploading ? 'wait' : 'pointer',
          transition: 'all 0.2s ease',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          position: 'relative',
        }}
      >
        {previewUrl ? (
          /* Preview state */
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              width: '100%',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' }}>
              <div
                style={{
                  width: compact ? '48px' : '60px',
                  height: compact ? '48px' : '60px',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  border: '1px solid var(--color-brass)',
                  flexShrink: 0,
                  backgroundColor: '#0E1713',
                }}
              >
                <img
                  src={previewUrl}
                  alt="Preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div style={{ textAlign: 'left', overflow: 'hidden' }}>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--color-text-inverse)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '220px',
                  }}
                >
                  {selectedFile?.name || 'Selected Photograph'}
                </div>
                <div style={{ fontSize: '11px', color: 'rgba(246, 239, 228, 0.6)', marginTop: '2px' }}>
                  {selectedFile ? formatFileSize(selectedFile.size) : ''}
                  {uploadedUrl && (
                    <span style={{ color: '#4ADE80', marginLeft: '6px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <CheckCircle2 size={11} /> Ready
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {isUploading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-brass)', fontSize: '12px' }}>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Uploading...</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleRemove}
                  title="Remove image"
                  style={{
                    background: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    borderRadius: '6px',
                    color: '#F87171',
                    padding: '6px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'background 0.2s ease',
                  }}
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Empty dropzone state */
          <>
            <div
              style={{
                width: compact ? '36px' : '44px',
                height: compact ? '36px' : '44px',
                borderRadius: '50%',
                backgroundColor: 'rgba(184, 154, 100, 0.12)',
                border: '1px solid rgba(184, 154, 100, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-brass)',
                marginBottom: '10px',
              }}
            >
              {isUploading ? <Loader2 size={20} className="animate-spin" /> : <UploadCloud size={20} />}
            </div>

            <p
              style={{
                fontSize: compact ? '12px' : '13px',
                color: 'var(--color-text-inverse)',
                margin: '0 0 4px',
                fontWeight: 500,
              }}
            >
              <span>Click to browse</span> or drag and drop photo
            </p>

            <span style={{ fontSize: '11px', color: 'rgba(246, 239, 228, 0.5)' }}>
              {helperText}
            </span>
          </>
        )}
      </div>

      {activeError && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11px',
            color: '#F87171',
            marginTop: '6px',
          }}
        >
          <AlertCircle size={13} />
          <span>{activeError}</span>
        </div>
      )}
    </div>
  );
};

export default ImageUploadDropzone;
