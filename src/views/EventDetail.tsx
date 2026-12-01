'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Sparkles,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import { eventsService } from '../services/events.service'
import type { PublicEvent } from '../types/api'

interface EventDetailProps {
  eventId: string
}

export default function EventDetail({ eventId }: EventDetailProps) {
  const [event, setEvent] = useState<PublicEvent | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      try {
        const res = await eventsService.getPublishedEventById(eventId)
        if (active) {
          setEvent(res.event)
          setNotFound(!res.event)
        }
      } catch {
        if (active) setNotFound(true)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [eventId])

  useEffect(() => {
    if (lightboxIdx === null || !event?.media?.length) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null)
      if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % event.media.length))
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + event.media.length) % event.media.length
        )
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxIdx, event])

  if (loading) {
    return (
      <main style={{ backgroundColor: '#0A0F0D', color: '#F6EFE4', minHeight: '100vh', paddingTop: '140px' }}>
        <div className="container" style={{ textAlign: 'center', padding: '80px 0' }}>
          <p style={{ color: 'rgba(246,239,228,0.65)' }}>Loading event details...</p>
        </div>
      </main>
    )
  }

  if (notFound || !event) {
    return (
      <main style={{ backgroundColor: '#0A0F0D', color: '#F6EFE4', minHeight: '100vh', paddingTop: '140px' }}>
        <div className="container" style={{ textAlign: 'center', padding: '80px 24px' }}>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', marginBottom: '12px' }}>
            Event Not Found
          </h1>
          <p style={{ color: 'rgba(246,239,228,0.65)', marginBottom: '24px' }}>
            This event may have been archived or is no longer published.
          </p>
          <Link
            href="/events"
            style={{
              padding: '10px 24px',
              borderRadius: '999px',
              backgroundColor: 'var(--color-brass)',
              color: '#0A0F0D',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Back to Events
          </Link>
        </div>
      </main>
    )
  }

  const photos = event.media || []

  return (
    <main style={{ backgroundColor: '#0A0F0D', color: '#F6EFE4', minHeight: '100vh' }}>
      <PageHero
        eyebrow="Hestiia Event Portfolio"
        title={event.event_name}
        intro={event.description}
        currentPage={event.event_name}
        breadcrumbs={[
          { label: 'Home', path: '/' },
          { label: 'Events', path: '/events' },
          { label: event.event_name },
        ]}
      />

      <section className="container" style={{ paddingTop: '48px', paddingBottom: '72px' }}>
        <div style={{ marginBottom: '28px' }}>
          <Link
            href="/events"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              color: 'var(--color-brass)',
              textDecoration: 'none',
              fontSize: '14px',
            }}
          >
            <ArrowLeft size={16} />
            <span>Back to All Events</span>
          </Link>
        </div>

        {/* Cover & Metadata */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '32px',
            alignItems: 'center',
            marginBottom: '56px',
          }}
        >
          {event.cover_image && (
            <div
              style={{
                borderRadius: '20px',
                overflow: 'hidden',
                border: '1px solid rgba(200,169,126,0.25)',
                maxHeight: '420px',
              }}
            >
              <img
                src={event.cover_image}
                alt={event.event_name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', fontSize: '14px' }}>
              <span
                style={{
                  padding: '8px 14px',
                  borderRadius: '12px',
                  backgroundColor: '#111915',
                  border: '1px solid rgba(200,169,126,0.2)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Calendar size={16} color="var(--color-brass)" />
                {new Date(event.event_date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>

              <span
                style={{
                  padding: '8px 14px',
                  borderRadius: '12px',
                  backgroundColor: '#111915',
                  border: '1px solid rgba(200,169,126,0.2)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <Users size={16} color="var(--color-brass)" />
                {event.attendee_count} Guests Hosted
              </span>

              {event.location && (
                <span
                  style={{
                    padding: '8px 14px',
                    borderRadius: '12px',
                    backgroundColor: '#111915',
                    border: '1px solid rgba(200,169,126,0.2)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <MapPin size={16} color="var(--color-brass)" />
                  {event.location}
                </span>
              )}
            </div>

            <p style={{ fontSize: '15px', lineHeight: 1.75, color: 'rgba(246,239,228,0.82)' }}>
              {event.description}
            </p>

            <div>
              <Link
                href="/events#book-event"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 26px',
                  borderRadius: '999px',
                  backgroundColor: 'var(--color-brass)',
                  color: '#0A0F0D',
                  fontWeight: 600,
                  fontSize: '14px',
                  textDecoration: 'none',
                }}
              >
                <Sparkles size={16} />
                <span>Plan a Similar Event</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Services Provided */}
        {event.services_provided && event.services_provided.length > 0 && (
          <div style={{ marginBottom: '56px' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', marginBottom: '20px' }}>
              Services Provided
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: '16px',
              }}
            >
              {event.services_provided.map((srv, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '18px',
                    borderRadius: '16px',
                    backgroundColor: '#111915',
                    border: '1px solid rgba(200,169,126,0.18)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <CheckCircle2 size={16} color="var(--color-brass)" />
                    <strong style={{ fontSize: '15px', color: '#F6EFE4' }}>{srv.name}</strong>
                  </div>
                  {srv.description && (
                    <p style={{ fontSize: '13px', color: 'rgba(246,239,228,0.7)', lineHeight: 1.5 }}>
                      {srv.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Photo Gallery */}
        {photos.length > 0 && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', marginBottom: '20px' }}>
              Event Photographs ({photos.length})
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '16px',
              }}
            >
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  onClick={() => setLightboxIdx(idx)}
                  style={{
                    padding: 0,
                    border: '1px solid rgba(200,169,126,0.2)',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    height: '220px',
                    backgroundColor: '#111915',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={photo.image_url}
                    alt={photo.caption || `${event.event_name} photo ${idx + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Lightbox */}
      {lightboxIdx !== null && photos[lightboxIdx] && (
        <div
          onClick={() => setLightboxIdx(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(0,0,0,0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
          }}
        >
          <button
            onClick={() => setLightboxIdx(null)}
            aria-label="Close gallery"
            style={{
              position: 'absolute',
              top: '20px',
              right: '24px',
              background: 'none',
              border: 'none',
              color: '#F6EFE4',
              cursor: 'pointer',
            }}
          >
            <X size={28} />
          </button>

          {photos.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)
                }}
                aria-label="Previous photo"
                style={{
                  position: 'absolute',
                  left: '20px',
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '10px',
                  color: '#F6EFE4',
                  cursor: 'pointer',
                }}
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setLightboxIdx((lightboxIdx + 1) % photos.length)
                }}
                aria-label="Next photo"
                style={{
                  position: 'absolute',
                  right: '20px',
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '10px',
                  color: '#F6EFE4',
                  cursor: 'pointer',
                }}
              >
                <ChevronRight size={24} />
              </button>
            </>
          )}

          <img
            src={photos[lightboxIdx].image_url}
            alt={photos[lightboxIdx].caption || event.event_name}
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '90vw',
              maxHeight: '85vh',
              borderRadius: '12px',
              objectFit: 'contain',
            }}
          />
        </div>
      )}

      <PageClosingCta />
    </main>
  )
}
