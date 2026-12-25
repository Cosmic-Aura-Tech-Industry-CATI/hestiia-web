'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import CuisineSection from '../components/CuisineSection'
import northIndianImg from '../assets/images/cuisine_north_indian.webp'
import chineseImg from '../assets/images/cuisine_chinese.webp'
import continentalImg from '../assets/images/cuisine_continental.webp'
import beveragesDessertsImg from '../assets/images/cuisine_beverages_desserts.webp'

interface ShowcaseMenuItem {
  name: string
  price: number
}

interface CuisineTabData {
  id: string
  label: string
  tagline: string
  description: string
  image: string
  imageAlt: string
  items: ShowcaseMenuItem[]
}

/**
 * All dish names & prices verified directly against Hestiia menu 2026.pdf
 */
const CUISINE_TABS: CuisineTabData[] = [
  {
    id: 'north-indian',
    label: 'North Indian',
    tagline: 'Traditional Indian & Tandoor',
    description:
      'Slow-simmered paneer gravies, velvety Dal Makhani, smoky tandoori starters, aromatic biryanis, and freshly baked breads straight from the clay oven.',
    image: northIndianImg.src,
    imageAlt: 'North Indian spread featuring Paneer Butter Masala, Dal Makhani, Paneer Tikka, Biryani, and Butter Naan',
    items: [
      { name: 'Paneer Butter Masala', price: 315 },
      { name: 'Kadhai Paneer', price: 305 },
      { name: 'Dal Makhani', price: 249 },
      { name: 'Paneer Tikka (6 Pcs.)', price: 265 },
      { name: 'Tandoori Platter', price: 429 },
      { name: 'Veg Biryani', price: 209 },
      { name: 'Butter Naan', price: 49 },
      { name: 'Laccha Paratha', price: 49 },
    ],
  },
  {
    id: 'chinese',
    label: 'Chinese Cuisine',
    tagline: 'Wok-Tossed & Bold',
    description:
      'High-flame wok specials balancing crisp vegetables, fiery chillies, savoury sauces, and golden starters.',
    image: chineseImg.src,
    imageAlt: 'Chinese Cuisine spread with Hakka Noodles, Chilli Paneer, Spring Rolls, and Veg Manchurian',
    items: [
      { name: 'Chilli Paneer (Dry/Gravy)', price: 239 },
      { name: 'Veg Manchurian (Dry/Gravy)', price: 205 },
      { name: 'Honey Chilli Potato', price: 185 },
      { name: 'Spring Roll', price: 185 },
      { name: 'Hakka Noodles', price: 205 },
      { name: 'Veg Fried Rice', price: 185 },
      { name: 'Hestiia Special Noodles', price: 239 },
      { name: 'Chinese Platter', price: 429 },
    ],
  },
  {
    id: 'continental',
    label: 'Continental',
    tagline: 'Baked, Grilled & Creamy',
    description:
      'Hand-stretched loaded pizzas, rich creamy pastas, gourmet cottage cheese burgers, and crisp comfort bites.',
    image: continentalImg.src,
    imageAlt: 'Continental spread featuring loaded veg pizza, creamy White Sauce Pasta, cottage cheese burger, and garlic bread',
    items: [
      { name: 'Hestiia Special Pizza', price: 349 },
      { name: 'Farm Fresh Pizza', price: 275 },
      { name: 'Pink Sauce Pasta', price: 285 },
      { name: 'White Sauce Pasta', price: 275 },
      { name: 'Cottage Cheese Burger', price: 189 },
      { name: 'Double Decker Burger', price: 169 },
      { name: 'Cheese Fries', price: 119 },
      { name: 'Garlic Bread (6 Pcs.)', price: 89 },
    ],
  },
  {
    id: 'beverages-desserts',
    label: 'Beverages & Desserts',
    tagline: 'Sip, Savour & Indulge',
    description:
      'House-special mocktails, thick ice-cream shakes, traditional Indian sweets, and warm chocolate desserts.',
    image: beveragesDessertsImg.src,
    imageAlt: 'Beverages and desserts spread with Blue Lagoon mocktail, Oreo shake, Gulab Jamun, and chocolate brownie',
    items: [
      { name: 'Hestiia Special Mocktail', price: 199 },
      { name: 'Blue Lagoon', price: 149 },
      { name: 'Hestiia Special Shake', price: 199 },
      { name: 'Cold Coffee', price: 149 },
      { name: 'Rasmalai', price: 59 },
      { name: 'Hot Chocolate With Brownie', price: 149 },
      { name: 'Gulab Jamun (2 Pcs.)', price: 89 },
      { name: 'Fresh Lime Soda', price: 85 },
    ],
  },
]

const AUTO_ROTATE_MS = 4500

export default function Cuisines() {
  const [activeTabId, setActiveTabId] = useState<string>(CUISINE_TABS[0].id)
  const [isPaused, setIsPaused] = useState(false)
  const activeIndex = Math.max(0, CUISINE_TABS.findIndex((t) => t.id === activeTabId))
  const activeTab = CUISINE_TABS[activeIndex] ?? CUISINE_TABS[0]

  useEffect(() => {
    if (isPaused) return
    const timer = window.setInterval(() => {
      setActiveTabId((prev) => {
        const idx = CUISINE_TABS.findIndex((t) => t.id === prev)
        const nextIdx = (idx + 1) % CUISINE_TABS.length
        return CUISINE_TABS[nextIdx].id
      })
    }, AUTO_ROTATE_MS)
    return () => window.clearInterval(timer)
  }, [isPaused, activeTabId])

  return (
    <>
      <PageHero
        eyebrow="100% Pure Vegetarian · Four Signature Kitchens"
        title="Four Cuisines, Endless"
        accentWord="Cravings"
        intro="From slow-simmered North Indian curries and smoky tandoori platters to bold wok-tossed Chinese, creamy Continental classics, signature mocktails, and indulgent desserts."
        currentPage="Cuisines"
      />

      {/* 1. Core Cuisine Visual Showcase */}
      <CuisineSection />

      {/* 2. Interactive Tabbed Split-Showcase */}
      <section
        id="culinary-worlds"
        aria-labelledby="culinary-worlds-heading"
        style={{
          padding: 'clamp(64px, 8vw, 96px) 0',
          background: 'linear-gradient(180deg, #111715 0%, #1A1712 100%)',
          borderTop: '1px solid rgba(212, 175, 122, 0.16)',
        }}
      >
        <div className="container" style={{ maxWidth: '1220px', margin: '0 auto', padding: '0 20px' }}>
          {/* Section Header */}
          <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 36px' }}>
            <span
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: '#D4AF7A',
                display: 'block',
                marginBottom: '12px',
              }}
            >
              Crafted to Order
            </span>
            <h2
              id="culinary-worlds-heading"
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(30px, 4vw, 48px)',
                fontWeight: 400,
                color: '#FFFFFF',
                margin: '0 0 14px',
                lineHeight: 1.15,
              }}
            >
              Explore Our <em style={{ fontStyle: 'italic', color: '#D4AF7A' }}>Culinary Worlds</em>
            </h2>
            <p
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '14.5px',
                lineHeight: 1.7,
                color: 'rgba(246, 239, 228, 0.74)',
                margin: 0,
              }}
            >
              Pure vegetarian flavours brought together across four signature kitchens—freshly prepared with whole spices and house-made sauces.
            </p>
          </div>

          {/* Centered Pill Tabs */}
          <div
            role="tablist"
            aria-label="Cuisine Categories"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '10px',
              marginBottom: '40px',
            }}
          >
            {CUISINE_TABS.map((tab) => {
              const isActive = tab.id === activeTab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`cuisine-panel-${tab.id}`}
                  onClick={() => setActiveTabId(tab.id)}
                  style={{
                    padding: '11px 22px',
                    borderRadius: '999px',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '13px',
                    fontWeight: isActive ? 700 : 500,
                    letterSpacing: '0.04em',
                    cursor: 'pointer',
                    border: isActive ? '1px solid #D4AF7A' : '1px solid rgba(212, 175, 122, 0.28)',
                    backgroundColor: isActive ? '#D4AF7A' : 'rgba(26, 23, 18, 0.55)',
                    color: isActive ? '#111715' : 'rgba(246, 239, 228, 0.88)',
                    transition: 'background-color 0.22s ease, color 0.22s ease, border-color 0.22s ease',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          {/* Split Showcase Card (Horizontal: 44% Image / 56% Content on Desktop, Stacked on Mobile) */}
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            style={{
              position: 'relative',
              overflow: 'hidden',
              backgroundColor: 'rgba(22, 19, 15, 0.82)',
              border: '1px solid rgba(212, 175, 122, 0.22)',
              borderRadius: '20px',
              padding: 'clamp(18px, 2.4vw, 28px)',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
            }}
          >
            {/* Live Auto-Rotation Gold Progress Bar */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '3px',
                backgroundColor: 'rgba(212, 175, 122, 0.14)',
              }}
            >
              <motion.div
                key={`${activeTab.id}-${isPaused ? 'paused' : 'play'}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: isPaused ? 0 : 1 }}
                transition={{ duration: isPaused ? 0.15 : AUTO_ROTATE_MS / 1000, ease: 'linear' }}
                style={{
                  height: '100%',
                  transformOrigin: 'left center',
                  background: 'linear-gradient(90deg, #B89A64, #E4CBA4)',
                }}
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab.id}
                id={`cuisine-panel-${activeTab.id}`}
                role="tabpanel"
                initial={{ opacity: 0, x: 26 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -26 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="hestiia-cuisine-split-grid"
              >
                {/* Left Column (44%): Compact Horizontal Rounded Image + Badge */}
                <div className="hestiia-cuisine-split-image-wrap">
                  <img
                    src={activeTab.image}
                    alt={activeTab.imageAlt}
                    loading="lazy"
                    decoding="async"
                    width={960}
                    height={720}
                    className="hestiia-cuisine-split-image"
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(180deg, rgba(17, 23, 21, 0.1) 35%, rgba(17, 23, 21, 0.72) 100%)',
                      pointerEvents: 'none',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: '16px',
                      left: '16px',
                      backgroundColor: 'rgba(17, 23, 21, 0.88)',
                      border: '1px solid rgba(212, 175, 122, 0.55)',
                      color: '#D4AF7A',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '11px',
                      fontWeight: 600,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      padding: '6px 14px',
                      borderRadius: '999px',
                    }}
                  >
                    {activeTab.tagline}
                  </span>
                </div>

                {/* Right Column (55%): Heading + 2-col Dotted Menu List + Action Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minWidth: 0 }}>
                  <div>
                    <h3
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: 'clamp(28px, 3vw, 38px)',
                        fontWeight: 400,
                        color: '#FFFFFF',
                        margin: '0 0 10px',
                        lineHeight: 1.15,
                      }}
                    >
                      {activeTab.label}
                    </h3>
                    <p
                      style={{
                        fontFamily: 'var(--font-sans)',
                        fontSize: '14px',
                        lineHeight: 1.65,
                        color: 'rgba(246, 239, 228, 0.74)',
                        margin: '0 0 26px',
                      }}
                    >
                      {activeTab.description}
                    </p>

                    {/* 2-Column Clean Dish List (No Prices) */}
                    <div className="hestiia-cuisine-split-menu-grid">
                      {activeTab.items.map((item) => (
                        <div
                          key={item.name}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            minWidth: 0,
                            paddingBottom: '4px',
                          }}
                        >
                          <span
                            aria-hidden="true"
                            style={{
                              width: '5px',
                              height: '5px',
                              borderRadius: '50%',
                              backgroundColor: '#D4AF7A',
                              flexShrink: 0,
                            }}
                          />
                          <span
                            style={{
                              fontFamily: 'var(--font-sans)',
                              fontSize: '14px',
                              fontWeight: 500,
                              color: '#F6EFE4',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {item.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Action Bar */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '12px',
                      marginTop: '30px',
                      paddingTop: '22px',
                      borderTop: '1px solid rgba(212, 175, 122, 0.16)',
                    }}
                  >
                    <Link
                      href="/menu"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '12px 24px',
                        borderRadius: '8px',
                        backgroundColor: '#D4AF7A',
                        color: '#111715',
                        fontFamily: 'var(--font-sans)',
                        fontSize: '12px',
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        textDecoration: 'none',
                      }}
                    >
                      <span>View Full Menu</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>

                    <Link
                      href="/contact#reserve-form"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '12px 24px',
                        borderRadius: '8px',
                        border: '1px solid rgba(212, 175, 122, 0.55)',
                        backgroundColor: 'transparent',
                        color: '#D4AF7A',
                        fontFamily: 'var(--font-sans)',
                        fontSize: '12px',
                        fontWeight: 600,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        textDecoration: 'none',
                      }}
                    >
                      Reserve a Table
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <style>{`
          .hestiia-cuisine-split-grid {
            display: grid;
            grid-template-columns: 44% minmax(0, 1fr);
            gap: 28px;
            align-items: center;
          }
          .hestiia-cuisine-split-image-wrap {
            position: relative;
            width: 100%;
            aspect-ratio: 16 / 10;
            max-height: 360px;
            border-radius: 14px;
            overflow: hidden;
            background-color: #111715;
          }
          .hestiia-cuisine-split-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
            transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
          }
          .hestiia-cuisine-split-image-wrap:hover .hestiia-cuisine-split-image {
            transform: scale(1.05);
          }
          .hestiia-cuisine-split-menu-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px 24px;
          }
          @media (max-width: 960px) {
            .hestiia-cuisine-split-grid {
              grid-template-columns: 1fr;
              gap: 22px;
            }
            .hestiia-cuisine-split-image-wrap {
              max-height: 320px;
            }
          }
          @media (max-width: 600px) {
            .hestiia-cuisine-split-menu-grid {
              grid-template-columns: 1fr;
              gap: 10px;
            }
          }
        `}</style>
      </section>

      {/* 3. Closing CTA Band */}
      <PageClosingCta
        title="Savor Every Flavor at"
        accentWord="Hestiia"
        subtitle="Explore our pure vegetarian delicacies live at our Shyam Nagar sanctuary."
      />
    </>
  )
}
