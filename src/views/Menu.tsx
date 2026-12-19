'use client'

import PageHero from '../components/PageHero'
import PageClosingCta from '../components/PageClosingCta'
import MenuPreview from '../components/MenuPreview'

export default function Menu() {
  return (
    <>
      <PageHero
        title="Complete Pure Vegetarian"
        accentWord="Menu"
        currentPage="Menu"
      />

      <div style={{ paddingBottom: '32px' }}>
        <MenuPreview />
      </div>

      <PageClosingCta
        title="Ready to Taste Our"
        accentWord="Creations?"
        subtitle="Call directly for table reservations or takeaway orders from our Shyam Nagar kitchen."
      />
    </>
  )
}
