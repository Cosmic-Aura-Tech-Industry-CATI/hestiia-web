'use client'

import { MapPin } from 'lucide-react'
import { useRestaurant } from '../../context/RestaurantContext'

interface DeliveryRadiusNoticeProps {
  variant?: 'compact' | 'full'
  style?: React.CSSProperties
}

export const DELIVERY_RADIUS_KM = 2

export default function DeliveryRadiusNotice({
  variant = 'full',
  style,
}: DeliveryRadiusNoticeProps) {
  const { settings } = useRestaurant()
  const radiusKm = Number(settings?.freeDeliveryRadiusKm ?? DELIVERY_RADIUS_KM)

  if (variant === 'compact') {
    return (
      <div
        role="note"
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px',
          padding: '8px 12px',
          borderRadius: '8px',
          backgroundColor: 'rgba(200, 169, 126, 0.1)',
          border: '1px solid rgba(200, 169, 126, 0.3)',
          color: 'var(--color-brass-light, #E4CBA4)',
          fontSize: '11.5px',
          lineHeight: 1.45,
          ...style,
        }}
      >
        <MapPin size={14} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--color-brass, #B89A64)' }} aria-hidden="true" />
        <span>
          <strong>Free delivery within {radiusKm} km</strong> of Hestiia Restaurant (Shyam Nagar). Beyond {radiusKm} km, delivery charges apply according to distance.
        </span>
      </div>
    )
  }

  return (
    <div
      role="note"
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
        padding: '12px 14px',
        borderRadius: '10px',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        border: '1px solid rgba(245, 158, 11, 0.32)',
        color: '#FDE68A',
        fontSize: '12.5px',
        lineHeight: 1.5,
        ...style,
      }}
    >
      <MapPin size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#FBBF24' }} aria-hidden="true" />
      <span>
        <strong style={{ color: '#FEF3C7' }}>Delivery Notice:</strong> Delivery is <strong>FREE within {radiusKm} km</strong> of Hestiia Restaurant (Shyam Nagar, Kanpur). Beyond {radiusKm} km, delivery charges will apply according to distance.
      </span>
    </div>
  )
}
