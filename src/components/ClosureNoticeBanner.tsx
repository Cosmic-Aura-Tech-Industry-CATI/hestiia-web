'use client'

import { useState, useEffect } from 'react'
import { CalendarOff, AlertTriangle, X } from 'lucide-react'
import { useRestaurant } from '../context/RestaurantContext'

export default function ClosureNoticeBanner() {
  const {
    isClosedToday,
    isScheduledClosureActive,
    scheduledClosureDate,
    scheduledClosureReason,
  } = useRestaurant()

  const [dismissedKey, setDismissedKey] = useState<string | null>(null)
  const currentKey = `${isClosedToday ? 'today' : 'future'}_${scheduledClosureDate}_${scheduledClosureReason}`

  useEffect(() => {
    setDismissedKey(null)
  }, [currentKey])

  if ((!isClosedToday && !isScheduledClosureActive) || dismissedKey === currentKey) {
    return null
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      style={{
        position: 'fixed',
        top: 'calc(var(--header-height, 76px) + 12px)',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 95,
        width: 'min(94vw, 680px)',
        borderRadius: '14px',
        padding: '14px 18px',
        backgroundColor: isClosedToday ? 'rgba(69, 10, 10, 0.96)' : 'rgba(69, 26, 3, 0.95)',
        border: isClosedToday
          ? '1px solid rgba(248, 113, 113, 0.6)'
          : '1px solid rgba(251, 191, 36, 0.5)',
        boxShadow: '0 18px 44px rgba(0, 0, 0, 0.55)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        color: '#F6EFE4',
      }}
    >
      <div
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '10px',
          backgroundColor: isClosedToday ? 'rgba(239, 68, 68, 0.22)' : 'rgba(245, 158, 11, 0.22)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: '1px',
        }}
      >
        {isClosedToday ? (
          <CalendarOff size={18} color="#FCA5A5" />
        ) : (
          <AlertTriangle size={18} color="#FCD34D" />
        )}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: '14px',
            fontWeight: 700,
            color: isClosedToday ? '#FECACA' : '#FDE68A',
            letterSpacing: '0.01em',
          }}
        >
          {isClosedToday
            ? 'Today the restaurant is closed'
            : `Restaurant closed on ${scheduledClosureDate}`}
        </div>
        <p
          style={{
            margin: '3px 0 0',
            fontSize: '12.5px',
            lineHeight: 1.45,
            color: 'rgba(246, 239, 228, 0.88)',
          }}
        >
          {isClosedToday
            ? `Online orders, table reservations, and event inquiries are temporarily closed today${
                scheduledClosureReason ? ` (${scheduledClosureReason})` : ''
              }.`
            : `Online orders and bookings for ${scheduledClosureDate} will not be accepted${
                scheduledClosureReason ? ` (${scheduledClosureReason})` : ''
              }.`}
        </p>
      </div>

      <button
        type="button"
        onClick={() => setDismissedKey(currentKey)}
        aria-label="Dismiss closure notice"
        style={{
          background: 'transparent',
          border: 'none',
          color: 'rgba(246, 239, 228, 0.7)',
          cursor: 'pointer',
          padding: '4px',
          borderRadius: '6px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <X size={16} />
      </button>
    </div>
  )
}
