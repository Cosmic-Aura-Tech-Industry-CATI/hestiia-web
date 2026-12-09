'use client'

import { Minus, Plus } from 'lucide-react'
import { PARTY_RULES } from '../../content/party'

interface GuestStepperProps {
  id?: string
  labelId?: string
  value: number
  onChange: (nextValue: number) => void
  min?: number
  max?: number
  step?: number
}

export default function GuestStepper({
  id,
  labelId,
  value,
  onChange,
  min = PARTY_RULES.minGuests,
  max = PARTY_RULES.maxGuests,
  step = PARTY_RULES.guestStep,
}: GuestStepperProps) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n))
  const atMin = value <= min
  const atMax = value >= max

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault()
      if (!atMax) onChange(clamp(value + step))
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault()
      if (!atMin) onChange(clamp(value - step))
    } else if (e.key === 'Home') {
      e.preventDefault()
      onChange(min)
    } else if (e.key === 'End') {
      e.preventDefault()
      onChange(max)
    }
  }

  return (
    <div
      id={id}
      role="spinbutton"
      tabIndex={0}
      aria-labelledby={labelId}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value} guests`}
      className="party-stepper"
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        className="party-stepper-btn"
        aria-label={`Decrease guests by ${step}`}
        aria-disabled={atMin}
        disabled={atMin}
        onClick={() => onChange(clamp(value - step))}
      >
        <Minus size={16} aria-hidden="true" />
      </button>

      <span className="party-stepper-value">{value} Guests</span>

      <button
        type="button"
        className="party-stepper-btn"
        aria-label={`Increase guests by ${step}`}
        aria-disabled={atMax}
        disabled={atMax}
        onClick={() => onChange(clamp(value + step))}
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  )
}
