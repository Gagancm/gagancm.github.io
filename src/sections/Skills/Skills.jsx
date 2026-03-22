import { useEffect, useRef, useState } from 'react'
import { useScrollCards, getCardStyle } from '../../hooks/useScrollCards'
import './Skills.css'

const SKILL_CARDS = [
  {
    id: 'frontend',
    label: '01 / FRONTEND',
    heading: 'Interface',
    skills: ['React', 'TypeScript', 'Next.js', 'Framer Motion', 'Tailwind', 'Figma'],
    accent: '#e30613',
  },
  {
    id: 'backend',
    label: '02 / BACKEND',
    heading: 'Systems',
    skills: ['Node.js', 'Python', 'FastAPI', 'PostgreSQL', 'Redis', 'REST / GraphQL'],
    accent: '#000',
  },
  {
    id: 'cloud',
    label: '03 / CLOUD & DEVOPS',
    heading: 'Infrastructure',
    skills: ['AWS', 'Docker', 'Terraform', 'GitHub Actions', 'Linux', 'Nginx'],
    accent: '#000',
  },
  {
    id: 'design',
    label: '04 / DESIGN',
    heading: 'Craft',
    skills: ['UI/UX', 'Blender', 'Adobe Suite', 'Motion Design', 'Typography', 'Branding'],
    accent: '#000',
  },
]

export default function Skills() {
  const { sectionRef, scrollProgress, visibleCards } = useScrollCards(SKILL_CARDS.length, 0.13)
  const headerRef = useRef(null)
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    if (!headerRef.current) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true)
          obs.disconnect()
        }
      },
      { threshold: 0.1 }
    )
    obs.observe(headerRef.current)
    return () => obs.disconnect()
  }, [])

  const r = revealed ? 'skills__revealed' : ''

  return (
    <section className="skills" id="skills" aria-label="Skills" ref={sectionRef}>
      <div className="skills__header" ref={headerRef}>
        <h2 className={`skills__title skills__wipe-lr skills__delay-0 ${r}`}>SKILLS</h2>
        <span className={`skills__subtitle skills__wipe-lr skills__delay-1 ${r}`}>Tools &amp; Technologies</span>
      </div>

      <div className="skills__grid">
        {SKILL_CARDS.map((card, i) => (
          <div
            key={card.id}
            className={`skills__card skills__wipe-bt skills__delay-card-${i} ${r}`}
            style={{
              ...getCardStyle(visibleCards[i], i, scrollProgress, {
                tiltX: 20,
                tiltY: 8,
                tiltPassive: 5,
                translateY: 100,
              }),
              '--card-accent': card.accent,
            }}
          >
            <div className="skills__card-top">
              <span className="skills__card-label">{card.label}</span>
              <h3 className="skills__card-heading">{card.heading}</h3>
            </div>

            <ul className="skills__list">
              {card.skills.map((s) => (
                <li key={s} className="skills__item">
                  <span className="skills__item-dot" />
                  {s}
                </li>
              ))}
            </ul>

            <div className="skills__card-bar" />
          </div>
        ))}
      </div>
    </section>
  )
}
