import { useEffect, useRef, useState } from 'react'
import TESTIMONIALS from '../../data/testimonials'
import './Testimonials.css'

export default function Testimonials() {
  const sectionRef = useRef(null)
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    if (!sectionRef.current) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setRevealed(true)
      },
      { rootMargin: '0px 0px -20% 0px', threshold: 0 }
    )
    obs.observe(sectionRef.current)
    return () => obs.disconnect()
  }, [])

  const r = revealed ? 'testimonials__revealed' : ''

  return (
    <section className="testimonials" id="testimonials" aria-label="Testimonials" ref={sectionRef}>
      <div className="testimonials__inner">
        <span className={`testimonials__eyebrow testimonials__wipe-lr testimonials__delay-0 ${r}`}>
          ✦ Hear From People I Have Worked With
        </span>
        <div className="testimonials__grid">
          {TESTIMONIALS.map((t, i) => (
            <figure
              key={`${t.name}-${i}`}
              className={`testimonials__card testimonials__wipe-lr testimonials__delay-${i + 1} ${r}`}
            >
              <blockquote className="testimonials__quote">{t.quote}</blockquote>
              <figcaption className="testimonials__meta">
                <span className="testimonials__avatar" aria-hidden="true">{t.initials}</span>
                <span className="testimonials__person">
                  <span className="testimonials__name">{t.name}</span>
                  <span className="testimonials__role">{t.role} @ {t.company}</span>
                </span>
                <span className="testimonials__stars" aria-label={`Rated ${t.rating} out of 5`}>
                  {Array.from({ length: t.rating }).map((_, s) => (
                    <span key={s} className="testimonials__star">✦</span>
                  ))}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
