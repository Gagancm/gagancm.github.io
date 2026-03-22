import { useState, useEffect } from 'react'
import './SideNav.css'

const sections = [
  { id: 'hero-nav', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'about2', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
]

export default function SideNav() {
  const [scrollPercent, setScrollPercent] = useState(0)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY
      const docHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight
      )
      const winHeight = window.innerHeight
      const totalHeight = docHeight - winHeight
      const pct = totalHeight > 0 ? scrollY / totalHeight : 0
      setScrollPercent(pct)

      const vh = winHeight
      let currentActive = 0
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i].id)
        if (el && el.getBoundingClientRect().top <= vh * 0.5) {
          currentActive = i
          break
        }
      }
      setActive(currentActive)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Move indicator smoothly from just below top frame to just above bottom frame
  const indicatorTop = `calc(15px + ${scrollPercent} * (100% - 30px))`

  return (
    <nav className="sidenav" aria-label="Section navigation">
      <div className="sidenav__track">
        <div className="sidenav__indicator" style={{ top: indicatorTop }} />
        {sections.map((s, i) => (
          <button
            key={s.id}
            className={`sidenav__segment ${active === i ? 'sidenav__segment--active' : ''}`}
            onClick={() => {
              if (s.id === 'hero-nav') {
                window.scrollTo({ top: 0, behavior: 'smooth' })
              } else {
                const el = document.getElementById(s.id)
                if (el) {
                  const rect = el.getBoundingClientRect()
                  const targetTop = window.scrollY + rect.top
                  window.scrollTo({ top: targetTop, behavior: 'smooth' })
                }
              }
            }}
            aria-label={s.label}
            data-label={s.label}
          />
        ))}
      </div>
    </nav>
  )
}
