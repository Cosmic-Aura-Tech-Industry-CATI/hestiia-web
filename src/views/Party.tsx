'use client'

import { useEffect, useId, useState } from 'react'
import { Users, Phone, Calendar, MessageSquare, Sparkles, CheckCircle2, AlertCircle, Send, Check, UtensilsCrossed, Droplets, Sun, Building2 } from 'lucide-react'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import { RESTAURANT } from '../content/restaurant'
import { partyService } from '../services/party.service'
import { saveRecentPartyInquiry } from '../utils/recentPartyInquiries'
import { uploadService } from '../services/upload.service'
import { useRestaurant } from '../context/RestaurantContext'
import { ImageUploadDropzone } from '../components/ui/ImageUploadDropzone'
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
import { EVENT_MENU_PACKAGES, formatPackageBudgetLabel, type EventMenuPackage, type EventPackageId } from '../data/eventPackages'
import type { CreatePartyInquiryDto, PartyInquiryResponse } from '../types/api'
import './party-form.css'

const PACKAGE_TAG_REGEX = /^\[Selected Package:[^\]]*\]\s*/

interface PartyFormState {
  customerName: string
  phone: string
  email: string
  eventType: PartyEventTypeValue
  preferredDate: string
  guestCount: number
  budgetRange: string
  specialRequirements: string
}

const getInitialPartyForm = (): PartyFormState => ({
  customerName: '',
  phone: '',
  email: '',
  eventType: 'birthday',
  preferredDate: '',
  guestCount: PARTY_RULES.minGuests,
  budgetRange: '₹5,000 – ₹15,000',
  specialRequirements: '',
})

export default function Party() {
  const {
    isClosedToday,
    scheduledClosureDate,
    scheduledClosureReason,
    closureBannerMessage,
    isDateClosed,
  } = useRestaurant()

  const [formData, setFormData] = useState<PartyFormState>(getInitialPartyForm)
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [todayIso, setTodayIso] = useState('')
  const [selectedPackageId, setSelectedPackageId] = useState<EventPackageId | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedInquiry, setSubmittedInquiry] = useState<PartyInquiryResponse | null>(null)
  const [submittedMeta, setSubmittedMeta] = useState<{ eventLabel: string; startLabel: string; endLabel: string } | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [startError, setStartError] = useState<string | undefined>(undefined)
  const [endError, setEndError] = useState<string | undefined>(undefined)
  const [kittyNoticeMsg, setKittyNoticeMsg] = useState<string | null>(null)
  const [referenceFile, setReferenceFile] = useState<File | null>(null)
  const [isUploadingFile, setIsUploadingFile] = useState(false)

  const eventTypeLabelId = useId()
  const guestLabelId = useId()

  useEffect(() => {
    const now = new Date()
    setTodayIso(
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    )
  }, [])

  const selectedPackage = EVENT_MENU_PACKAGES.find((pkg) => pkg.id === selectedPackageId) || null

  const handleEventTypeChange = (nextType: PartyEventTypeValue) => {
    setFormData((prev) => ({ ...prev, eventType: nextType }))
    setKittyNoticeMsg(null)
    setStartError(undefined)
    setEndError(undefined)

    if (nextType === 'kitty_party' && (startTime || endTime)) {
      const winStart = timeToMinutes(PARTY_RULES.kittyPartyDayWindow.start)
      const winEnd = timeToMinutes(PARTY_RULES.kittyPartyDayWindow.end)
      const sMin = startTime ? timeToMinutes(startTime) : -1
      const eMin = endTime ? timeToMinutes(endTime) : -1
      const invalidStart = startTime && (sMin < winStart || sMin > winEnd)
      const invalidEnd = endTime && (eMin < winStart || eMin > winEnd)
      if (invalidStart || invalidEnd) {
        setStartTime('')
        setEndTime('')
        setKittyNoticeMsg(
          `Selected times were reset because kitty parties are available from ${formatTime12h(PARTY_RULES.kittyPartyDayWindow.start)} to ${formatTime12h(PARTY_RULES.kittyPartyDayWindow.end)} only.`
        )
      }
    }
  }

  const handleStartTimeChange = (nextStart: string) => {
    setStartTime(nextStart)
    setStartError(undefined)
    setEndError(undefined)
    setKittyNoticeMsg(null)

    if (endTime) {
      const sMin = timeToMinutes(nextStart)
      const eMin = timeToMinutes(endTime)
      const winEnd = timeToMinutes(
        formData.eventType === 'kitty_party'
          ? PARTY_RULES.kittyPartyDayWindow.end
          : PARTY_RULES.closingTime
      )
      if (eMin <= sMin || eMin - sMin > PARTY_RULES.maxPartyHours * 60 || eMin > winEnd) {
        setEndTime('')
      }
    }
  }

  const handleSelectPackage = (pkg: EventMenuPackage | null, shouldScroll = true) => {
    if (!pkg || pkg.id === selectedPackageId) {
      setSelectedPackageId(null)
      setFormData((prev) => ({
        ...prev,
        budgetRange: '₹5,000 – ₹15,000',
        specialRequirements: (prev.specialRequirements || '').replace(PACKAGE_TAG_REGEX, ''),
      }))
      return
    }

    setSelectedPackageId(pkg.id)
    setFormData((prev) => {
      const cleanedNotes = (prev.specialRequirements || '').replace(PACKAGE_TAG_REGEX, '').trim()
      const packageTag = `[Selected Package: ${pkg.name} — ₹${pkg.pricePerGuest}/- (${pkg.gstNote}) Full Restaurant Booking]`
      return {
        ...prev,
        eventType: 'family_gathering',
        budgetRange: formatPackageBudgetLabel(pkg),
        specialRequirements: cleanedNotes ? `${packageTag} ${cleanedNotes}` : packageTag,
      }
    })

    if (shouldScroll && typeof document !== 'undefined') {
      document.getElementById('party-inquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const resetForm = () => {
    setFormData(getInitialPartyForm())
    setStartTime('')
    setEndTime('')
    setSelectedPackageId(null)
    setErrorMsg(null)
    setStartError(undefined)
    setEndError(undefined)
    setKittyNoticeMsg(null)
    setSubmittedInquiry(null)
    setSubmittedMeta(null)
  }

  const selectedDateClosed = isDateClosed(formData.preferredDate)
  const isPartyBlocked = selectedDateClosed
  const partyBlockReason = selectedDateClosed
    ? `Restaurant is closed on ${scheduledClosureDate}${
        scheduledClosureReason ? ` (${scheduledClosureReason})` : ''
      }. Please pick another date.`
    : ''

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setStartError(undefined)
    setEndError(undefined)

    if (isPartyBlocked) {
      setErrorMsg(partyBlockReason)
      return
    }

    if (!formData.customerName.trim() || !formData.phone.trim()) {
      setErrorMsg('Please enter your full name and contact number.')
      return
    }
    if (!formData.preferredDate) {
      setErrorMsg('Please select a preferred date for your event.')
      return
    }

    const timingCheck = validatePartyTiming({
      eventType: formData.eventType,
      startTime,
      endTime,
    })
    if (!timingCheck.valid) {
      setStartError(timingCheck.startError)
      setEndError(timingCheck.endError)
      if (timingCheck.kittyError) {
        setErrorMsg(timingCheck.kittyError)
      }
      return
    }

    try {
      setIsSubmitting(true)

      let finalRequirements = buildPartySpecialRequirements({
        eventType: formData.eventType,
        startTime,
        endTime,
        guestCount: formData.guestCount,
        rawNotes: formData.specialRequirements || '',
      })

      // If user attached reference image, upload to Cloudinary/local first
      if (referenceFile) {
        setIsUploadingFile(true)
        try {
          const uploadRes = await uploadService.uploadImage(referenceFile, {
            folder: 'hestiia_restaurant/party_inquiries',
            caption: `Party inquiry reference for ${formData.customerName}`,
          })
          if (uploadRes?.url) {
            finalRequirements = finalRequirements
              ? `${finalRequirements}\n[Reference Layout/Photo: ${uploadRes.url}]`
              : `[Reference Layout/Photo: ${uploadRes.url}]`
          }
        } catch {
          // If upload fails, continue submission with notes
        } finally {
          setIsUploadingFile(false)
        }
      }

      const eventOption = getEventTypeOption(formData.eventType)
      const payload: CreatePartyInquiryDto = {
        customerName: formData.customerName,
        phone: formData.phone,
        email: formData.email,
        eventType: eventOption.apiEventType,
        preferredDate: formData.preferredDate,
        guestCount: formData.guestCount,
        budgetRange: formData.budgetRange,
        specialRequirements: finalRequirements,
      }

      const res = await partyService.createInquiry(payload)
      if (res.success && res.inquiry) {
        setSubmittedMeta({
          eventLabel: eventOption.label,
          startLabel: formatTime12h(startTime),
          endLabel: formatTime12h(endTime),
        })
        setSubmittedInquiry(res.inquiry)
        saveRecentPartyInquiry({
          id: res.inquiry.id,
          eventType: res.inquiry.eventType,
          preferredDate: res.inquiry.preferredDate,
          guestCount: res.inquiry.guestCount,
          createdAt: res.inquiry.createdAt || new Date().toISOString(),
        })
      } else {
        setErrorMsg(res.message || 'Unable to register inquiry. Please contact our desk directly.')
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Network error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <PageHero
        title="Parties & Private"
        accentWord="Celebrations"
        intro="Dedicated pure vegetarian gathering spaces, customized multi-course menus, and attentive hospitality in Shyam Nagar."
        currentPage="Parties & Enquiries"
      />

      <section style={{ padding: '64px 0 80px', backgroundColor: '#16110E' }}>
        <div className="container" style={{ maxWidth: '1120px', margin: '0 auto 56px', padding: '0 20px' }}>
          <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 36px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <UtensilsCrossed size={16} color="var(--color-brass)" />
              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '11px',
                  fontWeight: 600,
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  color: 'var(--color-brass)',
                }}
              >
                Full Restaurant Booking
              </span>
            </div>

            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(28px, 3.8vw, 40px)',
                fontWeight: 300,
                color: 'var(--color-text-inverse)',
                margin: '0 0 12px',
              }}
            >
              Event Menu <em style={{ fontStyle: 'italic', color: 'var(--color-brass-light)' }}>Packages</em>
            </h2>

            <p style={{ color: 'rgba(246, 239, 228, 0.76)', lineHeight: 1.65, margin: 0, fontSize: '14px' }}>
              Reserve the entire Hestiia restaurant exclusively for your family celebration, engagement, or corporate dinner with curated all-vegetarian buffet spreads.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '22px',
              alignItems: 'stretch',
            }}
          >
            {EVENT_MENU_PACKAGES.map((pkg) => {
              const isSelected = selectedPackageId === pkg.id
              return (
                <div
                  key={pkg.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    backgroundColor: isSelected ? 'rgba(184, 154, 100, 0.12)' : 'rgba(14, 22, 18, 0.85)',
                    borderRadius: '16px',
                    border: isSelected
                      ? '2px solid var(--color-brass)'
                      : pkg.highlighted
                      ? '1px solid rgba(200, 169, 126, 0.55)'
                      : '1px solid rgba(184, 154, 100, 0.25)',
                    padding: '26px 22px',
                    boxShadow: pkg.highlighted ? '0 18px 42px rgba(0, 0, 0, 0.45)' : '0 12px 30px rgba(0, 0, 0, 0.3)',
                    position: 'relative',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: 'var(--color-brass-light)',
                      }}
                    >
                      Full Restaurant Menu
                    </span>
                    {pkg.badge && (
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 700,
                          letterSpacing: '0.08em',
                          textTransform: 'uppercase',
                          padding: '4px 10px',
                          borderRadius: '999px',
                          backgroundColor: pkg.highlighted ? 'var(--color-brass)' : 'rgba(184, 154, 100, 0.18)',
                          color: pkg.highlighted ? '#16110E' : 'var(--color-brass-light)',
                        }}
                      >
                        {pkg.badge}
                      </span>
                    )}
                  </div>

                  <h3
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '23px',
                      fontWeight: 400,
                      color: '#F7F4EE',
                      margin: '0 0 6px',
                    }}
                  >
                    {pkg.name}
                  </h3>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '8px' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '32px',
                        fontWeight: 600,
                        color: 'var(--color-brass-light)',
                      }}
                    >
                      ₹{pkg.pricePerGuest}/-
                    </span>
                    <span style={{ fontSize: '12px', color: 'rgba(246, 239, 228, 0.72)' }}>
                      {pkg.gstNote} · per guest
                    </span>
                  </div>

                  <p style={{ fontSize: '12.5px', color: 'rgba(246, 239, 228, 0.7)', lineHeight: 1.5, margin: '0 0 18px' }}>
                    {pkg.tagline}
                  </p>

                  <div style={{ borderTop: '1px solid rgba(184, 154, 100, 0.2)', paddingTop: '16px', flex: 1 }}>
                    {pkg.courses.map((course) => (
                      <div key={course.label} style={{ marginBottom: '14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <span
                            style={{
                              fontSize: '11.5px',
                              fontWeight: 700,
                              letterSpacing: '0.08em',
                              textTransform: 'uppercase',
                              color: 'var(--color-brass)',
                            }}
                          >
                            {course.label}
                          </span>
                          {course.rule && (
                            <span
                              style={{
                                fontSize: '10.5px',
                                color: 'rgba(246, 239, 228, 0.7)',
                                backgroundColor: 'rgba(184, 154, 100, 0.12)',
                                padding: '2px 8px',
                                borderRadius: '999px',
                              }}
                            >
                              {course.rule}
                            </span>
                          )}
                        </div>
                        <ul style={{ margin: 0, paddingLeft: '16px', listStyleType: 'disc' }}>
                          {course.items.map((item) => (
                            <li
                              key={item}
                              style={{
                                fontSize: '12.5px',
                                color: 'rgba(246, 239, 228, 0.84)',
                                lineHeight: 1.5,
                                marginBottom: '2px',
                              }}
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '12px',
                      color: 'rgba(246, 239, 228, 0.75)',
                      borderTop: '1px solid rgba(184, 154, 100, 0.16)',
                      paddingTop: '12px',
                      marginBottom: '16px',
                    }}
                  >
                    <Droplets size={14} color="var(--color-brass)" />
                    <span>Includes: {pkg.includes}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectPackage(pkg)}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: '8px',
                      backgroundColor: isSelected || pkg.highlighted ? 'var(--color-brass)' : 'transparent',
                      border: '1px solid var(--color-brass)',
                      color: isSelected || pkg.highlighted ? '#16110E' : 'var(--color-brass-light)',
                      fontSize: '12px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                    }}
                  >
                    {isSelected ? <Check size={15} /> : <Sparkles size={14} />}
                    <span>{isSelected ? `Selected (₹${pkg.pricePerGuest}/guest)` : `Select ₹${pkg.pricePerGuest} Package & Book`}</span>
                  </button>
                </div>
              )
            })}
          </div>

          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '12.5px', color: 'rgba(246, 239, 228, 0.7)' }}>
            Direct Banquet Desk:{' '}
            {RESTAURANT.phones.map((p, idx) => (
              <span key={p.e164}>
                {idx > 0 && ' • '}
                <a href={`tel:${p.e164}`} style={{ color: 'var(--color-brass-light)', textDecoration: 'none', fontWeight: 600 }}>
                  {p.display}
                </a>
              </span>
            ))}
          </div>
        </div>

        <div id="party-inquiry-form" className="container" style={{ maxWidth: '880px', margin: '0 auto', padding: '0 20px' }}>
          <div
            style={{
              backgroundColor: 'rgba(38, 31, 26, 0.8)',
              borderRadius: '16px',
              border: '1px solid rgba(184, 154, 100, 0.25)',
              padding: 'clamp(28px, 4vw, 44px)',
              boxShadow: '0 20px 48px rgba(0, 0, 0, 0.4)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Sparkles size={18} color="var(--color-brass)" />
              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '11px',
                  fontWeight: 600,
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  color: 'var(--color-brass)',
                }}
              >
                Celebration Arrangements
              </span>
            </div>

            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(26px, 3.5vw, 36px)',
                fontWeight: 300,
                color: 'var(--color-text-inverse)',
                margin: '0 0 16px',
              }}
            >
              Celebrate Life’s Milestones at <em style={{ fontStyle: 'italic', color: 'var(--color-brass-light)' }}>Hestiia</em>
            </h2>

            <p style={{ color: 'rgba(246, 239, 228, 0.78)', lineHeight: 1.7, margin: '0 0 28px', fontSize: '14px' }}>
              From intimate birthday gatherings and kitty parties to multi-course family anniversary banquets, our kitchen prepares authentic pure vegetarian spreads tailored to your group size and taste preferences.
            </p>

            {submittedInquiry ? (
              <div
                style={{
                  backgroundColor: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                  borderRadius: '14px',
                  padding: '32px 24px',
                  textAlign: 'center',
                  marginBottom: '28px',
                }}
              >
                <CheckCircle2 size={44} color="#10B981" style={{ margin: '0 auto 14px' }} />
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', color: '#F7F4EE', margin: '0 0 6px', fontWeight: 400 }}>
                  Celebration Inquiry Registered!
                </h3>
                {submittedInquiry.id && (
                  <div
                    style={{
                      display: 'inline-block',
                      fontSize: '11px',
                      fontFamily: 'var(--font-sans)',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: 'var(--color-brass)',
                      backgroundColor: 'rgba(200, 169, 126, 0.12)',
                      border: '1px solid rgba(200, 169, 126, 0.3)',
                      padding: '4px 12px',
                      borderRadius: '20px',
                      marginBottom: '14px',
                    }}
                  >
                    Inquiry Ref #{submittedInquiry.id.slice(-8)}
                  </div>
                )}
                <p style={{ fontSize: '14px', color: 'rgba(247, 244, 238, 0.85)', margin: '0 0 22px', lineHeight: 1.6, maxWidth: '520px', marginLeft: 'auto', marginRight: 'auto' }}>
                  Thank you, <strong>{submittedInquiry.customerName}</strong>. Your {submittedMeta?.eventLabel || 'celebration'} request for{' '}
                  <strong>{submittedInquiry.guestCount} Guests</strong> on{' '}
                  <strong>
                    {submittedInquiry.preferredDate || 'your selected date'}
                    {submittedMeta ? `, ${submittedMeta.startLabel} to ${submittedMeta.endLabel}` : ''}
                  </strong>{' '}
                  has been sent to our banquet manager. We will contact you at{' '}
                  <strong>{submittedInquiry.phone}</strong>.
                </p>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <a
                    href={`${RESTAURANT.whatsapp.chatUrl}?text=${encodeURIComponent(
                      `Hello Hestiia Banquet Team, I have submitted a celebration inquiry (#${submittedInquiry.id || 'Web'}) for ${submittedInquiry.customerName} (${submittedMeta?.eventLabel || submittedInquiry.eventType}, ${submittedInquiry.guestCount} guests, on ${submittedInquiry.preferredDate}${submittedMeta ? `, ${submittedMeta.startLabel} to ${submittedMeta.endLabel}` : ''}${submittedInquiry.budgetRange ? `, Package/Budget: ${submittedInquiry.budgetRange}` : ''}). Please confirm availability.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: '#25D366',
                      color: '#000',
                      padding: '10px 20px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 700,
                      textDecoration: 'none',
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                      boxShadow: '0 4px 14px rgba(37, 211, 102, 0.35)',
                    }}
                  >
                    <MessageSquare size={16} />
                    <span>Confirm via WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={resetForm}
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
                      letterSpacing: '0.04em',
                    }}
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} style={{ marginBottom: '32px' }}>
                {isPartyBlocked && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: 'rgba(239, 68, 68, 0.15)',
                      border: '1px solid rgba(239, 68, 68, 0.45)',
                      padding: '12px 14px',
                      borderRadius: '8px',
                      color: '#FCA5A5',
                      fontSize: '13px',
                      marginBottom: '16px',
                    }}
                  >
                    <AlertCircle size={16} style={{ flexShrink: 0 }} />
                    <span>{partyBlockReason}</span>
                  </div>
                )}

                {errorMsg && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      backgroundColor: 'rgba(239, 68, 68, 0.15)',
                      border: '1px solid rgba(239, 68, 68, 0.35)',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      color: '#F87171',
                      fontSize: '13px',
                      marginBottom: '16px',
                    }}
                  >
                    <AlertCircle size={16} />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div style={{ marginBottom: '18px', padding: '14px', borderRadius: '10px', backgroundColor: '#0E1612', border: '1px solid rgba(184, 154, 100, 0.25)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                    <span style={{ fontSize: '12px', color: 'rgba(246, 239, 228, 0.8)', fontWeight: 600 }}>
                      Event Menu Package (Full Restaurant Booking)
                    </span>
                    {selectedPackage && (
                      <span style={{ fontSize: '12px', color: 'var(--color-brass-light)', fontWeight: 700 }}>
                        Est. Total: ₹{(selectedPackage.pricePerGuest * (formData.guestCount || 0)).toLocaleString('en-IN')} ({selectedPackage.gstNote})
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {EVENT_MENU_PACKAGES.map((pkg) => {
                      const active = selectedPackageId === pkg.id
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleSelectPackage(pkg, false)}
                          style={{
                            padding: '7px 12px',
                            borderRadius: '999px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            border: active ? '1px solid var(--color-brass)' : '1px solid rgba(184, 154, 100, 0.3)',
                            backgroundColor: active ? 'var(--color-brass)' : 'transparent',
                            color: active ? '#16110E' : '#F6EFE4',
                          }}
                        >
                          ₹{pkg.pricePerGuest}/- {pkg.name.replace(' Event Menu', '')}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="party-form-grid-2">
                  <div className="party-field">
                    <label htmlFor="party-name" className="party-label">
                      Host / Organizer Name <span className="party-label-req">*</span>
                    </label>
                    <input
                      id="party-name"
                      type="text"
                      required
                      placeholder="e.g. Priya Sharma"
                      value={formData.customerName}
                      onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                      className="party-input"
                    />
                  </div>

                  <div className="party-field">
                    <label htmlFor="party-phone" className="party-label">
                      Contact Phone <span className="party-label-req">*</span>
                    </label>
                    <input
                      id="party-phone"
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="party-input"
                    />
                  </div>
                </div>

                <div className="party-form-grid-3">
                  <div className="party-field">
                    <label id={eventTypeLabelId} className="party-label">
                      Occasion / Event Type
                    </label>
                    <ThemedSelect
                      labelId={eventTypeLabelId}
                      sheetTitle="Occasion / Event Type"
                      value={formData.eventType}
                      options={EVENT_TYPE_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
                      onChange={(val) => handleEventTypeChange(val as PartyEventTypeValue)}
                    />
                  </div>

                  <div className="party-field">
                    <label id={guestLabelId} className="party-label">
                      Estimated Guests
                    </label>
                    <GuestStepper
                      labelId={guestLabelId}
                      value={formData.guestCount}
                      onChange={(next) => setFormData((prev) => ({ ...prev, guestCount: next }))}
                    />
                  </div>

                  <div className="party-field">
                    <label htmlFor="party-date" className="party-label">
                      Preferred Date <span className="party-label-req">*</span>
                    </label>
                    <input
                      id="party-date"
                      type="date"
                      required
                      min={todayIso || undefined}
                      value={formData.preferredDate}
                      onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                      className="party-input party-date-input"
                    />
                  </div>
                </div>

                {formData.eventType === 'kitty_party' && (
                  <div className="party-notice" role="note">
                    <div className="party-notice-main">
                      <Sun size={18} className="party-notice-icon" aria-hidden="true" />
                      <div>
                        Kitty parties are available during the day only (
                        {formatTime12h(PARTY_RULES.kittyPartyDayWindow.start)} to{' '}
                        {formatTime12h(PARTY_RULES.kittyPartyDayWindow.end)}). They are not allowed at night.
                        {kittyNoticeMsg && (
                          <div className="party-field-error" role="alert">
                            {kittyNoticeMsg}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {formData.eventType !== 'kitty_party' && (
                  <div
                    className={`party-notice${formData.guestCount >= PARTY_RULES.fullRestaurantFromGuests ? ' party-notice--active' : ''}`}
                    aria-live="polite"
                  >
                    <div className="party-notice-main">
                      <Building2 size={18} className="party-notice-icon" aria-hidden="true" />
                      <span>
                        Parties of {PARTY_RULES.fullRestaurantFromGuests} or more guests book the full restaurant.
                      </span>
                    </div>
                    {formData.guestCount >= PARTY_RULES.fullRestaurantFromGuests && (
                      <span className="party-notice-pill">
                        <Check size={12} aria-hidden="true" />
                        Full restaurant
                      </span>
                    )}
                  </div>
                )}

                <TimeRangeFields
                  eventType={formData.eventType}
                  preferredDate={formData.preferredDate}
                  startTime={startTime}
                  endTime={endTime}
                  onStartTimeChange={handleStartTimeChange}
                  onEndTimeChange={(val) => {
                    setEndTime(val)
                    setEndError(undefined)
                    setKittyNoticeMsg(null)
                  }}
                  startError={startError}
                  endError={endError}
                />

                <div style={{ marginBottom: '20px' }}>
                  <label htmlFor="party-notes" className="party-label">
                    Special Menu Preferences or Notes <span className="party-label-opt">(Optional)</span>
                  </label>
                  <textarea
                    id="party-notes"
                    rows={3}
                    placeholder="e.g. Need customized paneer dishes, specific dessert counter, sound setup..."
                    value={formData.specialRequirements}
                    onChange={(e) => setFormData({ ...formData, specialRequirements: e.target.value })}
                    className="party-textarea"
                  />
                </div>

                {/* Optional Reference Image Dropzone */}
                <ImageUploadDropzone
                  compact={true}
                  label="Attach Decor / Theme / Floorplan Reference (Optional)"
                  helperText="JPEG, PNG, WEBP up to 5 MB"
                  onFileSelected={(file) => setReferenceFile(file)}
                  isUploading={isUploadingFile}
                />

                <button
                  type="submit"
                  disabled={isSubmitting || isPartyBlocked}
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
                    letterSpacing: '0.06em',
                    cursor: isSubmitting || isPartyBlocked ? 'not-allowed' : 'pointer',
                    opacity: isSubmitting || isPartyBlocked ? 0.55 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  <Send size={15} />
                  <span>
                    {selectedDateClosed
                      ? 'Selected Date Closed'
                      : isSubmitting
                      ? 'Submitting Inquiry...'
                      : 'Submit Party & Banquet Inquiry'}
                  </span>
                </button>
              </form>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '20px',
                marginBottom: '28px',
                padding: '20px',
                borderRadius: '10px',
                backgroundColor: 'rgba(26, 20, 16, 0.6)',
                border: '1px solid rgba(184, 154, 100, 0.15)',
              }}
            >
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <Users size={22} color="var(--color-brass)" />
                <div>
                  <strong style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-inverse)' }}>
                    Group Enquiries
                  </strong>
                  <span style={{ fontSize: '12px', color: 'rgba(246, 239, 228, 0.65)' }}>
                    {PARTY_RULES.minGuests} to {PARTY_RULES.maxGuests} Guests
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <Calendar size={22} color="var(--color-brass)" />
                <div>
                  <strong style={{ display: 'block', fontSize: '13px', color: 'var(--color-text-inverse)' }}>
                    Kitchen Hours
                  </strong>
                  <span style={{ fontSize: '12px', color: 'rgba(246, 239, 228, 0.65)' }}>{RESTAURANT.hours.displayText}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
              {RESTAURANT.phones.map((p, idx) => (
                <a
                  key={p.e164}
                  href={`tel:${p.e164}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 22px',
                    backgroundColor: idx === 0 ? 'var(--color-brass)' : 'transparent',
                    color: idx === 0 ? '#0D1411' : 'var(--color-brass-light)',
                    border: idx === 0 ? 'none' : '1px solid rgba(200, 169, 126, 0.45)',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    textDecoration: 'none',
                  }}
                >
                  <Phone size={15} />
                  <span>Call {p.display}</span>
                </a>
              ))}

              <a
                href={RESTAURANT.whatsapp.chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 20px',
                  backgroundColor: 'rgba(37, 211, 102, 0.15)',
                  border: '1px solid rgba(37, 211, 102, 0.35)',
                  color: '#4ADE80',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                <MessageSquare size={15} />
                <span>Enquire via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <PageClosingCta
        title="Plan Your Celebration with"
        accentWord="Us"
        subtitle="Speak directly with our banquet manager to customize your pure vegetarian gathering in Shyam Nagar."
      />
    </>
  )
}
