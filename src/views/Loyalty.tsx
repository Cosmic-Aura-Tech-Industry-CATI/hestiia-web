'use client'

import { useState, useEffect } from 'react'
import {
  Crown,
  Gift,
  Search,
  Copy,
  Check,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
} from 'lucide-react'
import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import { loyaltyService } from '../services/loyalty.service'
import type {
  LoyaltyProfileResponse,
  LoyaltyRewardsCatalogResponse,
  LoyaltyTier,
  RedeemVoucherResponse,
} from '../types/api'

const TIER_COLORS: Record<LoyaltyTier, string> = {
  bronze: '#D97706',
  silver: '#CBD5E1',
  gold: '#FACC15',
  platinum: '#C084FC',
}

export default function Loyalty() {
  const [phoneInput, setPhoneInput] = useState('')
  const [catalog, setCatalog] = useState<LoyaltyRewardsCatalogResponse | null>(null)
  const [profile, setProfile] = useState<LoyaltyProfileResponse | null>(null)
  const [loadingProfile, setLoadingProfile] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [redeemingId, setRedeemingId] = useState<string | null>(null)
  const [redeemedVoucher, setRedeemedVoucher] = useState<RedeemVoucherResponse | null>(null)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  useEffect(() => {
    loyaltyService
      .getRewardsCatalog()
      .then((res) => setCatalog(res))
      .catch(() => {})

    try {
      const savedPhone = localStorage.getItem('hestiiya_loyalty_phone')
      if (savedPhone) {
        setPhoneInput(savedPhone)
        fetchProfile(savedPhone)
      }
    } catch {
      // ignore
    }
  }, [])

  const fetchProfile = async (phone: string) => {
    const clean = phone.trim()
    if (!clean || clean.replace(/\D/g, '').length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.')
      return
    }
    setErrorMsg(null)
    setLoadingProfile(true)
    try {
      const res = await loyaltyService.getProfile(clean)
      setProfile(res)
      try {
        localStorage.setItem('hestiiya_loyalty_phone', clean)
      } catch {}
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to fetch loyalty profile.')
    } finally {
      setLoadingProfile(false)
    }
  }

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault()
    fetchProfile(phoneInput)
  }

  const handleRedeemVoucher = async (voucherId: string) => {
    if (!profile?.account?.phone) {
      setErrorMsg('Please look up your mobile number first to redeem a reward.')
      return
    }
    setErrorMsg(null)
    setRedeemingId(voucherId)
    try {
      const res = await loyaltyService.redeemVoucher({
        phone: profile.account.phone,
        voucherId,
      })
      setRedeemedVoucher(res)
      await fetchProfile(profile.account.phone)
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not redeem reward voucher.')
    } finally {
      setRedeemingId(null)
    }
  }

  const copyText = (value: string) => {
    navigator.clipboard?.writeText(value)
    setCopiedCode(value)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const tierList = catalog?.tiers ? Object.values(catalog.tiers) : []

  return (
    <main style={{ backgroundColor: '#0A0F0D', color: '#F6EFE4', minHeight: '100vh' }}>
      <PageHero
        eyebrow="Hestiia Dining Club · Kanpur"
        title="Loyalty &"
        accentWord="Rewards"
        intro="Earn points on every meal, unlock VIP dining tiers, and redeem instant dining vouchers."
        currentPage="Loyalty Club"
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'Loyalty Club' }]}
      />

      <section className="container" style={{ paddingTop: '48px', paddingBottom: '72px', maxWidth: '1060px' }}>
        {/* Phone Lookup */}
        <form
          onSubmit={handleLookup}
          style={{
            padding: '24px',
            borderRadius: '18px',
            backgroundColor: '#111915',
            border: '1px solid rgba(200, 169, 126, 0.24)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '14px',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '28px',
          }}
        >
          <div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '22px', margin: '0 0 4px' }}>
              Check Your Points &amp; Tier
            </h2>
            <p style={{ fontSize: '13px', color: 'rgba(246,239,228,0.68)', margin: 0 }}>
              New members automatically receive <strong>100 Welcome Bonus Points</strong> (worth ₹50).
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', flex: '1 1 320px', justifyContent: 'flex-end' }}>
            <div style={{ position: 'relative', flex: '1 1 210px', maxWidth: '280px' }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'rgba(246,239,228,0.5)',
                }}
              />
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="Enter 10-digit phone"
                style={{
                  width: '100%',
                  padding: '11px 14px 11px 38px',
                  borderRadius: '999px',
                  backgroundColor: '#0A0F0D',
                  border: '1px solid rgba(200,169,126,0.28)',
                  color: '#F6EFE4',
                  fontSize: '14px',
                }}
              />
            </div>
            <button
              type="submit"
              disabled={loadingProfile}
              style={{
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
              {loadingProfile ? 'Checking...' : 'View Balance'}
            </button>
          </div>
        </form>

        {errorMsg && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#FCA5A5',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '24px',
            }}
          >
            <AlertCircle size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Redeemed Voucher Banner */}
        {redeemedVoucher && (
          <div
            style={{
              padding: '20px 24px',
              borderRadius: '16px',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.38)',
              marginBottom: '28px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
            }}
          >
            <div>
              <div style={{ fontSize: '12px', color: '#34D399', fontWeight: 700, textTransform: 'uppercase' }}>
                Reward Redeemed · {redeemedVoucher.voucher.title}
              </div>
              <div style={{ fontSize: '14px', marginTop: '4px' }}>
                Use promo code{' '}
                <strong style={{ fontFamily: 'monospace', color: 'var(--color-brass)', fontSize: '16px' }}>
                  {redeemedVoucher.promoCode}
                </strong>{' '}
                at checkout. Remaining Balance: {redeemedVoucher.remainingPoints} pts.
              </div>
            </div>
            <button
              onClick={() => copyText(redeemedVoucher.promoCode)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 16px',
                borderRadius: '999px',
                backgroundColor: '#10B981',
                color: '#0A0F0D',
                fontWeight: 600,
                fontSize: '12px',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              {copiedCode === redeemedVoucher.promoCode ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedCode === redeemedVoucher.promoCode ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>
        )}

        {/* Active Profile Card */}
        {profile && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '20px',
              marginBottom: '42px',
            }}
          >
            <div
              style={{
                padding: '24px',
                borderRadius: '18px',
                backgroundColor: '#111915',
                border: '1px solid rgba(200, 169, 126, 0.28)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(246,239,228,0.65)' }}>
                  Membership Tier
                </span>
                <Crown size={18} color={TIER_COLORS[profile.account.tier] || 'var(--color-brass)'} />
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '30px',
                  textTransform: 'capitalize',
                  color: TIER_COLORS[profile.account.tier] || 'var(--color-brass)',
                }}
              >
                {profile.account.tier} Member
              </div>
              <div style={{ fontSize: '13px', color: 'rgba(246,239,228,0.72)', marginTop: '6px' }}>
                {profile.tierInfo.nextTier
                  ? `${profile.tierInfo.pointsNeededForNextTier} lifetime pts away from ${profile.tierInfo.nextTier}`
                  : 'Highest VIP tier unlocked'}
              </div>
            </div>

            <div
              style={{
                padding: '24px',
                borderRadius: '18px',
                backgroundColor: '#111915',
                border: '1px solid rgba(200, 169, 126, 0.28)',
              }}
            >
              <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(246,239,228,0.65)', marginBottom: '12px' }}>
                Available Balance
              </div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: '34px', color: 'var(--color-brass)' }}>
                {profile.account.currentPoints.toLocaleString('en-IN')} pts
              </div>
              <div style={{ fontSize: '13px', color: '#34D399', marginTop: '6px' }}>
                Redeemable Value: ₹{profile.tierInfo.cashValueInRupees} (1 pt = ₹0.50)
              </div>
            </div>

            <div
              style={{
                padding: '24px',
                borderRadius: '18px',
                backgroundColor: '#111915',
                border: '1px solid rgba(200, 169, 126, 0.28)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(246,239,228,0.65)', marginBottom: '10px' }}>
                  Your Referral Code
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: '20px', fontWeight: 700, color: '#F6EFE4' }}>
                  {profile.account.referralCode || '—'}
                </div>
              </div>
              {profile.account.referralCode && (
                <button
                  onClick={() => copyText(profile.account.referralCode)}
                  style={{
                    marginTop: '12px',
                    alignSelf: 'flex-start',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 14px',
                    borderRadius: '999px',
                    border: '1px solid rgba(200,169,126,0.35)',
                    backgroundColor: 'transparent',
                    color: 'var(--color-brass)',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  {copiedCode === profile.account.referralCode ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedCode === profile.account.referralCode ? 'Copied' : 'Copy Referral'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Reward Vouchers Catalog */}
        {catalog?.vouchers && catalog.vouchers.length > 0 && (
          <div style={{ marginBottom: '48px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
              <Gift size={20} color="var(--color-brass)" />
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', margin: 0 }}>
                Redeemable Reward Vouchers
              </h2>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))',
                gap: '18px',
              }}
            >
              {catalog.vouchers.map((v) => {
                const canAfford = profile ? profile.account.currentPoints >= v.pointsCost : false
                return (
                  <div
                    key={v.id}
                    style={{
                      padding: '22px',
                      borderRadius: '18px',
                      backgroundColor: '#111915',
                      border: '1px solid rgba(200, 169, 126, 0.22)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '14px',
                    }}
                  >
                    <div>
                      <span
                        style={{
                          fontSize: '11px',
                          padding: '4px 10px',
                          borderRadius: '999px',
                          backgroundColor: 'rgba(200, 169, 126, 0.14)',
                          color: 'var(--color-brass)',
                          fontWeight: 600,
                        }}
                      >
                        {v.pointsCost} Points
                      </span>
                      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', margin: '12px 0 6px' }}>
                        {v.title}
                      </h3>
                      <p style={{ fontSize: '13px', color: 'rgba(246,239,228,0.7)', margin: 0, lineHeight: 1.5 }}>
                        {v.description}
                      </p>
                      {v.minOrderValue && (
                        <div style={{ fontSize: '11px', color: 'rgba(246,239,228,0.55)', marginTop: '8px' }}>
                          Min. order: ₹{v.minOrderValue}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => handleRedeemVoucher(v.id)}
                      disabled={redeemingId === v.id || (Boolean(profile) && !canAfford)}
                      style={{
                        padding: '10px 16px',
                        borderRadius: '999px',
                        backgroundColor: canAfford || !profile ? 'var(--color-brass)' : 'rgba(255,255,255,0.08)',
                        color: canAfford || !profile ? '#0A0F0D' : 'rgba(246,239,228,0.45)',
                        fontWeight: 600,
                        fontSize: '12px',
                        border: 'none',
                        cursor: Boolean(profile) && !canAfford ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {redeemingId === v.id
                        ? 'Redeeming...'
                        : profile && !canAfford
                          ? `Need ${v.pointsCost - profile.account.currentPoints} more pts`
                          : 'Redeem Voucher'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Recent Points Ledger */}
        {profile && (
          <div style={{ marginBottom: '48px' }}>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', marginBottom: '16px' }}>
              Points Activity
            </h2>
            <div
              style={{
                borderRadius: '16px',
                border: '1px solid rgba(200, 169, 126, 0.2)',
                backgroundColor: '#111915',
                overflowX: 'auto',
              }}
            >
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(200,169,126,0.18)', color: 'rgba(246,239,228,0.65)' }}>
                    <th style={{ padding: '12px 16px' }}>Date</th>
                    <th style={{ padding: '12px 16px' }}>Activity</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Points</th>
                    <th style={{ padding: '12px 16px', textAlign: 'right' }}>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {profile.transactions.length === 0 ? (
                    <tr>
                      <td colSpan={4} style={{ padding: '24px', textAlign: 'center', color: 'rgba(246,239,228,0.6)' }}>
                        No points activity yet.
                      </td>
                    </tr>
                  ) : (
                    profile.transactions.map((tx, idx) => (
                      <tr key={tx.id || tx._id || idx} style={{ borderBottom: '1px solid rgba(200,169,126,0.08)' }}>
                        <td style={{ padding: '12px 16px', color: 'rgba(246,239,228,0.7)' }}>
                          {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString('en-IN') : '—'}
                        </td>
                        <td style={{ padding: '12px 16px' }}>{tx.description}</td>
                        <td
                          style={{
                            padding: '12px 16px',
                            textAlign: 'right',
                            fontWeight: 600,
                            color: tx.points >= 0 ? '#34D399' : '#FCA5A5',
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            {tx.points >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                            {tx.points >= 0 ? `+${tx.points}` : tx.points}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>{tx.balanceAfter}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tier Benefits Overview */}
        {tierList.length > 0 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
              <Sparkles size={18} color="var(--color-brass)" />
              <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '26px', margin: 0 }}>
                Club Tiers &amp; Privileges
              </h2>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '16px',
              }}
            >
              {tierList.map((t) => (
                <div
                  key={t.tier}
                  style={{
                    padding: '20px',
                    borderRadius: '16px',
                    backgroundColor: '#111915',
                    border: '1px solid rgba(200,169,126,0.2)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '22px',
                      textTransform: 'capitalize',
                      color: TIER_COLORS[t.tier] || 'var(--color-brass)',
                      marginBottom: '4px',
                    }}
                  >
                    {t.tier}
                  </div>
                  <div style={{ fontSize: '12px', color: 'rgba(246,239,228,0.65)', marginBottom: '12px' }}>
                    {t.minPoints.toLocaleString('en-IN')}+ lifetime pts · {t.multiplier}x earning
                  </div>
                  <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: 'rgba(246,239,228,0.8)', lineHeight: 1.7 }}>
                    {t.perks.map((perk, idx) => (
                      <li key={idx}>{perk}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <PageClosingCta />
    </main>
  )
}
