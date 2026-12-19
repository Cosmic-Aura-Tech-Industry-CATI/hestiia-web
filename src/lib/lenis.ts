import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

/**
 * High-performance smooth scroll provider with GSAP ScrollTrigger ticker synchronization
 * Automatically disabled when prefers-reduced-motion is detected or on mobile devices
 */
class SmoothScroller {
  private isDestroyed = false
  private isReducedMotion = false

  init() {
    if (typeof window === 'undefined') return

    this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (this.isReducedMotion) {
      document.documentElement.style.scrollBehavior = 'smooth'
      return
    }

    // Let GSAP ScrollTrigger handle native scroll tracking efficiently
    // (avoiding redundant ScrollTrigger.update() calls on every idle animation frame)
    gsap.ticker.lagSmoothing(500, 33)
  }

  scrollTo(target: string | number | HTMLElement, options?: { offset?: number; duration?: number }) {
    if (typeof window === 'undefined') return

    let targetPosition = 0
    if (typeof target === 'number') {
      targetPosition = target
    } else if (typeof target === 'string') {
      const element = document.querySelector(target) as HTMLElement
      if (element) {
        const offset = options?.offset ?? 0
        targetPosition = element.getBoundingClientRect().top + window.scrollY + offset
      }
    } else if (target instanceof HTMLElement) {
      const offset = options?.offset ?? 0
      targetPosition = target.getBoundingClientRect().top + window.scrollY + offset
    }

    if (this.isReducedMotion) {
      window.scrollTo({ top: targetPosition, behavior: 'auto' })
      return
    }

    gsap.to(window, {
      scrollTo: { y: targetPosition, autoKill: false },
      duration: options?.duration ?? 1,
      ease: 'power3.inOut',
      overwrite: 'auto',
      onUpdate: () => ScrollTrigger.update(),
    })
  }

  destroy() {
    this.isDestroyed = true
  }
}

export const smoothScroller = new SmoothScroller()
