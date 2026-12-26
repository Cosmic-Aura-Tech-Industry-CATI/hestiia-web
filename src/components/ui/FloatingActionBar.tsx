'use client'

import { useState, useEffect } from 'react'
import { Phone, MessageSquare, Navigation, Calendar } from 'lucide-react'
import { RESTAURANT } from '../../content/restaurant'
import { smoothScroller } from '../../lib/lenis'
import { usePathname, useRouter } from 'next/navigation'

export default function FloatingActionBar() {
  const [isHeroIntersecting, setIsHeroIntersecting] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (pathname !== '/') return

    const heroEl = document.getElementById('home')
    if (!heroEl) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsHeroIntersecting(entry.isIntersecting)
      },
      { threshold: 0.1 }
    )

    observer.observe(heroEl)
    return () => observer.disconnect()
  }, [pathname])

  const isVisible = pathname !== '/' || !isHeroIntersecting

  const handleReserve = (e: React.MouseEvent) => {
    if (pathname === '/') {
      e.preventDefault()
      const el = document.getElementById('visit')
      if (el) {
        smoothScroller.scrollTo(el, { offset: -70 })
      }
    } else {
      e.preventDefault()
      router.push('/#visit')
    }
  }

  if (!isVisible) return null

  return (
    <aside
      className="floating-action-bar"
      aria-label="Quick restaurant actions"
      style={{
        position: 'fixed',
        bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
        left: '8px',
        right: '8px',
        zIndex: 90,
        boxSizing: 'border-box',
        transition: 'opacity 0.3s ease, transform 0.3s ease',
      }}
    >
      <div
        className="floating-action-bar__inner"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '2px',
          width: '100%',
          maxWidth: '480px',
          margin: '0 auto',
          padding: '5px 6px',
          boxSizing: 'border-box',
          overflow: 'hidden',
          backgroundColor: 'rgba(13, 20, 17, 0.96)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          borderRadius: '40px',
          border: '1px solid rgba(200, 169, 126, 0.3)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55)',
        }}
      >
        {/* Call */}
        <a
          href={`tel:${RESTAURANT.phone.e164}`}
          className="floating-btn"
          aria-label="Call Hestiia Restaurant"
          style={{
            flex: '1 1 0',
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            minHeight: '40px',
            padding: '6px 4px',
            color: 'var(--color-text-inverse)',
            fontSize: '11px',
            fontFamily: 'var(--font-sans)',
            fontWeight: 500,
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          <Phone size={13} color="var(--color-brass)" style={{ flexShrink: 0 }} />
          <span>Call</span>
        </a>

        <div style={{ width: '1px', height: '16px', flexShrink: 0, backgroundColor: 'rgba(184, 154, 100, 0.2)' }} />

        {/* WhatsApp */}
        <a
          href={RESTAURANT.whatsapp.chatUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="floating-btn"
          aria-label="Chat on WhatsApp"
          style={{
            flex: '1.25 1 0',
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            minHeight: '40px',
            padding: '6px 4px',
            color: 'var(--color-text-inverse)',
            fontSize: '11px',
            fontFamily: 'var(--font-sans)',
            fontWeight: 500,
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          <MessageSquare size={13} color="#25D366" style={{ flexShrink: 0 }} />
          <span>WhatsApp</span>
        </a>

        <div style={{ width: '1px', height: '16px', flexShrink: 0, backgroundColor: 'rgba(184, 154, 100, 0.2)' }} />

        {/* Directions */}
        <a
          href={RESTAURANT.platforms.googleMaps}
          target="_blank"
          rel="noopener noreferrer"
          className="floating-btn"
          aria-label="Get directions on Google Maps"
          style={{
            flex: '1.2 1 0',
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            minHeight: '40px',
            padding: '6px 4px',
            color: 'var(--color-text-inverse)',
            fontSize: '11px',
            fontFamily: 'var(--font-sans)',
            fontWeight: 500,
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          <Navigation size={13} color="var(--color-brass)" style={{ flexShrink: 0 }} />
          <span>Directions</span>
        </a>

        {/* Reserve */}
        <a
          href="/#visit"
          onClick={handleReserve}
          className="floating-btn-primary"
          aria-label="Reserve a Table"
          style={{
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px',
            minHeight: '40px',
            padding: '6px 12px',
            marginLeft: '4px',
            backgroundColor: 'var(--color-brass)',
            color: '#0D1411',
            borderRadius: '20px',
            fontSize: '11px',
            fontFamily: 'var(--font-sans)',
            fontWeight: 700,
            textDecoration: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          <Calendar size={12} style={{ flexShrink: 0 }} />
          <span>Reserve</span>
        </a>
      </div>
    </aside>
  )
}
