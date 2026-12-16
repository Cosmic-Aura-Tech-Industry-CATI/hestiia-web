'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import { type Dish, type MenuCategory } from '../types/menu'
import { Sparkles, ArrowLeft, ShieldCheck, Plus, Minus, ShoppingBag, Check, Star, MessageSquareQuote } from 'lucide-react'
import { useCart } from '../context/CartContext'
import WishlistButton from '../components/ui/WishlistButton'
import { reviewsService } from '../services/reviews.service'
import { menuService } from '../services/menu.service'
import type { ReviewItem } from '../types/api'

export default function DishDetail() {
  const params = useParams<{ slug?: string }>()
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug

  const { addToCart, getItemQuantity, openCart } = useCart()
  const [selectedQty, setSelectedQty] = useState<number>(1)
  const [selectedPortion, setSelectedPortion] = useState<'full' | 'half' | undefined>(undefined)
  const [justAdded, setJustAdded] = useState<boolean>(false)
  const [dishReviews, setDishReviews] = useState<ReviewItem[]>([])

  const [dish, setDish] = useState<Dish | null>(null)
  const [category, setCategory] = useState<MenuCategory | null>(null)
  const [isLoadingDish, setIsLoadingDish] = useState<boolean>(true)

  const hasFull = typeof dish?.fullPrice === 'number' && dish.fullPrice > 0
  const hasHalf = typeof dish?.halfPrice === 'number' && dish.halfPrice > 0
  const hasBothPortions = Boolean(hasFull && hasHalf && dish?.fullPrice !== dish?.halfPrice)
  const activePortion: 'full' | 'half' | undefined =
    selectedPortion || (hasFull ? 'full' : hasHalf ? 'half' : undefined)
  const activePrice =
    activePortion === 'half' && hasHalf
      ? dish!.halfPrice!
      : activePortion === 'full' && hasFull
      ? dish!.fullPrice!
      : dish?.price ?? 0

  // Fetch live dish details from backend so newly created or edited dishes render accurately
  useEffect(() => {
    let isMounted = true
    if (!slug) {
      setIsLoadingDish(false)
      return
    }

    menuService
      .getDishBySlug(slug)
      .then(({ dish: resolvedDish, category: resolvedCat }) => {
        if (!isMounted) return
        setDish(resolvedDish)
        setCategory(resolvedCat)
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsLoadingDish(false)
      })

    return () => {
      isMounted = false
    }
  }, [slug])

  // Fetch verified reviews for this specific dish
  useEffect(() => {
    let isMounted = true
    if (dish?.name) {
      reviewsService
        .getDishReviews(dish.name)
        .then((reviews) => {
          if (isMounted && Array.isArray(reviews)) {
            setDishReviews(reviews)
          }
        })
        .catch(() => {})
    }
    return () => {
      isMounted = false
    }
  }, [dish?.name])

  if (!dish && isLoadingDish) {
    return (
      <div className="container" style={{ padding: '120px 0', textAlign: 'center', color: 'rgba(246, 239, 228, 0.7)' }}>
        Loading dish details...
      </div>
    )
  }

  if (!dish) {
    return (
      <>
        <PageHero
          title="Dish"
          accentWord="Not Found"
          intro="The requested culinary creation is not currently listed in our pure vegetarian menu."
          currentPage="Dish Not Found"
        />
        <div className="container" style={{ padding: '64px 0 100px', textAlign: 'center' }}>
          <p style={{ color: 'rgba(246, 239, 228, 0.7)', marginBottom: '24px' }}>
            Explore all pure vegetarian dishes crafted fresh daily across our culinary disciplines.
          </p>
          <Link
            href="/menu"
            style={{
              padding: '12px 24px',
              backgroundColor: 'var(--color-brass)',
              color: '#0D1411',
              borderRadius: '4px',
              fontWeight: 600,
              fontSize: '12px',
              textDecoration: 'none',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <ArrowLeft size={16} />
            <span>Return to Menu</span>
          </Link>
        </div>
      </>
    )
  }

  const cartKey =
    activePortion && (hasBothPortions || hasHalf) ? `${dish.id}::${activePortion}` : dish.id
  const cartLabel =
    activePortion === 'half' && hasHalf
      ? `${dish.name} (Half Plate)`
      : activePortion === 'full' && hasBothPortions
      ? `${dish.name} (Full Plate)`
      : dish.name
  const currentInCart = getItemQuantity(cartKey)
  const imageSrc = dish.image?.src || category?.fallbackImage.src
  const imageSrcSmall = dish.image?.srcSmall || category?.fallbackImage.srcSmall

  const handleAddToCart = () => {
    addToCart(
      {
        id: cartKey,
        serverDishId: dish.id,
        name: cartLabel,
        price: activePrice,
        image: imageSrcSmall,
        isVeg: true,
        portion: activePortion,
      },
      selectedQty
    )
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 2200)
  }

  return (
    <>
      <PageHero
        title={dish.name}
        accentWord={dish.popular ? 'Signature' : undefined}
        intro={dish.description}
        currentPage={dish.name}
        breadcrumbs={[
          { label: 'Menu', path: '/menu' },
          { label: dish.name },
        ]}
      />

      <div className="container" style={{ padding: '48px 0 80px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '40px',
            alignItems: 'start',
            maxWidth: '960px',
            margin: '0 auto',
          }}
        >
          {/* Dish Image */}
          {imageSrcSmall && (
            <div
              style={{
                borderRadius: '12px',
                overflow: 'hidden',
                border: '1px solid rgba(184, 154, 100, 0.25)',
                backgroundColor: '#16120F',
                boxShadow: '0 16px 36px rgba(0, 0, 0, 0.55)',
              }}
            >
              <img
                src={imageSrcSmall}
                srcSet={`${imageSrcSmall} 480w, ${imageSrc} 1200w`}
                sizes="(max-width: 640px) 100vw, 450px"
                alt={dish.name}
                style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
              />
            </div>
          )}

          {/* Dish Specifications */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              <span
                style={{
                  fontSize: '32px',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 700,
                  color: 'var(--color-brass)',
                }}
              >
                ₹{activePrice}
              </span>

              {(hasFull || hasHalf) && (
                <span
                  style={{
                    fontSize: '12px',
                    color: 'var(--color-brass-light)',
                    backgroundColor: 'rgba(200, 169, 126, 0.14)',
                    padding: '4px 10px',
                    borderRadius: '4px',
                    border: '1px solid rgba(200, 169, 126, 0.35)',
                    fontWeight: 600,
                  }}
                >
                  {activePortion === 'half' ? 'Half Plate' : 'Full Plate'}
                </span>
              )}

              {dish.portion && (
                <span
                  style={{
                    fontSize: '12px',
                    color: 'rgba(246, 239, 228, 0.85)',
                    backgroundColor: 'rgba(38, 31, 26, 0.8)',
                    padding: '4px 10px',
                    borderRadius: '4px',
                    border: '1px solid rgba(184, 154, 100, 0.25)',
                  }}
                >
                  {dish.portion}
                </span>
              )}

              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '12px',
                  color: '#4ADE80',
                  backgroundColor: 'rgba(47, 125, 79, 0.15)',
                  padding: '4px 10px',
                  borderRadius: '4px',
                  border: '1px solid rgba(47, 125, 79, 0.3)',
                }}
              >
                <ShieldCheck size={14} />
                100% Pure Vegetarian
              </span>

              {dish.popular && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#0D1411',
                    backgroundColor: 'var(--color-brass)',
                    padding: '4px 10px',
                    borderRadius: '12px',
                  }}
                >
                  <Sparkles size={12} />
                  Signature Dish
                </span>
              )}
            </div>

            <p style={{ color: 'rgba(246, 239, 228, 0.8)', lineHeight: 1.7, margin: 0, fontSize: '15px' }}>
              {dish.detail?.story || dish.description}
            </p>

            {/* Ingredients & Details */}
            {dish.detail?.ingredients && dish.detail.ingredients.length > 0 && (
              <div
                style={{
                  padding: '16px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(31, 26, 22, 0.6)',
                  border: '1px solid rgba(184, 154, 100, 0.15)',
                  fontSize: '13px',
                }}
              >
                <strong style={{ color: 'var(--color-brass)', display: 'block', marginBottom: '6px' }}>
                  Key Fresh Ingredients:
                </strong>
                <span style={{ color: 'rgba(246, 239, 228, 0.8)' }}>
                  {dish.detail.ingredients.join(', ')}
                </span>
              </div>
            )}

            {dish.detail?.pairsWith && dish.detail.pairsWith.length > 0 && (
              <div
                style={{
                  paddingTop: '8px',
                  fontSize: '13px',
                  color: 'rgba(196, 180, 154, 0.9)',
                }}
              >
                <strong style={{ color: 'var(--color-brass)' }}>Pairs Perfectly With: </strong>
                <span>{dish.detail.pairsWith.join(', ')}</span>
              </div>
            )}

            {/* Interactive Ordering Panel */}
            <div
              style={{
                marginTop: '12px',
                padding: '20px',
                borderRadius: '12px',
                backgroundColor: 'rgba(38, 31, 26, 0.9)',
                border: '1px solid rgba(184, 154, 100, 0.3)',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                {/* Quantity Controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '13px', color: 'rgba(246, 239, 228, 0.7)' }}>Quantity:</span>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      borderRadius: '6px',
                      border: '1px solid rgba(200, 169, 126, 0.35)',
                      backgroundColor: '#0E1612',
                      overflow: 'hidden',
                    }}
                  >
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setSelectedQty(Math.max(1, selectedQty - 1))}
                      style={{
                        padding: '6px 12px',
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-brass)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <Minus size={14} />
                    </button>
                    <span
                      style={{
                        padding: '0 8px',
                        fontSize: '14px',
                        fontWeight: 600,
                        color: 'var(--color-text-inverse)',
                        minWidth: '24px',
                        textAlign: 'center',
                      }}
                    >
                      {selectedQty}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setSelectedQty(selectedQty + 1)}
                      style={{
                        padding: '6px 12px',
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-brass)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                {hasBothPortions && (
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '14px' }}>
                    <button
                      type="button"
                      onClick={() => setSelectedPortion('full')}
                      style={{
                        flex: 1,
                        padding: '10px 12px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        border:
                          activePortion === 'full'
                            ? '1.5px solid var(--color-brass)'
                            : '1px solid rgba(184, 154, 100, 0.25)',
                        backgroundColor:
                          activePortion === 'full' ? 'rgba(200, 169, 126, 0.2)' : 'rgba(22, 17, 14, 0.85)',
                        color: activePortion === 'full' ? 'var(--color-brass-light)' : 'rgba(246, 239, 228, 0.78)',
                      }}
                    >
                      Full Plate · ₹{dish.fullPrice}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPortion('half')}
                      style={{
                        flex: 1,
                        padding: '10px 12px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        border:
                          activePortion === 'half'
                            ? '1.5px solid var(--color-brass)'
                            : '1px solid rgba(184, 154, 100, 0.25)',
                        backgroundColor:
                          activePortion === 'half' ? 'rgba(200, 169, 126, 0.2)' : 'rgba(22, 17, 14, 0.85)',
                        color: activePortion === 'half' ? 'var(--color-brass-light)' : 'rgba(246, 239, 228, 0.78)',
                      }}
                    >
                      Half Plate · ₹{dish.halfPrice}
                    </button>
                  </div>
                )}

                {/* Subtotal Display */}
                <span style={{ fontSize: '16px', fontWeight: 600, color: 'var(--color-brass-light)' }}>
                  Total: ₹{activePrice * selectedQty}
                </span>
              </div>

              {/* Add to Cart Button */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleAddToCart}
                  style={{
                    flex: 1,
                    minWidth: '200px',
                    padding: '14px 24px',
                    backgroundColor: justAdded ? 'var(--color-veg)' : 'var(--color-brass)',
                    color: justAdded ? '#FFFFFF' : '#0D1411',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    transition: 'background-color 0.25s ease, transform 0.15s ease',
                  }}
                >
                  {justAdded ? (
                    <>
                      <Check size={16} />
                      <span>Added to Dining Cart!</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={16} />
                      <span>Add to Order · ₹{activePrice * selectedQty}</span>
                    </>
                  )}
                </button>

                <WishlistButton
                  menuItemId={dish.id}
                  dish={{
                    menu_item_id: dish.id,
                    name: dish.name,
                    slug: dish.slug,
                    description: dish.description,
                    price: dish.price,
                    image: typeof dish.image === 'string' ? dish.image : dish.image?.src || '',
                    category: dish.categoryId,
                    available: true,
                    isVeg: true,
                  }}
                  size="md"
                  showLabel
                />

                {currentInCart > 0 && (
                  <button
                    type="button"
                    onClick={openCart}
                    style={{
                      padding: '14px 20px',
                      backgroundColor: 'transparent',
                      color: 'var(--color-brass)',
                      border: '1px solid rgba(184, 154, 100, 0.4)',
                      borderRadius: '6px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <span>View Cart ({currentInCart})</span>
                  </button>
                )}
              </div>
            </div>

            {/* Back link */}
            <div style={{ paddingTop: '8px' }}>
              <Link
                href="/menu"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'rgba(246, 239, 228, 0.7)',
                  fontSize: '13px',
                  textDecoration: 'none',
                  transition: 'color 0.2s',
                }}
              >
                <ArrowLeft size={14} />
                <span>Return to Full Menu</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Verified Diner Impressions for this Dish */}
      <section style={{ backgroundColor: '#16110E', borderTop: '1px solid rgba(184, 154, 100, 0.15)', padding: '48px 0 64px' }}>
        <div className="container" style={{ maxWidth: '960px', margin: '0 auto', padding: '0 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
            <div>
              <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 600, color: 'var(--color-brass)', display: 'block', marginBottom: '4px' }}>
                Culinary Social Proof
              </span>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', fontWeight: 400, color: 'var(--color-text-inverse)', margin: 0 }}>
                Guest Impressions on <em style={{ fontStyle: 'italic', color: 'var(--color-brass-light)' }}>{dish.name}</em>
              </h3>
            </div>

            <Link
              href="/reviews"
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--color-brass-light)',
                border: '1px solid rgba(184, 154, 100, 0.3)',
                padding: '8px 16px',
                borderRadius: '6px',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <MessageSquareQuote size={14} />
              <span>Share Review for this Dish →</span>
            </Link>
          </div>

          {dishReviews.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              {dishReviews.map((r) => (
                <div
                  key={r.id}
                  style={{
                    padding: '22px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(38, 31, 26, 0.7)',
                    border: '1px solid rgba(184, 154, 100, 0.2)',
                  }}
                >
                  <div style={{ display: 'flex', color: 'var(--color-brass)', marginBottom: '8px' }}>
                    {[...Array(r.rating || 5)].map((_, i) => (
                      <Star key={i} size={14} fill="var(--color-brass)" stroke="var(--color-brass)" />
                    ))}
                  </div>
                  <blockquote style={{ margin: '0 0 12px', fontSize: '14px', lineHeight: 1.6, fontStyle: 'italic', color: 'rgba(246, 239, 228, 0.9)' }}>
                    “{r.comment}”
                  </blockquote>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'rgba(246, 239, 228, 0.6)' }}>
                    <span style={{ fontWeight: 600, color: '#F6EFE4' }}>{r.customerName}</span>
                    <span>{new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '24px', borderRadius: '10px', backgroundColor: 'rgba(38, 31, 26, 0.4)', border: '1px dashed rgba(184, 154, 100, 0.25)', textAlign: 'center' }}>
              <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'rgba(246, 239, 228, 0.7)' }}>
                Have you tasted our handcrafted {dish.name}? Share your review to help fellow vegetarian food lovers.
              </p>
              <Link
                href="/reviews"
                style={{
                  padding: '8px 18px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--color-brass)',
                  color: '#16110E',
                  fontSize: '12px',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-block',
                }}
              >
                Write First Review for this Dish
              </Link>
            </div>
          )}
        </div>
      </section>

      <PageClosingCta
        title={`Savor our ${dish.name} at`}
        accentWord="Hestiia"
        subtitle="Prepared fresh to order in our pure vegetarian kitchen in Shyam Nagar, Kanpur."
      />
    </>
  )
}
