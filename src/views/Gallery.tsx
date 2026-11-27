'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Maximize2, Camera, UploadCloud, CheckCircle2, Sparkles, Loader2 } from 'lucide-react'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import GalleryAdapter from '../components/gallery/GalleryAdapter'
import { GALLERY_ITEMS, type GalleryItem } from '../content/gallery'
import { ImageUploadDropzone } from '../components/ui/ImageUploadDropzone'
import { uploadService } from '../services/upload.service'
import { galleryService } from '../services/gallery.service'
import type { GallerySection } from '../types/api'

export default function Gallery() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  // Dynamic API state for sections & photos
  const [sections, setSections] = useState<GallerySection[]>([])
  const [photos, setPhotos] = useState<GalleryItem[]>(GALLERY_ITEMS)
  const [selectedSection, setSelectedSection] = useState<string>('all')
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(false)

  // UGC Photo Submission Modal State
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [fileToUpload, setFileToUpload] = useState<File | null>(null)
  const [caption, setCaption] = useState('')
  const [isSubmittingPhoto, setIsSubmittingPhoto] = useState(false)
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null)
  const [submissionError, setSubmissionError] = useState<string | null>(null)

  // Initial fetch of sections and photos
  useEffect(() => {
    let isMounted = true

    async function fetchGalleryData() {
      try {
        const [secs, fetchedPhotos] = await Promise.all([
          galleryService.getSections(),
          galleryService.getPhotos({ limit: 40 }),
        ])

        if (isMounted) {
          if (Array.isArray(secs) && secs.length > 0) {
            setSections(secs)
          }
          if (Array.isArray(fetchedPhotos) && fetchedPhotos.length > 0) {
            setPhotos(fetchedPhotos)
          }
        }
      } catch (err) {
        console.warn('[Gallery] Error loading gallery data from API:', err)
      }
    }

    fetchGalleryData()

    return () => {
      isMounted = false
    }
  }, [])

  // Handle section category selection
  const handleSectionSelect = async (sectionSlug: string) => {
    setSelectedSection(sectionSlug)
    setActiveIdx(null)
    setIsLoadingPhotos(true)

    try {
      const fetched = await galleryService.getPhotos({
        section: sectionSlug === 'all' ? undefined : sectionSlug,
        limit: 40,
      })
      if (Array.isArray(fetched) && fetched.length > 0) {
        setPhotos(fetched)
      }
    } catch (err) {
      console.warn('[Gallery] Failed to filter photos by section:', err)
    } finally {
      setIsLoadingPhotos(false)
    }
  }

  const handlePrev = useCallback(() => {
    setActiveIdx(prev => (prev === null ? null : (prev - 1 + photos.length) % photos.length))
  }, [photos.length])

  const handleNext = useCallback(() => {
    setActiveIdx(prev => (prev === null ? null : (prev + 1) % photos.length))
  }, [photos.length])

  const handleClose = useCallback(() => {
    setActiveIdx(null)
  }, [])

  // Keyboard navigation: Escape, ArrowLeft, ArrowRight
  useEffect(() => {
    if (activeIdx === null) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
      else if (e.key === 'ArrowLeft') handlePrev()
      else if (e.key === 'ArrowRight') handleNext()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeIdx, handleClose, handlePrev, handleNext])

  // Current active photo in lightbox
  const activePhoto = activeIdx !== null && photos[activeIdx] ? photos[activeIdx] : null

  // Fallback category labels if no sections returned from backend yet
  const availableTabs = useMemo(() => {
    if (sections.length > 0) {
      return [
        { id: 'all', title: 'All Photos' },
        ...sections.map(s => ({ id: s.slug || s.name.toLowerCase().replace(/\s+/g, '-'), title: s.name })),
      ]
    }
    return [
      { id: 'all', title: 'All Photos' },
      { id: 'ambience', title: 'Ambience' },
      { id: 'curries-breads', title: 'Curries & Breads' },
      { id: 'snacks', title: 'Snacks' },
      { id: 'celebrations', title: 'Celebrations' },
      { id: 'guest-moments', title: 'Guest Moments' },
    ]
  }, [sections])

  return (
    <>
      <PageHero
        title="Visual"
        accentWord="Sanctuary"
        intro="A window into our handcrafted pure vegetarian dishes, traditional tandoors, and atmospheric dining hall in Shyam Nagar, Kanpur."
        currentPage="Gallery"
      />

      {/* 1. 3D Ring Interactive Experience with Dynamic Photos */}
      <section style={{ overflow: 'hidden', paddingBottom: '32px' }}>
        <GalleryAdapter items={photos} />
      </section>

      {/* 2. Full Responsive Masonry / Photo Grid with Category Filter Tabs & Lightbox */}
      <section
        style={{
          padding: '64px 0 96px',
          backgroundColor: '#16110E',
          borderTop: '1px solid rgba(184, 154, 100, 0.15)',
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'var(--color-brass)',
                display: 'block',
                marginBottom: '10px',
              }}
            >
              The Full Collection
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(28px, 3.5vw, 42px)',
                fontWeight: 300,
                color: 'var(--color-text-inverse)',
                margin: '0 auto 12px',
              }}
            >
              Every Plate & Corner, <em style={{ fontStyle: 'italic', color: 'var(--color-brass-light)' }}>Captured</em>
            </h2>
            <p style={{ fontSize: '14px', color: 'rgba(246, 239, 228, 0.65)', margin: '0 0 20px' }}>
              Tap any image to view in high resolution with dish details.
            </p>

            {/* UGC Photo Share Trigger */}
            <button
              type="button"
              onClick={() => {
                setIsUploadModalOpen(true)
                setSubmissionSuccess(null)
                setSubmissionError(null)
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                borderRadius: '8px',
                backgroundColor: 'rgba(184, 154, 100, 0.15)',
                border: '1px solid var(--color-brass)',
                color: 'var(--color-brass-light)',
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <Camera size={15} />
              <span>Share Your Dining Moment</span>
            </button>
          </div>

          {/* Category Filter Tabs */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '10px',
              marginBottom: '36px',
            }}
          >
            {availableTabs.map((tab) => {
              const isActive = selectedSection === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSectionSelect(tab.id)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '24px',
                    fontSize: '12px',
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                    border: isActive
                      ? '1px solid var(--color-brass)'
                      : '1px solid rgba(184, 154, 100, 0.25)',
                    backgroundColor: isActive
                      ? 'rgba(184, 154, 100, 0.2)'
                      : 'rgba(22, 17, 14, 0.6)',
                    color: isActive ? 'var(--color-brass-light)' : 'rgba(246, 239, 228, 0.7)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {tab.title}
                </button>
              )
            })}
          </div>

          {/* Loading Indicator */}
          {isLoadingPhotos && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                padding: '40px 0',
                color: 'var(--color-brass)',
                fontSize: '14px',
              }}
            >
              <Loader2 size={20} className="animate-spin" />
              <span>Updating collection...</span>
            </div>
          )}

          {/* Responsive Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '20px',
              opacity: isLoadingPhotos ? 0.4 : 1,
              transition: 'opacity 0.2s ease',
            }}
          >
            {photos.map((item, index) => (
              <div
                key={item.id}
                onClick={() => setActiveIdx(index)}
                style={{
                  position: 'relative',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  border: '1px solid rgba(200, 169, 126, 0.18)',
                  aspectRatio: '4 / 3',
                  backgroundColor: '#0E1612',
                }}
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                    transition: 'transform 0.4s ease',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'scale(1.05)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'scale(1)'
                  }}
                />

                {/* Overlay gradient */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, transparent 50%, rgba(20, 15, 12, 0.85) 100%)',
                    pointerEvents: 'none',
                  }}
                />

                {/* Caption bar */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    padding: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    pointerEvents: 'none',
                  }}
                >
                  <div>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '10px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                        color: 'var(--color-brass)',
                        marginBottom: '4px',
                      }}
                    >
                      {item.category}
                    </span>
                    <strong
                      style={{
                        fontSize: '15px',
                        fontFamily: 'var(--font-serif)',
                        fontWeight: 400,
                        color: 'var(--color-text-inverse)',
                      }}
                    >
                      {item.title}
                    </strong>
                  </div>
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(184, 154, 100, 0.25)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--color-brass-light)',
                    }}
                  >
                    <Maximize2 size={14} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleClose}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 99999,
              backgroundColor: 'rgba(10, 8, 6, 0.94)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
            }}
          >
            {/* Close Button */}
            <button
              onClick={e => {
                e.stopPropagation()
                handleClose()
              }}
              aria-label="Close Lightbox"
              style={{
                position: 'absolute',
                top: '24px',
                right: '24px',
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: 'rgba(38, 31, 26, 0.85)',
                border: '1px solid rgba(184, 154, 100, 0.4)',
                color: 'var(--color-text-inverse)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 10,
              }}
            >
              <X size={20} />
            </button>

            {/* Prev Button */}
            <button
              onClick={e => {
                e.stopPropagation()
                handlePrev()
              }}
              aria-label="Previous Image"
              style={{
                position: 'absolute',
                left: '24px',
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: 'rgba(38, 31, 26, 0.85)',
                border: '1px solid rgba(184, 154, 100, 0.4)',
                color: 'var(--color-text-inverse)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 10,
              }}
            >
              <ChevronLeft size={24} />
            </button>

            {/* Next Button */}
            <button
              onClick={e => {
                e.stopPropagation()
                handleNext()
              }}
              aria-label="Next Image"
              style={{
                position: 'absolute',
                right: '24px',
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: 'rgba(38, 31, 26, 0.85)',
                border: '1px solid rgba(184, 154, 100, 0.4)',
                color: 'var(--color-text-inverse)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 10,
              }}
            >
              <ChevronRight size={24} />
            </button>

            {/* Lightbox Image Container */}
            <div
              onClick={e => e.stopPropagation()}
              style={{
                maxWidth: '920px',
                width: '100%',
                maxHeight: '85vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                style={{
                  maxWidth: '100%',
                  maxHeight: '70vh',
                  objectFit: 'contain',
                  borderRadius: '8px',
                  border: '1px solid rgba(184, 154, 100, 0.3)',
                  boxShadow: '0 24px 60px rgba(0, 0, 0, 0.7)',
                }}
              />
              <div
                style={{
                  marginTop: '16px',
                  textAlign: 'center',
                  color: 'var(--color-text-inverse)',
                }}
              >
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '22px',
                    margin: '0 0 4px',
                    color: 'var(--color-brass-light)',
                  }}
                >
                  {activePhoto.title}
                </h3>
                <p
                  style={{
                    fontSize: '13px',
                    color: 'rgba(246, 239, 228, 0.75)',
                    maxWidth: '500px',
                    margin: '0 auto',
                  }}
                >
                  {activePhoto.alt}
                </p>
                <span
                  style={{
                    display: 'inline-block',
                    marginTop: '8px',
                    fontSize: '11px',
                    color: 'rgba(246, 239, 228, 0.5)',
                  }}
                >
                  {(activeIdx ?? 0) + 1} of {photos.length}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. UGC Customer Photo Submission Modal */}
      <AnimatePresence>
        {isUploadModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(10, 7, 5, 0.85)',
              backdropFilter: 'blur(8px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              style={{
                width: '100%',
                maxWidth: '480px',
                backgroundColor: '#121A16',
                border: '1.5px solid var(--color-brass)',
                borderRadius: '16px',
                padding: '28px',
                position: 'relative',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.7)',
              }}
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'none',
                  border: 'none',
                  color: 'rgba(246, 239, 228, 0.6)',
                  cursor: 'pointer',
                  padding: '6px',
                }}
              >
                <X size={20} />
              </button>

              <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    color: 'var(--color-brass)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    marginBottom: '6px',
                  }}
                >
                  <Sparkles size={13} /> Guest Contribution
                </span>
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '24px',
                    fontWeight: 400,
                    color: 'var(--color-text-inverse)',
                    margin: 0,
                  }}
                >
                  Share Your Dining Moment
                </h3>
                <p style={{ fontSize: '13px', color: 'rgba(246, 239, 228, 0.7)', marginTop: '4px' }}>
                  Upload a photo from your visit to be featured in our diner gallery after quick staff moderation.
                </p>
              </div>

              {submissionSuccess ? (
                <div
                  style={{
                    padding: '24px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(74, 222, 128, 0.1)',
                    border: '1px solid rgba(74, 222, 128, 0.3)',
                    textAlign: 'center',
                    color: '#4ADE80',
                  }}
                >
                  <CheckCircle2 size={36} style={{ margin: '0 auto 12px' }} />
                  <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '4px' }}>Thank You!</div>
                  <p style={{ fontSize: '13px', color: 'rgba(246, 239, 228, 0.85)', margin: '0 0 16px' }}>
                    {submissionSuccess}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsUploadModalOpen(false)
                      setSubmissionSuccess(null)
                    }}
                    style={{
                      padding: '8px 20px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--color-brass)',
                      border: 'none',
                      color: '#121A16',
                      fontWeight: 700,
                      fontSize: '12px',
                      cursor: 'pointer',
                    }}
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault()
                    if (!fileToUpload) {
                      setSubmissionError('Please select a photo to upload.')
                      return
                    }
                    setIsSubmittingPhoto(true)
                    setSubmissionError(null)

                    const res = await uploadService.submitCustomerPhoto(fileToUpload, caption)
                    if (res.success) {
                      setSubmissionSuccess(res.message)
                      setFileToUpload(null)
                      setCaption('')
                    } else {
                      setSubmissionError(res.message)
                    }
                    setIsSubmittingPhoto(false)
                  }}
                >
                  <ImageUploadDropzone
                    label="Select Photograph"
                    helperText="JPEG, PNG, WEBP or AVIF up to 5 MB"
                    onFileSelected={(file) => {
                      setFileToUpload(file)
                      setSubmissionError(null)
                    }}
                    isUploading={isSubmittingPhoto}
                    error={submissionError}
                  />

                  <div style={{ marginBottom: '18px' }}>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        fontWeight: 600,
                        color: 'var(--color-brass)',
                        marginBottom: '6px',
                      }}
                    >
                      Caption or Story (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Royal Thali dinner with family, Shyam Nagar"
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '8px',
                        backgroundColor: '#0E1713',
                        border: '1px solid rgba(184, 154, 100, 0.3)',
                        color: '#F6EFE4',
                        fontSize: '13px',
                        outline: 'none',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingPhoto || !fileToUpload}
                    style={{
                      width: '100%',
                      padding: '13px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--color-brass)',
                      border: 'none',
                      color: '#121A16',
                      fontWeight: 700,
                      fontSize: '13px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      cursor: isSubmittingPhoto || !fileToUpload ? 'not-allowed' : 'pointer',
                      opacity: isSubmittingPhoto || !fileToUpload ? 0.6 : 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                    }}
                  >
                    {isSubmittingPhoto ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Submitting Photo...</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud size={16} />
                        <span>Submit Photograph</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Closing CTA Band */}
      <PageClosingCta
        title="Experience the Ambiance in"
        accentWord="Person"
        subtitle="Reserve a table today to immerse yourself in our serene pure vegetarian dining hall in Shyam Nagar."
      />
    </>
  )
}
