'use client'

import { useState, useEffect, useRef } from 'react'

interface AutoHideActionBarProps {
  children: React.ReactNode
}

export default function AutoHideActionBar({ children }: AutoHideActionBarProps) {
  const [isHidden, setIsHidden] = useState(false)
  const lastScrollYRef = useRef(0)

  useEffect(() => {
    let rafId: number | null = null
    const updateVisibility = () => {
      rafId = null
      const currentScrollY = window.scrollY
      const delta = currentScrollY - lastScrollYRef.current

      if (currentScrollY <= 80) {
        setIsHidden((prev) => (prev ? false : prev))
      } else if (delta > 12) {
        setIsHidden((prev) => (prev ? prev : true))
      } else if (delta < -8) {
        setIsHidden((prev) => (prev ? false : prev))
      }

      lastScrollYRef.current = currentScrollY
    }

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateVisibility)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 90,
        transform: isHidden ? 'translateY(130%)' : 'translateY(0%)',
        transition: 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
        pointerEvents: isHidden ? 'none' : 'auto',
      }}
    >
      {children}
    </div>
  )
}
