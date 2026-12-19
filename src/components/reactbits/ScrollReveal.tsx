'use client'

import { motion } from 'framer-motion'

interface ScrollRevealProps {
  children: string
  className?: string
  progressRange?: [number, number]
}

/**
 * Lightweight single-layer scroll reveal (replaces per-word GPU springs
 * for locked 60fps scrolling and clean SEO/AEO text extraction).
 */
export default function ScrollReveal({
  children,
  className = '',
}: ScrollRevealProps) {
  return (
    <motion.p
      className={`scroll-reveal-paragraph ${className}`}
      initial={{ opacity: 0.2, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.p>
  )
}
