import Image from 'next/image'

export default function DimisiCredit() {
  return (
    <a
      href="https://www.dimisi.tech/"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Designed and developed by DIMISI, opens dimisi.tech in a new tab"
      className="dimisi-credit-link"
    >
      <span className="dimisi-credit-label">Designed &amp; Developed by</span>
      <Image
        src="/brand/dimisi-logo.png"
        alt="DIMISI"
        width={90}
        height={30}
        className="dimisi-credit-logo"
      />
    </a>
  )
}
