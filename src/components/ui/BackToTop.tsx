'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronUp } from 'lucide-react'
import { smoothScroller } from '../../lib/lenis'

const RADIUS = 18
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const progressCircleRef = useRef<SVGCircleElement>(null)
  const maxScrollRef = useRef(0)
  const visibleRef = useRef(false)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    const updateMetrics = () => {
      setIsMobile(window.innerWidth < 1024)
      maxScrollRef.current = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
    }
    updateMetrics()
    window.addEventListener('resize', updateMetrics, { passive: true })
    return () => window.removeEventListener('resize', updateMetrics)
  }, [])

  useEffect(() => {
    const updateScrollUI = () => {
      rafRef.current = null
      const scrollY = window.scrollY
      const nextVisible = scrollY > 600
      if (visibleRef.current !== nextVisible) {
        visibleRef.current = nextVisible
        setIsVisible(nextVisible)
      }

      const maxScroll = maxScrollRef.current || Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      if (progressCircleRef.current && maxScroll > 0) {
        const progress = Math.min(1, Math.max(0, scrollY / maxScroll))
        progressCircleRef.current.style.strokeDashoffset = String(CIRCUMFERENCE - progress * CIRCUMFERENCE)
      }
    }

    const handleScroll = () => {
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(updateScrollUI)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    updateScrollUI()
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  const scrollToTop = () => {
    try {
      smoothScroller.scrollTo(0, { duration: 0.8 })
    } catch {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          initial={{ opacity: 0, scale: 0.8, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Scroll back to top of page"
          style={{
            position: 'fixed',
            bottom: isMobile ? '82px' : '28px',
            right: isMobile ? '16px' : '28px',
            zIndex: 89,
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            backgroundColor: 'rgba(31, 26, 22, 0.96)',
            border: '1px solid rgba(184, 154, 100, 0.35)',
            boxShadow: '0 6px 18px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-brass, #B89A64)',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          {/* Progress Ring */}
          <svg
            viewBox="0 0 44 44"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              transform: 'rotate(-90deg)',
              pointerEvents: 'none',
            }}
          >
            <circle
              cx="22"
              cy="22"
              r={RADIUS}
              fill="none"
              stroke="rgba(184, 154, 100, 0.15)"
              strokeWidth="2.5"
            />
            <circle
              ref={progressCircleRef}
              cx="22"
              cy="22"
              r={RADIUS}
              fill="none"
              stroke="var(--color-brass, #B89A64)"
              strokeWidth="2.5"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE}
              strokeLinecap="round"
            />
          </svg>

          <ChevronUp size={18} strokeWidth={2.2} />
        </motion.button>
      )}
    </AnimatePresence>
  )
}
