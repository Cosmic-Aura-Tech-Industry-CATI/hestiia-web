'use client'

import Link from 'next/link'
import { useEffect, useId, useMemo, useState } from 'react'
import {
  PARTY_RULES,
  buildTimeOptions,
  formatTime12h,
  minutesToTime,
  timeToMinutes,
  type PartyEventTypeValue,
} from '../../content/party'
import ThemedSelect, { type ThemedSelectOption } from './ThemedSelect'

interface TimeRangeFieldsProps {
  eventType: PartyEventTypeValue
  preferredDate: string
  startTime: string
  endTime: string
  onStartTimeChange: (value: string) => void
  onEndTimeChange: (value: string) => void
  startError?: string
  endError?: string
}

export default function TimeRangeFields({
  eventType,
  preferredDate,
  startTime,
  endTime,
  onStartTimeChange,
  onEndTimeChange,
  startError,
  endError,
}: TimeRangeFieldsProps) {
  const startLabelId = useId()
  const endLabelId = useId()
  const [todayState, setTodayState] = useState<{ iso: string; nowMin: number } | null>(null)

  useEffect(() => {
    const now = new Date()
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    setTodayState({ iso, nowMin: now.getHours() * 60 + now.getMinutes() })
  }, [])

  const isKitty = eventType === 'kitty_party'
  const windowStart = isKitty ? PARTY_RULES.kittyPartyDayWindow.start : PARTY_RULES.openingTime
  const windowEnd = isKitty ? PARTY_RULES.kittyPartyDayWindow.end : PARTY_RULES.closingTime
  const windowEndMin = timeToMinutes(windowEnd)

  const startOptions: ThemedSelectOption[] = useMemo(() => {
    const base = buildTimeOptions(windowStart, windowEnd, PARTY_RULES.timeStepMinutes)
    const isToday = Boolean(todayState && preferredDate === todayState.iso)
    return base.map((opt) => {
      const optMin = timeToMinutes(opt.value)
      const isPastToday = isToday && todayState ? optMin <= todayState.nowMin : false
      return {
        value: opt.value,
        label: opt.label,
        disabled: isPastToday,
      }
    })
  }, [windowStart, windowEnd, preferredDate, todayState])

  const endOptions: ThemedSelectOption[] = useMemo(() => {
    if (!startTime) return []
    const startMin = timeToMinutes(startTime)
    if (startMin < 0) return []
    const firstEndMin = startMin + PARTY_RULES.timeStepMinutes
    const maxEndMin = Math.min(startMin + PARTY_RULES.maxPartyHours * 60, windowEndMin)
    if (firstEndMin > maxEndMin) return []

    return buildTimeOptions(
      minutesToTime(firstEndMin),
      minutesToTime(maxEndMin),
      PARTY_RULES.timeStepMinutes
    )
  }, [startTime, windowEndMin])

  const noValidEnd = Boolean(startTime && endOptions.length === 0)
  const resolvedEndError =
    endError ||
    (noValidEnd
      ? `No valid end time available after ${formatTime12h(startTime)} (ends by ${formatTime12h(windowEnd)}). Please choose an earlier start time.`
      : undefined)

  return (
    <>
      <div className="party-form-grid-2">
        <div className="party-field">
          <label id={startLabelId} className="party-label">
            Event starts <span className="party-label-req">*</span>
          </label>
          <ThemedSelect
            labelId={startLabelId}
            sheetTitle="Event starts"
            value={startTime}
            options={startOptions}
            placeholder="Select time"
            onChange={onStartTimeChange}
            hasError={Boolean(startError)}
          />
          {startError && (
            <div className="party-field-error" role="alert">
              {startError}
            </div>
          )}
        </div>

        <div className="party-field">
          <label id={endLabelId} className="party-label">
            Event ends <span className="party-label-req">*</span>
          </label>
          <ThemedSelect
            labelId={endLabelId}
            sheetTitle="Event ends"
            value={endTime}
            options={endOptions}
            placeholder="Select time"
            onChange={onEndTimeChange}
            disabled={!startTime || endOptions.length === 0}
            hasError={Boolean(resolvedEndError)}
          />
          {resolvedEndError && (
            <div className="party-field-error" role="alert">
              {resolvedEndError}
            </div>
          )}
        </div>
      </div>

      <p className="party-time-helper">
        Maximum party time is {PARTY_RULES.maxPartyHours} hours. The hall closes at{' '}
        {formatTime12h(PARTY_RULES.closingTime)}.{' '}
        <Link href="/terms" className="party-time-helper-link">
          See Terms &amp; Conditions
        </Link>
      </p>
    </>
  )
}
