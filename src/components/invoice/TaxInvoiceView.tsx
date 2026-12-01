'use client'

import { useState, useEffect } from 'react'
import { Printer, CheckCircle2, Clock } from 'lucide-react'
import { taxService } from '../../services/tax.service'
import type { PublicInvoice, RestaurantSettings, PublicTaxConfig } from '../../types/api'

interface TaxInvoiceViewProps {
  invoice: PublicInvoice
  restaurant?: RestaurantSettings
}

export default function TaxInvoiceView({ invoice, restaurant }: TaxInvoiceViewProps) {
  const [taxConfig, setTaxConfig] = useState<PublicTaxConfig | null>(null)

  useEffect(() => {
    taxService
      .getConfig()
      .then((res) => setTaxConfig(res.config || null))
      .catch(() => {})
  }, [])

  const halfTax = Number(((invoice.taxAmount || 0) / 2).toFixed(2))
  const isPaid = invoice.paymentStatus?.toLowerCase() === 'paid'

  const restaurantName = restaurant?.restaurantName || taxConfig?.tradeName || 'Hestiia Restaurant'
  const restaurantAddress = restaurant?.address || 'Shyam Nagar, Kanpur, Uttar Pradesh'
  const restaurantPhone = restaurant?.phone || ''
  const gstNumber = restaurant?.gstNumber || taxConfig?.gstin
  const fssaiNumber = restaurant?.fssaiNumber
  const sacCode = taxConfig?.sacCode

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-tax-invoice,
          #printable-tax-invoice * {
            visibility: visible !important;
          }
          #printable-tax-invoice {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            background: #ffffff !important;
            color: #111111 !important;
            border: none !important;
            box-shadow: none !important;
            padding: 24px !important;
          }
          #printable-tax-invoice .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div
        id="printable-tax-invoice"
        style={{
          backgroundColor: '#111915',
          border: '1px solid rgba(200, 169, 126, 0.28)',
          borderRadius: '18px',
          padding: '32px',
          color: '#F6EFE4',
          maxWidth: '780px',
          margin: '0 auto',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '20px',
            paddingBottom: '22px',
            borderBottom: '1px solid rgba(200, 169, 126, 0.2)',
          }}
        >
          <div>
            <span
              style={{
                fontSize: '11px',
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--color-brass)',
                fontWeight: 700,
              }}
            >
              Tax Invoice
            </span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', margin: '4px 0 6px' }}>
              {restaurantName}
            </h2>
            <p style={{ fontSize: '13px', opacity: 0.78, margin: '0 0 4px' }}>{restaurantAddress}</p>
            {restaurantPhone && (
              <p style={{ fontSize: '12px', opacity: 0.72, margin: 0 }}>Phone: {restaurantPhone}</p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', marginTop: '8px', fontSize: '11px', opacity: 0.8 }}>
              {gstNumber && <span>GSTIN: {gstNumber}</span>}
              {sacCode && <span>SAC: {sacCode}</span>}
              {fssaiNumber && <span>FSSAI: {fssaiNumber}</span>}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', opacity: 0.7 }}>Invoice Number</div>
            <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-brass)', fontFamily: 'monospace' }}>
              {invoice.invoiceNumber}
            </div>
            <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '8px' }}>Order Reference</div>
            <div style={{ fontSize: '14px', fontWeight: 600, fontFamily: 'monospace' }}>{invoice.orderNumber}</div>
            <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '8px' }}>
              Issued:{' '}
              {new Date(invoice.issuedAt).toLocaleString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>
        </div>

        {/* Customer & Payment Metadata */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '18px',
            padding: '20px 0',
            borderBottom: '1px solid rgba(200, 169, 126, 0.16)',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.65, marginBottom: '6px' }}>
              Billed To
            </div>
            <div style={{ fontSize: '15px', fontWeight: 600 }}>{invoice.customerName}</div>
            <div style={{ fontSize: '13px', opacity: 0.8, marginTop: '2px' }}>{invoice.customerPhone}</div>
            {invoice.customerAddress && (
              <div style={{ fontSize: '12px', opacity: 0.72, marginTop: '4px', lineHeight: 1.45 }}>
                {invoice.customerAddress}
              </div>
            )}
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.65, marginBottom: '6px' }}>
              Payment Details
            </div>
            <div style={{ fontSize: '13px', textTransform: 'uppercase', fontWeight: 600 }}>
              Method: {invoice.paymentMethod}
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                marginTop: '6px',
                padding: '4px 10px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: 600,
                backgroundColor: isPaid ? 'rgba(16, 185, 129, 0.14)' : 'rgba(245, 158, 11, 0.14)',
                color: isPaid ? '#34D399' : '#FBBF24',
                border: isPaid ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid rgba(245, 158, 11, 0.35)',
              }}
            >
              {isPaid ? <CheckCircle2 size={12} /> : <Clock size={12} />}
              <span style={{ textTransform: 'uppercase' }}>{invoice.paymentStatus}</span>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div style={{ overflowX: 'auto', margin: '20px 0' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(200, 169, 126, 0.22)', textAlign: 'left', opacity: 0.72 }}>
                <th style={{ padding: '10px 8px' }}>#</th>
                <th style={{ padding: '10px 8px' }}>Item</th>
                <th style={{ padding: '10px 8px', textAlign: 'center' }}>Qty</th>
                <th style={{ padding: '10px 8px', textAlign: 'right' }}>Rate</th>
                <th style={{ padding: '10px 8px', textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid rgba(200, 169, 126, 0.1)' }}>
                  <td style={{ padding: '10px 8px', opacity: 0.7 }}>{idx + 1}</td>
                  <td style={{ padding: '10px 8px', fontWeight: 500 }}>{item.name}</td>
                  <td style={{ padding: '10px 8px', textAlign: 'center' }}>{item.quantity}</td>
                  <td style={{ padding: '10px 8px', textAlign: 'right' }}>₹{item.price.toFixed(2)}</td>
                  <td style={{ padding: '10px 8px', textAlign: 'right', fontWeight: 600 }}>₹{item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Breakdown */}
        <div
          style={{
            marginLeft: 'auto',
            maxWidth: '320px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            fontSize: '13px',
            paddingTop: '12px',
            borderTop: '1px solid rgba(200, 169, 126, 0.2)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ opacity: 0.75 }}>Subtotal</span>
            <span>₹{invoice.subtotal.toFixed(2)}</span>
          </div>

          {invoice.discountAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#34D399' }}>
              <span>Discount</span>
              <span>-₹{invoice.discountAmount.toFixed(2)}</span>
            </div>
          )}

          {invoice.deliveryCharge > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ opacity: 0.75 }}>Delivery Charge</span>
              <span>₹{invoice.deliveryCharge.toFixed(2)}</span>
            </div>
          )}

          {invoice.taxAmount > 0 && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', opacity: 0.75 }}>
                <span>CGST (50%)</span>
                <span>₹{halfTax.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', opacity: 0.75 }}>
                <span>SGST (50%)</span>
                <span>₹{halfTax.toFixed(2)}</span>
              </div>
            </>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: '10px',
              marginTop: '4px',
              borderTop: '1px solid rgba(200, 169, 126, 0.28)',
              fontSize: '17px',
              fontWeight: 700,
              color: 'var(--color-brass)',
            }}
          >
            <span>Grand Total</span>
            <span>₹{invoice.grandTotal.toFixed(2)}</span>
          </div>
        </div>

        {/* Print Button */}
        <div
          className="no-print"
          style={{
            marginTop: '28px',
            paddingTop: '18px',
            borderTop: '1px solid rgba(200, 169, 126, 0.14)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button
            type="button"
            onClick={() => window.print()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '11px 22px',
              borderRadius: '999px',
              backgroundColor: 'var(--color-brass)',
              color: '#0A0F0D',
              fontWeight: 600,
              fontSize: '13px',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <Printer size={15} />
            <span>Print / Save as PDF</span>
          </button>
        </div>
      </div>
    </>
  )
}
