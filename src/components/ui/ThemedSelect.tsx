'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'

export interface ThemedSelectOption {
  value: string
  label: string
  disabled?: boolean
}

interface ThemedSelectProps {
  id?: string
  labelId?: string
  sheetTitle?: string
  value: string
  options: ThemedSelectOption[]
  placeholder?: string
  onChange: (value: string) => void
  disabled?: boolean
  hasError?: boolean
}

export default function ThemedSelect({
  id,
  labelId,
  sheetTitle,
  value,
  options,
  placeholder = 'Select an option',
  onChange,
  disabled = false,
  hasError = false,
}: ThemedSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [typeAhead, setTypeAhead] = useState('')
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const typeAheadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const listboxId = useId()
  const prefersReducedMotion = useReducedMotion()

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) || null,
    [options, value]
  )

  const findNextEnabled = (startIdx: number, direction: 1 | -1): number => {
    if (options.length === 0) return -1
    let idx = startIdx
    for (let i = 0; i < options.length; i++) {
      idx = (idx + direction + options.length) % options.length
      if (!options[idx]?.disabled) return idx
    }
    return -1
  }

  const openMenu = () => {
    if (disabled || options.length === 0) return
    const selectedIdx = options.findIndex((opt) => opt.value === value && !opt.disabled)
    const initialIdx = selectedIdx >= 0 ? selectedIdx : findNextEnabled(-1, 1)
    setActiveIndex(initialIdx)
    setIsOpen(true)
  }

  const closeMenu = (restoreFocus = false) => {
    setIsOpen(false)
    setActiveIndex(-1)
    if (restoreFocus) {
      requestAnimationFrame(() => {
        triggerRef.current?.focus()
      })
    }
  }

  const selectOption = (opt: ThemedSelectOption) => {
    if (opt.disabled) return
    onChange(opt.value)
    closeMenu(true)
  }

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        closeMenu(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('touchstart', handlePointerDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('touchstart', handlePointerDown)
    }
  }, [isOpen])

  useEffect(() => {
    return () => {
      if (typeAheadTimerRef.current) clearTimeout(typeAheadTimerRef.current)
    }
  }, [])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return

    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        openMenu()
      }
      return
    }

    if (e.key === 'Escape') {
      e.preventDefault()
      closeMenu(true)
      return
    }

    if (e.key === 'Tab') {
      closeMenu(false)
      return
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => findNextEnabled(prev < 0 ? -1 : prev, 1))
      return
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) => findNextEnabled(prev < 0 ? 0 : prev, -1))
      return
    }

    if (e.key === 'Home') {
      e.preventDefault()
      setActiveIndex(findNextEnabled(-1, 1))
      return
    }

    if (e.key === 'End') {
      e.preventDefault()
      setActiveIndex(findNextEnabled(0, -1))
      return
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (activeIndex >= 0 && options[activeIndex] && !options[activeIndex].disabled) {
        selectOption(options[activeIndex])
      }
      return
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const nextQuery = (typeAhead + e.key).toLowerCase()
      setTypeAhead(nextQuery)
      if (typeAheadTimerRef.current) clearTimeout(typeAheadTimerRef.current)
      typeAheadTimerRef.current = setTimeout(() => setTypeAhead(''), 500)

      const matchIdx = options.findIndex(
        (opt) => !opt.disabled && opt.label.toLowerCase().startsWith(nextQuery)
      )
      if (matchIdx >= 0) {
        setActiveIndex(matchIdx)
      }
    }
  }

  const activeDescendant =
    isOpen && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined

  return (
    <div ref={wrapRef} className="themed-select-wrap">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-activedescendant={activeDescendant}
        aria-labelledby={labelId}
        aria-invalid={hasError || undefined}
        disabled={disabled}
        className={`themed-select-trigger${!selectedOption ? ' themed-select-trigger--placeholder' : ''}`}
        onClick={() => (isOpen ? closeMenu(false) : openMenu())}
        onKeyDown={handleKeyDown}
      >
        <span className="themed-select-value">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`themed-select-chevron${isOpen ? ' themed-select-chevron--open' : ''}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="themed-select-backdrop"
              initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: prefersReducedMotion ? 1 : 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
              onClick={() => closeMenu(false)}
            />
            <motion.div
              id={listboxId}
              role="listbox"
              aria-labelledby={labelId}
              className="themed-select-panel"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {sheetTitle && <div className="themed-select-sheet-title">{sheetTitle}</div>}
              {options.map((opt, idx) => {
                const isSelected = opt.value === value
                const isActive = idx === activeIndex
                return (
                  <button
                    key={opt.value}
                    id={`${listboxId}-opt-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={opt.disabled || undefined}
                    disabled={opt.disabled}
                    className={[
                      'themed-select-option',
                      isActive ? 'themed-select-option--active' : '',
                      isSelected ? 'themed-select-option--selected' : '',
                      opt.disabled ? 'themed-select-option--disabled' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onMouseEnter={() => {
                      if (!opt.disabled) setActiveIndex(idx)
                    }}
                    onClick={() => selectOption(opt)}
                  >
                    <span>{opt.label}</span>
                    {isSelected && <Check size={15} aria-hidden="true" />}
                  </button>
                )
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
