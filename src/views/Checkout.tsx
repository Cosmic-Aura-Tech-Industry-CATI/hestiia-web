'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Phone,
  User,
  MapPin,
  FileText,
  ArrowRight,
  QrCode,
  AlertCircle,
  Copy,
  Check,
  Smartphone,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import { useCart } from '../context/CartContext'
import { useRestaurant } from '../context/RestaurantContext'
import { ordersService } from '../services/orders.service'
import { uploadService } from '../services/upload.service'
import { deliveryService } from '../services/delivery.service'
import { loyaltyService } from '../services/loyalty.service'
import { paymentsService } from '../services/payments.service'
import { pricingService } from '../services/pricing.service'
import { ImageUploadDropzone } from '../components/ui/ImageUploadDropzone'
import { saveRecentOrder } from '../utils/recentOrders'
import type { CreateOrderDto, ServiceabilityCheckResult, LoyaltyProfileResponse, BillQuoteBreakdown } from '../types/api'

export default function Checkout() {
  const {
    items,
    isHydrated,
    fulfillmentType,
    setFulfillmentType,
    subtotal,
    taxAmount,
    deliveryCharge,
    discountAmount,
    grandTotal,
    promoCode,
    clearCart,
  } = useCart()
  const [isOrderSubmitted, setIsOrderSubmitted] = useState(false)
  const [loyaltyProfile, setLoyaltyProfile] = useState<LoyaltyProfileResponse | null>(null)
  const [pricingQuote, setPricingQuote] = useState<BillQuoteBreakdown | null>(null)
  const { isStoreOpen, isClosedToday, closureBannerMessage } = useRestaurant()
  const router = useRouter()

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    landmark: '',
    paymentMethod: 'upi' as const,
    notes: '',
  })

  useEffect(() => {
    const digits = formData.phone.replace(/\D/g, '')
    if (digits.length < 10) {
      setLoyaltyProfile(null)
      return
    }
    const timer = setTimeout(() => {
      loyaltyService
        .getProfile(formData.phone)
        .then((res) => setLoyaltyProfile(res))
        .catch(() => setLoyaltyProfile(null))
    }, 450)
    return () => clearTimeout(timer)
  }, [formData.phone])

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [pendingUpiOrder, setPendingUpiOrder] = useState<any | null>(null)
  const [upiDetails, setUpiDetails] = useState<{ upiId: string; payeeName: string; upiUri: string } | null>(null)
  const [isUpiModalOpen, setIsUpiModalOpen] = useState(false)
  const [copiedUpi, setCopiedUpi] = useState(false)
  const [paymentProofUrl, setPaymentProofUrl] = useState<string | null>(null)
  const [isUploadingProof, setIsUploadingProof] = useState(false)
  const [upiUtrInput, setUpiUtrInput] = useState('')
  const [isSubmittingUtr, setIsSubmittingUtr] = useState(false)
  const [upiSubmitError, setUpiSubmitError] = useState<string | null>(null)
  const [pincode, setPincode] = useState('')
  const [isCheckingPincode, setIsCheckingPincode] = useState(false)
  const [serviceability, setServiceability] = useState<ServiceabilityCheckResult | null>(null)

  useEffect(() => {
    if (!items || items.length === 0) {
      setPricingQuote(null)
      return
    }
    const timer = setTimeout(() => {
      pricingService
        .calculateBillQuote({
          items: items.map((i) => ({
            dishId: i.id,
            name: i.name,
            price: i.price,
            quantity: i.quantity,
          })),
          fulfillmentType,
          couponCode: promoCode || undefined,
          pincode: pincode.trim() || undefined,
        })
        .then((q) => setPricingQuote(q))
        .catch(() => {})
    }, 250)
    return () => clearTimeout(timer)
  }, [items, fulfillmentType, promoCode, pincode])

  const handleCheckPincode = async () => {
    if (!pincode.trim()) return
    try {
      setIsCheckingPincode(true)
      const res = await deliveryService.checkServiceability(pincode.trim(), formData.address)
      setServiceability(res)
    } catch {
      setServiceability(null)
    } finally {
      setIsCheckingPincode(false)
    }
  }

  const handleProofSelected = async (file: File | null) => {
    if (!file) {
      setPaymentProofUrl(null)
      return
    }
    setIsUploadingProof(true)
    try {
      const res = await uploadService.uploadImage(file, {
        folder: 'hestiia_restaurant/payment_receipts',
        caption: `Payment proof for ${pendingUpiOrder?.orderNumber || 'order'}`,
      })
      if (res?.url) {
        setPaymentProofUrl(res.url)
      }
    } catch {
      // Non-blocking upload error
    } finally {
      setIsUploadingProof(false)
    }
  }

  // Redirect if cart is empty
  useEffect(() => {
    if (isHydrated && items.length === 0 && !isUpiModalOpen && !isOrderSubmitted) {
      router.push('/menu')
    }
  }, [items, isHydrated, router, isUpiModalOpen, isOrderSubmitted])

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    if (isClosedToday || !isStoreOpen) {
      setErrorMessage(
        isClosedToday
          ? closureBannerMessage || 'Today the restaurant is closed. Orders cannot be submitted.'
          : 'Online order placement is currently paused by the kitchen.'
      )
      return
    }

    if (!formData.name.trim() || !formData.phone.trim()) {
      setErrorMessage('Please enter your full name and phone number.')
      return
    }

    if (fulfillmentType === 'delivery' && !formData.address.trim()) {
      setErrorMessage('Please enter your complete delivery address in Kanpur.')
      return
    }

    try {
      setIsSubmitting(true)

      const payload: CreateOrderDto = {
        customerName: formData.name.trim(),
        customerPhone: formData.phone.trim(),
        customerEmail: formData.email.trim() || undefined,
        deliveryAddress:
          fulfillmentType === 'delivery'
            ? `${formData.address.trim()}${formData.landmark ? `, Landmark: ${formData.landmark.trim()}` : ''}`
            : undefined,
        fulfillmentType,
        items: items.map((i) => ({
          dishId: i.serverDishId || i.dishId,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          total: i.price * i.quantity,
          image: i.image,
          portion: i.portion,
        })),
        paymentMethod: formData.paymentMethod,
        notes: formData.notes.trim() || undefined,
        discountCode: promoCode || undefined,
      }

      const res = await ordersService.createOrder(payload)

      if (res.success && res.order) {
        // Resilient session + local storage for order tracking
        try {
          sessionStorage.setItem(`last_placed_order_${res.order.orderNumber}`, JSON.stringify(res.order))
          saveRecentOrder(res.order.orderNumber, res.order.grandTotal)
        } catch {
          // storage error ignored
        }

        setIsOrderSubmitted(true)
        clearCart()

        if (formData.paymentMethod === 'upi') {
          setPendingUpiOrder(res.order)
          setUpiDetails(null)
          try {
            const qrRes = await paymentsService.generateQrPayment({
              orderId: res.order.id,
              orderNumber: res.order.orderNumber,
              phone: formData.phone.trim(),
            })
            if (qrRes?.upiId || qrRes?.upiUri || qrRes?.qrUri) {
              const resolvedUpiId = qrRes.upiId || process.env.NEXT_PUBLIC_UPI_ID || 'Q144502002@ybl'
              const resolvedPayee = qrRes.payeeName || 'Hestiia Restaurant'
              const resolvedUri =
                qrRes.upiUri ||
                qrRes.upiLink ||
                qrRes.qrUri ||
                `upi://pay?pa=${encodeURIComponent(resolvedUpiId)}&pn=${encodeURIComponent(resolvedPayee)}&am=${Number(res.order.grandTotal).toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Order ${res.order.orderNumber}`)}`
              setUpiDetails({
                upiId: resolvedUpiId,
                payeeName: resolvedPayee,
                upiUri: resolvedUri,
              })
            }
          } catch {
            // Fall back to configured merchant UPI ID
          }
          setIsUpiModalOpen(true)
        } else {
          router.push(`/order-success/${res.order.orderNumber}`)
        }
      } else {
        setErrorMessage(res.message || 'Failed to place order. Please check connection and try again.')
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred while creating your order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <PageHero
        title="Dining Order"
        accentWord="Checkout"
        intro="Review order specifications and coordinate dining preferences directly with our hospitality team."
        currentPage="Checkout"
      />

      <section style={{ padding: '64px 0 80px', backgroundColor: '#16110E', minHeight: '60vh' }}>
        <div className="container" style={{ maxWidth: '1080px', margin: '0 auto', padding: '0 20px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '36px', alignItems: 'start' }}>
            {/* Left: Customer Information & Order Details Form */}
            <form
              onSubmit={handleSubmitOrder}
              style={{
                backgroundColor: 'rgba(38, 31, 26, 0.8)',
                borderRadius: '16px',
                border: '1px solid rgba(184, 154, 100, 0.25)',
                padding: '32px',
                boxShadow: '0 20px 48px rgba(0, 0, 0, 0.4)',
              }}
            >
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', color: 'var(--color-text-inverse)', margin: '0 0 24px', fontWeight: 400 }}>
                Guest & Delivery Details
              </h2>

              {!isStoreOpen && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    backgroundColor: 'rgba(239, 68, 68, 0.16)',
                    border: '1px solid rgba(239, 68, 68, 0.45)',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    color: '#FCA5A5',
                    fontSize: '13px',
                    marginBottom: '20px',
                  }}
                >
                  <AlertCircle size={18} style={{ flexShrink: 0 }} />
                  <span>
                    {isClosedToday
                      ? closureBannerMessage || 'Today the restaurant is closed. Orders cannot be placed today.'
                      : 'Online ordering is temporarily paused by the kitchen.'}
                  </span>
                </div>
              )}

              {errorMessage && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    backgroundColor: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    color: '#F87171',
                    fontSize: '13px',
                    marginBottom: '20px',
                  }}
                >
                  <AlertCircle size={18} />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Fulfillment Type Radio Bar */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', color: 'rgba(246, 239, 228, 0.7)', marginBottom: '8px', fontWeight: 500 }}>
                  Order Type / Service
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
                  {(['delivery', 'pickup'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFulfillmentType(type)}
                      style={{
                        padding: '10px',
                        borderRadius: '8px',
                        backgroundColor: fulfillmentType === type ? 'var(--color-brass)' : 'rgba(24, 19, 16, 0.8)',
                        color: fulfillmentType === type ? '#16110E' : '#F6EFE4',
                        border: fulfillmentType === type ? '1px solid var(--color-brass)' : '1px solid rgba(184, 154, 100, 0.2)',
                        fontSize: '12px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      {type === 'delivery' ? 'Home Delivery' : 'Takeaway Pickup'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name & Phone */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.7)', marginBottom: '6px' }}>
                    Full Name *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="e.g. Rahul Sharma"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 36px',
                        borderRadius: '8px',
                        backgroundColor: '#0E1612',
                        border: '1px solid rgba(184, 154, 100, 0.3)',
                        color: '#F6EFE4',
                        fontSize: '13px',
                        outline: 'none',
                      }}
                    />
                    <User size={15} color="var(--color-brass)" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.7)', marginBottom: '6px' }}>
                    Phone Number (for order SMS) *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="tel"
                      inputMode="tel"
                      required
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 36px',
                        borderRadius: '8px',
                        backgroundColor: '#0E1612',
                        border: '1px solid rgba(184, 154, 100, 0.3)',
                        color: '#F6EFE4',
                        fontSize: '13px',
                        outline: 'none',
                      }}
                    />
                    <Phone size={15} color="var(--color-brass)" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                  </div>
                </div>
              </div>

              {/* Loyalty Club Balance Banner */}
              {loyaltyProfile && (
                <div
                  style={{
                    marginBottom: '16px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(184, 154, 100, 0.08)',
                    border: '1px solid rgba(184, 154, 100, 0.28)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    fontSize: '12px',
                  }}
                >
                  <span style={{ color: '#F6EFE4' }}>
                    <strong style={{ color: 'var(--color-brass)', textTransform: 'capitalize' }}>
                      {loyaltyProfile.account.tier} Club
                    </strong>{' '}
                    · {loyaltyProfile.account.currentPoints} pts available (worth ₹{loyaltyProfile.tierInfo.cashValueInRupees})
                  </span>
                  <Link
                    href="/loyalty"
                    target="_blank"
                    style={{ color: 'var(--color-brass)', fontWeight: 600, textDecoration: 'underline' }}
                  >
                    Redeem Vouchers →
                  </Link>
                </div>
              )}

              {/* Email (Optional) */}
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.7)', marginBottom: '6px' }}>
                  Email Address (for receipt & invoice)
                </label>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="rahul@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '11px 14px',
                    borderRadius: '8px',
                    backgroundColor: '#0E1612',
                    border: '1px solid rgba(184, 154, 100, 0.3)',
                    color: '#F6EFE4',
                    fontSize: '13px',
                    outline: 'none',
                  }}
                />
              </div>

              {/* Delivery Address (if Delivery selected) */}
              {fulfillmentType === 'delivery' && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.7)', marginBottom: '6px' }}>
                    Delivery Address (Kanpur) *
                  </label>
                  <div style={{ position: 'relative', marginBottom: '10px' }}>
                    <textarea
                      required
                      rows={2}
                      autoComplete="street-address"
                      placeholder="House/Flat No., Building, Street Name, Shyam Nagar / Kanpur locality"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 36px',
                        borderRadius: '8px',
                        backgroundColor: '#0E1612',
                        border: '1px solid rgba(184, 154, 100, 0.3)',
                        color: '#F6EFE4',
                        fontFamily: 'inherit',
                        fontSize: '13px',
                        outline: 'none',
                        resize: 'none',
                      }}
                    />
                    <MapPin size={15} color="var(--color-brass)" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                  </div>

                  <input
                    type="text"
                    placeholder="Nearby Landmark (Optional)"
                    value={formData.landmark}
                    onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      backgroundColor: '#0E1612',
                      border: '1px solid rgba(184, 154, 100, 0.25)',
                      color: '#F6EFE4',
                      fontSize: '13px',
                      outline: 'none',
                      marginBottom: '10px',
                    }}
                  />

                  {/* Pincode Serviceability Check */}
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      maxLength={6}
                      placeholder="Delivery Pincode (e.g. 226001)"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                      style={{
                        flex: 1,
                        padding: '10px 14px',
                        borderRadius: '8px',
                        backgroundColor: '#0E1612',
                        border: '1px solid rgba(184, 154, 100, 0.25)',
                        color: '#F6EFE4',
                        fontSize: '13px',
                        outline: 'none',
                      }}
                    />
                    <button
                      type="button"
                      disabled={isCheckingPincode || pincode.length < 6}
                      onClick={handleCheckPincode}
                      style={{
                        padding: '10px 16px',
                        borderRadius: '8px',
                        border: '1px solid rgba(184, 154, 100, 0.4)',
                        backgroundColor: 'rgba(184, 154, 100, 0.15)',
                        color: 'var(--color-brass)',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: pincode.length < 6 ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {isCheckingPincode ? 'Checking...' : 'Check'}
                    </button>
                  </div>

                  {serviceability && (
                    <div
                      style={{
                        marginTop: '8px',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        backgroundColor: serviceability.serviceable
                          ? 'rgba(16, 185, 129, 0.1)'
                          : 'rgba(245, 158, 11, 0.1)',
                        border: serviceability.serviceable
                          ? '1px solid rgba(16, 185, 129, 0.35)'
                          : '1px solid rgba(245, 158, 11, 0.35)',
                        color: serviceability.serviceable ? '#6EE7B7' : '#FCD34D',
                      }}
                    >
                      {serviceability.message}
                    </div>
                  )}
                </div>
              )}

              {/* Special Instructions */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: 'rgba(246, 239, 228, 0.7)', marginBottom: '6px' }}>
                  Cooking or Dining Notes (Optional)
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="e.g. Less spicy, extra green chutney, cutlery required"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px 10px 36px',
                      borderRadius: '8px',
                      backgroundColor: '#0E1612',
                      border: '1px solid rgba(184, 154, 100, 0.25)',
                      color: '#F6EFE4',
                      fontSize: '13px',
                      outline: 'none',
                    }}
                  />
                  <FileText size={15} color="var(--color-brass)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                </div>
              </div>

              {/* Payment Method Selector - Kept Exclusively UPI / QR Code */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '13px', color: 'rgba(246, 239, 228, 0.7)', marginBottom: '10px', fontWeight: 500 }}>
                  Select Payment Option
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '14px 16px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(184, 154, 100, 0.12)',
                      border: '1px solid var(--color-brass)',
                      cursor: 'default',
                    }}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi"
                      checked={true}
                      readOnly
                      style={{ accentColor: 'var(--color-brass)', cursor: 'default' }}
                    />
                    <QrCode size={18} color="var(--color-brass)" />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '13px', color: '#F6EFE4', fontWeight: 600 }}>
                        UPI / QR Code at Doorstep or Counter
                      </span>
                      <span style={{ fontSize: '11px', color: 'rgba(246, 239, 228, 0.65)', marginTop: '2px' }}>
                        Scan via GPay, PhonePe, Paytm, or BHIM upon delivery or at the restaurant counter
                      </span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || !isStoreOpen}
                style={{
                  width: '100%',
                  padding: '15px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--color-brass)',
                  border: 'none',
                  color: '#16110E',
                  fontSize: '13px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  cursor: isSubmitting || !isStoreOpen ? 'not-allowed' : 'pointer',
                  opacity: isSubmitting || !isStoreOpen ? 0.6 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 8px 24px rgba(184, 154, 100, 0.3)',
                }}
              >
                {isClosedToday ? (
                  <span>Restaurant Closed Today</span>
                ) : !isStoreOpen ? (
                  <span>Ordering Currently Paused</span>
                ) : isSubmitting ? (
                  <span>Transmitting Order to Kitchen...</span>
                ) : (
                  <>
                    <span>Confirm & Place Order (₹{grandTotal})</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            {/* Right: Order Summary Sidebar */}
            <div
              style={{
                backgroundColor: 'rgba(38, 31, 26, 0.85)',
                borderRadius: '16px',
                border: '1px solid rgba(184, 154, 100, 0.25)',
                padding: '28px',
                boxShadow: '0 20px 48px rgba(0, 0, 0, 0.4)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', color: 'var(--color-text-inverse)', margin: 0, fontWeight: 400 }}>
                  Order Summary
                </h3>
                <Link href="/cart" style={{ fontSize: '12px', color: 'var(--color-brass)', textDecoration: 'none' }}>
                  Edit Items
                </Link>
              </div>

              {/* Items List */}
              <div style={{ maxHeight: '240px', overflowY: 'auto', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {items.map((item) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'rgba(246, 239, 228, 0.85)' }}>
                    <span>
                      {item.quantity} × {item.name}
                    </span>
                    <span style={{ fontWeight: 600, color: '#F6EFE4' }}>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              {/* Financial Breakup */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', borderTop: '1px solid rgba(184, 154, 100, 0.15)', paddingTop: '14px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(246, 239, 228, 0.7)' }}>
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>

                {discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4ADE80' }}>
                    <span>Discount ({promoCode})</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(246, 239, 228, 0.7)' }}>
                  <span>GST (5%)</span>
                  <span>₹{taxAmount}</span>
                </div>

                {pricingQuote && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'rgba(246, 239, 228, 0.55)' }}>
                      <span>• CGST (2.5%) + SGST (2.5%)</span>
                      <span>₹{pricingQuote.cgst} + ₹{pricingQuote.sgst}</span>
                    </div>
                    {pricingQuote.packagingCharge > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'rgba(246, 239, 228, 0.7)' }}>
                        <span>Packaging Charge (Est.)</span>
                        <span>₹{pricingQuote.packagingCharge}</span>
                      </div>
                    )}
                    {pricingQuote.serviceCharge > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'rgba(246, 239, 228, 0.7)' }}>
                        <span>Service Charge</span>
                        <span>₹{pricingQuote.serviceCharge}</span>
                      </div>
                    )}
                  </>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'rgba(246, 239, 228, 0.7)' }}>
                  <span>Delivery Charge</span>
                  <span>
                    {deliveryCharge === 0 ? (
                      <strong style={{ color: '#4ADE80' }}>FREE</strong>
                    ) : (
                      `₹${deliveryCharge}`
                    )}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: 'var(--color-brass)',
                    fontWeight: 700,
                    fontSize: '17px',
                    paddingTop: '10px',
                    borderTop: '1px dashed rgba(184, 154, 100, 0.25)',
                  }}
                >
                  <span>Grand Total</span>
                  <span>₹{grandTotal}</span>
                </div>
              </div>

              <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: 'rgba(184, 154, 100, 0.08)', border: '1px solid rgba(184, 154, 100, 0.15)', fontSize: '12px', color: 'rgba(246, 239, 228, 0.7)', lineHeight: 1.6 }}>
                ✓ Live status notifications via SMS<br />
                ✓ Freshly made upon order placement<br />
                {fulfillmentType === 'delivery' && <>✓ Delivered hot in food-grade thermal packaging</>}
                {fulfillmentType === 'pickup' && <>✓ Freshly packed and ready at the takeaway pickup counter</>}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* UPI QR Payment Modal */}
      {isUpiModalOpen && pendingUpiOrder && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999999,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            style={{
              backgroundColor: '#0E1612',
              border: '1.5px solid var(--color-brass)',
              borderRadius: '16px',
              maxWidth: '660px',
              width: '100%',
              maxHeight: '92vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75)',
              position: 'relative',
            }}
          >
            {/* Sticky Modal Header */}
            <div
              style={{
                padding: '18px 24px 14px',
                borderBottom: '1px solid rgba(184, 154, 100, 0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    padding: '9px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(184, 154, 100, 0.15)',
                    border: '1px solid rgba(184, 154, 100, 0.3)',
                  }}
                >
                  <QrCode size={22} color="var(--color-brass)" />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', color: '#F6EFE4', margin: 0, lineHeight: 1.2 }}>
                    Scan &amp; Pay with Any UPI
                  </h3>
                  <p style={{ fontSize: '12px', color: 'rgba(246, 239, 228, 0.7)', margin: '3px 0 0' }}>
                    Order <strong style={{ color: 'var(--color-brass)' }}>#{pendingUpiOrder.orderNumber}</strong> registered with our kitchen
                  </p>
                </div>
              </div>

              <div
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(184, 154, 100, 0.14)',
                  border: '1px solid rgba(184, 154, 100, 0.3)',
                  fontSize: '15px',
                  fontWeight: 700,
                  color: 'var(--color-brass-light)',
                }}
              >
                ₹{pendingUpiOrder.grandTotal}
              </div>
            </div>

            {/* Scrollable Modal Body */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '20px 24px',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(235px, 1fr))',
                  gap: '20px',
                  alignItems: 'start',
                }}
              >
                {/* Left Column: QR Code, UPI ID & Quick App Link */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
                    {(() => {
                      const activeUpiId =
                        upiDetails?.upiId || process.env.NEXT_PUBLIC_UPI_ID || 'Q144502002@ybl'
                      const activePayee = upiDetails?.payeeName || 'Hestiia Restaurant'
                      const activeUpiUri =
                        upiDetails?.upiUri ||
                        `upi://pay?pa=${encodeURIComponent(activeUpiId)}&pn=${encodeURIComponent(activePayee)}&am=${Number(pendingUpiOrder.grandTotal).toFixed(2)}&cu=INR&tn=${encodeURIComponent(`Order ${pendingUpiOrder.orderNumber}`)}`
                      return (
                        <>
                          <div
                            style={{
                              backgroundColor: '#fff',
                              padding: '10px',
                              borderRadius: '12px',
                              display: 'inline-block',
                              marginBottom: '12px',
                              boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
                            }}
                          >
                            <img
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=4&data=${encodeURIComponent(activeUpiUri)}`}
                              alt="Scan to pay via UPI"
                              style={{ width: '164px', height: '164px', display: 'block' }}
                            />
                          </div>

                          {/* UPI ID Copy Box */}
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              width: '100%',
                              padding: '8px 12px',
                              backgroundColor: 'rgba(255, 255, 255, 0.05)',
                              border: '1px solid rgba(184, 154, 100, 0.25)',
                              borderRadius: '8px',
                              marginBottom: '10px',
                              fontSize: '12px',
                              boxSizing: 'border-box',
                            }}
                          >
                            <span style={{ color: 'rgba(246, 239, 228, 0.85)' }}>
                              UPI: <strong>{activeUpiId}</strong>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(activeUpiId)
                                setCopiedUpi(true)
                                setTimeout(() => setCopiedUpi(false), 2000)
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: copiedUpi ? '#4ADE80' : 'var(--color-brass)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '12px',
                                fontWeight: 600,
                              }}
                            >
                              {copiedUpi ? <Check size={14} /> : <Copy size={14} />}
                              <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                            </button>
                          </div>

                          {/* 1-Click Pay for Mobile Devices */}
                          <a
                            href={activeUpiUri}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '8px',
                              width: '100%',
                              padding: '10px 12px',
                              borderRadius: '8px',
                              backgroundColor: 'rgba(184, 154, 100, 0.14)',
                              border: '1px solid var(--color-brass)',
                              color: 'var(--color-brass)',
                              fontSize: '12px',
                              fontWeight: 700,
                              textDecoration: 'none',
                              boxSizing: 'border-box',
                            }}
                          >
                            <Smartphone size={15} />
                            <span>Open GPay / PhonePe / Paytm</span>
                          </a>
                        </>
                      )
                    })()}
                </div>

                {/* Right Column: Optional UTR Reference & Screenshot Upload */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
                  <div>
                    <label
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        color: 'rgba(246, 239, 228, 0.82)',
                        marginBottom: '6px',
                        fontWeight: 500,
                      }}
                    >
                      UPI UTR / Reference (Optional if paying at doorstep)
                    </label>
                    <input
                      type="text"
                      value={upiUtrInput}
                      onChange={(e) => {
                        setUpiUtrInput(e.target.value)
                        setUpiSubmitError(null)
                      }}
                      placeholder="e.g., 432198765432"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        backgroundColor: '#121D17',
                        border: '1px solid rgba(184, 154, 100, 0.35)',
                        color: '#F6EFE4',
                        fontSize: '13px',
                        fontFamily: 'monospace',
                        boxSizing: 'border-box',
                        outline: 'none',
                      }}
                    />
                    {upiSubmitError && (
                      <div style={{ fontSize: '11px', color: '#FCA5A5', marginTop: '5px' }}>
                        {upiSubmitError}
                      </div>
                    )}
                  </div>

                  {/* Optional UPI Payment Proof Dropzone */}
                  <div>
                    <ImageUploadDropzone
                      compact={true}
                      label="Payment Screenshot / Receipt (Optional)"
                      helperText="JPEG or PNG proof up to 5 MB"
                      onFileSelected={handleProofSelected}
                      isUploading={isUploadingProof}
                      uploadedUrl={paymentProofUrl}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Modal Footer CTA */}
            <div
              style={{
                padding: '14px 24px 18px',
                borderTop: '1px solid rgba(184, 154, 100, 0.16)',
                backgroundColor: '#0C130F',
              }}
            >
              <button
                type="button"
                disabled={isSubmittingUtr}
                onClick={async () => {
                  const cleanUtr = upiUtrInput.trim()
                  if (cleanUtr) {
                    setIsSubmittingUtr(true)
                    setUpiSubmitError(null)
                    try {
                      await paymentsService.submitManualUpi({
                        orderId: pendingUpiOrder.id || pendingUpiOrder._id || pendingUpiOrder.orderNumber,
                        orderNumber: pendingUpiOrder.orderNumber,
                        upiUtr: cleanUtr,
                      })
                    } catch (err: any) {
                      setUpiSubmitError(err?.message || 'Invalid UTR number. Please verify and try again.')
                      setIsSubmittingUtr(false)
                      return
                    }
                    setIsSubmittingUtr(false)
                  }
                  setIsUpiModalOpen(false)
                  router.push(`/order-success/${pendingUpiOrder.orderNumber}`)
                }}
                style={{
                  width: '100%',
                  padding: '13px 16px',
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, var(--color-brass), var(--color-brass-light))',
                  border: 'none',
                  color: '#16110E',
                  fontSize: '13px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  cursor: isSubmittingUtr ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 16px rgba(184, 154, 100, 0.3)',
                }}
              >
                <span>
                  {isSubmittingUtr
                    ? 'Submitting UTR...'
                    : upiUtrInput.trim()
                      ? 'Submit UTR & Track Order'
                      : 'I Have Paid / Pay at Counter · Track Order'}
                </span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}

      <PageClosingCta />
    </>
  )
}
