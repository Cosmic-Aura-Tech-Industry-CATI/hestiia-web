import { RESTAURANT } from './restaurant'

export const PARTY_TERMS: string[] = [
  'Maximum Party timing allow 4 hours.',
  'Closing party hall timing 11:00 pm.',
  'If party time extend more then 4 hours, will be charged per hours 1000 Rupees (Maintenance & Electricity consumption)',
  'Advance for Party booking 25% minimum and this amount will be non refundable any time in case of cancellation.',
  'Drinking & Smoking not allowed in Restaurant.',
  'Food will not be served out of Restaurant.',
  'In case of non use of plates booked, the sum will not be Refundable or packed any time.',
  'If any two person eat form one plate then it will Count as two plates.',
  'Children above 7 Years of age will be counted in the plate.',
]

export const TERMS_CONTACT = RESTAURANT.phones.map((p) => ({
  display: p.display,
  tel: p.e164,
}))
