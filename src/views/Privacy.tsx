import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import { RESTAURANT } from '../content/restaurant'
import { PRIVACY_LAST_UPDATED, PRIVACY_SECTIONS, PRIVACY_SUMMARY } from '../content/privacy'

const privacyStyles = `
  .privacy-wrap {
    max-width: 800px;
    margin: 0 auto;
    padding: 48px 0 80px;
  }
  .privacy-updated {
    font-size: 13px;
    color: var(--color-muted-inverse, #A7B6AC);
    margin-bottom: 20px;
  }
  .privacy-summary {
    background-color: var(--color-surface-dark, #16221B);
    border: 1px solid var(--color-border-dark, rgba(200, 169, 126, 0.22));
    border-left: 3px solid var(--color-brass, #C8A97E);
    border-radius: var(--radius-md, 8px);
    padding: clamp(18px, 3vw, 28px);
    margin-bottom: 28px;
  }
  .privacy-summary-title {
    font-family: var(--font-serif);
    font-size: 20px;
    color: var(--color-brass, #C8A97E);
    margin-bottom: 12px;
  }
  .privacy-toc-desktop {
    display: none;
    background-color: var(--color-surface-dark, #16221B);
    border: 1px solid var(--color-border-dark, rgba(200, 169, 126, 0.22));
    border-radius: var(--radius-md, 8px);
    padding: 20px 24px;
    margin-bottom: 40px;
  }
  .privacy-toc-mobile {
    display: block;
    background-color: var(--color-surface-dark, #16221B);
    border: 1px solid var(--color-border-dark, rgba(200, 169, 126, 0.22));
    border-radius: var(--radius-md, 8px);
    padding: 14px 18px;
    margin-bottom: 36px;
  }
  .privacy-toc-mobile summary {
    font-family: var(--font-sans);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-brass, #C8A97E);
    cursor: pointer;
    list-style: none;
  }
  .privacy-toc-list {
    display: grid;
    grid-template-columns: 1fr;
    gap: 8px;
    margin-top: 12px;
  }
  .privacy-toc-link {
    font-size: 14px;
    line-height: 1.5;
    color: rgba(246, 239, 228, 0.78);
    text-decoration: none;
    overflow-wrap: anywhere;
  }
  .privacy-toc-link:hover,
  .privacy-toc-link:focus-visible {
    color: var(--color-brass-light, #E2C9A5);
    text-decoration: underline;
  }
  .privacy-sections {
    display: flex;
    flex-direction: column;
    gap: 40px;
  }
  .privacy-section {
    scroll-margin-top: calc(var(--header-height, 72px) + 20px);
  }
  .privacy-heading {
    font-family: var(--font-serif);
    font-size: 22px;
    color: var(--color-brass, #C8A97E);
    margin-bottom: 12px;
    line-height: 1.25;
  }
  .privacy-body {
    font-family: var(--font-sans);
    font-size: 16px;
    line-height: 1.75;
    color: rgba(246, 239, 228, 0.82);
    max-width: 65ch;
  }
  .privacy-body + .privacy-body {
    margin-top: 12px;
  }
  .privacy-list {
    margin-top: 10px;
    padding-left: 20px;
    list-style-type: disc;
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 65ch;
  }
  .privacy-list li {
    font-family: var(--font-sans);
    font-size: 16px;
    line-height: 1.75;
    color: rgba(246, 239, 228, 0.82);
  }
  .privacy-list li::marker {
    color: var(--color-brass, #C8A97E);
  }
  .privacy-link {
    color: var(--color-brass-light, #E2C9A5);
    text-decoration: underline;
    text-underline-offset: 3px;
    overflow-wrap: anywhere;
  }
  @media (min-width: 768px) {
    .privacy-toc-mobile {
      display: none;
    }
    .privacy-toc-desktop {
      display: block;
    }
    .privacy-toc-list {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px 24px;
    }
    .privacy-heading {
      font-size: 24px;
    }
  }
`

export default function Privacy() {
  const phones = RESTAURANT.phones?.length
    ? RESTAURANT.phones
    : [RESTAURANT.phone, RESTAURANT.phoneSecondary]

  return (
    <>
      <style>{privacyStyles}</style>

      <PageHero
        title="Privacy"
        accentWord="Policy"
        intro="How Hestiia Restaurant collects, uses and protects your personal information."
        currentPage="Privacy Policy"
      />

      <div className="container">
        <div className="privacy-wrap">
          <p className="privacy-updated">Last updated: {PRIVACY_LAST_UPDATED}</p>

          <section aria-labelledby="privacy-summary-heading" className="privacy-summary">
            <h2 id="privacy-summary-heading" className="privacy-summary-title">
              In short
            </h2>
            <ul className="privacy-list" style={{ marginTop: 0 }}>
              {PRIVACY_SUMMARY.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <nav aria-label="On this page" className="privacy-toc-desktop">
            <div className="overline">On this page</div>
            <ul className="privacy-toc-list">
              {PRIVACY_SECTIONS.map((sec) => (
                <li key={sec.id}>
                  <a href={`#${sec.id}`} className="privacy-toc-link">
                    {sec.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <details className="privacy-toc-mobile">
            <summary>On this page</summary>
            <nav aria-label="On this page (mobile)">
              <ul className="privacy-toc-list">
                {PRIVACY_SECTIONS.map((sec) => (
                  <li key={sec.id}>
                    <a href={`#${sec.id}`} className="privacy-toc-link">
                      {sec.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </details>

          <div className="privacy-sections">
            {PRIVACY_SECTIONS.map((section) => (
              <section key={section.id} id={section.id} className="privacy-section">
                <h2 className="privacy-heading">{section.title}</h2>

                {section.paragraphs?.map((para, idx) => (
                  <p key={idx} className="privacy-body">
                    {para}
                  </p>
                ))}

                {section.id === 'who-we-are' && (
                  <p className="privacy-body">{RESTAURANT.address.fullDisplay}</p>
                )}

                {section.bullets && (
                  <ul className="privacy-list">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                  </ul>
                )}

                {section.id === 'your-rights' && (
                  <p className="privacy-body" style={{ marginTop: '12px' }}>
                    To use any of these rights, email us at{' '}
                    <a href={`mailto:${RESTAURANT.email}`} className="privacy-link">
                      {RESTAURANT.email}
                    </a>
                    . We will reply as soon as we reasonably can.
                  </p>
                )}

                {section.id === 'contact-us' && (
                  <ul className="privacy-list">
                    <li>{RESTAURANT.name}</li>
                    <li>{RESTAURANT.address.fullDisplay}</li>
                    <li>
                      Email:{' '}
                      <a href={`mailto:${RESTAURANT.email}`} className="privacy-link">
                        {RESTAURANT.email}
                      </a>
                    </li>
                    <li>
                      Phone:{' '}
                      {phones.map((p, idx) => (
                        <span key={p.e164}>
                          {idx > 0 && ' / '}
                          <a href={`tel:${p.e164}`} className="privacy-link">
                            {p.display}
                          </a>
                        </span>
                      ))}
                    </li>
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
      </div>

      <PageClosingCta />
    </>
  )
}
