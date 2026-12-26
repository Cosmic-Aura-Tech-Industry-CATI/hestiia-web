'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CUISINES } from '../../content/cuisines'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './cuisines-teaser.css'

gsap.registerPlugin(ScrollTrigger)

export default function CuisinesTeaser() {
  const sectionRef = useRef<HTMLElement>(null)

  // Lightweight GPU-only entrance animation (single target per card, no 3D rotateX lag)
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const header = section.querySelector('.cuisines-teaser__header')
    const cards = section.querySelectorAll('.cuisine-teaser-card-wrap')

    if (isReduced) {
      gsap.set([header, cards], { opacity: 1, y: 0 })
      return
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          once: true,
        },
      })

      tl.from(header, {
        opacity: 0,
        y: 16,
        duration: 0.5,
        ease: 'power2.out',
      }).from(
        cards,
        {
          opacity: 0,
          y: 20,
          stagger: 0.06,
          duration: 0.55,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
        '-=0.3'
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      className="cuisines-teaser section section-dark section-ambient-glow"
      aria-labelledby="cuisines-teaser-title"
    >
      <div className="container">
        {/* Header */}
        <div className="cuisines-teaser__header">
          <div className="cuisines-teaser__header-text">
            <span className="cuisines-teaser__eyebrow">
              Culinary Spectrum
            </span>
            <h2 id="cuisines-teaser-title" className="cuisines-teaser__title">
              Four Signature Cuisines, Crafted for Every Craving.
            </h2>
          </div>

          <Link
            href="/cuisines"
            className="cuisines-teaser__header-link"
            aria-label="Explore all four signature cuisines at Hestiia"
          >
            <span>Explore All Cuisines</span>
            <ArrowRight size={14} className="cuisines-header-arrow" aria-hidden="true" />
          </Link>
        </div>

        {/* 4 Cards Grid: 4-col desktop, 2-col tablet, 1-col mobile */}
        <div className="cuisines-teaser__grid">
          {CUISINES.map((item) => (
            <div key={item.id} className="cuisine-teaser-card-wrap">
              <Link
                href="/cuisines"
                className="cuisines-teaser-card"
                aria-label={`${item.title} cuisine: ${item.subtitle}`}
              >
                {/* 1. Image area on top with 4/3 fixed aspect ratio */}
                <div className="cuisines-teaser-card__img-wrap">
                  <img
                    src={item.image}
                    alt={`${item.title} spread at Hestiia Pure Vegetarian Restaurant Kanpur`}
                    loading="lazy"
                    decoding="async"
                    width={960}
                    height={720}
                    className="cuisines-teaser-card__img"
                  />
                </div>

                {/* 2. Content area BELOW image */}
                <div className="cuisines-teaser-card__content">
                  <div className="cuisines-teaser-card__body">
                    <span className="cuisines-teaser-card__subtitle">
                      {item.subtitle}
                    </span>
                    <h3 className="cuisines-teaser-card__title">
                      {item.title}
                    </h3>
                    <p className="cuisines-teaser-card__desc">
                      {item.description}
                    </p>
                  </div>

                  <div className="cuisines-teaser-card__action">
                    <span>Explore</span>
                    <ArrowRight size={13} className="cuisines-card__action-arrow" aria-hidden="true" />
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
