'use client'

import { MapPin } from 'lucide-react'

interface DeliveryRadiusNoticeProps {
  variant?: 'compact' | 'full'
  style?: React.CSSProperties
}

export const DELIVERY_RADIUS_KM = 2

export default function DeliveryRadiusNotice({
  variant = 'full',
  style,
}: DeliveryRadiusNoticeProps) {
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
          Online delivery is available only within a <strong>{DELIVERY_RADIUS_KM} km radius</strong> of Hestiia Restaurant (Shyam Nagar). Takeaway Pickup is available for all orders.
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
        <strong style={{ color: '#FEF3C7' }}>Delivery Radius Notice:</strong> Online home delivery is available only within a <strong>{DELIVERY_RADIUS_KM} km radius</strong> of Hestiia Restaurant (Shyam Nagar, Kanpur). For locations beyond {DELIVERY_RADIUS_KM} km, please choose <strong>Takeaway Pickup</strong>.
      </span>
    </div>
  )
}
