import { useEffect, useRef, useState } from 'react'
import './Projects.css'

const CATEGORIES = [
  {
    id: 'design',
    num: '01',
    name: 'Design',
    desc: 'UI/UX, Brand Identity, Visual Design & Motion',
    count: 8,
  },
  {
    id: 'development',
    num: '02',
    name: 'Development',
    desc: 'Full-Stack, Front-End, Cloud & DevOps',
    count: 6,
  },
  {
    id: 'other',
    num: '03',
    name: 'Other',
    desc: 'Cybersecurity, Research, Self-Hosting & More',
    count: 4,
  },
]

export default function Projects({ onCategoryClick }) {
  const sectionRef = useRef(null)
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    if (!sectionRef.current) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true)
          obs.disconnect()
        }
      },
      { rootMargin: '-30% 0px -70% 0px', threshold: 0 }
    )
    obs.observe(sectionRef.current)
    return () => obs.disconnect()
  }, [])

  const r = revealed ? 'projects__revealed' : ''

  return (
    <section className="projects" id="projects" aria-label="Projects" ref={sectionRef}>
      <div className="projects__inner">
        <div className="projects__tabs">
          {CATEGORIES.map((cat, i) => (
            <button
              key={cat.id}
              type="button"
              className={`projects__tab projects__wipe-lr projects__delay-${i} ${r}`}
              onClick={() => onCategoryClick?.(cat.id)}
            >
              <span className="projects__tab-num">{cat.num}</span>
              <div className="projects__tab-info">
                <span className="projects__tab-name">{cat.name}</span>
                <span className="projects__tab-desc">{cat.desc}</span>
              </div>
              <div className="projects__tab-right">
                <span className="projects__tab-count">{cat.count} Projects</span>
                <span className="projects__tab-arrow">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
