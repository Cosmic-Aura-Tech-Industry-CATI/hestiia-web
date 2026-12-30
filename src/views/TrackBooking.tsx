'use client'

import React, { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import {
  Calendar,
  Clock,
  Users,
  Phone,
  Search,
  ShieldCheck,
  XCircle,
  ArrowLeft,
  Loader2,
  MapPin,
  Sparkles,
  AlertCircle,
  Navigation,
  FileText,
  Copy,
  Check,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import { BookingPassModal } from '../components/BookingPassModal'
import { bookingsService } from '../services/bookings.service'
import { getRecentBookings, type RecentBookingEntry } from '../utils/recentBookings'
import type { BookingConfirmationDetails } from '../types/api'
import { RESTAURANT } from '../content/restaurant'

function formatGuestsLabel(guests?: string | number): string {
  const raw = String(guests ?? '').trim()
  if (!raw) return 'Guests'
  if (/guest/i.test(raw)) return raw
  return `${raw} Guests`
}

function getCustomerStatusMeta(status?: string) {
  // Strictly 2-button sync:
  // 'new' and internal 'contacted' => Pending Confirmation
  // 'confirmed' and internal 'completed' => Table Confirmed
  // 'declined' => Booking Declined
  if (status === 'confirmed' || status === 'completed') {
    return {
      key: 'confirmed' as const,
      label: 'Table Confirmed',
      title: 'Your table has been confirmed by our host. Please show your booking pass on arrival.',
      color: '#34D399',
      bg: 'rgba(16, 185, 129, 0.14)',
      border: 'rgba(16, 185, 129, 0.4)',
    }
  }
  if (status === 'rejected' || status === 'declined' || status === 'cancelled') {
    return {
      key: 'declined' as const,
      label: 'Booking Declined',
      title: 'Unfortunately this slot could not be confirmed. Please call our desk or request another time.',
      color: '#F87171',
      bg: 'rgba(239, 68, 68, 0.14)',
      border: 'rgba(239, 68, 68, 0.4)',
    }
  }
  return {
    key: 'pending' as const,
    label: 'Pending Confirmation',
    title: 'Awaiting restaurant confirmation — updates automatically.',
    color: '#FCD34D',
    bg: 'rgba(245, 158, 11, 0.14)',
    border: 'rgba(245, 158, 11, 0.4)',
  }
}

function formatConfirmedAt(iso?: string): string | null {
  if (!iso) return null
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  } catch {
    return null
  }
}

export default function TrackBooking({ embedded = false }: { embedded?: boolean }) {
  const [recentBookings, setRecentBookings] = useState<RecentBookingEntry[]>([])
  const [phoneInput, setPhoneInput] = useState('')
  const [refInput, setRefInput] = useState('')
  const [verifyPhoneInput, setVerifyPhoneInput] = useState('')
  const [lookupMode, setLookupMode] = useState<'phone' | 'ref'>('phone')

  const [results, setResults] = useState<BookingConfirmationDetails[]>([])
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [copiedRef, setCopiedRef] = useState<string | null>(null)

  const [selectedPass, setSelectedPass] = useState<BookingConfirmationDetails | null>(null)
  const [selectedToken, setSelectedToken] = useState<string | undefined>(undefined)

  useEffect(() => {
    setRecentBookings(getRecentBookings())
  }, [])

  const handleCopyRef = (ref: string) => {
    navigator.clipboard.writeText(ref).catch(() => {})
    setCopiedRef(ref)
    setTimeout(() => setCopiedRef(null), 2000)
  }

  const fetchByPhone = useCallback(async (phone: string) => {
    const clean = phone.replace(/\D/g, '')
    if (clean.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.')
      return
    }
    setLoading(true)
    setErrorMsg(null)
    setHasSearched(true)
    try {
      const res = await bookingsService.getMyBookingsByPhone(clean)
      if (res.success && Array.isArray(res.bookings)) {
        setResults(res.bookings)
        if (res.bookings.length === 0) {
          setErrorMsg('No table bookings found for this mobile number.')
        }
      } else {
        setResults([])
        setErrorMsg('Could not find bookings for this mobile number.')
      }
    } catch (err: any) {
      setResults([])
      setErrorMsg(err?.message || 'Unable to fetch bookings right now.')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchByRef = useCallback(async (ref: string, opts?: { token?: string; phone?: string }) => {
    const cleanRef = ref.trim().replace(/^#/, '').trim()
    if (!cleanRef) {
      setErrorMsg('Please enter your Booking Reference ID (e.g. HST-TB-2612-2068).')
      return
    }
    setLoading(true)
    setErrorMsg(null)
    setHasSearched(true)
    try {
      const res = await bookingsService.verifyBooking(cleanRef, opts)
      if (res.success && res.confirmation) {
        setResults([res.confirmation])
      } else {
        setResults([])
        setErrorMsg('Booking not found with this reference ID.')
      }
    } catch (err: any) {
      setResults([])
      setErrorMsg(err?.message || 'Booking not found or phone number did not match.')
    } finally {
      setLoading(false)
    }
  }, [])

  // Auto-poll every 10s while any shown booking is still Pending OR Confirmed without an assigned table yet
  const shouldPoll = results.some((b) => {
    const isConf = b.status === 'confirmed' || b.status === 'completed'
    const isDec = b.status === 'rejected' || b.status === 'declined' || b.status === 'cancelled'
    return (!isConf && !isDec) || (isConf && !b.allocatedTable)
  })

  useEffect(() => {
    if (!shouldPoll || results.length === 0) return
    const firstPhone = results[0]?.phone
    if (!firstPhone) return

    const timer = window.setInterval(() => {
      bookingsService
        .getMyBookingsByPhone(firstPhone)
        .then((res) => {
          if (res.success && Array.isArray(res.bookings) && res.bookings.length > 0) {
            const visibleRefs = new Set(results.map((r) => r.bookingRef))
            const updated = res.bookings.filter((b) => visibleRefs.has(b.bookingRef))
            if (updated.length > 0) setResults(updated)
          }
        })
        .catch(() => {})
    }, 10000)

    return () => window.clearInterval(timer)
  }, [shouldPoll, results])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (lookupMode === 'phone') {
      fetchByPhone(phoneInput)
    } else {
      fetchByRef(refInput, { phone: verifyPhoneInput.trim() || undefined })
    }
  }

  const content = (
    <section style={{ padding: embedded ? '20px 0 64px' : '56px 0 84px', backgroundColor: '#16110E', minHeight: embedded ? 'auto' : '60vh' }}>
      <div className="container" style={{ maxWidth: '820px', margin: '0 auto', padding: '0 16px' }}>
        {/* Recent Bookings Chips (No Ref Needed!) */}
        {recentBookings.length > 0 && (
          <div
            style={{
              marginBottom: '20px',
              padding: '16px 18px',
              borderRadius: '14px',
              backgroundColor: 'rgba(38, 31, 26, 0.75)',
              border: '1px solid rgba(184, 154, 100, 0.25)',
            }}
          >
            <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-brass)', fontWeight: 700, marginBottom: '10px' }}>
              Your Recent Bookings (This Device)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {recentBookings.map((entry) => (
                <button
                  key={entry.bookingRef}
                  type="button"
                  onClick={() => {
                    setSelectedToken(entry.trackingToken)
                    fetchByRef(entry.bookingRef, { token: entry.trackingToken })
                  }}
                  style={{
                    display: 'inline-flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '6px 8px',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    backgroundColor: '#120D0B',
                    border: '1px solid rgba(184, 154, 100, 0.4)',
                    color: '#F6EFE4',
                    fontSize: '12px',
                    cursor: 'pointer',
                    maxWidth: '100%',
                  }}
                >
                  <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#FBBF24' }}>
                    #{entry.bookingRef}
                  </span>
                  <span style={{ color: 'rgba(246, 239, 228, 0.65)' }}>
                    {entry.date} · {entry.time}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Lookup Card */}
        <div
          style={{
            backgroundColor: 'rgba(38, 31, 26, 0.85)',
            borderRadius: '16px',
            border: '1px solid rgba(184, 154, 100, 0.28)',
            padding: 'clamp(18px, 4vw, 28px)',
            boxShadow: '0 20px 48px rgba(0, 0, 0, 0.4)',
            marginBottom: '24px',
          }}
        >
          {/* Responsive Mode Switcher */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px', marginBottom: '18px' }}>
            <button
              type="button"
              onClick={() => {
                setLookupMode('phone')
                setErrorMsg(null)
              }}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                border: lookupMode === 'phone' ? '1px solid var(--color-brass)' : '1px solid rgba(184, 154, 100, 0.2)',
                backgroundColor: lookupMode === 'phone' ? 'var(--color-brass)' : 'rgba(18, 14, 12, 0.7)',
                color: lookupMode === 'phone' ? '#16110E' : 'rgba(246, 239, 228, 0.85)',
              }}
            >
              By Mobile Number (No Ref Needed)
            </button>
            <button
              type="button"
              onClick={() => {
                setLookupMode('ref')
                setErrorMsg(null)
              }}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                border: lookupMode === 'ref' ? '1px solid var(--color-brass)' : '1px solid rgba(184, 154, 100, 0.2)',
                backgroundColor: lookupMode === 'ref' ? 'var(--color-brass)' : 'rgba(18, 14, 12, 0.7)',
                color: lookupMode === 'ref' ? '#16110E' : 'rgba(246, 239, 228, 0.85)',
              }}
            >
              By Booking Reference ID
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {lookupMode === 'phone' ? (
              <div style={{ position: 'relative' }}>
                <input
                  type="tel"
                  inputMode="tel"
                  placeholder="Enter 10-digit mobile number used during booking"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 40px',
                    borderRadius: '10px',
                    backgroundColor: '#0E1612',
                    border: '1px solid rgba(184, 154, 100, 0.35)',
                    color: '#F6EFE4',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
                <Phone size={16} color="var(--color-brass)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                <input
                  type="text"
                  placeholder="Booking Ref (e.g. HST-TB-2612-2068)"
                  value={refInput}
                  onChange={(e) => setRefInput(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    backgroundColor: '#0E1612',
                    border: '1px solid rgba(184, 154, 100, 0.35)',
                    color: '#F6EFE4',
                    fontSize: '14px',
                    fontFamily: 'monospace',
                    outline: 'none',
                  }}
                />
                <input
                  type="tel"
                  inputMode="tel"
                  placeholder="Matching Phone Number"
                  value={verifyPhoneInput}
                  onChange={(e) => setVerifyPhoneInput(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    backgroundColor: '#0E1612',
                    border: '1px solid rgba(184, 154, 100, 0.35)',
                    color: '#F6EFE4',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '12px 20px',
                borderRadius: '10px',
                backgroundColor: 'var(--color-brass)',
                color: '#16110E',
                fontSize: '13px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                border: 'none',
                cursor: loading ? 'wait' : 'pointer',
              }}
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
              <span>{loading ? 'Checking Status...' : 'Check Booking Status'}</span>
            </button>
          </form>

          {errorMsg && (
            <div
              style={{
                marginTop: '14px',
                padding: '10px 14px',
                borderRadius: '8px',
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: '#FCA5A5',
                fontSize: '12.5px',
              }}
            >
              {errorMsg}
            </div>
          )}
        </div>

        {/* Full-Detail Booking Cards */}
        {results.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {results.map((b) => {
              const meta = getCustomerStatusMeta(b.status)
              const confirmedLabel = formatConfirmedAt(b.confirmedAt)
              const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                b.restaurantDetails?.mapQuery || 'Hestiia Restaurant Shyam Nagar Kanpur'
              )}`
              const recentMatch = recentBookings.find(
                (r) => r.bookingRef.replace(/^#/, '').toUpperCase() === b.bookingRef.replace(/^#/, '').toUpperCase()
              )

              return (
                <div
                  key={b.id || b.bookingRef}
                  style={{
                    backgroundColor: 'rgba(38, 31, 26, 0.92)',
                    borderRadius: '18px',
                    border: `1px solid ${meta.border}`,
                    padding: 'clamp(18px, 4vw, 26px)',
                    boxShadow: '0 18px 40px rgba(0, 0, 0, 0.38)',
                  }}
                >
                  {/* Header: Ref + Copy + Status Badge */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontSize: '10.5px', color: 'rgba(246, 239, 228, 0.55)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                        Booking Reference
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                        <span style={{ fontFamily: 'monospace', fontSize: 'clamp(16px, 4vw, 20px)', fontWeight: 800, color: '#FBBF24', wordBreak: 'break-all' }}>
                          #{b.bookingRef}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyRef(b.bookingRef)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(184, 154, 100, 0.3)',
                            color: copiedRef === b.bookingRef ? '#34D399' : 'rgba(246, 239, 228, 0.7)',
                            fontSize: '11px',
                            cursor: 'pointer',
                          }}
                        >
                          {copiedRef === b.bookingRef ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedRef === b.bookingRef ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>

                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 14px',
                        borderRadius: '999px',
                        backgroundColor: meta.bg,
                        border: `1px solid ${meta.border}`,
                        color: meta.color,
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {meta.key === 'confirmed' ? (
                        <ShieldCheck size={14} />
                      ) : meta.key === 'declined' ? (
                        <XCircle size={14} />
                      ) : (
                        <Clock size={14} />
                      )}
                      {meta.label}
                    </span>
                  </div>

                  <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'rgba(246, 239, 228, 0.82)', lineHeight: 1.5 }}>
                    {meta.title}
                  </p>

                  {/* 4-Tile Core Summary Grid (Responsive) */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
                      gap: '12px',
                      padding: '14px',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(18, 13, 11, 0.75)',
                      border: '1px solid rgba(184, 154, 100, 0.2)',
                      fontSize: '13px',
                      color: '#F6EFE4',
                      marginBottom: '16px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'rgba(246, 239, 228, 0.55)', marginBottom: '3px' }}>
                        <Calendar size={12} color="var(--color-brass)" /> Date
                      </div>
                      <strong>{b.date}</strong>
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'rgba(246, 239, 228, 0.55)', marginBottom: '3px' }}>
                        <Clock size={12} color="var(--color-brass)" /> Time
                      </div>
                      <strong>{b.time}</strong>
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'rgba(246, 239, 228, 0.55)', marginBottom: '3px' }}>
                        <Users size={12} color="var(--color-brass)" /> Guests
                      </div>
                      <strong>{formatGuestsLabel(b.guests)}</strong>
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'rgba(246, 239, 228, 0.55)', marginBottom: '3px' }}>
                        <Sparkles size={12} color="var(--color-brass)" /> Occasion
                      </div>
                      <strong style={{ color: '#FBBF24' }}>{b.occasion || 'Casual Dining'}</strong>
                    </div>
                  </div>

                  {/* Detailed Rows */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '13px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '6px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '7px' }}>
                      <span style={{ color: 'rgba(246, 239, 228, 0.6)' }}>Reserved For</span>
                      <strong style={{ color: '#FFFFFF', textAlign: 'right' }}>
                        {b.customerName} ({b.phone})
                      </strong>
                    </div>

                    {meta.key === 'confirmed' && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '6px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '7px' }}>
                        <span style={{ color: 'rgba(246, 239, 228, 0.6)' }}>Assigned Table</span>
                        <strong style={{ color: b.allocatedTable ? '#6EE7B7' : '#FDE68A' }}>
                          {b.allocatedTable || 'Assigned on arrival (check with host desk)'}
                        </strong>
                      </div>
                    )}

                    {meta.key === 'confirmed' && confirmedLabel && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '6px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '7px' }}>
                        <span style={{ color: 'rgba(246, 239, 228, 0.6)' }}>Confirmed At</span>
                        <span style={{ color: '#E4CBA4' }}>{confirmedLabel}</span>
                      </div>
                    )}

                    {b.specialRequests && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '6px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '7px' }}>
                        <span style={{ color: 'rgba(246, 239, 228, 0.6)' }}>Special Requests</span>
                        <span style={{ color: '#FDE68A', fontStyle: 'italic', wordBreak: 'break-word' }}>
                          &ldquo;{b.specialRequests}&rdquo;
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Table Hold Policy */}
                  {meta.key !== 'declined' && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px',
                        padding: '11px 13px',
                        borderRadius: '10px',
                        backgroundColor: 'rgba(245, 158, 11, 0.08)',
                        border: '1px solid rgba(245, 158, 11, 0.28)',
                        fontSize: '12px',
                        color: 'rgba(246, 239, 228, 0.85)',
                        lineHeight: 1.5,
                        marginBottom: '14px',
                      }}
                    >
                      <AlertCircle size={15} color="#F59E0B" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <strong style={{ color: '#FCD34D' }}>Table Hold Policy: </strong>
                        <span>{b.holdPolicy || 'Table is held for 15 minutes beyond your reserved time slot before release.'}</span>
                      </div>
                    </div>
                  )}

                  {/* Venue Address Box */}
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(18, 13, 11, 0.55)',
                      border: '1px solid rgba(184, 154, 100, 0.16)',
                      fontSize: '12px',
                      color: 'rgba(246, 239, 228, 0.8)',
                      lineHeight: 1.55,
                      marginBottom: '16px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '7px' }}>
                      <MapPin size={14} color="var(--color-brass)" style={{ flexShrink: 0, marginTop: '3px' }} />
                      <span>
                        <strong style={{ color: '#F6EFE4' }}>{b.restaurantDetails?.name || RESTAURANT.name}:</strong>{' '}
                        {b.restaurantDetails?.address || '1-B, Ram Puram, Shyam Nagar'},{' '}
                        {b.restaurantDetails?.city || 'Kanpur, Uttar Pradesh 208013'}
                      </span>
                    </div>
                  </div>

                  {/* Responsive Action Buttons */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedToken(recentMatch?.trackingToken)
                        setSelectedPass(b)
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '9px 15px',
                        borderRadius: '8px',
                        backgroundColor: 'var(--color-brass)',
                        color: '#16110E',
                        fontSize: '12px',
                        fontWeight: 700,
                        border: 'none',
                        cursor: 'pointer',
                        flex: '1 1 160px',
                      }}
                    >
                      <FileText size={14} />
                      <span>View Full Pass</span>
                    </button>

                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '9px 15px',
                        borderRadius: '8px',
                        border: '1px solid rgba(184, 154, 100, 0.45)',
                        color: 'var(--color-brass-light)',
                        fontSize: '12px',
                        fontWeight: 600,
                        textDecoration: 'none',
                        flex: '1 1 140px',
                      }}
                    >
                      <Navigation size={14} />
                      <span>Get Directions</span>
                    </a>

                    <a
                      href={`tel:${RESTAURANT.phone.e164}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        padding: '9px 15px',
                        borderRadius: '8px',
                        border: '1px solid rgba(184, 154, 100, 0.45)',
                        color: 'var(--color-brass-light)',
                        fontSize: '12px',
                        fontWeight: 600,
                        textDecoration: 'none',
                        flex: '1 1 140px',
                      }}
                    >
                      <Phone size={14} />
                      <span>Call Desk</span>
                    </a>

                    {meta.key === 'declined' && (
                      <Link
                        href="/contact#reserve-form"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '9px 15px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(239, 68, 68, 0.2)',
                          border: '1px solid rgba(239, 68, 68, 0.45)',
                          color: '#FCA5A5',
                          fontSize: '12px',
                          fontWeight: 700,
                          textDecoration: 'none',
                          flex: '1 1 160px',
                        }}
                      >
                        Request Another Slot
                      </Link>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {hasSearched && !loading && results.length === 0 && !errorMsg && (
          <div style={{ textAlign: 'center', color: 'rgba(246, 239, 228, 0.6)', fontSize: '14px', padding: '24px 0' }}>
            No bookings found.
          </div>
        )}

        <div style={{ marginTop: '28px', textAlign: 'center' }}>
          <Link
            href="/contact#reserve-form"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: 'var(--color-brass)',
              fontSize: '13px',
              textDecoration: 'none',
              fontWeight: 600,
            }}
          >
            <ArrowLeft size={14} />
            <span>Reserve a New Table</span>
          </Link>
        </div>
      </div>

      {/* Full Pass / Print Modal */}
      {selectedPass && (
        <BookingPassModal
          confirmation={selectedPass}
          trackingToken={selectedToken}
          onClose={() => setSelectedPass(null)}
        />
      )}
    </section>
  )

  if (embedded) return content

  return (
    <>
      <PageHero
        title="Track Your"
        accentWord="Table Booking"
        intro="Check live confirmation status anytime using your mobile number, booking reference, or saved recent bookings."
        currentPage="Track Booking"
      />
      {content}
    </>
  )
}
