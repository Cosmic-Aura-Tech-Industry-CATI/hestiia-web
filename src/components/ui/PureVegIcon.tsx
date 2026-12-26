import React from 'react'

interface PureVegIconProps {
  size?: number
  className?: string
  style?: React.CSSProperties
}

/**
 * Official Indian FSSAI Pure Vegetarian symbol (green square outline with solid green circle).
 */
export function PureVegIcon({ size = 14, className, style }: PureVegIconProps) {
  return (
    <span
      role="img"
      aria-label="Pure Vegetarian"
      title="100% Pure Vegetarian"
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: `${size}px`,
        height: `${size}px`,
        border: `${size >= 16 ? 1.8 : 1.5}px solid #22C55E`,
        borderRadius: `${Math.max(2, Math.round(size * 0.16))}px`,
        flexShrink: 0,
        verticalAlign: 'middle',
        boxSizing: 'border-box',
        backgroundColor: 'rgba(34, 197, 94, 0.08)',
        ...style,
      }}
    >
      <span
        style={{
          width: `${Math.max(5, Math.round(size * 0.48))}px`,
          height: `${Math.max(5, Math.round(size * 0.48))}px`,
          borderRadius: '50%',
          backgroundColor: '#22C55E',
          display: 'block',
        }}
      />
    </span>
  )
}

export default PureVegIcon
