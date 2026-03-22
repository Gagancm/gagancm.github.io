import { useEffect, useRef, useState } from 'react'
import './Projects.css'

const PROJECTS = [
  {
    num: '[01]',
    name: 'Overgeared Blog',
    year: '2025',
    category: '[Full-Stack Dev]',
    bg: '#f0ede8',
    img: null,
  },
  {
    num: '[02]',
    name: 'Portfolio V1',
    year: '2025',
    category: '[UI/UX, Front-End]',
    bg: '#e8ede8',
    img: null,
  },
  {
    num: '[03]',
    name: 'Cloud Infra',
    year: '2024',
    category: '[Cloud & DevOps]',
    bg: '#e8eaf0',
    img: null,
  },
  {
    num: '[04]',
    name: 'Design System',
    year: '2024',
    category: '[UI/UX Design]',
    bg: '#f0e8e8',
    img: null,
  },
  {
    num: '[05]',
    name: 'Security Audit',
    year: '2023',
    category: '[Cybersecurity]',
    bg: '#eeeae0',
    img: null,
  },
]

export default function Projects({ onDesignClick }) {
  const sectionRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [cardStates, setCardStates] = useState(
    PROJECTS.map((_, i) => ({ rotateX: i === 0 ? 0 : 55, translateY: i === 0 ? 0 : 60, opacity: i === 0 ? 1 : 0 }))
  )

  // Intersection Observer for entrance animation
  useEffect(() => {
    if (!sectionRef.current) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true)
          obs.disconnect()
        }
      },
      { threshold: 0.05 }
    )
    obs.observe(sectionRef.current)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    const scrollEl = sectionRef.current?.closest('.snap-container') || window

    const onScroll = () => {
      const section = sectionRef.current
      if (!section) return

      const rect = section.getBoundingClientRect()
      const vh = window.innerHeight
      const sectionHeight = section.offsetHeight

      const rawProgress = -rect.top / (sectionHeight - vh)
      const totalProgress = Math.max(0, Math.min(1, rawProgress))

      const sliceSize = 1 / PROJECTS.length
      const newStates = PROJECTS.map((_, i) => {
        const enterStart = i === 0 ? 0 : (i - 1) * sliceSize + sliceSize * 0.4
        const enterEnd   = i === 0 ? 0.02 : enterStart + sliceSize * 0.6

        const t = Math.max(0, Math.min(1, (totalProgress - enterStart) / (enterEnd - enterStart)))
        const eased = 1 - Math.pow(1 - t, 3)

        const rotateX   = 55 * (1 - eased)
        const translateY = 60 * (1 - eased)
        const opacity   = i === 0 ? 1 : Math.min(1, t * 2)

        return { rotateX, translateY, opacity }
      })

      setCardStates(newStates)

      let active = 0
      for (let i = 0; i < PROJECTS.length; i++) {
        if (newStates[i].rotateX < 5) active = i
      }
      setActiveIndex(active)
    }

    scrollEl.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => scrollEl.removeEventListener('scroll', onScroll)
  }, [])

  const r = revealed ? 'projects__revealed' : ''

  return (
    <section className="projects" id="projects" aria-label="Projects" ref={sectionRef}>
      <div className="projects__sticky">

        {/* ── Left: project list ── */}
        <div className="projects__list">
          <h2 className={`projects__title projects__wipe-lr projects__delay-0 ${r}`}>Projects</h2>
          <div className="projects__list-items">
            {PROJECTS.map((p, i) => (
              <div
                key={p.num}
                className={`projects__list-row projects__wipe-lr projects__delay-row-${i} ${r}${i === activeIndex ? ' projects__list-row--active' : ''}`}
              >
                <span className="projects__list-name">{p.name}</span>
                <span className="projects__list-category">{p.category}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right: stacked card deck ── */}
        <div className={`projects__deck projects__wipe-bt projects__delay-deck ${r}`}>
          {PROJECTS.map((p, i) => (
            <div
              key={p.num}
              className="projects__card"
              style={{
                zIndex: i + 1,
                background: p.bg,
                opacity: cardStates[i].opacity,
                transform: `perspective(1000px) rotateX(${cardStates[i].rotateX}deg) translateY(${cardStates[i].translateY}px)`,
                transformOrigin: 'bottom center',
              }}
            >
              <div className="projects__card-header">
                <div className="projects__card-header-left">
                  <span className="projects__card-num">{p.num}</span>
                  <span className="projects__card-name">{p.name}</span>
                </div>
                <div className="projects__card-header-right">
                  <span className="projects__card-year">{p.year}</span>
                  <span className="projects__card-category">{p.category}</span>
                </div>
              </div>
              <div className="projects__card-divider" />

              <div className="projects__card-img-area">
                {p.img
                  ? <img src={p.img} alt={p.name} className="projects__card-img" />
                  : <div className="projects__card-placeholder">
                      <span className="projects__card-placeholder-text">{p.name}</span>
                    </div>
                }
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}
