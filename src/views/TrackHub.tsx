'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ShoppingBag, CalendarCheck, PartyPopper } from 'lucide-react'
import OrderSuccessView from './OrderSuccess'
import TrackBooking from './TrackBooking'
import TrackParty from './TrackParty'

type HubTab = 'orders' | 'bookings' | 'party'

function normalizeTab(raw?: string | null): HubTab {
  if (raw === 'bookings' || raw === 'party') return raw
  return 'orders'
}

export default function TrackHub() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<HubTab>(() => normalizeTab(searchParams?.get('tab')))

  useEffect(() => {
    setActiveTab(normalizeTab(searchParams?.get('tab')))
  }, [searchParams])

  const switchTab = (tab: HubTab) => {
    setActiveTab(tab)
    const nextUrl = tab === 'orders' ? '/track-order' : `/track-order?tab=${tab}`
    router.replace(nextUrl, { scroll: false })
  }

  const tabs: Array<{ id: HubTab; label: string; icon: React.ReactNode }> = [
    { id: 'orders', label: 'Food Orders', icon: <ShoppingBag size={15} /> },
    { id: 'bookings', label: 'Table Bookings', icon: <CalendarCheck size={15} /> },
    { id: 'party', label: 'Party Inquiries', icon: <PartyPopper size={15} /> },
  ]

  return (
    <div style={{ backgroundColor: '#16110E', minHeight: '75vh' }}>
      {/* Unified 3-in-1 Switcher Bar */}
      <div
        style={{
          padding: 'clamp(112px, 14vw, 132px) 16px 20px',
          backgroundColor: '#111715',
          borderBottom: '1px solid rgba(184, 154, 100, 0.2)',
        }}
      >
        <div style={{ maxWidth: '820px', margin: '0 auto', textAlign: 'center' }}>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(24px, 4.5vw, 38px)',
              color: '#F6EFE4',
              fontWeight: 400,
              margin: '0 0 8px',
            }}
          >
            Track <em style={{ fontStyle: 'italic', color: 'var(--color-brass-light)' }}>Orders, Bookings &amp; Events</em>
          </h1>
          <p style={{ fontSize: '13.5px', color: 'rgba(246, 239, 228, 0.7)', margin: '0 0 18px' }}>
            One place to check live status for your food orders, table reservations, and party inquiries.
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '6px',
              padding: '6px',
              borderRadius: '14px',
              backgroundColor: 'rgba(22, 17, 14, 0.85)',
              border: '1px solid rgba(184, 154, 100, 0.25)',
              maxWidth: '580px',
              margin: '0 auto',
            }}
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    fontSize: 'clamp(12px, 3vw, 13px)',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: 'none',
                    flex: '1 1 130px',
                    transition: 'all 0.2s ease',
                    backgroundColor: isActive ? 'var(--color-brass)' : 'transparent',
                    color: isActive ? '#16110E' : 'rgba(246, 239, 228, 0.8)',
                  }}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Active Tab Content */}
      {activeTab === 'orders' && <OrderSuccessView />}
      {activeTab === 'bookings' && <TrackBooking embedded />}
      {activeTab === 'party' && <TrackParty />}
    </div>
  )
}
