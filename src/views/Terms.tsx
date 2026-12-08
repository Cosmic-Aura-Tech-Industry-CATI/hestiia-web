import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import CallPopup from '../components/terms/CallPopup'
import { PARTY_TERMS, TERMS_CONTACT } from '../content/terms'

export default function Terms() {
  return (
    <>
      <PageHero
        title="Terms &"
        accentWord="Conditions"
        intro="Terms for party bookings at Hestiia Restaurant."
        currentPage="Terms & Conditions"
      />

      <section className="container" style={{ paddingTop: '64px', paddingBottom: '80px' }}>
        <div
          style={{
            maxWidth: '800px',
            margin: '0 auto',
            backgroundColor: 'var(--color-surface-dark)',
            border: '1px solid var(--color-border-dark)',
            borderRadius: 'var(--radius-md)',
            padding: 'clamp(20px, 4vw, 40px)',
            color: 'var(--color-text-inverse)',
          }}
        >
          <ol style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {PARTY_TERMS.map((term, index) => (
              <li
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '12px',
                  paddingTop: index > 0 ? '18px' : undefined,
                  borderTop: index > 0 ? '1px solid var(--border-light)' : undefined,
                }}
              >
                <span
                  aria-hidden="true"
                  className="serif"
                  style={{
                    width: '28px',
                    flexShrink: 0,
                    fontSize: '20px',
                    lineHeight: 1.4,
                    color: 'var(--color-brass)',
                  }}
                >
                  {index + 1}.
                </span>
                <span
                  className="sans"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: '16px',
                    lineHeight: 1.7,
                    textWrap: 'pretty',
                  }}
                >
                  {term}
                </span>
              </li>
            ))}
          </ol>

          <div
            style={{
              marginTop: '28px',
              paddingTop: '24px',
              borderTop: '1px solid var(--color-border-dark)',
            }}
          >
            <div className="overline" style={{ marginBottom: '12px' }}>
              Contact us
            </div>
            <CallPopup contacts={TERMS_CONTACT} />
          </div>
        </div>
      </section>

      <PageClosingCta />
    </>
  )
}
