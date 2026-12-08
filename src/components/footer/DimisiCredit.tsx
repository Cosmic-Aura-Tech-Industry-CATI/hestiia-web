import Image from 'next/image'

export default function DimisiCredit() {
  return (
    <div className="dimisi-credit">
      <span className="dimisi-credit-label">Design &amp; Developed by</span>
      <a
        href="https://www.dimisi.tech/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Design and developed by DIMISI, opens dimisi.tech in a new tab"
        className="dimisi-credit-link"
      >
        <Image
          src="/brand/dimisi-logo.png"
          alt="DIMISI"
          width={120}
          height={40}
          className="dimisi-credit-logo"
        />
      </a>
    </div>
  )
}
