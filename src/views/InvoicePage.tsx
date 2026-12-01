'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, AlertCircle } from 'lucide-react'
import PageHero from '../components/PageHero'
import TaxInvoiceView from '../components/invoice/TaxInvoiceView'
import { invoicesService } from '../services/invoices.service'
import type { PublicInvoice, RestaurantSettings } from '../types/api'

interface InvoicePageProps {
  identifier: string
}

export default function InvoicePage({ identifier }: InvoicePageProps) {
  const [invoice, setInvoice] = useState<PublicInvoice | null>(null)
  const [restaurant, setRestaurant] = useState<RestaurantSettings | undefined>(undefined)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await invoicesService.getInvoiceDetails(identifier)
        if (active) {
          setInvoice(res.invoice)
          setRestaurant(res.restaurant)
        }
      } catch (err: any) {
        if (active) {
          setError(err?.message || 'Invoice not found.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [identifier])

  return (
    <main style={{ backgroundColor: '#0A0F0D', color: '#F6EFE4', minHeight: '100vh' }}>
      <PageHero
        eyebrow="Hestiia Billing &amp; Receipts"
        title="Tax"
        accentWord="Invoice"
        intro="Official GST invoice snapshot for your order at Hestiia Restaurant."
        currentPage={`Invoice ${identifier}`}
        breadcrumbs={[
          { label: 'Home', path: '/' },
          { label: 'Track Order', path: '/track-order' },
          { label: identifier },
        ]}
      />

      <section className="container" style={{ paddingTop: '40px', paddingBottom: '72px' }}>
        <div style={{ maxWidth: '780px', margin: '0 auto 20px' }}>
          <Link
            href="/track-order"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              color: 'var(--color-brass)',
              textDecoration: 'none',
              fontSize: '13px',
            }}
          >
            <ArrowLeft size={15} />
            <span>Back to Order Tracking</span>
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(246,239,228,0.65)' }}>
            Loading tax invoice...
          </div>
        ) : error || !invoice ? (
          <div
            style={{
              maxWidth: '520px',
              margin: '0 auto',
              padding: '36px',
              borderRadius: '18px',
              backgroundColor: '#111915',
              border: '1px solid rgba(239,68,68,0.35)',
              textAlign: 'center',
            }}
          >
            <AlertCircle size={32} color="#FCA5A5" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '22px', marginBottom: '8px' }}>
              Invoice Not Found
            </h3>
            <p style={{ fontSize: '13px', color: 'rgba(246,239,228,0.7)', marginBottom: '20px' }}>
              {error || 'Please verify your invoice or order number.'}
            </p>
            <Link
              href="/track-order"
              style={{
                padding: '10px 22px',
                borderRadius: '999px',
                backgroundColor: 'var(--color-brass)',
                color: '#0A0F0D',
                fontWeight: 600,
                fontSize: '13px',
                textDecoration: 'none',
              }}
            >
              Track Order
            </Link>
          </div>
        ) : (
          <TaxInvoiceView invoice={invoice} restaurant={restaurant} />
        )}
      </section>
    </main>
  )
}
