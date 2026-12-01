'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import {
  Calendar,
  MapPin,
  Users,
  Search,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Send,
  Phone,
  MessageSquare,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import { RESTAURANT } from '../content/restaurant'
import { eventsService } from '../services/events.service'
import type { PublicEvent, CreateEventInquiryDto, EventInquiryResponse } from '../types/api'

const EVENT_TYPES = [
  'Wedding Reception',
  'Engagement & Ring Ceremony',
  'Corporate Gala / Conference',
  'Birthday Celebration',
  'Anniversary Dinner',
  'Family Gathering',
  'Private Event',
]

const getInitialInquiry = (): CreateEventInquiryDto => ({
  customer_name: '',
  phone: '',
  email: '',
  event_type: 'Wedding Reception',
  preferred_date: '',
  expected_attendees: 50,
  requirements: '',
  message: '',
})

export default function Events() {
  const [events, setEvents] = useState<PublicEvent[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const limit = 9
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)

  // Inquiry Form State
  const [formData, setFormData] = useState<CreateEventInquiryDto>(getInitialInquiry)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [submittedInquiry, setSubmittedInquiry] = useState<EventInquiryResponse | null>(null)

  const fetchEvents = useCallback(async () => {
    setLoading(true)
    try {
      const res = await eventsService.getPublishedEvents({
        page,
        limit,
        search: searchQuery || undefined,
      })
      setEvents(res.events || [])
      setTotal(res.total || 0)
    } catch {
      setEvents([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [page, searchQuery])

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    setSearchQuery(searchInput.trim())
  }

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!formData.customer_name.trim()) {
      setErrorMsg('Please enter your full name.')
      return
    }
    if (!formData.phone.trim() || formData.phone.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit contact number.')
      return
    }
    if (!formData.preferred_date) {
      setErrorMsg('Please select your preferred event date.')
      return
    }

    setSubmitting(true)
    try {
      const res = await eventsService.submitEventInquiry(formData)
      setSubmittedInquiry(res.inquiry)
      setFormData(getInitialInquiry())
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not submit inquiry. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return (
    <main style={{ backgroundColor: '#0A0F0D', color: '#F6EFE4', minHeight: '100vh' }}>
      <PageHero
        eyebrow="Hestiia Banquet &amp; Lawn · Kanpur"
        title="Curated Events &amp;"
        accentWord="Celebrations"
        intro="Explore unforgettable gatherings hosted at Hestiia and inquire to craft your bespoke pure vegetarian celebration."
        currentPage="Events"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Events' }]}
      />

      {/* Published Events Showcase */}
      <section className="container" style={{ paddingTop: '56px', paddingBottom: '64px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '36px',
          }}
        >
          <div>
            <span
              style={{
                fontSize: '11px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--color-brass)',
                fontWeight: 600,
              }}
            >
              Our Portfolio
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(26px, 3vw, 36px)',
                fontWeight: 400,
                marginTop: '6px',
              }}
            >
              Hosted Events &amp; Memories
            </h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <form onSubmit={handleSearchSubmit} style={{ position: 'relative' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'rgba(246, 239, 228, 0.5)',
                }}
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search events..."
                style={{
                  padding: '10px 16px 10px 40px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(200, 169, 126, 0.25)',
                  color: '#F6EFE4',
                  fontSize: '14px',
                  outline: 'none',
                  minWidth: '220px',
                }}
              />
            </form>
            <a
              href="#book-event"
              style={{
                padding: '10px 20px',
                borderRadius: '999px',
                backgroundColor: 'var(--color-brass)',
                color: '#0A0F0D',
                fontWeight: 600,
                fontSize: '13px',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Sparkles size={15} />
              <span>Book an Event</span>
            </a>
          </div>
        </div>

        {loading ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '24px',
            }}
          >
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                style={{
                  height: '380px',
                  borderRadius: '18px',
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(200,169,126,0.12)',
                }}
              />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '64px 24px',
              borderRadius: '20px',
              border: '1px solid rgba(200, 169, 126, 0.18)',
              backgroundColor: 'rgba(255,255,255,0.02)',
            }}
          >
            <Sparkles size={32} color="var(--color-brass)" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '22px', marginBottom: '8px' }}>
              {searchQuery ? 'No matching events found' : 'Upcoming Showcase Coming Soon'}
            </h3>
            <p style={{ color: 'rgba(246,239,228,0.65)', fontSize: '14px', maxWidth: '480px', margin: '0 auto' }}>
              Planning a wedding reception, corporate gala, or private celebration? Submit your inquiry below and our events concierge will reach out.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
              gap: '26px',
            }}
          >
            {events.map((ev) => (
              <Link
                key={ev.id}
                href={`/events/${ev.id}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  backgroundColor: '#111915',
                  border: '1px solid rgba(200, 169, 126, 0.2)',
                  textDecoration: 'none',
                  color: 'inherit',
                  transition: 'transform 0.25s ease, border-color 0.25s ease',
                }}
              >
                <div>
                  <div style={{ position: 'relative', height: '220px', backgroundColor: '#090F0C', overflow: 'hidden' }}>
                    {ev.cover_image ? (
                      <img
                        src={ev.cover_image}
                        alt={ev.event_name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'rgba(246,239,228,0.4)',
                          fontSize: '13px',
                        }}
                      >
                        Hestiia Event Gallery
                      </div>
                    )}
                    <div
                      style={{
                        position: 'absolute',
                        top: '14px',
                        left: '14px',
                        padding: '5px 12px',
                        borderRadius: '999px',
                        backgroundColor: 'rgba(10, 15, 13, 0.85)',
                        border: '1px solid rgba(200, 169, 126, 0.35)',
                        fontSize: '11px',
                        color: 'var(--color-brass)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                      }}
                    >
                      <Calendar size={12} />
                      {new Date(ev.event_date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </div>
                  </div>

                  <div style={{ padding: '22px' }}>
                    <h3
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '21px',
                        fontWeight: 500,
                        marginBottom: '8px',
                        color: '#F6EFE4',
                      }}
                    >
                      {ev.event_name}
                    </h3>
                    <p
                      style={{
                        fontSize: '14px',
                        lineHeight: 1.6,
                        color: 'rgba(246, 239, 228, 0.7)',
                        marginBottom: '16px',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {ev.description}
                    </p>

                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '14px',
                        fontSize: '12px',
                        color: 'rgba(246, 239, 228, 0.75)',
                        marginBottom: '14px',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <Users size={14} color="var(--color-brass)" />
                        {ev.attendee_count} Guests
                      </span>
                      {ev.location && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <MapPin size={14} color="var(--color-brass)" />
                          {ev.location}
                        </span>
                      )}
                    </div>

                    {ev.services_provided && ev.services_provided.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {ev.services_provided.slice(0, 3).map((srv, idx) => (
                          <span
                            key={idx}
                            style={{
                              fontSize: '11px',
                              padding: '4px 10px',
                              borderRadius: '999px',
                              backgroundColor: 'rgba(200, 169, 126, 0.1)',
                              border: '1px solid rgba(200, 169, 126, 0.2)',
                              color: '#F6EFE4',
                            }}
                          >
                            {srv.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    padding: '14px 22px',
                    borderTop: '1px solid rgba(200, 169, 126, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    color: 'var(--color-brass)',
                    fontWeight: 500,
                  }}
                >
                  <span>View Gallery &amp; Details ({ev.media?.length || 0} photos)</span>
                  <ArrowRight size={15} />
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '36px' }}>
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              style={{
                padding: '8px 18px',
                borderRadius: '999px',
                border: '1px solid rgba(200,169,126,0.3)',
                backgroundColor: 'transparent',
                color: '#F6EFE4',
                cursor: page <= 1 ? 'not-allowed' : 'pointer',
                opacity: page <= 1 ? 0.4 : 1,
              }}
            >
              Previous
            </button>
            <span style={{ alignSelf: 'center', fontSize: '13px', color: 'rgba(246,239,228,0.7)' }}>
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              style={{
                padding: '8px 18px',
                borderRadius: '999px',
                border: '1px solid rgba(200,169,126,0.3)',
                backgroundColor: 'transparent',
                color: '#F6EFE4',
                cursor: page >= totalPages ? 'not-allowed' : 'pointer',
                opacity: page >= totalPages ? 0.4 : 1,
              }}
            >
              Next
            </button>
          </div>
        )}
      </section>

      {/* Event Booking Inquiry Section */}
      <section
        id="book-event"
        style={{
          backgroundColor: '#0D1411',
          borderTop: '1px solid rgba(200, 169, 126, 0.16)',
          borderBottom: '1px solid rgba(200, 169, 126, 0.16)',
          padding: '64px 0',
        }}
      >
        <div className="container" style={{ maxWidth: '820px' }}>
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <span
              style={{
                fontSize: '11px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--color-brass)',
                fontWeight: 600,
              }}
            >
              Event Concierge
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(28px, 3.2vw, 40px)',
                fontWeight: 400,
                marginTop: '8px',
                marginBottom: '10px',
              }}
            >
              Plan Your Event at Hestiia
            </h2>
            <p style={{ color: 'rgba(246, 239, 228, 0.7)', fontSize: '14px' }}>
              Share your celebration details and our banquet &amp; events team will craft a custom proposal.
            </p>
          </div>

          {submittedInquiry ? (
            <div
              style={{
                padding: '36px',
                borderRadius: '20px',
                backgroundColor: '#111915',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                textAlign: 'center',
              }}
            >
              <CheckCircle2 size={42} color="#34D399" style={{ margin: '0 auto 14px' }} />
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', marginBottom: '8px' }}>
                Event Inquiry Submitted
              </h3>
              <p style={{ color: 'rgba(246,239,228,0.75)', fontSize: '14px', marginBottom: '20px' }}>
                Thank you, <strong>{submittedInquiry.customer_name}</strong>! Your inquiry for{' '}
                <strong>{submittedInquiry.event_type}</strong> ({submittedInquiry.expected_attendees} guests) has been received.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px' }}>
                <a
                  href={`https://wa.me/${RESTAURANT.phone.e164.replace(/\D/g, '')}?text=${encodeURIComponent(
                    `Hello Hestiia Events Team, I submitted an event inquiry (#${submittedInquiry.id}) for ${submittedInquiry.event_type} (${submittedInquiry.expected_attendees} guests).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: '10px 20px',
                    borderRadius: '999px',
                    backgroundColor: '#10B981',
                    color: '#090F0C',
                    fontWeight: 600,
                    fontSize: '13px',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <MessageSquare size={15} />
                  <span>Chat on WhatsApp</span>
                </a>
                <button
                  onClick={() => setSubmittedInquiry(null)}
                  style={{
                    padding: '10px 20px',
                    borderRadius: '999px',
                    border: '1px solid rgba(200,169,126,0.4)',
                    backgroundColor: 'transparent',
                    color: '#F6EFE4',
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Submit Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleInquirySubmit}
              style={{
                padding: '32px',
                borderRadius: '20px',
                backgroundColor: '#111915',
                border: '1px solid rgba(200, 169, 126, 0.22)',
                display: 'grid',
                gap: '18px',
              }}
            >
              {errorMsg && (
                <div
                  style={{
                    padding: '12px 16px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(239, 68, 68, 0.12)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    color: '#FCA5A5',
                    fontSize: '13px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <AlertCircle size={16} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246,239,228,0.75)', marginBottom: '6px' }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.customer_name}
                    onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                    placeholder="Your name"
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      backgroundColor: '#0A0F0D',
                      border: '1px solid rgba(200,169,126,0.22)',
                      color: '#F6EFE4',
                      fontSize: '14px',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246,239,228,0.75)', marginBottom: '6px' }}>
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      backgroundColor: '#0A0F0D',
                      border: '1px solid rgba(200,169,126,0.22)',
                      color: '#F6EFE4',
                      fontSize: '14px',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246,239,228,0.75)', marginBottom: '6px' }}>
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="you@example.com"
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      backgroundColor: '#0A0F0D',
                      border: '1px solid rgba(200,169,126,0.22)',
                      color: '#F6EFE4',
                      fontSize: '14px',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246,239,228,0.75)', marginBottom: '6px' }}>
                    Event Type *
                  </label>
                  <select
                    value={formData.event_type}
                    onChange={(e) => setFormData({ ...formData, event_type: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      backgroundColor: '#0A0F0D',
                      border: '1px solid rgba(200,169,126,0.22)',
                      color: '#F6EFE4',
                      fontSize: '14px',
                    }}
                  >
                    {EVENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246,239,228,0.75)', marginBottom: '6px' }}>
                    Preferred Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.preferred_date}
                    onChange={(e) => setFormData({ ...formData, preferred_date: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      backgroundColor: '#0A0F0D',
                      border: '1px solid rgba(200,169,126,0.22)',
                      color: '#F6EFE4',
                      fontSize: '14px',
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246,239,228,0.75)', marginBottom: '6px' }}>
                    Expected Guests *
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={formData.expected_attendees}
                    onChange={(e) =>
                      setFormData({ ...formData, expected_attendees: Math.max(1, Number(e.target.value)) })
                    }
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: '12px',
                      backgroundColor: '#0A0F0D',
                      border: '1px solid rgba(200,169,126,0.22)',
                      color: '#F6EFE4',
                      fontSize: '14px',
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246,239,228,0.75)', marginBottom: '6px' }}>
                  Services / Cuisine Requirements
                </label>
                <input
                  type="text"
                  value={formData.requirements || ''}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                  placeholder="e.g., Live Chaat Counter, Pure Veg Buffet, Floral Stage Decor"
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '12px',
                    backgroundColor: '#0A0F0D',
                    border: '1px solid rgba(200,169,126,0.22)',
                    color: '#F6EFE4',
                    fontSize: '14px',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246,239,228,0.75)', marginBottom: '6px' }}>
                  Additional Message
                </label>
                <textarea
                  rows={3}
                  value={formData.message || ''}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Any timing preferences, seating style, or special requests..."
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '12px',
                    backgroundColor: '#0A0F0D',
                    border: '1px solid rgba(200,169,126,0.22)',
                    color: '#F6EFE4',
                    fontSize: '14px',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <a
                  href={`tel:${RESTAURANT.phone.e164}`}
                  style={{
                    fontSize: '13px',
                    color: 'rgba(246,239,228,0.7)',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Phone size={14} color="var(--color-brass)" />
                  <span>Direct Desk: {RESTAURANT.phone.display}</span>
                </a>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: '12px 28px',
                    borderRadius: '999px',
                    backgroundColor: 'var(--color-brass)',
                    color: '#0A0F0D',
                    fontWeight: 600,
                    fontSize: '14px',
                    border: 'none',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <Send size={15} />
                  <span>{submitting ? 'Submitting...' : 'Submit Event Inquiry'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      <PageClosingCta />
    </main>
  )
}
