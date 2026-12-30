'use client'

import React, { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import {
  Calendar,
  Users,
  Phone,
  Search,
  ShieldCheck,
  XCircle,
  Clock,
  Loader2,
  PartyPopper,
  ArrowLeft,
} from 'lucide-react'
import { partyService } from '../services/party.service'
import { getRecentPartyInquiries, type RecentPartyInquiryEntry } from '../utils/recentPartyInquiries'
import { RESTAURANT } from '../content/restaurant'

function formatEventLabel(eventType?: string): string {
  const map: Record<string, string> = {
    birthday: 'Birthday Celebration',
    anniversary: 'Anniversary Party',
    corporate: 'Corporate Event',
    family_gathering: 'Family Gathering',
    other: 'Private Celebration',
  }
  return map[String(eventType || '').toLowerCase()] || 'Private Celebration'
}

function getPartyStatusMeta(status?: string) {
  switch (String(status || '').toLowerCase()) {
    case 'confirmed':
      return {
        label: 'Confirmed / Booked',
        title: 'Your party celebration is confirmed by our banquet team!',
        color: '#34D399',
        bg: 'rgba(16, 185, 129, 0.14)',
        border: 'rgba(16, 185, 129, 0.4)',
        key: 'confirmed' as const,
      }
    case 'cancelled':
      return {
        label: 'Cancelled / Unavailable',
        title: 'This inquiry could not be accommodated. Contact our desk for alternate dates.',
        color: '#F87171',
        bg: 'rgba(239, 68, 68, 0.14)',
        border: 'rgba(239, 68, 68, 0.4)',
        key: 'cancelled' as const,
      }
    case 'quoted':
      return {
        label: 'Quote Shared',
        title: 'Our team has prepared a custom quote for your celebration.',
        color: '#60A5FA',
        bg: 'rgba(59, 130, 246, 0.14)',
        border: 'rgba(59, 130, 246, 0.4)',
        key: 'pending' as const,
      }
    case 'contacted':
      return {
        label: 'Under Discussion',
        title: 'Our coordinator has reached out regarding your event details.',
        color: '#60A5FA',
        bg: 'rgba(59, 130, 246, 0.14)',
        border: 'rgba(59, 130, 246, 0.4)',
        key: 'pending' as const,
      }
    default:
      return {
        label: 'Pending Review',
        title: 'Your inquiry is received. Our banquet coordinator will contact you shortly.',
        color: '#FCD34D',
        bg: 'rgba(245, 158, 11, 0.14)',
        border: 'rgba(245, 158, 11, 0.4)',
        key: 'pending' as const,
      }
  }
}

export default function TrackParty() {
  const [recentInquiries, setRecentInquiries] = useState<RecentPartyInquiryEntry[]>([])
  const [lookupMode, setLookupMode] = useState<'phone' | 'id'>('phone')
  const [phoneInput, setPhoneInput] = useState('')
  const [idInput, setIdInput] = useState('')

  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)

  useEffect(() => {
    setRecentInquiries(getRecentPartyInquiries())
  }, [])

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
      const res = await partyService.getMyInquiriesByPhone(clean)
      if (res.success && Array.isArray(res.inquiries)) {
        setResults(res.inquiries)
        if (res.inquiries.length === 0) {
          setErrorMsg('No party inquiries found for this mobile number.')
        }
      } else {
        setResults([])
        setErrorMsg('Could not fetch party inquiries.')
      }
    } catch (err: any) {
      setResults([])
      setErrorMsg(err?.message || 'Unable to fetch party inquiries right now.')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchById = useCallback(async (id: string) => {
    const clean = id.trim().replace(/^#/, '').trim()
    if (!clean) {
      setErrorMsg('Please enter your Inquiry ID.')
      return
    }
    setLoading(true)
    setErrorMsg(null)
    setHasSearched(true)
    try {
      const res = await partyService.trackInquiry(clean)
      if (res.success && res.inquiry) {
        setResults([res.inquiry])
      } else {
        setResults([])
        setErrorMsg('Party inquiry not found.')
      }
    } catch (err: any) {
      setResults([])
      setErrorMsg(err?.message || 'Party inquiry not found.')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (lookupMode === 'phone') {
      fetchByPhone(phoneInput)
    } else {
      fetchById(idInput)
    }
  }

  return (
    <section style={{ padding: '24px 0 64px', backgroundColor: '#16110E' }}>
      <div className="container" style={{ maxWidth: '780px', margin: '0 auto', padding: '0 20px' }}>
        {recentInquiries.length > 0 && (
          <div
            style={{
              marginBottom: '24px',
              padding: '18px 20px',
              borderRadius: '14px',
              backgroundColor: 'rgba(38, 31, 26, 0.75)',
              border: '1px solid rgba(184, 154, 100, 0.25)',
            }}
          >
            <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--color-brass)', fontWeight: 700, marginBottom: '10px' }}>
              Your Recent Party Inquiries (This Device)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {recentInquiries.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => fetchById(item.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    backgroundColor: '#120D0B',
                    border: '1px solid rgba(184, 154, 100, 0.4)',
                    color: '#F6EFE4',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  <PartyPopper size={13} color="#FBBF24" />
                  <span style={{ fontWeight: 600 }}>{formatEventLabel(item.eventType)}</span>
                  <span style={{ color: 'rgba(246, 239, 228, 0.6)' }}>{item.preferredDate}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div
          style={{
            backgroundColor: 'rgba(38, 31, 26, 0.85)',
            borderRadius: '16px',
            border: '1px solid rgba(184, 154, 100, 0.28)',
            padding: '28px',
            boxShadow: '0 20px 48px rgba(0, 0, 0, 0.4)',
            marginBottom: '28px',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px', marginBottom: '20px' }}>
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
              By Mobile Number
            </button>
            <button
              type="button"
              onClick={() => {
                setLookupMode('id')
                setErrorMsg(null)
              }}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                border: lookupMode === 'id' ? '1px solid var(--color-brass)' : '1px solid rgba(184, 154, 100, 0.2)',
                backgroundColor: lookupMode === 'id' ? 'var(--color-brass)' : 'rgba(18, 14, 12, 0.7)',
                color: lookupMode === 'id' ? '#16110E' : 'rgba(246, 239, 228, 0.85)',
              }}
            >
              By Inquiry ID
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {lookupMode === 'phone' ? (
              <div style={{ position: 'relative' }}>
                <input
                  type="tel"
                  inputMode="tel"
                  placeholder="Enter 10-digit mobile number used for inquiry"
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
              <input
                type="text"
                placeholder="Paste your Party Inquiry ID"
                value={idInput}
                onChange={(e) => setIdInput(e.target.value)}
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
              <span>{loading ? 'Checking Inquiry...' : 'Check Inquiry Status'}</span>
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

        {results.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {results.map((inq) => {
              const meta = getPartyStatusMeta(inq.status)
              return (
                <div
                  key={inq.id}
                  style={{
                    backgroundColor: 'rgba(38, 31, 26, 0.9)',
                    borderRadius: '16px',
                    border: `1px solid ${meta.border}`,
                    padding: '22px',
                    boxShadow: '0 16px 36px rgba(0, 0, 0, 0.35)',
                  }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontSize: '11px', color: 'rgba(246, 239, 228, 0.55)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        {formatEventLabel(inq.eventType)}
                      </div>
                      <div style={{ fontFamily: 'monospace', fontSize: '14px', fontWeight: 700, color: '#FBBF24' }}>
                        ID: {inq.id}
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
                      ) : meta.key === 'cancelled' ? (
                        <XCircle size={14} />
                      ) : (
                        <Clock size={14} />
                      )}
                      {meta.label}
                    </span>
                  </div>

                  <p style={{ margin: '0 0 14px', fontSize: '13px', color: 'rgba(246, 239, 228, 0.8)' }}>
                    {meta.title}
                  </p>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                      gap: '10px',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      backgroundColor: 'rgba(18, 13, 11, 0.7)',
                      border: '1px solid rgba(184, 154, 100, 0.16)',
                      fontSize: '12.5px',
                      color: '#F6EFE4',
                      marginBottom: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={14} color="var(--color-brass)" />
                      <span>{inq.preferredDate}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Users size={14} color="var(--color-brass)" />
                      <span>{inq.guestCount} Guests</span>
                    </div>
                    {inq.budgetRange && (
                      <div style={{ color: 'var(--color-brass-light)', fontWeight: 600 }}>
                        Package: {inq.budgetRange}
                      </div>
                    )}
                  </div>

                  {inq.specialRequirements && (
                    <div style={{ fontSize: '12px', color: 'rgba(246, 239, 228, 0.75)', marginBottom: '12px', lineHeight: 1.5 }}>
                      <strong style={{ color: '#FDE68A' }}>Details / Requests:</strong> {inq.specialRequirements}
                    </div>
                  )}

                  <a
                    href={`tel:${RESTAURANT.phone.e164}`}
                    style={{
                      display: 'inline-block',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: '1px solid rgba(184, 154, 100, 0.45)',
                      color: 'var(--color-brass-light)',
                      fontSize: '12px',
                      fontWeight: 600,
                      textDecoration: 'none',
                    }}
                  >
                    Call Coordinator ({RESTAURANT.phone.display})
                  </a>
                </div>
              )
            })}
          </div>
        )}

        {hasSearched && !loading && results.length === 0 && !errorMsg && (
          <div style={{ textAlign: 'center', color: 'rgba(246, 239, 228, 0.6)', fontSize: '14px', padding: '24px 0' }}>
            No party inquiries found.
          </div>
        )}

        <div style={{ marginTop: '28px', textAlign: 'center' }}>
          <Link
            href="/party"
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
            <span>Submit a New Party Inquiry</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
