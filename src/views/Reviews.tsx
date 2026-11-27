'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  Star,
  ExternalLink,
  Edit3,
  X,
  CheckCircle2,
  ShieldCheck,
  MessageSquare,
  Sparkles,
  Filter,
  Search,
  Loader2,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import { RATINGS } from '../content/ratings'
import { RESTAURANT } from '../content/restaurant'
import { reviewsService, computeReviewStats } from '../services/reviews.service'
import type { ReviewItem, CreateReviewDto, ReviewStats } from '../types/api'

export default function Reviews() {
  const [reviews, setReviews] = useState<ReviewItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedFilter, setSelectedFilter] = useState<'all' | '5' | '4' | 'reply'>('all')
  const [selectedDishFilter, setSelectedDishFilter] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [hoveredStar, setHoveredStar] = useState<number | null>(null)
  const [reviewForm, setReviewForm] = useState<CreateReviewDto>({
    customerName: '',
    rating: 5,
    comment: '',
    dishName: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedSuccess, setSubmittedSuccess] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const googleWriteReviewUrl = 'https://search.google.com/local/writereview?placeid=ChIJXQe5b0X_vDsR3bK2mCq0PBI'
  const googleViewAllUrl = RESTAURANT.platforms.googleMaps

  // Fetch approved reviews from backend
  useEffect(() => {
    let isMounted = true

    reviewsService
      .getApprovedReviews()
      .then((data) => {
        if (isMounted) {
          setReviews(data)
          setIsLoading(false)
        }
      })
      .catch((err) => {
        console.warn('[Reviews] Error fetching live reviews:', err)
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  // Derive stats dynamically from live reviews
  const stats: ReviewStats = useMemo(() => computeReviewStats(reviews), [reviews])

  // Filtered reviews based on active tab, dish filter, and search
  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      // Star/Reply filter
      if (selectedFilter === '5' && r.rating !== 5) return false
      if (selectedFilter === '4' && r.rating !== 4) return false
      if (selectedFilter === 'reply' && !r.staffReply) return false

      // Dish filter
      if (selectedDishFilter) {
        if (!r.dishName || !r.dishName.toLowerCase().includes(selectedDishFilter.toLowerCase())) {
          return false
        }
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim()
        const matchName = r.customerName.toLowerCase().includes(q)
        const matchComment = r.comment.toLowerCase().includes(q)
        const matchDish = r.dishName ? r.dishName.toLowerCase().includes(q) : false
        if (!matchName && !matchComment && !matchDish) return false
      }

      return true
    })
  }, [reviews, selectedFilter, selectedDishFilter, searchQuery])

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!reviewForm.customerName.trim() || !reviewForm.comment.trim()) {
      setErrorMsg('Please enter your name and a brief review of your dining experience.')
      return
    }

    try {
      setIsSubmitting(true)
      const res = await reviewsService.submitReview(reviewForm)
      if (res.success) {
        setSubmittedSuccess(true)
        setReviewForm({ customerName: '', rating: 5, comment: '', dishName: '' })
      } else {
        setErrorMsg(res.message || 'Unable to submit review. Please try again.')
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Network error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Star label descriptors
  const getRatingDescriptor = (r: number) => {
    switch (r) {
      case 5:
        return 'Exceptional Dining (5★)'
      case 4:
        return 'Very Good Experience (4★)'
      case 3:
        return 'Satisfactory Visit (3★)'
      case 2:
        return 'Room for Improvement (2★)'
      case 1:
        return 'Needs Attention (1★)'
      default:
        return '5 Stars'
    }
  }

  return (
    <>
      <PageHero
        title="Verified Guest"
        accentWord="Impressions"
        intro="Authentic community reviews, verified diner ratings, and satvik dining memories from across Kanpur."
        currentPage="Reviews"
      />

      {/* 1. Dynamic Platform & Community Scorecard */}
      <section style={{ padding: '64px 0 48px', backgroundColor: '#1A1410' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '44px' }}>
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
              Independent Community Scorecard
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(28px, 3.5vw, 42px)',
                fontWeight: 300,
                color: 'var(--color-text-inverse)',
                margin: 0,
              }}
            >
              Our Diners' <em style={{ fontStyle: 'italic', color: 'var(--color-brass-light)' }}>Consensus</em>
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '20px',
              maxWidth: '960px',
              margin: '0 auto',
            }}
          >
            {[
              {
                name: 'Google Rating',
                rating: `${RATINGS.find((r) => r.platform === 'Google')?.score || 4.6} ★`,
                count: '1,200+ Verified Diners',
                score: '4.6 / 5.0 on Google Maps',
              },
              {
                name: 'Zomato Dining',
                rating: `${RATINGS.find((r) => r.platform === 'Zomato')?.score || 4.4} ★`,
                count: '164+ Delivery & Dining',
                score: 'Top Choice in Shyam Nagar',
              },
              {
                name: 'EazyDiner Top-Rated',
                rating: `${RATINGS.find((r) => r.platform === 'EazyDiner')?.score || 4.2} ★`,
                count: '733+ Reviews',
                score: 'Diner Recommended',
              },
              {
                name: 'Direct Guest Rating',
                rating: `${stats.averageRating} ★`,
                count: `${stats.totalReviews > 0 ? stats.totalReviews : '50+'} Reviews on Wall`,
                score: '100% Satvik Pure Veg',
              },
            ].map((p, idx) => (
              <div
                key={idx}
                style={{
                  padding: '24px 20px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(38, 31, 26, 0.75)',
                  border: '1px solid rgba(184, 154, 100, 0.2)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-brass)', marginBottom: '4px' }}>
                  {p.rating}
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#F6EFE4', marginBottom: '4px' }}>
                  {p.name}
                </div>
                <div style={{ fontSize: '12px', color: 'rgba(246, 239, 228, 0.6)' }}>
                  {p.count}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Diner Testimonials & Live Submissions */}
      <section style={{ padding: '64px 0 80px', backgroundColor: '#16110E' }}>
        <div className="container" style={{ maxWidth: '1080px', margin: '0 auto', padding: '0 20px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '20px',
              marginBottom: '32px',
            }}
          >
            <div>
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
                Verified Guest Quotes
              </span>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(28px, 3.5vw, 42px)',
                  fontWeight: 300,
                  color: 'var(--color-text-inverse)',
                  margin: 0,
                }}
              >
                Words from <em style={{ fontStyle: 'italic', color: 'var(--color-brass-light)' }}>Our Diners</em>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsModalOpen(true)
                setSubmittedSuccess(false)
                setErrorMsg(null)
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                borderRadius: '8px',
                backgroundColor: 'var(--color-brass)',
                color: '#16110E',
                fontSize: '13px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                cursor: 'pointer',
                border: 'none',
                boxShadow: '0 4px 14px rgba(184, 154, 100, 0.3)',
              }}
            >
              <Edit3 size={15} />
              <span>Share Your Dining Experience</span>
            </button>
          </div>

          {/* Interactive Filters & Search Bar */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '28px',
              padding: '16px',
              borderRadius: '10px',
              backgroundColor: 'rgba(38, 31, 26, 0.5)',
              border: '1px solid rgba(184, 154, 100, 0.15)',
            }}
          >
            {/* Filter Tabs */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: 'rgba(246, 239, 228, 0.6)', display: 'flex', alignItems: 'center', gap: '4px', marginRight: '4px' }}>
                <Filter size={13} /> Filter:
              </span>
              {[
                { id: 'all', label: 'All Reviews' },
                { id: '5', label: '5 Stars ★' },
                { id: '4', label: '4 Stars ★' },
                { id: 'reply', label: 'With Staff Response' },
              ].map((tab) => {
                const isActive = selectedFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setSelectedFilter(tab.id as any)
                    }}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: 600,
                      border: isActive ? '1px solid var(--color-brass)' : '1px solid rgba(184, 154, 100, 0.2)',
                      backgroundColor: isActive ? 'rgba(184, 154, 100, 0.2)' : 'transparent',
                      color: isActive ? 'var(--color-brass-light)' : 'rgba(246, 239, 228, 0.7)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {tab.label}
                  </button>
                )
              })}

              {selectedDishFilter && (
                <button
                  type="button"
                  onClick={() => setSelectedDishFilter(null)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontSize: '11px',
                    fontWeight: 700,
                    backgroundColor: 'rgba(184, 154, 100, 0.25)',
                    border: '1px solid var(--color-brass)',
                    color: 'var(--color-brass-light)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <span>Dish: {selectedDishFilter}</span>
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Live Search */}
            <div style={{ position: 'relative', minWidth: '220px' }}>
              <Search
                size={14}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(246, 239, 228, 0.4)' }}
              />
              <input
                type="text"
                placeholder="Search reviews or dish..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 34px',
                  borderRadius: '20px',
                  backgroundColor: '#0E1612',
                  border: '1px solid rgba(184, 154, 100, 0.25)',
                  color: '#F6EFE4',
                  fontSize: '12px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          {/* Popular Dishes Mentioned Pills */}
          {stats.popularDishesMentioned.length > 0 && !selectedDishFilter && (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
              <span style={{ fontSize: '11px', color: 'var(--color-brass)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
                Popular in Reviews:
              </span>
              {stats.popularDishesMentioned.map((dish) => (
                <button
                  key={dish}
                  type="button"
                  onClick={() => setSelectedDishFilter(dish)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '12px',
                    fontSize: '11px',
                    backgroundColor: 'rgba(26, 20, 16, 0.6)',
                    border: '1px solid rgba(184, 154, 100, 0.2)',
                    color: 'rgba(246, 239, 228, 0.8)',
                    cursor: 'pointer',
                  }}
                >
                  {dish}
                </button>
              ))}
            </div>
          )}

          {/* Reviews Grid */}
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-brass)' }}>
              <Loader2 size={24} className="animate-spin" style={{ margin: '0 auto 12px' }} />
              <span style={{ fontSize: '14px' }}>Loading verified diner reviews...</span>
            </div>
          ) : filteredReviews.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '60px 20px',
                borderRadius: '12px',
                backgroundColor: 'rgba(38, 31, 26, 0.4)',
                border: '1px dashed rgba(184, 154, 100, 0.3)',
                marginBottom: '40px',
              }}
            >
              <MessageSquare size={32} color="var(--color-brass)" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', color: '#F6EFE4', margin: '0 0 6px' }}>
                No reviews found matching your filter
              </h3>
              <p style={{ fontSize: '13px', color: 'rgba(246, 239, 228, 0.65)', margin: '0 0 16px' }}>
                Try resetting your search or filter options.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedFilter('all')
                  setSelectedDishFilter(null)
                  setSearchQuery('')
                }}
                style={{
                  padding: '8px 18px',
                  borderRadius: '6px',
                  backgroundColor: 'rgba(184, 154, 100, 0.2)',
                  border: '1px solid var(--color-brass)',
                  color: 'var(--color-brass-light)',
                  fontSize: '12px',
                  cursor: 'pointer',
                }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '24px',
                marginBottom: '48px',
              }}
            >
              {filteredReviews.map((r) => (
                <div
                  key={r.id}
                  style={{
                    padding: '28px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(38, 31, 26, 0.75)',
                    border: '1px solid rgba(184, 154, 100, 0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '16px',
                  }}
                >
                  <div>
                    {/* Stars and Source Badge */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', color: 'var(--color-brass)' }}>
                        {[...Array(r.rating || 5)].map((_, i) => (
                          <Star key={i} size={15} fill="var(--color-brass)" stroke="var(--color-brass)" />
                        ))}
                      </div>
                      <span
                        style={{
                          fontSize: '10px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                          padding: '2px 8px',
                          borderRadius: '10px',
                          backgroundColor: r.source === 'google' ? 'rgba(66, 133, 244, 0.15)' : 'rgba(184, 154, 100, 0.15)',
                          color: r.source === 'google' ? '#93C5FD' : 'var(--color-brass)',
                          border: `1px solid ${r.source === 'google' ? 'rgba(66, 133, 244, 0.3)' : 'rgba(184, 154, 100, 0.3)'}`,
                        }}
                      >
                        {r.source === 'google' ? 'Google Review' : 'Direct Diner'}
                      </span>
                    </div>

                    {/* Review Comment Quote */}
                    <blockquote
                      style={{
                        margin: 0,
                        fontFamily: 'var(--font-serif)',
                        fontSize: '16px',
                        lineHeight: 1.6,
                        color: 'var(--color-text-inverse)',
                        fontStyle: 'italic',
                      }}
                    >
                      “{r.comment}”
                    </blockquote>

                    {/* Official Management Staff Reply */}
                    {r.staffReply && (
                      <div
                        style={{
                          marginTop: '16px',
                          padding: '12px 14px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(184, 154, 100, 0.08)',
                          borderLeft: '3px solid var(--color-brass)',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: 'var(--color-brass)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.06em',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            marginBottom: '4px',
                          }}
                        >
                          <ShieldCheck size={13} /> Response from Hestiia Hospitality
                        </span>
                        <p style={{ margin: 0, fontSize: '13px', color: 'rgba(246, 239, 228, 0.85)', fontStyle: 'normal', lineHeight: 1.5 }}>
                          {r.staffReply}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Footer with Diner Name, Date & Fav Dish */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: '12px',
                      borderTop: '1px solid rgba(184, 154, 100, 0.12)',
                      fontSize: '12px',
                    }}
                  >
                    <div>
                      <span style={{ color: '#F6EFE4', fontWeight: 600, display: 'block' }}>{r.customerName}</span>
                      <span style={{ fontSize: '10px', color: 'rgba(246, 239, 228, 0.45)' }}>
                        {new Date(r.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                      </span>
                    </div>

                    {r.dishName && (
                      <span
                        onClick={() => setSelectedDishFilter(r.dishName || null)}
                        style={{
                          color: 'var(--color-brass)',
                          cursor: 'pointer',
                          textDecoration: 'underline',
                          textUnderlineOffset: '3px',
                          fontSize: '11px',
                        }}
                      >
                        Fav: {r.dishName}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Action Links */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '16px' }}>
            <a
              href={googleWriteReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 22px',
                borderRadius: '6px',
                backgroundColor: 'rgba(38, 31, 26, 0.8)',
                border: '1px solid rgba(184, 154, 100, 0.35)',
                color: 'var(--color-text-inverse)',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              <Edit3 size={15} color="var(--color-brass)" />
              <span>Review on Google Maps</span>
            </a>

            <a
              href={googleViewAllUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 22px',
                borderRadius: '6px',
                backgroundColor: 'rgba(38, 31, 26, 0.8)',
                border: '1px solid rgba(184, 154, 100, 0.35)',
                color: 'var(--color-text-inverse)',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              <ExternalLink size={15} color="var(--color-brass)" />
              <span>View All Google Reviews</span>
            </a>
          </div>
        </div>
      </section>

      {/* 3. Review Submission Modal */}
      {isModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(10, 8, 6, 0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '520px',
              backgroundColor: '#121A16',
              borderRadius: '16px',
              border: '1.5px solid var(--color-brass)',
              padding: '32px',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.75)',
              position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'none',
                border: 'none',
                color: 'rgba(246, 239, 228, 0.6)',
                cursor: 'pointer',
              }}
            >
              <X size={20} />
            </button>

            {submittedSuccess ? (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <CheckCircle2 size={48} color="#4ADE80" style={{ margin: '0 auto 16px' }} />
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', color: '#F6EFE4', margin: '0 0 10px' }}>
                  Thank You for Your Feedback!
                </h3>
                <p style={{ fontSize: '13px', color: 'rgba(246, 239, 228, 0.8)', lineHeight: 1.6, marginBottom: '24px' }}>
                  Your review has been successfully submitted to the Hestiia hospitality team. It will appear on our verified guest wall following quick verification.
                </p>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{
                    padding: '10px 28px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--color-brass)',
                    border: 'none',
                    color: '#16110E',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit}>
                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      letterSpacing: '0.15em',
                      textTransform: 'uppercase',
                      color: 'var(--color-brass)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      marginBottom: '6px',
                    }}
                  >
                    <Sparkles size={13} /> Guest Contribution
                  </span>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', color: 'var(--color-text-inverse)', margin: 0 }}>
                    Share Your Dining Experience
                  </h3>
                  <p style={{ fontSize: '13px', color: 'rgba(246, 239, 228, 0.65)', marginTop: '4px' }}>
                    Help fellow diners discover Kanpur's authentic pure vegetarian delicacies.
                  </p>
                </div>

                {errorMsg && (
                  <div
                    style={{
                      padding: '10px',
                      borderRadius: '6px',
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      color: '#F87171',
                      fontSize: '12px',
                      marginBottom: '16px',
                      textAlign: 'center',
                    }}
                  >
                    {errorMsg}
                  </div>
                )}

                {/* Interactive Star Rating Picker */}
                <div style={{ marginBottom: '18px', textAlign: 'center' }}>
                  <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, color: 'var(--color-brass)', marginBottom: '8px' }}>
                    Your Star Rating
                  </label>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                    {[1, 2, 3, 4, 5].map((s) => {
                      const activeVal = hoveredStar !== null ? hoveredStar : reviewForm.rating
                      const isFilled = s <= activeVal
                      return (
                        <button
                          key={s}
                          type="button"
                          onMouseEnter={() => setHoveredStar(s)}
                          onMouseLeave={() => setHoveredStar(null)}
                          onClick={() => setReviewForm({ ...reviewForm, rating: s })}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '4px',
                            transition: 'transform 0.15s ease',
                            transform: isFilled ? 'scale(1.15)' : 'scale(1)',
                          }}
                        >
                          <Star
                            size={28}
                            fill={isFilled ? 'var(--color-brass)' : 'transparent'}
                            stroke={isFilled ? 'var(--color-brass)' : 'rgba(246, 239, 228, 0.35)'}
                          />
                        </button>
                      )
                    })}
                  </div>
                  <span style={{ display: 'block', fontSize: '11px', color: 'var(--color-brass-light)', marginTop: '6px', fontWeight: 600 }}>
                    {getRatingDescriptor(hoveredStar !== null ? hoveredStar : reviewForm.rating)}
                  </span>
                </div>

                {/* Name */}
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, color: 'var(--color-brass)', marginBottom: '6px' }}>
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vikas Gupta"
                    value={reviewForm.customerName}
                    onChange={(e) => setReviewForm({ ...reviewForm, customerName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#0E1713',
                      border: '1px solid rgba(184, 154, 100, 0.3)',
                      color: '#F6EFE4',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                {/* Favorite Dish */}
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, color: 'var(--color-brass)', marginBottom: '6px' }}>
                    Dish You Ordered (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Special Dal Makhani, Paneer Tikka"
                    value={reviewForm.dishName}
                    onChange={(e) => setReviewForm({ ...reviewForm, dishName: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#0E1713',
                      border: '1px solid rgba(184, 154, 100, 0.3)',
                      color: '#F6EFE4',
                      fontSize: '13px',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                  {stats.popularDishesMentioned.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                      <span style={{ fontSize: '10px', color: 'rgba(246, 239, 228, 0.5)' }}>Suggestions:</span>
                      {stats.popularDishesMentioned.slice(0, 3).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setReviewForm({ ...reviewForm, dishName: d })}
                          style={{
                            fontSize: '10px',
                            background: 'none',
                            border: '1px dashed rgba(184, 154, 100, 0.3)',
                            borderRadius: '4px',
                            color: 'var(--color-brass)',
                            padding: '2px 6px',
                            cursor: 'pointer',
                          }}
                        >
                          + {d}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Comment */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600, color: 'var(--color-brass)', marginBottom: '6px' }}>
                    Your Experience & Comments *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Tell us about the satvik taste, hospitable staff, or ambiance..."
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#0E1713',
                      border: '1px solid rgba(184, 154, 100, 0.3)',
                      color: '#F6EFE4',
                      fontSize: '13px',
                      outline: 'none',
                      resize: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    width: '100%',
                    padding: '13px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--color-brass)',
                    border: 'none',
                    color: '#16110E',
                    fontSize: '13px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    opacity: isSubmitting ? 0.6 : 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Posting Review...</span>
                    </>
                  ) : (
                    <span>Submit Review</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 4. Closing CTA Band */}
      <PageClosingCta
        title="Experience the Quality for"
        accentWord="Yourself"
        subtitle="Join our community of satisfied diners at Shyam Nagar, Kanpur."
      />
    </>
  )
}
