'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Copy, Check, Clock, Sparkles, Users, UtensilsCrossed, ArrowRight } from 'lucide-react'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import { OFFERS_CONFIG } from '../content/offers'
import { RESTAURANT } from '../content/restaurant'
import { InstagramIcon } from '../components/icons/InstagramIcon'
import { FacebookIcon } from '../components/icons/FacebookIcon'
import { promotionsService, cleanPromotionItem } from '../services/promotions.service'
import type { Promotion } from '../types/api'

export default function Offers() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    promotionsService
      .getPromotions()
      .then((data) => {
        if (isMounted) {
          if (Array.isArray(data) && data.length > 0) {
            setPromotions(data)
          }
          setIsLoading(false)
        }
      })
      .catch(() => {
        if (isMounted) {
          setIsLoading(false)
        }
      })

    return () => {
      isMounted = false
    }
  }, [])

  const handleCopy = (code: string) => {
    if (!code) return
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => {
      setCopiedCode(null)
    }, 2000)
  }

  // Display either dynamic backend promotions or cleaned static fallback items
  const activeItems: Promotion[] =
    promotions.length > 0
      ? promotions
      : OFFERS_CONFIG.enabled && OFFERS_CONFIG.items && OFFERS_CONFIG.items.length > 0
      ? OFFERS_CONFIG.items.map((item, idx) => cleanPromotionItem(item, idx))
      : []

  const hasActiveOffers = activeItems.length > 0

  return (
    <>
      <PageHero
        title="Curated Dining"
        accentWord="Privileges"
        intro="Seasonal celebrations, festive packages, and exclusive dining privileges at our Shyam Nagar sanctuary."
        currentPage="Offers"
      />

      <section
        style={{
          padding: '64px 0 96px',
          backgroundColor: '#0E1713',
          minHeight: '45vh',
        }}
      >
        <div className="container">
          {!isLoading && !hasActiveOffers ? (
            /* Friendly Empty / Coming Soon State */
            <div
              style={{
                maxWidth: '620px',
                margin: '0 auto',
                padding: '48px 36px',
                borderRadius: '16px',
                backgroundColor: 'rgba(20, 38, 31, 0.75)',
                border: '1px solid rgba(184, 154, 100, 0.25)',
                textAlign: 'center',
                boxShadow: '0 20px 48px rgba(0, 0, 0, 0.4)',
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(184, 154, 100, 0.15)',
                  border: '1px solid rgba(184, 154, 100, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                  color: 'var(--color-brass)',
                }}
              >
                <Sparkles size={24} />
              </div>

              <span
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '11px',
                  fontWeight: 600,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'var(--color-brass)',
                  display: 'block',
                  marginBottom: '10px',
                }}
              >
                Seasonal Dining Specials
              </span>

              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(28px, 4vw, 38px)',
                  fontWeight: 300,
                  color: 'var(--color-text-inverse)',
                  margin: '0 0 16px',
                }}
              >
                New Offers <em style={{ fontStyle: 'italic', color: 'var(--color-brass-light)' }}>Coming Soon</em>
              </h2>

              <p
                style={{
                  fontSize: '14px',
                  lineHeight: 1.7,
                  color: 'rgba(246, 239, 228, 0.75)',
                  marginBottom: '32px',
                }}
              >
                We regularly introduce festive thali celebrations, holiday banquets, and weekday dining treats. Follow our official Instagram page to be the first to know about new perks and flash dining discounts.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
                {RESTAURANT.social.instagram && (
                  <a
                    href={RESTAURANT.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '13px 26px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--color-brass)',
                      color: '#0D1411',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '13px',
                      fontWeight: 600,
                      letterSpacing: '0.04em',
                      textDecoration: 'none',
                      boxShadow: '0 4px 16px rgba(184, 154, 100, 0.25)',
                      transition: 'transform 0.2s ease',
                    }}
                  >
                    <InstagramIcon size={16} />
                    <span>Follow @hestiiarestaurant on Instagram</span>
                  </a>
                )}

                {RESTAURANT.social.facebook && (
                  <a
                    href={RESTAURANT.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '13px 26px',
                      borderRadius: '8px',
                      backgroundColor: 'var(--color-brass)',
                      color: '#0D1411',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '13px',
                      fontWeight: 600,
                      letterSpacing: '0.04em',
                      textDecoration: 'none',
                      boxShadow: '0 4px 16px rgba(184, 154, 100, 0.25)',
                      transition: 'transform 0.2s ease',
                    }}
                  >
                    <FacebookIcon size={16} />
                    <span>Follow Hestiia on Facebook</span>
                  </a>
                )}
              </div>
            </div>
          ) : (
            /* Active Offers Grid */
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
                gap: '28px',
              }}
            >
              {activeItems.map((offer) => {
                const couponCode = offer.badge || 'SPECIAL'
                const isCopied = copiedCode === couponCode
                const validText = offer.endDate
                  ? new Date(offer.endDate).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                  : null

                return (
                  <article
                    key={offer.id}
                    style={{
                      borderRadius: '16px',
                      backgroundColor: 'rgba(18, 32, 26, 0.85)',
                      border: '1px solid rgba(184, 154, 100, 0.25)',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxShadow: '0 12px 32px rgba(0, 0, 0, 0.35)',
                      transition: 'transform 0.25s ease, border-color 0.25s ease',
                    }}
                  >
                    {/* Visual Banner */}
                    <div
                      style={{
                        position: 'relative',
                        width: '100%',
                        height: '180px',
                        overflow: 'hidden',
                        backgroundColor: '#14261F',
                      }}
                    >
                      <img
                        src={offer.image || '/gallery/north-indian-curry-feast.webp'}
                        alt={offer.title}
                        loading="lazy"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background:
                            'linear-gradient(to top, rgba(14, 23, 19, 0.95) 0%, rgba(14, 23, 19, 0.2) 60%, transparent 100%)',
                        }}
                      />

                      {/* Badge / Discount Tag */}
                      <div
                        style={{
                          position: 'absolute',
                          top: '12px',
                          left: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '5px 10px',
                          borderRadius: '6px',
                          backgroundColor: 'rgba(14, 23, 19, 0.85)',
                          border: '1px solid var(--color-brass)',
                          color: 'var(--color-brass)',
                          fontSize: '11px',
                          fontWeight: 700,
                          letterSpacing: '0.06em',
                          textTransform: 'uppercase',
                          backdropFilter: 'blur(4px)',
                        }}
                      >
                        <Sparkles size={12} />
                        <span>{offer.badge || 'Chef Special'}</span>
                      </div>

                      {offer.serves && (
                        <div
                          style={{
                            position: 'absolute',
                            bottom: '10px',
                            right: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            backgroundColor: 'rgba(14, 23, 19, 0.85)',
                            color: 'rgba(246, 239, 228, 0.8)',
                            fontSize: '11px',
                            fontWeight: 600,
                          }}
                        >
                          <Users size={12} color="var(--color-brass)" />
                          <span>Serves {offer.serves}</span>
                        </div>
                      )}
                    </div>

                    {/* Card Content */}
                    <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <div style={{ marginBottom: '14px' }}>
                        <h3
                          style={{
                            fontFamily: 'var(--font-serif)',
                            fontSize: '22px',
                            fontWeight: 400,
                            color: 'var(--color-text-inverse)',
                            margin: '0 0 6px',
                            lineHeight: 1.3,
                          }}
                        >
                          {offer.title}
                        </h3>

                        {offer.subtitle && (
                          <p
                            style={{
                              fontSize: '13px',
                              lineHeight: 1.6,
                              color: 'rgba(246, 239, 228, 0.75)',
                              margin: 0,
                            }}
                          >
                            {offer.subtitle}
                          </p>
                        )}
                      </div>

                      {/* Pricing Display */}
                      {offer.price > 0 && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'baseline',
                            gap: '10px',
                            marginBottom: '16px',
                            padding: '10px 14px',
                            borderRadius: '8px',
                            backgroundColor: 'rgba(27, 77, 62, 0.25)',
                            border: '1px solid rgba(27, 77, 62, 0.4)',
                          }}
                        >
                          <span
                            style={{
                              fontSize: '20px',
                              fontWeight: 700,
                              color: 'var(--color-brass-light)',
                              fontFamily: 'var(--font-serif)',
                            }}
                          >
                            ₹{offer.price}
                          </span>
                          {offer.originalPrice > offer.price && (
                            <>
                              <span
                                style={{
                                  fontSize: '13px',
                                  color: 'rgba(246, 239, 228, 0.45)',
                                  textDecoration: 'line-through',
                                }}
                              >
                                ₹{offer.originalPrice}
                              </span>
                              {offer.discountPercent && (
                                <span
                                  style={{
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    color: '#4ADE80',
                                    backgroundColor: 'rgba(74, 222, 128, 0.12)',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                  }}
                                >
                                  {offer.discountPercent}% OFF
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      )}

                      {/* Included Items Pills */}
                      {Array.isArray(offer.items) && offer.items.length > 0 && (
                        <div style={{ marginTop: 'auto', marginBottom: '18px' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.08em',
                              color: 'var(--color-brass)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '5px',
                              marginBottom: '8px',
                              fontWeight: 600,
                            }}
                          >
                            <UtensilsCrossed size={12} />
                            Included Delicacies:
                          </span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {offer.items.map((item, idx) => (
                              <span
                                key={idx}
                                style={{
                                  fontSize: '11px',
                                  padding: '3px 8px',
                                  borderRadius: '4px',
                                  backgroundColor: 'rgba(246, 239, 228, 0.06)',
                                  border: '1px solid rgba(246, 239, 228, 0.12)',
                                  color: 'rgba(246, 239, 228, 0.85)',
                                }}
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Card Footer */}
                      <div
                        style={{
                          borderTop: '1px solid rgba(184, 154, 100, 0.15)',
                          paddingTop: '14px',
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '10px',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleCopy(couponCode)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            backgroundColor: isCopied
                              ? 'rgba(74, 222, 128, 0.15)'
                              : 'rgba(184, 154, 100, 0.15)',
                            border: `1px dashed ${isCopied ? '#4ADE80' : 'var(--color-brass)'}`,
                            color: isCopied ? '#4ADE80' : 'var(--color-brass)',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                          }}
                        >
                          {isCopied ? (
                            <>
                              <Check size={12} />
                              <span>COPIED</span>
                            </>
                          ) : (
                            <>
                              <Copy size={12} />
                              <span>{couponCode}</span>
                            </>
                          )}
                        </button>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {validText && (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '11px',
                                color: 'rgba(246, 239, 228, 0.5)',
                              }}
                            >
                              <Clock size={12} />
                              Till {validText}
                            </span>
                          )}

                          <Link
                            href="/menu"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '12px',
                              fontWeight: 600,
                              color: 'var(--color-brass-light)',
                              textDecoration: 'none',
                            }}
                          >
                            <span>Order</span>
                            <ArrowRight size={13} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <PageClosingCta
        title="Reserve Your Table for Special"
        accentWord="Privileges"
        subtitle="Call directly to plan custom banquets, party catering, or festival dinner reservations."
      />
    </>
  )
}
