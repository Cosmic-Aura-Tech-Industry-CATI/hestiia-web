'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { wishlistService } from '../services/wishlist.service'
import type { WishlistItem } from '../types/api'

const LOCAL_WISHLIST_KEY = 'hestiiya_guest_wishlist'

function readLocalWishlist(): WishlistItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LOCAL_WISHLIST_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalWishlist(items: WishlistItem[]): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(items))
  } catch {
    // ignore storage errors
  }
}

function mergeWishlistItems(remote: WishlistItem[], local: WishlistItem[]): WishlistItem[] {
  const map = new Map<string, WishlistItem>()
  for (const item of local) {
    if (item.menu_item_id) map.set(item.menu_item_id, item)
  }
  for (const item of remote) {
    if (item.menu_item_id) map.set(item.menu_item_id, item)
  }
  return Array.from(map.values())
}

interface WishlistContextType {
  items: WishlistItem[]
  totalItems: number
  isLoading: boolean
  isWishlisted: (menuItemId: string) => boolean
  toggleWishlist: (menuItemId: string, dishMeta?: Partial<WishlistItem>) => Promise<void>
  removeFromWishlist: (menuItemId: string) => Promise<void>
  clearWishlist: () => Promise<void>
  refreshWishlist: () => Promise<void>
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined)

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const refreshWishlist = useCallback(async () => {
    setIsLoading(true)
    const localItems = readLocalWishlist()
    if (localItems.length > 0) {
      setItems(localItems)
    }
    try {
      const res = await wishlistService.getWishlist()
      const merged = mergeWishlistItems(res.items || [], localItems)
      setItems(merged)
      writeLocalWishlist(merged)
    } catch {
      if (localItems.length > 0) setItems(localItems)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshWishlist()
  }, [refreshWishlist])

  const isWishlisted = useCallback(
    (menuItemId: string) => items.some((i) => i.menu_item_id === menuItemId),
    [items]
  )

  const toggleWishlist = useCallback(
    async (menuItemId: string, dishMeta?: Partial<WishlistItem>) => {
      const exists = items.some((i) => i.menu_item_id === menuItemId)

      if (exists) {
        const next = items.filter((i) => i.menu_item_id !== menuItemId)
        setItems(next)
        writeLocalWishlist(next)
        try {
          await wishlistService.removeItem(menuItemId)
        } catch {
          // keep local removal even if backend did not have it
        }
        return
      }

      const optimisticItem: WishlistItem = {
        menu_item_id: menuItemId,
        name: dishMeta?.name || 'Saved Dish',
        slug: dishMeta?.slug || menuItemId,
        description: dishMeta?.description || '',
        price: dishMeta?.price ?? 0,
        image: dishMeta?.image || '',
        category: dishMeta?.category || 'Hestiia',
        available: dishMeta?.available ?? true,
        isVeg: dishMeta?.isVeg ?? true,
        added_at: new Date().toISOString(),
      }

      const next = [optimisticItem, ...items.filter((i) => i.menu_item_id !== menuItemId)]
      setItems(next)
      writeLocalWishlist(next)

      try {
        await wishlistService.addItem(menuItemId)
      } catch {
        // Fallback already persisted in localStorage when backend lacks Mongo dish lookup
      }
    },
    [items]
  )

  const removeFromWishlist = useCallback(
    async (menuItemId: string) => {
      const next = items.filter((i) => i.menu_item_id !== menuItemId)
      setItems(next)
      writeLocalWishlist(next)
      try {
        await wishlistService.removeItem(menuItemId)
      } catch {
        // ignore if only in localStorage
      }
    },
    [items]
  )

  const clearWishlist = useCallback(async () => {
    setItems([])
    writeLocalWishlist([])
    try {
      await wishlistService.clearWishlist()
    } catch {
      // ignore
    }
  }, [])

  return (
    <WishlistContext.Provider
      value={{
        items,
        totalItems: items.length,
        isLoading,
        isWishlisted,
        toggleWishlist,
        removeFromWishlist,
        clearWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) {
    throw new Error('useWishlist must be used within WishlistProvider')
  }
  return ctx
}
