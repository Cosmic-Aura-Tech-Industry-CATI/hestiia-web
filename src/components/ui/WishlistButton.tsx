'use client'

import { Heart } from 'lucide-react'
import { useWishlist } from '../../context/WishlistContext'
import type { WishlistItem } from '../../types/api'

interface WishlistButtonProps {
  menuItemId: string
  dish?: Partial<WishlistItem>
  size?: 'sm' | 'md'
  showLabel?: boolean
}

export default function WishlistButton({
  menuItemId,
  dish,
  size = 'sm',
  showLabel = false,
}: WishlistButtonProps) {
  const { isWishlisted, toggleWishlist } = useWishlist()
  const saved = isWishlisted(menuItemId)

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleWishlist(menuItemId, dish)
      }}
      aria-label={saved ? 'Remove from favorites' : 'Save to favorites'}
      aria-pressed={saved}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        padding: showLabel ? '10px 16px' : size === 'md' ? '9px' : '7px',
        borderRadius: '999px',
        backgroundColor: saved ? 'rgba(244, 63, 94, 0.22)' : 'rgba(10, 15, 13, 0.8)',
        border: saved
          ? '1px solid rgba(244, 63, 94, 0.65)'
          : '1px solid rgba(200, 169, 126, 0.35)',
        color: saved ? '#FB7185' : '#F6EFE4',
        fontSize: '12px',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        flexShrink: 0,
      }}
    >
      <Heart size={size === 'md' ? 16 : 14} fill={saved ? '#FB7185' : 'none'} />
      {showLabel && <span>{saved ? 'Saved' : 'Save Dish'}</span>}
    </button>
  )
}
