import type { CreatePartyInquiryDto } from '../types/api'

export const PARTY_RULES = {
  minGuests: 20,
  maxGuests: 120,
  guestStep: 10,
  fullRestaurantFromGuests: 70,
  openingTime: '11:00',
  closingTime: '23:00', // party hall closes 11:00 pm (Terms point 2)
  maxPartyHours: 4, // Terms point 1
  timeStepMinutes: 30,
  kittyPartyDayWindow: { start: '11:00', end: '17:00' }, // TODO client: confirm daytime window for kitty parties
} as const

export type PartyEventTypeValue =
  | 'birthday'
  | 'anniversary'
  | 'corporate'
  | 'family_gathering'
  | 'kitty_party'
  | 'other'

export interface EventTypeOption {
  value: PartyEventTypeValue
  label: string
  apiEventType: CreatePartyInquiryDto['eventType']
}

export const EVENT_TYPE_OPTIONS: EventTypeOption[] = [
  { value: 'birthday', label: 'Birthday Party', apiEventType: 'birthday' },
  { value: 'anniversary', label: 'Wedding Anniversary', apiEventType: 'anniversary' },
  { value: 'corporate', label: 'Corporate Lunch / Meeting', apiEventType: 'corporate' },
  { value: 'family_gathering', label: 'Full Restaurant Booking / Family Banquet', apiEventType: 'family_gathering' },
  { value: 'kitty_party', label: 'Kitty Party', apiEventType: 'other' },
  { value: 'other', label: 'Other Celebration', apiEventType: 'other' },
]

export function timeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':')
  const h = Number(hStr)
  const m = Number(mStr)
  if (!Number.isFinite(h) || !Number.isFinite(m)) return -1
  return h * 60 + m
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function formatTime12h(hhmm: string): string {
  const mins = timeToMinutes(hhmm)
  if (mins < 0) return hhmm
  const h24 = Math.floor(mins / 60)
  const m = mins % 60
  const period = h24 >= 12 ? 'PM' : 'AM'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(m).padStart(2, '0')} ${period}`
}

export interface TimeOption {
  value: string
  label: string
}

export function buildTimeOptions(
  start: string,
  end: string,
  stepMinutes: number = PARTY_RULES.timeStepMinutes
): TimeOption[] {
  const startMin = timeToMinutes(start)
  const endMin = timeToMinutes(end)
  if (startMin < 0 || endMin < startMin || stepMinutes <= 0) return []

  const options: TimeOption[] = []
  for (let m = startMin; m <= endMin; m += stepMinutes) {
    const value = minutesToTime(m)
    options.push({ value, label: formatTime12h(value) })
  }
  return options
}

export function getEventTypeOption(value: PartyEventTypeValue): EventTypeOption {
  return EVENT_TYPE_OPTIONS.find((opt) => opt.value === value) || EVENT_TYPE_OPTIONS[0]
}

export function buildPartySpecialRequirements(params: {
  eventType: PartyEventTypeValue
  startTime: string
  endTime: string
  guestCount: number
  rawNotes: string
}): string {
  const tags: string[] = []
  if (params.eventType === 'kitty_party') {
    tags.push('[Event: Kitty Party]')
  } else if (params.eventType === 'other') {
    tags.push('[Event: Other Celebration]')
  }

  if (params.startTime && params.endTime) {
    tags.push(`[Event Time: ${formatTime12h(params.startTime)} – ${formatTime12h(params.endTime)}]`)
  }

  if (params.guestCount >= PARTY_RULES.fullRestaurantFromGuests) {
    tags.push(`[Full Restaurant Booking: ${PARTY_RULES.fullRestaurantFromGuests}+ guests]`)
  }

  const trimmedNotes = params.rawNotes.trim()
  if (trimmedNotes) {
    tags.push(trimmedNotes)
  }

  return tags.join(' ')
}

export interface PartyTimingValidation {
  valid: boolean
  startError?: string
  endError?: string
  kittyError?: string
}

export function validatePartyTiming(params: {
  eventType: PartyEventTypeValue
  startTime: string
  endTime: string
}): PartyTimingValidation {
  const { eventType, startTime, endTime } = params

  if (!startTime) {
    return { valid: false, startError: 'Please select a start time.' }
  }
  if (!endTime) {
    return { valid: false, endError: 'Please select an end time.' }
  }

  const startMin = timeToMinutes(startTime)
  const endMin = timeToMinutes(endTime)
  const closingMin = timeToMinutes(PARTY_RULES.closingTime)
  const maxDurationMin = PARTY_RULES.maxPartyHours * 60

  if (endMin <= startMin) {
    return { valid: false, endError: 'End time must be after start time.' }
  }
  if (endMin - startMin > maxDurationMin) {
    return {
      valid: false,
      endError: `Maximum party duration is ${PARTY_RULES.maxPartyHours} hours.`,
    }
  }
  if (endMin > closingMin) {
    return {
      valid: false,
      endError: `The hall closes at ${formatTime12h(PARTY_RULES.closingTime)}.`,
    }
  }

  if (eventType === 'kitty_party') {
    const winStart = timeToMinutes(PARTY_RULES.kittyPartyDayWindow.start)
    const winEnd = timeToMinutes(PARTY_RULES.kittyPartyDayWindow.end)
    if (startMin < winStart || endMin > winEnd) {
      return {
        valid: false,
        kittyError: `Kitty parties must be between ${formatTime12h(PARTY_RULES.kittyPartyDayWindow.start)} and ${formatTime12h(PARTY_RULES.kittyPartyDayWindow.end)}.`,
      }
    }
  }

  return { valid: true }
}
