import { useEffect, useRef, useState } from 'react'
import { useCategories, prefetchCategory } from '../../hooks/useSanity'
import './Projects.css'

// Fallback while Sanity loads (prevents empty flash)
const FALLBACK_CATEGORIES = [
  { id: 'design', num: '01', title: 'Design', subtitle: 'UI/UX, Brand Identity, Visual Design & Motion', count: 0 },
  { id: 'development', num: '02', title: 'Development', subtitle: 'Full-Stack, Front-End, Cloud & DevOps', count: 0 },
  { id: 'other', num: '03', title: 'Other', subtitle: 'Artworks, Illustrations, Photography & More', count: 0 },
]

export default function Projects({ onCategoryClick }) {
  const sectionRef = useRef(null)
  const [revealed, setRevealed] = useState(false)
  const { categories: sanityCategories, loading } = useCategories()

  // Use Sanity data when available, fallback otherwise
  const live = sanityCategories.length > 0
  const categories = live ? sanityCategories : FALLBACK_CATEGORIES

  // Prefetch all category data into cache (fire-and-forget)
  useEffect(() => {
    if (sanityCategories.length === 0) return
    sanityCategories.forEach((cat) => prefetchCategory(cat.id))
  }, [sanityCategories])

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

  const r = revealed ? 'projects__revealed' : ''

  return (
    <section className="projects" id="projects" aria-label="Projects" ref={sectionRef}>
      <div className="projects__inner">
        <div className="projects__tabs">
          {categories.map((cat, i) => (
            <button
              key={cat.id}
              type="button"
              className={`projects__tab projects__wipe-lr projects__delay-${i} ${r}`}
              onClick={() => onCategoryClick?.(cat.id)}
            >
              <span className="projects__tab-num">{cat.num}</span>
              <div className="projects__tab-info">
                <span className="projects__tab-name">{cat.title}</span>
                <span className="projects__tab-desc">{cat.subtitle}</span>
              </div>
              <div className="projects__tab-right">
                <span className="projects__tab-count">{live ? `${cat.count} Projects` : 'Explore'}</span>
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
