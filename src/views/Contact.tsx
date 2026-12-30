'use client'

import { useState, useEffect, useId } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  MapPin,
  Phone,
  MessageSquare,
  Clock,
  Wallet,
  Navigation,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Send,
  UtensilsCrossed,
  PartyPopper,
  Sun,
  Building2,
  Check,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import { RESTAURANT } from '../content/restaurant'
import { EVENT_MENU_PACKAGES, formatPackageBudgetLabel } from '../data/eventPackages'
import { InstagramIcon } from '../components/icons/InstagramIcon'
import { FacebookIcon } from '../components/icons/FacebookIcon'
import ThemedSelect from '../components/ui/ThemedSelect'
import GuestStepper from '../components/ui/GuestStepper'
import TimeRangeFields from '../components/ui/TimeRangeFields'
import {
  EVENT_TYPE_OPTIONS,
  PARTY_RULES,
  buildPartySpecialRequirements,
  formatTime12h,
  getEventTypeOption,
  timeToMinutes,
  validatePartyTiming,
  type PartyEventTypeValue,
} from '../content/party'
import './party-form.css'
import { bookingsService } from '../services/bookings.service'
import { partyService } from '../services/party.service'
import { contactService } from '../services/contact.service'
import { useRestaurant } from '../context/RestaurantContext'
import type {
  CreateBookingDto,
  BookingConfirmationDetails,
  CreatePartyInquiryDto,
  PartyInquiryResponse,
  CreateContactInquiryDto,
  ContactInquiryResponse,
  ContactSubject,
} from '../types/api'
import { BookingPassModal } from '../components/BookingPassModal'
import { saveRecentBooking } from '../utils/recentBookings'
import { saveRecentPartyInquiry } from '../utils/recentPartyInquiries'

export default function Contact() {
  const {
    isClosedToday,
    isTableReservationOpen,
    scheduledClosureDate,
    scheduledClosureReason,
    closureBannerMessage,
    isDateClosed,
  } = useRestaurant()

  const searchParams = useSearchParams()
  const typeParam = searchParams.get('type')
  const initialMode: 'table' | 'party' | 'message' =
    typeParam === 'party' ? 'party' : typeParam === 'message' ? 'message' : 'table'
  const [bookingMode, setBookingMode] = useState<'table' | 'party' | 'message'>(initialMode)

  useEffect(() => {
    if (searchParams.get('type') === 'party' || window.location.hash === '#party-form') {
      setBookingMode('party')
    } else if (searchParams.get('type') === 'message' || window.location.hash === '#contact-form') {
      setBookingMode('message')
    }
  }, [searchParams])

  // 1. Table Reservation State
  const [formData, setFormData] = useState<CreateBookingDto>(() => ({
    customerName: '',
    phone: '',
    email: '',
    date: new Date().toISOString().split('T')[0],
    time: '08:00 PM',
    guests: '4 Guests',
    occasion: 'Family Dinner',
    specialRequests: '',
  }))

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedBooking, setSubmittedBooking] = useState<any | null>(null)
  const [activePass, setActivePass] = useState<BookingConfirmationDetails | null>(null)
  const [activeTrackingToken, setActiveTrackingToken] = useState<string | undefined>(undefined)
  const [isPassModalOpen, setIsPassModalOpen] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // 2. Party & Banquet Inquiry State
  const [partyFormData, setPartyFormData] = useState<{
    customerName: string
    phone: string
    email: string
    eventType: PartyEventTypeValue
    preferredDate: string
    guestCount: number
    budgetRange: string
    specialRequirements: string
  }>(() => ({
    customerName: '',
    phone: '',
    email: '',
    eventType: 'birthday',
    preferredDate: '',
    guestCount: PARTY_RULES.minGuests,
    budgetRange: '₹500 – ₹750 per guest',
    specialRequirements: '',
  }))
  const [partyStartTime, setPartyStartTime] = useState('')
  const [partyEndTime, setPartyEndTime] = useState('')
  const [partyTodayIso, setPartyTodayIso] = useState('')
  const [partyStartError, setPartyStartError] = useState<string | undefined>(undefined)
  const [partyEndError, setPartyEndError] = useState<string | undefined>(undefined)
  const [partyKittyNoticeMsg, setPartyKittyNoticeMsg] = useState<string | null>(null)
  const [isPartySubmitting, setIsPartySubmitting] = useState(false)
  const [submittedPartyInquiry, setSubmittedPartyInquiry] = useState<PartyInquiryResponse | null>(null)
  const [submittedPartyMeta, setSubmittedPartyMeta] = useState<{ eventLabel: string; startLabel: string; endLabel: string } | null>(null)
  const [partyErrorMsg, setPartyErrorMsg] = useState<string | null>(null)
  const contactEventTypeLabelId = useId()
  const contactGuestLabelId = useId()

  useEffect(() => {
    const now = new Date()
    setPartyTodayIso(
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    )
  }, [])

  // 3. General Contact Message State
  const [contactFormData, setContactFormData] = useState<CreateContactInquiryDto>({
    name: '',
    email: '',
    phone: '',
    subject: 'general',
    message: '',
  })
  const [isContactSubmitting, setIsContactSubmitting] = useState(false)
  const [submittedContactInquiry, setSubmittedContactInquiry] = useState<ContactInquiryResponse | null>(null)
  const [contactErrorMsg, setContactErrorMsg] = useState<string | null>(null)

  const isContactBlocked = isClosedToday
  const contactBlockReason = isClosedToday
    ? closureBannerMessage || 'Today the restaurant is closed. Forms cannot be submitted today.'
    : ''

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setContactErrorMsg(null)

    if (isContactBlocked) {
      setContactErrorMsg(contactBlockReason)
      return
    }

    if (!contactFormData.name.trim() || !contactFormData.email.trim() || !contactFormData.message.trim()) {
      setContactErrorMsg('Please enter your name, email address, and message.')
      return
    }

    try {
      setIsContactSubmitting(true)
      const res = await contactService.submitInquiry(contactFormData)
      if (res.success && res.inquiry) {
        setSubmittedContactInquiry(res.inquiry)
      } else {
        setContactErrorMsg(res.message || 'Unable to send message. Please try again.')
      }
    } catch (err: any) {
      setContactErrorMsg(err.message || 'Network error occurred. Please call our restaurant desk directly.')
    } finally {
      setIsContactSubmitting(false)
    }
  }

  const isBookingDateClosed = isDateClosed(formData.date)
  const isBookingBlocked = !isTableReservationOpen || isBookingDateClosed
  const bookingBlockReason = isBookingDateClosed
    ? `Restaurant is closed on ${scheduledClosureDate}${
        scheduledClosureReason ? ` (${scheduledClosureReason})` : ''
      }. Please pick another date.`
    : !isTableReservationOpen
    ? 'Table reservations are currently paused. Please call our front desk directly.'
    : ''

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (isBookingBlocked) {
      setErrorMsg(bookingBlockReason)
      return
    }

    if (!formData.customerName.trim() || !formData.phone.trim()) {
      setErrorMsg('Please enter your full name and contact number.')
      return
    }

    try {
      setIsSubmitting(true)
      const res = await bookingsService.createBooking(formData)
      if (res.success && res.booking) {
        setSubmittedBooking(res.booking)
        const confirmationData: BookingConfirmationDetails = res.confirmation || {
          id: res.booking.id,
          bookingRef: res.booking.bookingRef || `HST-TB-RES-${res.booking.id.slice(-4)}`,
          customerName: res.booking.customerName,
          phone: res.booking.phone,
          email: res.booking.email,
          date: res.booking.date,
          time: res.booking.time,
          guests: res.booking.guests,
          occasion: res.booking.occasion,
          specialRequests: res.booking.specialRequests,
          status: res.booking.status,
          allocatedTable: res.booking.allocatedTable,
          holdPolicy: res.booking.holdPolicy || 'Table is held for 15 minutes beyond your reserved time slot before release.',
          restaurantDetails: {
            name: 'Hestiia Restaurant & Fine Dine',
            tagline: 'Pure Vegetarian Culinary Sanctuary',
            phone: RESTAURANT.phone.display,
            address: '1-B, Ram Puram, Shyam Nagar',
            city: 'Kanpur, Uttar Pradesh 208013',
            landmark: 'Opp. PAC Morh, Shyam Nagar',
            mapQuery: 'Hestiia+Restaurant+Shyam+Nagar+Kanpur',
          },
          createdAt: res.booking.createdAt,
        }
        const trackingToken = (res as any).trackingToken as string | undefined
        setActiveTrackingToken(trackingToken)
        setActivePass(confirmationData)
        saveRecentBooking({
          bookingRef: confirmationData.bookingRef,
          trackingToken,
          date: confirmationData.date,
          time: confirmationData.time,
          guests: confirmationData.guests,
          occasion: confirmationData.occasion,
          createdAt: confirmationData.createdAt || new Date().toISOString(),
        })
        setIsPassModalOpen(true)
      } else {
        setErrorMsg(res.message || 'Unable to register table booking. Please call our desk directly.')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred. Please call restaurant desk or chat on WhatsApp.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handlePartyEventTypeChange = (nextType: PartyEventTypeValue) => {
    setPartyFormData((prev) => ({ ...prev, eventType: nextType }))
    setPartyKittyNoticeMsg(null)
    setPartyStartError(undefined)
    setPartyEndError(undefined)

    if (nextType === 'kitty_party' && (partyStartTime || partyEndTime)) {
      const winStart = timeToMinutes(PARTY_RULES.kittyPartyDayWindow.start)
      const winEnd = timeToMinutes(PARTY_RULES.kittyPartyDayWindow.end)
      const sMin = partyStartTime ? timeToMinutes(partyStartTime) : -1
      const eMin = partyEndTime ? timeToMinutes(partyEndTime) : -1
      const invalidStart = partyStartTime && (sMin < winStart || sMin > winEnd)
      const invalidEnd = partyEndTime && (eMin < winStart || eMin > winEnd)
      if (invalidStart || invalidEnd) {
        setPartyStartTime('')
        setPartyEndTime('')
        setPartyKittyNoticeMsg(
          `Selected times were reset because kitty parties are available from ${formatTime12h(PARTY_RULES.kittyPartyDayWindow.start)} to ${formatTime12h(PARTY_RULES.kittyPartyDayWindow.end)} only.`
        )
      }
    }
  }

  const handlePartyStartTimeChange = (nextStart: string) => {
    setPartyStartTime(nextStart)
    setPartyStartError(undefined)
    setPartyEndError(undefined)
    setPartyKittyNoticeMsg(null)

    if (partyEndTime) {
      const sMin = timeToMinutes(nextStart)
      const eMin = timeToMinutes(partyEndTime)
      const winEnd = timeToMinutes(
        partyFormData.eventType === 'kitty_party'
          ? PARTY_RULES.kittyPartyDayWindow.end
          : PARTY_RULES.closingTime
      )
      if (eMin <= sMin || eMin - sMin > PARTY_RULES.maxPartyHours * 60 || eMin > winEnd) {
        setPartyEndTime('')
      }
    }
  }

  const isPartyDateClosed = isDateClosed(partyFormData.preferredDate)
  const isPartyBlocked = isPartyDateClosed
  const partyBlockReason = isPartyDateClosed
    ? `Restaurant is closed on ${scheduledClosureDate}${
        scheduledClosureReason ? ` (${scheduledClosureReason})` : ''
      }. Please select another date.`
    : ''

  const handlePartySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setPartyErrorMsg(null)
    setPartyStartError(undefined)
    setPartyEndError(undefined)

    if (isPartyBlocked) {
      setPartyErrorMsg(partyBlockReason)
      return
    }

    if (!partyFormData.customerName.trim() || !partyFormData.phone.trim()) {
      setPartyErrorMsg('Please enter your full name and contact number.')
      return
    }
    if (!partyFormData.preferredDate) {
      setPartyErrorMsg('Please select a preferred date for your event.')
      return
    }

    const timingCheck = validatePartyTiming({
      eventType: partyFormData.eventType,
      startTime: partyStartTime,
      endTime: partyEndTime,
    })
    if (!timingCheck.valid) {
      setPartyStartError(timingCheck.startError)
      setPartyEndError(timingCheck.endError)
      if (timingCheck.kittyError) {
        setPartyErrorMsg(timingCheck.kittyError)
      }
      return
    }

    try {
      setIsPartySubmitting(true)
      const eventOption = getEventTypeOption(partyFormData.eventType)
      const finalRequirements = buildPartySpecialRequirements({
        eventType: partyFormData.eventType,
        startTime: partyStartTime,
        endTime: partyEndTime,
        guestCount: partyFormData.guestCount,
        rawNotes: partyFormData.specialRequirements || '',
      })
      const payload: CreatePartyInquiryDto = {
        customerName: partyFormData.customerName,
        phone: partyFormData.phone,
        email: partyFormData.email,
        eventType: eventOption.apiEventType,
        preferredDate: partyFormData.preferredDate,
        guestCount: partyFormData.guestCount,
        budgetRange: partyFormData.budgetRange,
        specialRequirements: finalRequirements,
      }
      const res = await partyService.createInquiry(payload)
      if (res.success && res.inquiry) {
        setSubmittedPartyMeta({
          eventLabel: eventOption.label,
          startLabel: formatTime12h(partyStartTime),
          endLabel: formatTime12h(partyEndTime),
        })
        setSubmittedPartyInquiry(res.inquiry)
        saveRecentPartyInquiry({
          id: res.inquiry.id,
          eventType: res.inquiry.eventType,
          preferredDate: res.inquiry.preferredDate,
          guestCount: res.inquiry.guestCount,
          createdAt: res.inquiry.createdAt || new Date().toISOString(),
        })
      } else {
        setPartyErrorMsg(res.message || 'Unable to register celebration inquiry. Please call our desk directly.')
      }
    } catch (err: any) {
      setPartyErrorMsg(err.message || 'Network error occurred. Please call banquet desk directly or chat on WhatsApp.')
    } finally {
      setIsPartySubmitting(false)
    }
  }

  // Map embed URL with address query (no API key required)
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    'Hestiia Restaurant, 1-B, Ram Puram, Shyam Nagar, Kanpur, Uttar Pradesh 208013'
  )}&t=&z=16&ie=UTF8&iwloc=&output=embed`

  return (
    <>
      <PageHero
        title="Visit & Reserve at"
        accentWord="Hestiia"
        intro="Reserve your pure vegetarian dining table in Shyam Nagar, Kanpur, get live directions, or connect directly with our host."
        currentPage="Visit & Reserve"
      />

      <section
        id="reserve-form"
        style={{
          padding: '64px 0 80px',
          backgroundColor: '#16110E',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '36px',
              marginBottom: '56px',
              alignItems: 'start',
            }}
          >
            {/* 1. Direct Table Reservation Form (Connected to Backend) */}
            <div
              style={{
                padding: 'clamp(28px, 4vw, 36px)',
                borderRadius: '16px',
                backgroundColor: 'rgba(38, 31, 26, 0.85)',
                border: '1px solid rgba(184, 154, 100, 0.3)',
                boxShadow: '0 20px 48px rgba(0, 0, 0, 0.4)',
              }}
            >
              {/* Segmented Switcher: Table Reservation vs Party & Banquets vs Send a Message */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  padding: '6px',
                  borderRadius: '12px',
                  border: '1px solid rgba(184, 154, 100, 0.25)',
                  marginBottom: '26px',
                }}
              >
                <button
                  type="button"
                  onClick={() => setBookingMode('table')}
                  style={{
                    padding: '10px 8px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: bookingMode === 'table' ? 700 : 500,
                    letterSpacing: '0.02em',
                    transition: 'all 0.25s ease',
                    background:
                      bookingMode === 'table'
                        ? 'linear-gradient(135deg, var(--color-brass), var(--color-brass-light))'
                        : 'transparent',
                    color: bookingMode === 'table' ? '#16110E' : 'rgba(246, 239, 228, 0.75)',
                    boxShadow:
                      bookingMode === 'table' ? '0 4px 14px rgba(184, 154, 100, 0.3)' : 'none',
                  }}
                >
                  <UtensilsCrossed size={15} />
                  <span>Table (1–15)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBookingMode('party')}
                  style={{
                    padding: '10px 8px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: bookingMode === 'party' ? 700 : 500,
                    letterSpacing: '0.02em',
                    transition: 'all 0.25s ease',
                    background:
                      bookingMode === 'party'
                        ? 'linear-gradient(135deg, var(--color-brass), var(--color-brass-light))'
                        : 'transparent',
                    color: bookingMode === 'party' ? '#16110E' : 'rgba(246, 239, 228, 0.75)',
                    boxShadow:
                      bookingMode === 'party' ? '0 4px 14px rgba(184, 154, 100, 0.3)' : 'none',
                  }}
                >
                  <PartyPopper size={15} />
                  <span>Parties</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBookingMode('message')}
                  style={{
                    padding: '10px 8px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: bookingMode === 'message' ? 700 : 500,
                    letterSpacing: '0.02em',
                    transition: 'all 0.25s ease',
                    background:
                      bookingMode === 'message'
                        ? 'linear-gradient(135deg, var(--color-brass), var(--color-brass-light))'
                        : 'transparent',
                    color: bookingMode === 'message' ? '#16110E' : 'rgba(246, 239, 228, 0.75)',
                    boxShadow:
                      bookingMode === 'message' ? '0 4px 14px rgba(184, 154, 100, 0.3)' : 'none',
                  }}
                >
                  <MessageSquare size={15} />
                  <span>Message Us</span>
                </button>
              </div>

              {bookingMode === 'table' ? (
                <>
                  <div style={{ marginBottom: '24px' }}>
                    <span
                      style={{
                        display: 'block',
                        fontSize: '11px',
                        fontFamily: 'var(--font-sans)',
                        fontWeight: 600,
                        letterSpacing: '0.15em',
                        textTransform: 'uppercase',
                        color: 'var(--color-brass)',
                        marginBottom: '8px',
                      }}
                    >
                      Instant Table Seating
                    </span>
                    <h2
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: 'clamp(26px, 3.5vw, 36px)',
                        fontWeight: 300,
                        color: 'var(--color-text-inverse)',
                        margin: '0 0 10px',
                      }}
                    >
                      Reserve Your <em style={{ fontStyle: 'italic', color: 'var(--color-brass-light)' }}>Table</em>
                    </h2>
                    <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'rgba(246, 239, 228, 0.75)', margin: 0 }}>
                      Fill in your details below for prompt seating confirmation by our table host.
                    </p>
                  </div>

              {submittedBooking ? (
                <div
                  style={{
                    backgroundColor: 'rgba(52, 168, 83, 0.12)',
                    border: '1px solid rgba(52, 168, 83, 0.4)',
                    borderRadius: '12px',
                    padding: '28px',
                    textAlign: 'center',
                  }}
                >
                  <CheckCircle2 size={44} color="#4ADE80" style={{ margin: '0 auto 12px' }} />
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '22px', color: '#F6EFE4', margin: '0 0 8px' }}>
                    Table Request Received!
                  </h3>
                  <p style={{ fontSize: '14px', color: 'rgba(246, 239, 228, 0.85)', margin: '0 0 16px', lineHeight: 1.6 }}>
                    Thank you, <strong>{submittedBooking.customerName}</strong>. Your request for{' '}
                    <strong>{submittedBooking.guests}</strong> on <strong>{submittedBooking.date}</strong> at{' '}
                    <strong>{submittedBooking.time}</strong> has been sent to our desk. Our table manager will confirm shortly.
                  </p>
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {activePass && (
                      <button
                        type="button"
                        onClick={() => setIsPassModalOpen(true)}
                        style={{
                          background: 'linear-gradient(135deg, #F59E0B, #D97706)',
                          color: '#000',
                          padding: '10px 22px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          border: 'none',
                          boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.06em',
                        }}
                      >
                        View VIP Dining Pass
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setIsPassModalOpen(false)
                        setSubmittedBooking(null)
                        setActivePass(null)
                        setFormData({
                          customerName: '',
                          phone: '',
                          email: '',
                          date: new Date().toISOString().split('T')[0],
                          time: '08:00 PM',
                          guests: '4 Guests',
                          occasion: 'Family Dinner',
                          specialRequests: '',
                        })
                      }}
                      style={{
                        background: 'none',
                        border: '1px solid var(--color-brass)',
                        color: 'var(--color-brass)',
                        padding: '10px 20px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                      }}
                    >
                      Reserve Another Table
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit}>
                  {isBookingBlocked && (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(239, 68, 68, 0.14)',
                        border: '1px solid rgba(239, 68, 68, 0.45)',
                        color: '#FCA5A5',
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '18px',
                      }}
                    >
                      <AlertCircle size={16} style={{ flexShrink: 0 }} />
                      <span>{bookingBlockReason}</span>
                    </div>
                  )}

                  {errorMsg && (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(239, 68, 68, 0.12)',
                        border: '1px solid rgba(239, 68, 68, 0.35)',
                        color: '#FCA5A5',
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '18px',
                      }}
                    >
                      <AlertCircle size={16} style={{ flexShrink: 0 }} />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {/* Name & Phone */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)', marginBottom: '6px', fontWeight: 500 }}>
                        Guest Name <span style={{ color: '#F59E0B', fontWeight: 700 }}>* (Required)</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Enter your full name"
                        value={formData.customerName}
                        onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '11px 14px',
                          borderRadius: '8px',
                          backgroundColor: '#16110E',
                          border: '1px solid rgba(184, 154, 100, 0.35)',
                          color: '#F6EFE4',
                          fontSize: '14px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)', marginBottom: '6px', fontWeight: 500 }}>
                        Phone Number <span style={{ color: '#F59E0B', fontWeight: 700 }}>* (Required)</span>
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="Enter 10-digit mobile number"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '11px 14px',
                          borderRadius: '8px',
                          backgroundColor: '#16110E',
                          border: '1px solid rgba(184, 154, 100, 0.35)',
                          color: '#F6EFE4',
                          fontSize: '14px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                  </div>

                  {/* Date, Time Slot, Party Size */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '14px', marginBottom: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)', marginBottom: '6px', fontWeight: 500 }}>
                        Date *
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          backgroundColor: '#16110E',
                          border: '1px solid rgba(184, 154, 100, 0.35)',
                          color: '#F6EFE4',
                          fontSize: '13px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)', marginBottom: '6px', fontWeight: 500 }}>
                        Time Slot *
                      </label>
                      <select
                        value={formData.time}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          backgroundColor: '#16110E',
                          border: '1px solid rgba(184, 154, 100, 0.35)',
                          color: '#F6EFE4',
                          fontSize: '13px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      >
                        <option value="12:30 PM">Lunch — 12:30 PM</option>
                        <option value="01:30 PM">Lunch — 01:30 PM</option>
                        <option value="02:30 PM">Lunch — 02:30 PM</option>
                        <option value="07:00 PM">Dinner — 07:00 PM</option>
                        <option value="08:00 PM">Dinner — 08:00 PM</option>
                        <option value="09:00 PM">Dinner — 09:00 PM</option>
                        <option value="10:00 PM">Dinner — 10:00 PM</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)', marginBottom: '6px', fontWeight: 500 }}>
                        Guests *
                      </label>
                      <select
                        value={formData.guests}
                        onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          backgroundColor: '#16110E',
                          border: '1px solid rgba(184, 154, 100, 0.35)',
                          color: '#F6EFE4',
                          fontSize: '13px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      >
                        {Array.from({ length: 15 }, (_, idx) => {
                          const count = idx + 1
                          const label = count === 1 ? '1 Guest' : `${count} Guests`
                          return (
                            <option key={label} value={label}>
                              {label}
                            </option>
                          )
                        })}
                      </select>
                    </div>
                  </div>

                  {/* Occasion & Special Requests */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '22px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)', marginBottom: '6px', fontWeight: 500 }}>
                        Occasion
                      </label>
                      <select
                        value={formData.occasion}
                        onChange={(e) => setFormData({ ...formData, occasion: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          backgroundColor: '#16110E',
                          border: '1px solid rgba(184, 154, 100, 0.35)',
                          color: '#F6EFE4',
                          fontSize: '13px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      >
                        <option value="Family Dinner">Family Dinner</option>
                        <option value="Casual Lunch">Casual Lunch</option>
                        <option value="Birthday Celebration">Birthday Celebration</option>
                        <option value="Anniversary">Anniversary</option>
                        <option value="Kitty Party">Kitty Party</option>
                        <option value="Business Lunch">Business Lunch</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)', marginBottom: '6px', fontWeight: 500 }}>
                        Special Requests (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Jain food, baby chair, quiet corner"
                        value={formData.specialRequests}
                        onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          backgroundColor: '#16110E',
                          border: '1px solid rgba(184, 154, 100, 0.35)',
                          color: '#F6EFE4',
                          fontSize: '13px',
                          outline: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || isBookingBlocked}
                    style={{
                      width: '100%',
                      padding: '14px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--color-brass)',
                      border: 'none',
                      color: '#16110E',
                      fontSize: '13px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      cursor: isSubmitting || isBookingBlocked ? 'not-allowed' : 'pointer',
                      opacity: isSubmitting || isBookingBlocked ? 0.55 : 1,
                      boxShadow: '0 4px 18px rgba(184, 154, 100, 0.28)',
                      transition: 'transform 0.2s ease',
                    }}
                  >
                    {isBookingDateClosed
                      ? 'Selected Date Closed'
                      : !isTableReservationOpen
                      ? 'Reservations Paused'
                      : isSubmitting
                      ? 'Sending Request to Host...'
                      : 'Confirm Table Reservation Request'}
                  </button>
                </form>
              )}
            </>
          ) : bookingMode === 'party' ? (
            <>
              <div style={{ marginBottom: '24px' }}>
                <span
                  style={{
                    display: 'block',
                    fontSize: '11px',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    color: 'var(--color-brass)',
                    marginBottom: '8px',
                  }}
                >
                  Banquets & Celebrations
                </span>
                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'clamp(26px, 3.5vw, 36px)',
                    fontWeight: 300,
                    color: 'var(--color-text-inverse)',
                    margin: '0 0 10px',
                  }}
                >
                  Plan Your <em style={{ fontStyle: 'italic', color: 'var(--color-brass-light)' }}>Celebration</em>
                </h2>
                <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'rgba(246, 239, 228, 0.75)', margin: 0 }}>
                  Private banquet hall, curated pure vegetarian catering menus, and bespoke event arrangements.
                </p>
              </div>

              {submittedPartyInquiry ? (
                <div
                  style={{
                    backgroundColor: 'rgba(52, 168, 83, 0.12)',
                    border: '1px solid rgba(52, 168, 83, 0.4)',
                    borderRadius: '12px',
                    padding: '28px',
                    textAlign: 'center',
                  }}
                >
                  <CheckCircle2 size={44} color="#4ADE80" style={{ margin: '0 auto 12px' }} />
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '22px', color: '#F6EFE4', margin: '0 0 8px' }}>
                    Celebration Inquiry Received!
                  </h3>
                  <p style={{ fontSize: '14px', color: 'rgba(246, 239, 228, 0.85)', margin: '0 0 16px', lineHeight: 1.6 }}>
                    Thank you, <strong>{submittedPartyInquiry.customerName}</strong>. Your {submittedPartyMeta?.eventLabel || 'banquet'} request for{' '}
                    <strong>{submittedPartyInquiry.guestCount} Guests</strong> on{' '}
                    <strong>
                      {submittedPartyInquiry.preferredDate || 'your selected date'}
                      {submittedPartyMeta ? `, ${submittedPartyMeta.startLabel} to ${submittedPartyMeta.endLabel}` : ''}
                    </strong>{' '}
                    has been registered. Our banquet manager will call you at <strong>{submittedPartyInquiry.phone}</strong> to coordinate your custom menu.
                  </p>
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <a
                      href={`${RESTAURANT.whatsapp.chatUrl}?text=${encodeURIComponent(
                        `Hello Hestiia Banquet Team, I have submitted a celebration inquiry for ${submittedPartyInquiry.customerName} (${submittedPartyMeta?.eventLabel || submittedPartyInquiry.eventType}, ${submittedPartyInquiry.guestCount} guests, on ${submittedPartyInquiry.preferredDate}${submittedPartyMeta ? `, ${submittedPartyMeta.startLabel} to ${submittedPartyMeta.endLabel}` : ''}). Please share custom banquet menus and packages.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: '#25D366',
                        color: '#000',
                        padding: '10px 22px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 700,
                        textDecoration: 'none',
                        boxShadow: '0 4px 12px rgba(37, 211, 102, 0.3)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                      }}
                    >
                      <MessageSquare size={16} />
                      Chat on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedPartyInquiry(null)
                        setSubmittedPartyMeta(null)
                        setPartyStartTime('')
                        setPartyEndTime('')
                        setPartyStartError(undefined)
                        setPartyEndError(undefined)
                        setPartyKittyNoticeMsg(null)
                        setPartyFormData({
                          customerName: '',
                          phone: '',
                          email: '',
                          eventType: 'birthday',
                          preferredDate: '',
                          guestCount: PARTY_RULES.minGuests,
                          budgetRange: '₹500 – ₹750 per guest',
                          specialRequirements: '',
                        })
                      }}
                      style={{
                        background: 'none',
                        border: '1px solid var(--color-brass)',
                        color: 'var(--color-brass)',
                        padding: '10px 20px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                      }}
                    >
                      Plan Another Event
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handlePartySubmit}>
                  {isPartyBlocked && (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(239, 68, 68, 0.14)',
                        border: '1px solid rgba(239, 68, 68, 0.45)',
                        color: '#FCA5A5',
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '18px',
                      }}
                    >
                      <AlertCircle size={16} style={{ flexShrink: 0 }} />
                      <span>{partyBlockReason}</span>
                    </div>
                  )}

                  {partyErrorMsg && (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(239, 68, 68, 0.12)',
                        border: '1px solid rgba(239, 68, 68, 0.35)',
                        color: '#FCA5A5',
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '18px',
                      }}
                    >
                      <AlertCircle size={16} style={{ flexShrink: 0 }} />
                      <span>{partyErrorMsg}</span>
                    </div>
                  )}

                  {/* Host Name & Contact Phone */}
                  <div className="party-form-grid-2">
                    <div className="party-field">
                      <label htmlFor="contact-party-name" className="party-label">
                        Host / Organizer Name <span className="party-label-req">*</span>
                      </label>
                      <input
                        id="contact-party-name"
                        type="text"
                        required
                        placeholder="e.g. Priya Sharma"
                        value={partyFormData.customerName}
                        onChange={(e) => setPartyFormData({ ...partyFormData, customerName: e.target.value })}
                        className="party-input"
                      />
                    </div>

                    <div className="party-field">
                      <label htmlFor="contact-party-phone" className="party-label">
                        Contact Phone Number <span className="party-label-req">*</span>
                      </label>
                      <input
                        id="contact-party-phone"
                        type="tel"
                        required
                        placeholder="Enter 10-digit mobile number"
                        value={partyFormData.phone}
                        onChange={(e) => setPartyFormData({ ...partyFormData, phone: e.target.value })}
                        className="party-input"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div style={{ marginBottom: '16px' }}>
                    <label htmlFor="contact-party-email" className="party-label">
                      Email Address <span className="party-label-opt">(Optional)</span>
                    </label>
                    <input
                      id="contact-party-email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={partyFormData.email}
                      onChange={(e) => setPartyFormData({ ...partyFormData, email: e.target.value })}
                      className="party-input"
                    />
                  </div>

                  {/* Event Type | Estimated Guests | Preferred Date */}
                  <div className="party-form-grid-3">
                    <div className="party-field">
                      <label id={contactEventTypeLabelId} className="party-label">
                        Occasion / Event Type
                      </label>
                      <ThemedSelect
                        labelId={contactEventTypeLabelId}
                        sheetTitle="Occasion / Event Type"
                        value={partyFormData.eventType}
                        options={EVENT_TYPE_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
                        onChange={(val) => handlePartyEventTypeChange(val as PartyEventTypeValue)}
                      />
                    </div>

                    <div className="party-field">
                      <label id={contactGuestLabelId} className="party-label">
                        Estimated Guests
                      </label>
                      <GuestStepper
                        labelId={contactGuestLabelId}
                        value={partyFormData.guestCount}
                        onChange={(next) => setPartyFormData((prev) => ({ ...prev, guestCount: next }))}
                      />
                    </div>

                    <div className="party-field">
                      <label htmlFor="contact-party-date" className="party-label">
                        Preferred Event Date <span className="party-label-req">*</span>
                      </label>
                      <input
                        id="contact-party-date"
                        type="date"
                        required
                        min={partyTodayIso || undefined}
                        value={partyFormData.preferredDate}
                        onChange={(e) => setPartyFormData({ ...partyFormData, preferredDate: e.target.value })}
                        className="party-input party-date-input"
                      />
                    </div>
                  </div>

                  {partyFormData.eventType === 'kitty_party' && (
                    <div className="party-notice" role="note">
                      <div className="party-notice-main">
                        <Sun size={18} className="party-notice-icon" aria-hidden="true" />
                        <div>
                          Kitty parties are available during the day only (
                          {formatTime12h(PARTY_RULES.kittyPartyDayWindow.start)} to{' '}
                          {formatTime12h(PARTY_RULES.kittyPartyDayWindow.end)}). They are not allowed at night.
                          {partyKittyNoticeMsg && (
                            <div className="party-field-error" role="alert">
                              {partyKittyNoticeMsg}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {partyFormData.eventType !== 'kitty_party' && (
                    <div
                      className={`party-notice${partyFormData.guestCount >= PARTY_RULES.fullRestaurantFromGuests ? ' party-notice--active' : ''}`}
                      aria-live="polite"
                    >
                      <div className="party-notice-main">
                        <Building2 size={18} className="party-notice-icon" aria-hidden="true" />
                        <span>
                          Parties of {PARTY_RULES.fullRestaurantFromGuests} or more guests book the full restaurant.
                        </span>
                      </div>
                      {partyFormData.guestCount >= PARTY_RULES.fullRestaurantFromGuests && (
                        <span className="party-notice-pill">
                          <Check size={12} aria-hidden="true" />
                          Full restaurant
                        </span>
                      )}
                    </div>
                  )}

                  <TimeRangeFields
                    eventType={partyFormData.eventType}
                    preferredDate={partyFormData.preferredDate}
                    startTime={partyStartTime}
                    endTime={partyEndTime}
                    onStartTimeChange={handlePartyStartTimeChange}
                    onEndTimeChange={(val) => {
                      setPartyEndTime(val)
                      setPartyEndError(undefined)
                      setPartyKittyNoticeMsg(null)
                    }}
                    startError={partyStartError}
                    endError={partyEndError}
                  />

                  {/* Event Menu Package (Synced with /party) */}
                  <div style={{ marginBottom: '16px' }}>
                    <label htmlFor="contact-party-budget" className="party-label">
                      Event Menu Package (Full Restaurant Booking)
                    </label>
                    <select
                      id="contact-party-budget"
                      value={partyFormData.budgetRange}
                      onChange={(e) => setPartyFormData({ ...partyFormData, budgetRange: e.target.value })}
                      className="party-input"
                    >
                      {EVENT_MENU_PACKAGES.map((pkg) => {
                        const val = formatPackageBudgetLabel(pkg)
                        return (
                          <option key={pkg.id} value={val} style={{ backgroundColor: '#1A1410', color: '#F6EFE4' }}>
                            {pkg.name} — ₹{pkg.pricePerGuest}/- ({pkg.gstNote}) per guest
                          </option>
                        )
                      })}
                      <option value="Custom Budget / Need Menu Consultation" style={{ backgroundColor: '#1A1410', color: '#F6EFE4' }}>
                        Custom Menu / Discuss with Banquet Manager
                      </option>
                    </select>
                  </div>

                  {/* Special Requirements */}
                  <div style={{ marginBottom: '22px' }}>
                    <label htmlFor="contact-party-notes" className="party-label">
                      Special Notes & Setup Preferences <span className="party-label-opt">(Optional)</span>
                    </label>
                    <textarea
                      id="contact-party-notes"
                      rows={3}
                      placeholder="e.g. Paneer tikka starters, balloon decoration setup, audio mic, Jain food options..."
                      value={partyFormData.specialRequirements}
                      onChange={(e) => setPartyFormData({ ...partyFormData, specialRequirements: e.target.value })}
                      className="party-textarea"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isPartySubmitting || isPartyBlocked}
                    style={{
                      width: '100%',
                      padding: '15px',
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, var(--color-brass), var(--color-brass-light))',
                      border: 'none',
                      color: '#16110E',
                      fontSize: '14px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      cursor: isPartySubmitting || isPartyBlocked ? 'not-allowed' : 'pointer',
                      opacity: isPartySubmitting || isPartyBlocked ? 0.55 : 1,
                      boxShadow: '0 4px 18px rgba(184, 154, 100, 0.28)',
                      transition: 'transform 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                    }}
                  >
                    <Send size={16} />
                    {isPartyDateClosed
                      ? 'Selected Date Closed'
                      : isPartySubmitting
                      ? 'Sending Request to Banquet Team...'
                      : 'Submit Celebration Inquiry'}
                  </button>
                </form>
              )}
            </>
          ) : (
            <div id="contact-form">
              <div style={{ marginBottom: '24px' }}>
                <span
                  style={{
                    display: 'block',
                    fontSize: '11px',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    color: 'var(--color-brass)',
                    marginBottom: '6px',
                  }}
                >
                  Write To Our Team
                </span>
                <h2
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '28px',
                    fontWeight: 300,
                    color: 'var(--color-text-inverse)',
                    margin: 0,
                  }}
                >
                  Send a Message
                </h2>
              </div>

              {submittedContactInquiry ? (
                <div
                  style={{
                    padding: '28px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(16, 185, 129, 0.08)',
                    border: '1px solid rgba(16, 185, 129, 0.35)',
                    textAlign: 'center',
                  }}
                >
                  <CheckCircle2 size={42} color="#10B981" style={{ margin: '0 auto 14px' }} />
                  <h3
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '24px',
                      color: '#F6EFE4',
                      margin: '0 0 8px',
                    }}
                  >
                    Message Received
                  </h3>
                  <p style={{ fontSize: '14px', color: 'rgba(246, 239, 228, 0.8)', margin: '0 0 18px', lineHeight: 1.6 }}>
                    Thank you, <strong>{submittedContactInquiry.name}</strong>! Our hospitality team will respond to{' '}
                    <strong>{submittedContactInquiry.email}</strong> shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedContactInquiry(null)
                      setContactFormData({ name: '', email: '', phone: '', subject: 'general', message: '' })
                    }}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      border: '1px solid rgba(184, 154, 100, 0.5)',
                      background: 'transparent',
                      color: 'var(--color-brass)',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {isContactBlocked && (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(239, 68, 68, 0.14)',
                        border: '1px solid rgba(239, 68, 68, 0.45)',
                        color: '#FCA5A5',
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <AlertCircle size={16} style={{ flexShrink: 0 }} />
                      <span>{contactBlockReason}</span>
                    </div>
                  )}

                  {contactErrorMsg && (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(225, 29, 72, 0.12)',
                        border: '1px solid rgba(225, 29, 72, 0.35)',
                        color: '#FDA4AF',
                        fontSize: '13px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <AlertCircle size={16} />
                      <span>{contactErrorMsg}</span>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)', marginBottom: '6px' }}>
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        placeholder="Your full name"
                        value={contactFormData.name}
                        onChange={(e) => setContactFormData({ ...contactFormData, name: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '11px 14px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(184, 154, 100, 0.3)',
                          color: '#F6EFE4',
                          fontSize: '14px',
                          outline: 'none',
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)', marginBottom: '6px' }}>
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={contactFormData.email}
                        onChange={(e) => setContactFormData({ ...contactFormData, email: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '11px 14px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(184, 154, 100, 0.3)',
                          color: '#F6EFE4',
                          fontSize: '14px',
                          outline: 'none',
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)', marginBottom: '6px' }}>
                        Phone Number (Optional)
                      </label>
                      <input
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={contactFormData.phone || ''}
                        onChange={(e) => setContactFormData({ ...contactFormData, phone: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '11px 14px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(255, 255, 255, 0.05)',
                          border: '1px solid rgba(184, 154, 100, 0.3)',
                          color: '#F6EFE4',
                          fontSize: '14px',
                          outline: 'none',
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)', marginBottom: '6px' }}>
                        Subject *
                      </label>
                      <select
                        value={contactFormData.subject}
                        onChange={(e) =>
                          setContactFormData({ ...contactFormData, subject: e.target.value as ContactSubject })
                        }
                        style={{
                          width: '100%',
                          padding: '11px 14px',
                          borderRadius: '8px',
                          backgroundColor: '#261F1A',
                          border: '1px solid rgba(184, 154, 100, 0.3)',
                          color: '#F6EFE4',
                          fontSize: '14px',
                          outline: 'none',
                        }}
                      >
                        <option value="general">General Inquiry</option>
                        <option value="feedback">Dining Feedback</option>
                        <option value="complaint">Complaint / Issue</option>
                        <option value="catering">Catering</option>
                        <option value="events">Private Events</option>
                        <option value="partnership">Business Partnership</option>
                        <option value="careers">Careers</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <label style={{ fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)' }}>Message *</label>
                      <span style={{ fontSize: '11px', color: 'rgba(246, 239, 228, 0.5)' }}>
                        {contactFormData.message.length} / 2000
                      </span>
                    </div>
                    <textarea
                      rows={4}
                      required
                      maxLength={2000}
                      placeholder="How can our team assist you today?"
                      value={contactFormData.message}
                      onChange={(e) => setContactFormData({ ...contactFormData, message: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '11px 14px',
                        borderRadius: '8px',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid rgba(184, 154, 100, 0.3)',
                        color: '#F6EFE4',
                        fontSize: '14px',
                        outline: 'none',
                        resize: 'vertical',
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isContactSubmitting || isContactBlocked}
                    style={{
                      marginTop: '6px',
                      padding: '14px 24px',
                      borderRadius: '10px',
                      border: 'none',
                      background: 'linear-gradient(135deg, var(--color-brass), var(--color-brass-light))',
                      color: '#16110E',
                      fontWeight: 700,
                      fontSize: '13px',
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      cursor: isContactSubmitting || isContactBlocked ? 'not-allowed' : 'pointer',
                      opacity: isContactSubmitting || isContactBlocked ? 0.55 : 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                    }}
                  >
                    <Send size={15} />
                    <span>
                      {isContactBlocked
                        ? 'Restaurant Closed Today'
                        : isContactSubmitting
                        ? 'Sending Message...'
                        : 'Send Message'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          )}
            </div>

            {/* 2. Core Contact & Hours Card */}
            <div
              style={{
                padding: '36px 32px',
                borderRadius: '16px',
                backgroundColor: 'rgba(38, 31, 26, 0.75)',
                border: '1px solid rgba(184, 154, 100, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.35)',
              }}
            >
              <div>
                <span
                  style={{
                    display: 'block',
                    fontSize: '11px',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    color: 'var(--color-brass)',
                    marginBottom: '8px',
                  }}
                >
                  Direct Contact & Info
                </span>
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '30px',
                    fontWeight: 300,
                    color: 'var(--color-text-inverse)',
                    margin: 0,
                  }}
                >
                  Restaurant Desk
                </h3>
              </div>

              {/* Address */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                <MapPin size={20} color="var(--color-brass)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-inverse)', marginBottom: '4px' }}>
                    Address
                  </strong>
                  <p style={{ fontSize: '14px', lineHeight: 1.6, color: 'rgba(246, 239, 228, 0.8)', margin: '0 0 10px' }}>
                    {RESTAURANT.address.fullDisplay}
                  </p>
                  <a
                    href={RESTAURANT.platforms.googleMaps}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 600,
                      color: 'var(--color-brass)',
                      textDecoration: 'none',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                    }}
                  >
                    <Navigation size={13} />
                    <span>Get Directions on Map</span>
                  </a>
                </div>
              </div>

              {/* Operating Hours */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                <Clock size={20} color="var(--color-brass)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-inverse)', marginBottom: '4px' }}>
                    Operating Hours
                  </strong>
                  <span style={{ fontSize: '14px', color: 'rgba(246, 239, 228, 0.85)', display: 'block' }}>
                    Daily 11:00 AM to 11:00 PM (11:00 – 23:00)
                  </span>
                  <span style={{ fontSize: '12px', color: 'rgba(246, 239, 228, 0.5)' }}>
                    Lunch, Evening Snacks & Dinner Service
                  </span>
                </div>
              </div>

              {/* Quick Actions (Call & WhatsApp) */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '10px', borderTop: '1px solid rgba(184, 154, 100, 0.15)' }}>
                {RESTAURANT.phones.map((p, idx) => (
                  <a
                    key={p.e164}
                    href={`tel:${p.e164}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      padding: '12px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(184, 154, 100, 0.15)',
                      border: '1px solid rgba(184, 154, 100, 0.35)',
                      color: 'var(--color-brass)',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '13px',
                      fontWeight: 600,
                      textDecoration: 'none',
                    }}
                  >
                    <Phone size={16} />
                    <span>{idx === 0 ? `Call Table Manager (${p.display})` : `Alternate Desk (${p.display})`}</span>
                  </a>
                ))}

                <a
                  href={RESTAURANT.whatsapp.chatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(37, 211, 102, 0.12)',
                    border: '1px solid rgba(37, 211, 102, 0.35)',
                    color: '#4ADE80',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '13px',
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  <MessageSquare size={16} />
                  <span>Reserve via WhatsApp ({RESTAURANT.whatsapp.display})</span>
                </a>
              </div>
            </div>
          </div>

          {/* 3. Embedded Map & Partner Apps */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '36px',
              alignItems: 'stretch',
              marginBottom: '56px',
            }}
          >
            {/* Embedded Google Map */}
            <div
              style={{
                borderRadius: '16px',
                overflow: 'hidden',
                border: '1px solid rgba(184, 154, 100, 0.25)',
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.35)',
                minHeight: '340px',
              }}
            >
              <iframe
                title="Hestiia Restaurant Location Map"
                src={mapEmbedUrl}
                width="100%"
                height="100%"
                style={{
                  border: 0,
                  minHeight: '340px',
                  display: 'block',
                  filter: 'contrast(1.05) saturate(1.1)',
                }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Official Dining Platforms */}
            <div
              style={{
                padding: '32px',
                borderRadius: '16px',
                backgroundColor: 'rgba(38, 31, 26, 0.65)',
                border: '1px solid rgba(184, 154, 100, 0.2)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <span
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontSize: '11px',
                    fontWeight: 600,
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    color: 'var(--color-brass)',
                    display: 'block',
                    marginBottom: '8px',
                  }}
                >
                  Partner Portals
                </span>
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '26px',
                    color: 'var(--color-text-inverse)',
                    margin: '0 0 12px',
                    fontWeight: 300,
                  }}
                >
                  Book via Food & Dining Apps
                </h3>
                <p style={{ fontSize: '13px', color: 'rgba(246, 239, 228, 0.75)', lineHeight: 1.6, margin: 0 }}>
                  You can also view dining ratings, photos, and book table slots via our verified partner apps.
                </p>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                  gap: '10px',
                  marginTop: '20px',
                }}
              >
                <a
                  href={RESTAURANT.platforms.zomato}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(235, 53, 53, 0.12)',
                    border: '1px solid rgba(235, 53, 53, 0.35)',
                    color: 'var(--color-text-inverse)',
                    fontSize: '13px',
                    textDecoration: 'none',
                    fontWeight: 500,
                  }}
                >
                  <span>Zomato</span>
                  <ExternalLink size={12} color="var(--color-brass)" />
                </a>

                <a
                  href={RESTAURANT.platforms.swiggy}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(252, 128, 25, 0.12)',
                    border: '1px solid rgba(252, 128, 25, 0.35)',
                    color: 'var(--color-text-inverse)',
                    fontSize: '13px',
                    textDecoration: 'none',
                    fontWeight: 500,
                  }}
                >
                  <span>Swiggy Dineout</span>
                  <ExternalLink size={12} color="var(--color-brass)" />
                </a>

                <a
                  href={RESTAURANT.platforms.eazydiner}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(184, 154, 100, 0.15)',
                    border: '1px solid rgba(184, 154, 100, 0.35)',
                    color: 'var(--color-text-inverse)',
                    fontSize: '13px',
                    textDecoration: 'none',
                    fontWeight: 500,
                  }}
                >
                  <span>EazyDiner</span>
                  <ExternalLink size={12} color="var(--color-brass)" />
                </a>

                <a
                  href={RESTAURANT.platforms.district}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(184, 154, 100, 0.15)',
                    border: '1px solid rgba(184, 154, 100, 0.35)',
                    color: 'var(--color-text-inverse)',
                    fontSize: '13px',
                    textDecoration: 'none',
                    fontWeight: 500,
                  }}
                >
                  <span>District</span>
                  <ExternalLink size={12} color="var(--color-brass)" />
                </a>

                <a
                  href={RESTAURANT.platforms.justdial}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(184, 154, 100, 0.15)',
                    border: '1px solid rgba(184, 154, 100, 0.35)',
                    color: 'var(--color-text-inverse)',
                    fontSize: '13px',
                    textDecoration: 'none',
                    fontWeight: 500,
                  }}
                >
                  <span>Justdial</span>
                  <ExternalLink size={12} color="var(--color-brass)" />
                </a>

                {RESTAURANT.social.instagram && (
                  <a
                    href={RESTAURANT.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(225, 48, 108, 0.12)',
                      border: '1px solid rgba(225, 48, 108, 0.35)',
                      color: 'var(--color-text-inverse)',
                      fontSize: '13px',
                      textDecoration: 'none',
                      fontWeight: 500,
                    }}
                  >
                    <span>Instagram</span>
                    <InstagramIcon size={14} />
                  </a>
                )}

                {RESTAURANT.social.facebook && (
                  <a
                    href={RESTAURANT.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(24, 119, 242, 0.12)',
                      border: '1px solid rgba(24, 119, 242, 0.35)',
                      color: 'var(--color-text-inverse)',
                      fontSize: '13px',
                      textDecoration: 'none',
                      fontWeight: 500,
                    }}
                  >
                    <span>Facebook</span>
                    <FacebookIcon size={14} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA Band */}
      <PageClosingCta
        title="We Look Forward to Your"
        accentWord="Visit"
        subtitle="Experience pure vegetarian dining crafted with care in Shyam Nagar, Kanpur."
      />

      {/* Instant VIP Digital Dining Pass Modal (Rendered to Root Body) */}
      {isPassModalOpen && activePass && (
        <BookingPassModal
          confirmation={activePass}
          trackingToken={activeTrackingToken}
          onClose={() => setIsPassModalOpen(false)}
        />
      )}
    </>
  )
}
