'use client'

import Link from 'next/link'
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import { useWishlist } from '../context/WishlistContext'
import { useCart } from '../context/CartContext'

export default function Wishlist() {
  const { items, isLoading, removeFromWishlist, clearWishlist } = useWishlist()
  const { addToCart } = useCart()

  return (
    <main style={{ backgroundColor: '#0A0F0D', color: '#F6EFE4', minHeight: '100vh' }}>
      <PageHero
        eyebrow="Hestiia Dining Sanctuary · Kanpur"
        title="Saved"
        accentWord="Delicacies"
        intro="Your personal collection of favorite pure vegetarian dishes, ready to order anytime."
        currentPage="Saved Dishes"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Saved Dishes' }]}
      />

      <section className="container" style={{ paddingTop: '48px', paddingBottom: '72px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            marginBottom: '28px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Heart size={20} color="#FB7185" fill="#FB7185" />
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', margin: 0 }}>
              Wishlist ({items.length})
            </h2>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={clearWishlist}
              style={{
                padding: '8px 16px',
                borderRadius: '999px',
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: '#FCA5A5',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Clear All
            </button>
          )}
        </div>

        {isLoading && items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 0', color: 'rgba(246,239,228,0.65)' }}>
            Loading your saved dishes...
          </div>
        ) : items.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '64px 24px',
              borderRadius: '20px',
              backgroundColor: '#111915',
              border: '1px solid rgba(200, 169, 126, 0.2)',
            }}
          >
            <Heart size={36} color="var(--color-brass)" style={{ margin: '0 auto 14px', opacity: 0.8 }} />
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', marginBottom: '8px' }}>
              Your Wishlist is Empty
            </h3>
            <p style={{ color: 'rgba(246,239,228,0.68)', fontSize: '14px', maxWidth: '420px', margin: '0 auto 24px' }}>
              Tap the heart icon on any dish across our menu to save it here for quick ordering later.
            </p>
            <Link
              href="/menu"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                borderRadius: '999px',
                backgroundColor: 'var(--color-brass)',
                color: '#0A0F0D',
                fontWeight: 600,
                fontSize: '13px',
                textDecoration: 'none',
              }}
            >
              <span>Explore Full Menu</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
              gap: '22px',
            }}
          >
            {items.map((item) => (
              <div
                key={item.menu_item_id}
                style={{
                  borderRadius: '18px',
                  overflow: 'hidden',
                  backgroundColor: '#111915',
                  border: '1px solid rgba(200, 169, 126, 0.2)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ position: 'relative', height: '180px', backgroundColor: '#090F0C' }}>
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'rgba(246,239,228,0.4)',
                          fontSize: '12px',
                        }}
                      >
                        Hestiia Delicacy
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(item.menu_item_id)}
                      aria-label="Remove from wishlist"
                      style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        padding: '7px',
                        borderRadius: '999px',
                        backgroundColor: 'rgba(10, 15, 13, 0.78)',
                        border: '1px solid rgba(239, 68, 68, 0.45)',
                        color: '#FCA5A5',
                        cursor: 'pointer',
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div style={{ padding: '18px' }}>
                    <div style={{ fontSize: '11px', color: 'var(--color-brass)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      {item.category}
                    </div>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', margin: '4px 0 8px' }}>
                      {item.slug ? (
                        <Link href={`/menu/${item.slug}`} style={{ color: '#F6EFE4', textDecoration: 'none' }}>
                          {item.name}
                        </Link>
                      ) : (
                        item.name
                      )}
                    </h3>
                    <p
                      style={{
                        fontSize: '13px',
                        color: 'rgba(246,239,228,0.68)',
                        lineHeight: 1.5,
                        margin: 0,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {item.description}
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    padding: '14px 18px',
                    borderTop: '1px solid rgba(200, 169, 126, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <span style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-brass)' }}>
                    ₹{item.price}
                  </span>
                  <button
                    type="button"
                    disabled={!item.available}
                    onClick={() =>
                      addToCart({
                        id: item.menu_item_id,
                        slug: item.slug || item.menu_item_id,
                        name: item.name,
                        price: item.price,
                        image: item.image,
                        category: item.category,
                        isVeg: item.isVeg ?? true,
                      })
                    }
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 14px',
                      borderRadius: '999px',
                      backgroundColor: item.available ? 'var(--color-brass)' : 'rgba(255,255,255,0.1)',
                      color: item.available ? '#0A0F0D' : 'rgba(246,239,228,0.4)',
                      fontWeight: 600,
                      fontSize: '12px',
                      border: 'none',
                      cursor: item.available ? 'pointer' : 'not-allowed',
                    }}
                  >
                    <ShoppingBag size={13} />
                    <span>{item.available ? 'Add to Cart' : 'Unavailable'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <PageClosingCta />
    </main>
  )
}
