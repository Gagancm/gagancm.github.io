import { useEffect, useRef, useState } from 'react'
import ACHIEVEMENTS from '../../data/achievements'
import './Achievements.css'

export default function Achievements() {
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

  const r = revealed ? 'achievements__revealed' : ''

  return (
    <section className="achievements" id="achievements" aria-label="Achievements" ref={sectionRef}>
      <div className="achievements__inner">
        <span className={`achievements__eyebrow achievements__wipe-lr achievements__delay-0 ${r}`}>
          ✦ Hackathons · Awards · Certifications
        </span>

        {ACHIEVEMENTS.map((a, idx) => (
          <article key={`${a.event}-${idx}`} className="achievements__item">
            <div className={`achievements__card achievements__wipe-lr achievements__delay-1 ${r}`}>
              <div className="achievements__main">
                <div className="achievements__head">
                  <div className="achievements__event">
                    <h3 className="achievements__event-name">{a.event}</h3>
                    <span className="achievements__event-org">{a.org} · {a.date}</span>
                  </div>
                  <span className="achievements__badge">✦ {a.place}</span>
                </div>

                <div className="achievements__project">
                  <span className="achievements__project-name">{a.project}</span>
                  <span className="achievements__project-tagline">{a.tagline}</span>
                </div>

                <p className="achievements__desc">{a.description}</p>

                <div className="achievements__chips">
                  {a.tech.map((t) => (
                    <span key={t} className="achievements__chip">{t}</span>
                  ))}
                </div>

                <div className="achievements__links">
                  {a.links.map((l) => (
                    <a
                      key={l.label}
                      href={l.href}
                      target={l.href.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      className="achievements__link"
                    >
                      <span>{l.label}</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  ))}
                </div>
              </div>

              <div className="achievements__photo">
                {a.image ? (
                  <img src={a.image} alt={a.imageAlt} loading="lazy" />
                ) : (
                  <div className="achievements__photo-empty" aria-hidden="true">
                    <span className="achievements__photo-empty-star">✦</span>
                    <span className="achievements__photo-empty-label">Event Photo</span>
                  </div>
                )}
              </div>
            </div>

            <div className="achievements__stats">
              {a.stats.map((s, i) => (
                <div
                  key={s.label}
                  className={`achievements__stat achievements__wipe-lr achievements__delay-${i + 2} ${r}`}
                >
                  <span className="achievements__stat-value">{s.value}</span>
                  <span className="achievements__stat-label">{s.label}</span>
                </div>
              ))}
            </div>

            <div className={`achievements__decisions achievements__wipe-lr achievements__delay-2 ${r}`}>
              <h4 className="achievements__decisions-title">Key Technical Decisions</h4>
              <ul className="achievements__decisions-list">
                {a.keyDecisions.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
