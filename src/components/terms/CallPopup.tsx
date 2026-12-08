'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import './call-popup.css'

export interface ContactNumber {
  readonly display: string
  readonly tel: string
}

interface CallPopupProps {
  contacts: readonly ContactNumber[]
}

export default function CallPopup({ contacts }: CallPopupProps) {
  const [selectedContact, setSelectedContact] = useState<ContactNumber | null>(null)
  const [copied, setCopied] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const callNowRef = useRef<HTMLAnchorElement | null>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const titleId = useId()
  const prefersReducedMotion = useReducedMotion()

  const closePopup = useCallback(() => {
    setSelectedContact(null)
    setCopied(false)
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current)
      copyTimerRef.current = null
    }
    requestAnimationFrame(() => {
      triggerRef.current?.focus()
    })
  }, [])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (!selectedContact) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    callNowRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closePopup()
        return
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )
        if (focusable.length === 0) return

        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedContact, closePopup])

  const handleOpen = (contact: ContactNumber, button: HTMLButtonElement) => {
    triggerRef.current = button
    setCopied(false)
    setSelectedContact(contact)
  }

  const handleCopy = async () => {
    if (!selectedContact) return
    const text = selectedContact.display
    let didCopy = false

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text)
        didCopy = true
      } catch {
        didCopy = false
      }
    }

    if (!didCopy) {
      try {
        const textarea = document.createElement('textarea')
        textarea.value = text
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        didCopy = document.execCommand('copy')
        document.body.removeChild(textarea)
      } catch {
        didCopy = false
      }
    }

    if (didCopy) {
      setCopied(true)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => {
        setCopied(false)
      }, 1500)
    }
  }

  return (
    <>
      <div className="terms-contact-grid">
        {contacts.map((contact) => (
          <button
            key={contact.tel}
            type="button"
            className="terms-contact-btn"
            onClick={(e) => handleOpen(contact, e.currentTarget)}
          >
            {contact.display}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {selectedContact && (
          <motion.div
            className="terms-modal-backdrop"
            initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: prefersReducedMotion ? 1 : 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closePopup()
            }}
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className="terms-modal-dialog"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
            >
              <div id={titleId} className="terms-modal-title">
                Call Hestiia
              </div>
              <div className="terms-modal-number">{selectedContact.display}</div>

              <div className="terms-modal-actions">
                <a
                  ref={callNowRef}
                  href={`tel:${selectedContact.tel}`}
                  className="terms-modal-btn-primary"
                >
                  Call now
                </a>
                <button
                  type="button"
                  className="terms-contact-btn"
                  style={{ flex: 'none' }}
                  onClick={handleCopy}
                >
                  {copied ? 'Copied' : 'Copy number'}
                </button>
                <button
                  type="button"
                  className="terms-modal-btn-close"
                  onClick={closePopup}
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
