'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle2, Home, Phone, ChefHat, Truck, AlertCircle, RefreshCw, FileText, PackageCheck } from 'lucide-react'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import { RESTAURANT } from '../content/restaurant'
import { ordersService } from '../services/orders.service'
import { deliveryService } from '../services/delivery.service'
import { getRecentOrders, saveRecentOrder, type RecentOrderSummary } from '../utils/recentOrders'
import type { OrderResponse, DeliveryTracking } from '../types/api'

export default function OrderSuccess() {
  const params = useParams<{ orderNumber?: string }>()
  const orderNumber = Array.isArray(params?.orderNumber) ? params.orderNumber[0] : params?.orderNumber
  const [searchInput, setSearchInput] = useState('')
  const [recentOrders, setRecentOrders] = useState<RecentOrderSummary[]>([])
  const [order, setOrder] = useState<OrderResponse | null>(null)
  const [deliveryTracking, setDeliveryTracking] = useState<DeliveryTracking | null>(null)
  const [loading, setLoading] = useState(Boolean(orderNumber))
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setRecentOrders(getRecentOrders())
  }, [])

  const fetchDelivery = (num: string) => {
    const cleanNum = num.trim().replace(/^#+/, '').trim().toUpperCase()
    if (!cleanNum) return
    deliveryService
      .trackOrderDelivery(cleanNum)
      .then((res) => {
        if (res.success && res.tracking) setDeliveryTracking(res.tracking)
      })
      .catch(() => {})
  }

  const fetchOrder = (num: string) => {
    const cleanNum = num.trim().replace(/^#+/, '').trim().toUpperCase()
    if (!cleanNum) return
    setLoading(true)
    setError(null)

    // Fallback: Check local session storage for recent order
    try {
      const cached = sessionStorage.getItem(`last_placed_order_${cleanNum}`)
      if (cached) {
        const parsed = JSON.parse(cached)
        setOrder(parsed)
        setLoading(false)
      }
    } catch {
      // Storage unavailable
    }

    fetchDelivery(cleanNum)

    ordersService
      .getOrder(cleanNum)
      .then((res) => {
        if (res.success && res.order) {
          setOrder(res.order)
          setRecentOrders(saveRecentOrder(res.order.orderNumber, res.order.grandTotal))
          setError(null)
        } else {
          setOrder((prev) => {
            if (!prev) setError('Order not found. Please check your order reference number.')
            return prev
          })
        }
      })
      .catch((err) => {
        setOrder((prev) => {
          if (!prev) setError(err.message || 'Unable to fetch order status. Please verify your connection.')
          return prev
        })
      })
      .finally(() => setLoading(false))
  }

  const activeOrderNumber = orderNumber || order?.orderNumber
  const isTerminalStatus = order?.orderStatus === 'completed' || order?.orderStatus === 'cancelled'

  useEffect(() => {
    if (orderNumber) {
      fetchOrder(orderNumber)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderNumber])

  useEffect(() => {
    if (!activeOrderNumber || isTerminalStatus) return
    fetchDelivery(activeOrderNumber)
    const interval = setInterval(() => {
      fetchOrder(activeOrderNumber)
    }, 5000)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeOrderNumber, isTerminalStatus])

  // Returns how many of the 4 steps are COMPLETED (0..4).
  // Index equal to completedCount is the NEXT active/blinking step.
  const getCompletedCount = (status?: string) => {
    switch (status) {
      case 'pending':
        return 0 // Step 0 (Order Confirmed) blinks
      case 'confirmed':
      case 'preparing':
      case 'ready_for_pickup':
        return 1 // Order Confirmed ✓, Step 1 (Order Preparing) blinks
      case 'out_for_delivery':
        return 2 // Order Confirmed ✓, Order Preparing ✓, Step 2 (On the Way) blinks
      case 'completed':
        return 4 // All 4 steps complete ✓
      case 'cancelled':
        return -1
      default:
        return 0
    }
  }

  const completedCount = getCompletedCount(order?.orderStatus)
  const isDelivered = order?.orderStatus === 'completed'

  return (
    <>
      <PageHero
        title={orderNumber ? 'Live Order' : 'Track Your'}
        accentWord={orderNumber ? 'Tracking' : 'Order'}
        intro={orderNumber ? `Real-time updates for Order #${orderNumber}` : 'Enter your order reference number to view kitchen status.'}
        currentPage="Order Status"
      />

      <section style={{ padding: '64px 0 80px', backgroundColor: '#16110E', minHeight: '65vh' }}>
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto', padding: '0 20px' }}>
          {/* Order Search Box if no orderNumber in route */}
          {!orderNumber && !order && (
            <div
              style={{
                backgroundColor: 'rgba(38, 31, 26, 0.75)',
                borderRadius: '16px',
                border: '1px solid rgba(184, 154, 100, 0.25)',
                padding: '36px',
                textAlign: 'center',
                boxShadow: '0 20px 48px rgba(0, 0, 0, 0.35)',
                marginBottom: '40px',
              }}
            >
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '22px', color: 'var(--color-text-inverse)', margin: '0 0 16px', fontWeight: 400 }}>
                Find Your Order
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (searchInput.trim()) fetchOrder(searchInput.trim())
                }}
                style={{ display: 'flex', gap: '10px', maxWidth: '440px', margin: '0 auto' }}
              >
                <input
                  type="text"
                  placeholder="e.g. HST-26-003"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  style={{
                    flexGrow: 1,
                    padding: '12px 16px',
                    borderRadius: '8px',
                    backgroundColor: '#0E1612',
                    border: '1px solid rgba(200, 169, 126, 0.3)',
                    color: '#F6EFE4',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '12px 22px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--color-brass)',
                    border: 'none',
                    color: '#16110E',
                    fontSize: '13px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                  }}
                >
                  Track
                </button>
              </form>

              {recentOrders.length > 0 && (
                <div style={{ marginTop: '22px', paddingTop: '18px', borderTop: '1px solid rgba(184, 154, 100, 0.16)' }}>
                  <p
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: 'rgba(246, 239, 228, 0.65)',
                      margin: '0 0 10px',
                    }}
                  >
                    Your Recent Orders
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px' }}>
                    {recentOrders.map((item) => (
                      <button
                        key={item.orderNumber}
                        type="button"
                        onClick={() => {
                          setSearchInput(item.orderNumber)
                          fetchOrder(item.orderNumber)
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '7px 14px',
                          borderRadius: '999px',
                          backgroundColor: '#0E1612',
                          border: '1px solid rgba(200, 169, 126, 0.35)',
                          color: 'var(--color-brass-light)',
                          fontSize: '12px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <span>#{item.orderNumber}</span>
                        {typeof item.grandTotal === 'number' && (
                          <span style={{ color: 'rgba(246, 239, 228, 0.65)', fontWeight: 500 }}>
                            · ₹{item.grandTotal.toFixed(0)}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {loading && (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-brass)' }}>
              <RefreshCw size={32} className="animate-spin" style={{ margin: '0 auto 16px' }} />
              <p style={{ fontSize: '15px' }}>Fetching latest kitchen status...</p>
            </div>
          )}

          {error && (
            <div
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                borderRadius: '12px',
                padding: '24px',
                textAlign: 'center',
                color: '#F87171',
                marginBottom: '32px',
              }}
            >
              <AlertCircle size={32} style={{ margin: '0 auto 12px' }} />
              <p style={{ margin: 0, fontSize: '14px' }}>{error}</p>
            </div>
          )}

          {order && (
            <div
              style={{
                backgroundColor: 'rgba(38, 31, 26, 0.85)',
                borderRadius: '16px',
                border: '1px solid rgba(184, 154, 100, 0.25)',
                padding: '36px',
                boxShadow: '0 20px 48px rgba(0, 0, 0, 0.45)',
              }}
            >
              {/* Header Badge */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '28px' }}>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--color-brass)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
                    Order Status
                  </span>
                  <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', color: 'var(--color-text-inverse)', margin: '4px 0 0', fontWeight: 400 }}>
                    #{order.orderNumber}
                  </h2>
                </div>

                <div
                  style={{
                    padding: '8px 16px',
                    borderRadius: '20px',
                    backgroundColor:
                      order.orderStatus === 'completed'
                        ? 'rgba(74, 222, 128, 0.15)'
                        : order.orderStatus === 'cancelled'
                        ? 'rgba(239, 68, 68, 0.15)'
                        : 'rgba(184, 154, 100, 0.15)',
                    border: `1px solid ${
                      order.orderStatus === 'completed'
                        ? '#4ADE80'
                        : order.orderStatus === 'cancelled'
                        ? '#EF4444'
                        : 'var(--color-brass)'
                    }`,
                    color:
                      order.orderStatus === 'completed'
                        ? '#4ADE80'
                        : order.orderStatus === 'cancelled'
                        ? '#F87171'
                        : 'var(--color-brass)',
                    fontSize: '12px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                  }}
                >
                  {order.orderStatus === 'completed'
                    ? 'Order Delivered'
                    : order.orderStatus === 'out_for_delivery'
                    ? 'On the Way'
                    : order.orderStatus === 'confirmed' || order.orderStatus === 'preparing'
                    ? 'Preparing'
                    : order.orderStatus.replace(/_/g, ' ')}
                </div>
              </div>

              {/* Delivered Success Banner */}
              {isDelivered && (
                <div
                  style={{
                    backgroundColor: 'rgba(74, 222, 128, 0.12)',
                    border: '1px solid rgba(74, 222, 128, 0.35)',
                    borderRadius: '12px',
                    padding: '16px 20px',
                    marginBottom: '24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <PackageCheck size={24} color="#4ADE80" style={{ flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: '#86EFAC' }}>
                      Order Delivered Successfully!
                    </div>
                    <div style={{ fontSize: '12.5px', color: 'rgba(246, 239, 228, 0.8)', marginTop: '2px' }}>
                      Thank you for ordering from Hestiia Restaurant. Enjoy your pure vegetarian meal!
                    </div>
                  </div>
                </div>
              )}

              {/* 4-Step Live Visual Stepper (Confirm → Prepare → On the Way → Delivered) */}
              {order.orderStatus !== 'cancelled' && (
                <div style={{ margin: '28px 0 36px', position: 'relative' }}>
                  <style>{`
                    @keyframes hestiaStepPulse {
                      0% { box-shadow: 0 0 0 0 rgba(212, 175, 122, 0.65); opacity: 1; }
                      70% { box-shadow: 0 0 0 12px rgba(212, 175, 122, 0); opacity: 0.85; }
                      100% { box-shadow: 0 0 0 0 rgba(212, 175, 122, 0); opacity: 1; }
                    }
                    .hestia-step-blinking {
                      animation: hestiaStepPulse 1.6s ease-in-out infinite;
                    }
                  `}</style>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: '12px',
                      textAlign: 'center',
                    }}
                  >
                    {[
                      { label: 'Order Confirmed', icon: CheckCircle2, desc: 'Accepted by Kitchen' },
                      { label: 'Order Preparing', icon: ChefHat, desc: 'Cooking Fresh' },
                      { label: 'On the Way', icon: Truck, desc: 'With Delivery Partner' },
                      { label: 'Order Delivered', icon: PackageCheck, desc: 'Handed Over' },
                    ].map((step, idx) => {
                      const Icon = step.icon
                      const isDone = idx < completedCount
                      const isBlinking = !isDelivered && idx === completedCount
                      return (
                        <div key={step.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div
                            className={isBlinking ? 'hestia-step-blinking' : undefined}
                            style={{
                              width: '46px',
                              height: '46px',
                              borderRadius: '50%',
                              backgroundColor: isDelivered
                                ? '#22C55E'
                                : isDone
                                ? 'var(--color-brass)'
                                : isBlinking
                                ? 'rgba(212, 175, 122, 0.2)'
                                : 'rgba(24, 19, 16, 0.8)',
                              border: isBlinking
                                ? '2px solid #D4AF7A'
                                : isDone
                                ? 'none'
                                : '1px solid rgba(184, 154, 100, 0.22)',
                              color: isDone || isDelivered ? '#111715' : isBlinking ? '#D4AF7A' : 'rgba(246, 239, 228, 0.35)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              marginBottom: '10px',
                              transition: 'all 0.3s ease',
                            }}
                          >
                            <Icon size={20} />
                          </div>
                          <span
                            style={{
                              fontSize: '12px',
                              fontWeight: isDone || isBlinking ? 700 : 500,
                              color: isDelivered
                                ? '#86EFAC'
                                : isDone
                                ? '#F6EFE4'
                                : isBlinking
                                ? '#D4AF7A'
                                : 'rgba(246, 239, 228, 0.45)',
                            }}
                          >
                            {step.label}
                          </span>
                          <span style={{ fontSize: '10px', color: isBlinking ? 'rgba(212, 175, 122, 0.8)' : 'rgba(246, 239, 228, 0.4)', marginTop: '2px' }}>
                            {isBlinking ? 'In Progress...' : step.desc}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Live Delivery Partner & OTP Card */}
              {deliveryTracking && order.fulfillmentType === 'delivery' && (
                <div
                  style={{
                    backgroundColor: 'rgba(184, 154, 100, 0.08)',
                    borderRadius: '12px',
                    border: '1px solid rgba(184, 154, 100, 0.3)',
                    padding: '18px 20px',
                    marginBottom: '24px',
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '14px',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '11px', color: 'var(--color-brass)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      Delivery Partner • {deliveryTracking.trackingStatus.replace(/_/g, ' ')}
                    </span>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: '#F6EFE4', marginTop: '4px' }}>
                      {deliveryTracking.riderName} {deliveryTracking.vehicleNumber ? `(${deliveryTracking.vehicleNumber})` : ''}
                    </div>
                    <div style={{ fontSize: '13px', color: 'rgba(246, 239, 228, 0.75)', marginTop: '2px' }}>
                      Phone: <a href={`tel:${deliveryTracking.riderPhone}`} style={{ color: 'var(--color-brass)', textDecoration: 'none' }}>{deliveryTracking.riderPhone}</a>
                    </div>
                  </div>
                  {deliveryTracking.otp && (
                    <div
                      style={{
                        padding: '10px 16px',
                        borderRadius: '10px',
                        backgroundColor: '#16110E',
                        border: '1px solid rgba(184, 154, 100, 0.4)',
                        textAlign: 'center',
                      }}
                    >
                      <span style={{ display: 'block', fontSize: '10px', color: 'rgba(246, 239, 228, 0.6)', textTransform: 'uppercase' }}>
                        Delivery OTP
                      </span>
                      <strong style={{ fontSize: '20px', letterSpacing: '0.2em', color: 'var(--color-brass)', fontFamily: 'monospace' }}>
                        {deliveryTracking.otp}
                      </strong>
                      <span style={{ display: 'block', fontSize: '9.5px', color: 'rgba(246, 239, 228, 0.5)', marginTop: '2px' }}>
                        Share with rider
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Order Summary & Details Card */}
              <div
                style={{
                  backgroundColor: 'rgba(24, 19, 16, 0.7)',
                  borderRadius: '12px',
                  border: '1px solid rgba(184, 154, 100, 0.15)',
                  padding: '20px',
                  marginBottom: '28px',
                }}
              >
                <h4 style={{ fontSize: '14px', color: 'var(--color-brass)', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Ordered Delicacies ({order.items.length})
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  {order.items.map((item, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'rgba(246, 239, 228, 0.85)' }}>
                      <span>
                        {item.quantity} × {item.name}
                      </span>
                      <span style={{ fontWeight: 600 }}>₹{item.total}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(184, 154, 100, 0.15)', paddingTop: '12px', fontSize: '15px', fontWeight: 700, color: 'var(--color-brass)' }}>
                  <span>Total Amount Paid / Payable</span>
                  <span>₹{order.grandTotal}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', justifyContent: 'center' }}>
                <Link
                  href={`/invoice/${encodeURIComponent(order.invoiceNumber || order.orderNumber)}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 22px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(184, 154, 100, 0.16)',
                    border: '1px solid rgba(184, 154, 100, 0.5)',
                    color: 'var(--color-brass)',
                    fontSize: '13px',
                    fontWeight: 700,
                    textDecoration: 'none',
                  }}
                >
                  <FileText size={15} />
                  <span>View / Print Tax Invoice</span>
                </Link>

                <Link
                  href="/"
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
                    textDecoration: 'none',
                  }}
                >
                  <Home size={15} />
                  <span>Home</span>
                </Link>

                <a
                  href={`tel:${RESTAURANT.phone.e164}`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 22px',
                    borderRadius: '8px',
                    backgroundColor: 'rgba(38, 31, 26, 0.9)',
                    border: '1px solid rgba(184, 154, 100, 0.35)',
                    color: 'var(--color-text-inverse)',
                    fontSize: '13px',
                    fontWeight: 600,
                    textDecoration: 'none',
                  }}
                >
                  <Phone size={15} color="var(--color-brass)" />
                  <span>Call Restaurant Desk</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      <PageClosingCta />
    </>
  )
}
