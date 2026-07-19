import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { lockScroll, unlockScroll, forceUnlock } from '../../lib/scrollManager'
import './Experience.css'

/* ── Confetti burst ── */
const CONFETTI_COLORS = ['#000', '#F40C3F', '#222', '#ff3355', '#111', '#cc0033']

function spawnConfetti(cx, cy) {
  const count = 18 + Math.floor(Math.random() * 10)
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span')
    piece.className = 'experience__confetti'

    const w = 6 + Math.random() * 10
    const h = w * (1.5 + Math.random() * 2)
    const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]
    const angle = Math.random() * Math.PI * 2
    const dist = 80 + Math.random() * 160
    const dx = Math.cos(angle) * dist
    const dy = Math.sin(angle) * dist + 40 // bias downward
    const rot = Math.random() * 720 - 360
    const dur = 0.8 + Math.random() * 0.6

    piece.style.cssText = `
      left:${cx}px;top:${cy}px;width:${w}px;height:${h}px;
      background:${color};border-radius:${Math.random() > 0.5 ? '1px' : '50%/30%'};
      --dx:${dx}px;--dy:${dy}px;--rot:${rot}deg;
      animation:confettiBurst ${dur}s ease-out forwards;
    `
    document.body.appendChild(piece)
    setTimeout(() => piece.remove(), dur * 1000)
  }
}

const EXPERIENCES = [
  {
    role: 'Software Development Intern',
    company: 'Conifer Health Solutions',
    period: 'Jul 2025 – Nov 2025',
    type: 'Full-time · Remote',
    tags: ['MS SQL Server', 'Angular', 'Blazor', 'Machine Learning', 'Python'],
    metrics: [{ value: '30%', label: 'Faster Data Retrieval' }],
    details: [
      'Designed and implemented stored procedures to optimize healthcare data workflows in MS SQL Server, reducing data retrieval times by 30%.',
      'Developed and enhanced features for the Conifer Health portal using Angular and Blazor, improving user experience and streamlining access to critical healthcare data.',
      'Applied linear regression and machine learning models to uncover trends in patient and provider data, contributing to a predictive analytics tool for operational efficiency.',
    ],
  },
  {
    role: 'Adobe Student Ambassador',
    company: 'Adobe',
    period: 'Feb 2025 – Jul 2025',
    type: 'Part-time · Boston, MA',
    tags: ['Content Creation', 'Brand Strategy', 'Social Media', 'Adobe CC'],
    metrics: [{ value: 'Global', label: 'Ambassador Network' }],
    details: [
      'Created engaging content highlighting Adobe products and shared through personal social media channels to increase brand awareness.',
      'Participated in the global Adobe Student Ambassador network, collaborating with peers worldwide to exchange innovative ideas and implementation strategies.',
    ],
  },
  {
    role: 'Software Engineer',
    company: 'Accenture',
    period: 'Jul 2023 – Jul 2024',
    type: 'Full-time · Bengaluru, India',
    tags: ['React.js', 'Splunk', 'SIEM', 'Component Libraries'],
    metrics: [{ value: '40%', label: 'Faster Load Time' }],
    details: [
      'SIEM Integration, Splunk Administration — led frontend development with React.js.',
      'Designed reusable component libraries and reduced load time by 40% via code splitting.',
      'Mentored junior developers and delivered client demos and technical reviews.',
    ],
  },
  {
    role: 'Associate Software Engineer',
    company: 'Accenture',
    period: 'Jan 2023 – Jul 2023',
    type: 'Full-time · Bengaluru, India · Hybrid',
    tags: ['AlienVault', 'CI/CD', 'Unit Testing', 'Malware Analysis'],
    metrics: [{ value: '85%', label: 'Test Coverage' }],
    details: [
      'Malware Analysis, AlienVault — built and maintained enterprise web applications.',
      'Implemented CI/CD pipelines and wrote unit tests achieving 85% coverage.',
      'Participated in code reviews, standups, and cross-team integration projects.',
    ],
  },
  {
    role: 'Application Development Associate',
    company: 'Accenture',
    period: 'Jan 2022 – Jan 2023',
    type: 'Full-time · Bengaluru, India · Hybrid',
    tags: ['Angular', 'React.js', 'Agile', 'Enterprise Stack'],
    metrics: [],
    details: [
      'Agile Development, React.js — onboarded and trained in enterprise stack.',
      'Developed UI components in Angular and fixed critical bugs in production systems.',
      'Documented technical specifications and supported cross-team integration projects.',
    ],
  },
  {
    role: 'Freelance Graphic & UI Designer',
    company: 'Self-employed',
    period: 'Jan 2022 – Jul 2024',
    type: 'Freelance · Remote',
    tags: ['Figma', 'Illustrator', 'Photoshop', 'Procreate', 'Brand Identity'],
    metrics: [{ value: '40%', label: 'Brand Perception Lift' }, { value: '15%', label: 'Q1 Sales Growth' }],
    details: [
      'Delivered UI/web mockups, logo design, and brand identity work for early-stage startups across multiple client engagements.',
      'Led end-to-end brand and packaging design for Anavarna — a sustainable product brand — achieving 40% increase in brand sustainability perception and 15% Q1 sales growth.',
      'Produced visual assets including logos, illustrations, and UI mockups using Figma, Adobe Illustrator, Photoshop, and Procreate.',
    ],
  },
  {
    role: 'Self-Hosting / HomeLabbing',
    company: 'Self-employed',
    period: 'Jul 2022 – Jun 2024',
    type: 'Personal Project · Remote',
    tags: ['Docker', 'Traefik', 'Linux', 'Nginx', 'Self-Hosted'],
    metrics: [],
    details: [
      'Configured, deployed, and managed self-owned cloud servers ensuring robust and scalable infrastructure for personal projects.',
      'Implemented a fully Dockerized environment supporting a blog, media management, and additional services using Docker, Reverse Proxy (Traefik), Linux Server.',
    ],
  },
  {
    role: 'User Experience Designer',
    company: 'Basicfirst Learning',
    period: 'Jun 2021 – Oct 2021',
    type: 'Full-time · Remote',
    tags: ['Wireframes', 'Prototyping', 'Dashboards', 'UI/UX'],
    metrics: [{ value: '30%', label: 'Faster Navigation' }, { value: '20%', label: 'Fewer Support Queries' }],
    details: [
      'Served as a UI/UX Design Intern creating wireframes, prototypes, and mockups improving design efficiency by 25% and contributing to a 15% increase in user engagement.',
      'Developed intuitive dashboards to enhance user experience and streamline data access.',
      'Led the redesign of critical UI resulting in a 30% improvement in navigation time and 20% reduction in customer support queries.',
    ],
  },
  {
    role: 'Graphical Design Intern',
    company: 'Carve Startup Labs',
    period: 'Apr 2020 – Mar 2021',
    type: 'Internship · Remote',
    tags: ['Graphic Design', 'Video', 'Cover Design', 'Branding'],
    metrics: [{ value: '100+', label: 'Videos Designed' }],
    details: [
      'Implementation of unique designs for 100+ videos as a Graphic Designer.',
      'Designed cover pages to encourage youngsters in a start-up through an online platform.',
    ],
  },
  {
    role: 'Mathematical Modeling Intern',
    company: 'Decibels Lab',
    period: 'Oct 2020 · 1 mo',
    type: 'Internship',
    tags: ['MATLAB', 'Simulation', 'Mathematical Modeling'],
    metrics: [],
    details: [
      'Engaged in developing mathematical models for various mechanical systems.',
      'Utilized specialized software tools to simulate and analyze the behavior of mechanical systems.',
      'Documented all stages of the modeling process including model development and simulation results.',
    ],
  },
]

const GROUPED = [
  { company: 'Conifer Health Solutions', entries: [EXPERIENCES[0]] },
  { company: 'Adobe', entries: [EXPERIENCES[1]] },
  { company: 'Accenture', entries: [EXPERIENCES[2], EXPERIENCES[3], EXPERIENCES[4]] },
  { company: 'Self-employed', entries: [EXPERIENCES[5], EXPERIENCES[6]] },
  { company: 'Basicfirst Learning', entries: [EXPERIENCES[7]] },
  { company: 'Carve Startup Labs', entries: [EXPERIENCES[8]] },
  { company: 'Decibels Lab', entries: [EXPERIENCES[9]] },
]

export default function Experience() {
  const [expanded, setExpanded] = useState({})
  const manualRef = useRef(false)
  const manualTimerRef = useRef(null)
  const groupRefs = useRef(GROUPED.map(() => null))
  const confettiTriggered = useRef({})

  // Detail panel state
  const [selected, setSelected] = useState(null)
  const [detailMounted, setDetailMounted] = useState(false)
  const [panelBounds, setPanelBounds] = useState({ top: 0, bottom: 0 })
  const curtainRef = useRef(null)
  const contentRef = useRef(null)
  const sectionRef = useRef(null)
  const faceInnerRef = useRef(null)

  useEffect(() => {
    return () => forceUnlock()
  }, [])

  const toggleGroup = (i) => {
    manualRef.current = true
    clearTimeout(manualTimerRef.current)
    manualTimerRef.current = setTimeout(() => { manualRef.current = false }, 2000)
    setExpanded(prev => ({ ...prev, [i]: !prev[i] }))
  }

  // Auto-expand when a group's top enters the upper 45% of the viewport.
  // Edge-triggered (IO), so it can't fight a manual close the way the old
  // per-frame scroll handler could.
  useEffect(() => {
    const els = groupRefs.current.filter(Boolean)
    if (!els.length) return

    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        const i = groupRefs.current.indexOf(entry.target)
        if (i === -1) return
        setExpanded(prev => (prev[i] ? prev : { ...prev, [i]: true }))
        if (!confettiTriggered.current[i]) {
          confettiTriggered.current[i] = true
          const rect = entry.target.getBoundingClientRect()
          const rightSpace = window.innerWidth - rect.right
          const cx = rect.right + rightSpace * 0.4
          const cy = rect.top + rect.height / 2
          setTimeout(() => spawnConfetti(cx, cy), 500)
        }
      })
    }, { rootMargin: '0px 0px -55% 0px', threshold: 0 })

    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  const openDetail = (group) => {
    // Calculate bounds: section top to section bottom in viewport
    const section = sectionRef.current
    if (section) {
      const rect = section.getBoundingClientRect()
      const top = Math.max(0, rect.top)
      const bottom = Math.max(0, window.innerHeight - rect.bottom)
      setPanelBounds({ top, bottom })
    }
    // lockScroll sets body position:fixed, which resets window scroll and
    // makes the sticky face jump back to its natural (way-off-screen) spot
    // when opening from deep in the section. Measure where the face is now
    // and pin it back there while the detail is open.
    const faceInner = faceInnerRef.current
    const facePreTop = faceInner ? faceInner.getBoundingClientRect().top : null

    setSelected(group)
    setDetailMounted(true)
    lockScroll()

    if (faceInner && facePreTop !== null) {
      requestAnimationFrame(() => {
        const facePostTop = faceInner.getBoundingClientRect().top
        const delta = facePreTop - facePostTop
        if (Math.abs(delta) > 1) {
          faceInner.style.transform = `translateY(calc(-50% + ${delta}px))`
        }
      })
    }

    setTimeout(() => {
      const bar = curtainRef.current
      const content = contentRef.current
      if (!bar || !content) return
      const panelW = bar.parentElement.offsetWidth

      bar.style.transition = 'none'
      bar.style.transform = 'translateX(-15px)'
      content.style.transition = 'none'
      content.style.clipPath = 'inset(0 100% 0 0)'
      void bar.offsetWidth

      const easing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
      bar.style.transition = `transform 0.7s ${easing}`
      bar.style.transform = `translateX(${panelW}px)`
      content.style.transition = `clip-path 0.7s ${easing}`
      content.style.clipPath = 'inset(0 0% 0 0)'
    }, 20)
  }

  const closeDetail = () => {
    const bar = curtainRef.current
    const content = contentRef.current
    if (!bar || !content) return
    const panelW = bar.parentElement.offsetWidth

    bar.style.transition = 'none'
    bar.style.transform = `translateX(${panelW}px)`
    content.style.transition = 'none'
    content.style.clipPath = 'inset(0 0% 0 0)'
    void bar.offsetWidth

    const easing = 'cubic-bezier(0.76, 0, 0.24, 1)'
    bar.style.transition = `transform 0.7s ${easing}`
    bar.style.transform = 'translateX(-15px)'
    content.style.transition = `clip-path 0.7s ${easing}`
    content.style.clipPath = 'inset(0 100% 0 0)'

    setTimeout(() => {
      setDetailMounted(false)
      setSelected(null)
      unlockScroll()
      // Scroll restored: let the sticky positioning take over again
      if (faceInnerRef.current) faceInnerRef.current.style.transform = ''
    }, 700)
  }

  // Escape closes the detail panel
  useEffect(() => {
    if (!detailMounted) return
    const onKey = (e) => {
      if (e.key === 'Escape') closeDetail()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detailMounted])

  return (
    <section className="experience" id="experience" aria-label="Experience" ref={sectionRef}>
      <div className="experience__face" aria-hidden="true">
        <div className="experience__face-inner" ref={faceInnerRef}>
          <div className="experience__face-rays">
            <svg className="experience__face-rays-svg" viewBox="-500 -500 1000 1000" preserveAspectRatio="xMidYMid slice">
              {Array.from({ length: 30 }, (_, i) => {
                const a1 = (i * 12) * Math.PI / 180;
                const a2 = ((i + 1) * 12) * Math.PI / 180;
                const r = 700;
                return (
                  <path
                    key={i}
                    d={`M0,0 L${Math.cos(a1)*r},${Math.sin(a1)*r} L${Math.cos(a2)*r},${Math.sin(a2)*r} Z`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                  />
                );
              })}
            </svg>
            {Array.from({ length: 30 }, (_, i) => {
              const a1 = i * 12;
              const a2 = (i + 1) * 12;
              const r = 150;
              const x1 = 50 + Math.cos(a1 * Math.PI / 180) * r;
              const y1 = 50 + Math.sin(a1 * Math.PI / 180) * r;
              const x2 = 50 + Math.cos(a2 * Math.PI / 180) * r;
              const y2 = 50 + Math.sin(a2 * Math.PI / 180) * r;
              return (
                <div
                  key={i}
                  className="experience__face-wedge-clip"
                  style={{ clipPath: `polygon(50% 50%, ${x1}% ${y1}%, ${x2}% ${y2}%)` }}
                >
                  <div className="experience__face-wedge" />
                </div>
              );
            })}
          </div>
          <img src="/faces/face.webp" alt="" className="experience__face-img" decoding="async" />
        </div>
      </div>
      <div className="experience__divider" />

      <div className="experience__content">
        <div className="experience__list">
          {GROUPED.map((group, gi) => {
            const isOpen = !!expanded[gi]
            return (
              <div
                key={gi}
                ref={el => groupRefs.current[gi] = el}
                className={`experience__group ${isOpen ? 'experience__group--open' : ''}`}
              >
                <button
                  type="button"
                  className="experience__company-btn"
                  onClick={() => toggleGroup(gi)}
                  aria-expanded={isOpen}
                >
                  <span className="experience__company-name">{group.company}</span>
                  <span className="experience__company-arrow">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                </button>
                <div className="experience__group-body">
                  <div className="experience__group-inner">
                    {group.entries.map((exp, ei) => (
                      <motion.button
                        key={ei}
                        type="button"
                        className="experience__card"
                        onClick={() => openDetail(group)}
                        initial={{ opacity: 0, y: 12 }}
                        animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                        transition={{ delay: 0.3 + ei * 0.1, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <span className="experience__card-num">{String(ei + 1).padStart(2, '0')}</span>
                        <div className="experience__card-info">
                          <span className="experience__card-role">{exp.role}</span>
                          <span className="experience__card-period">{exp.period} · {exp.type}</span>
                        </div>
                        <span className="experience__card-btn">
                          <span>View</span>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                            <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* DETAIL PANEL — curtain wipe reveal */}
      {detailMounted && selected && (
        <div className="experience__detail-backdrop" onClick={closeDetail} aria-hidden="true" />
      )}
      {detailMounted && selected && (
        <div className="experience__detail-panel" style={{ top: `${panelBounds.top}px`, bottom: `${panelBounds.bottom}px` }}>
          <div ref={contentRef} className="experience__detail-inner" style={{ clipPath: 'inset(0 100% 0 0)' }}>
            <motion.div
              className="experience__detail-content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.4, ease: 'easeOut' }}
            >
              {/* Header with watermark */}
              <div className="experience__detail-header">
                <span className="experience__detail-watermark" aria-hidden="true">
                  {String(GROUPED.findIndex(g => g.company === selected.company) + 1).padStart(2, '0')}
                </span>
                <button type="button" className="experience__back" onClick={closeDetail}>
                  <span>← Back</span>
                </button>
                <span className="experience__detail-hint">ESC or click outside to close</span>
                <motion.span
                  className="experience__detail-eyebrow"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.35 }}
                >
                  {selected.entries[0].period.split('–')[0].trim()} — {selected.entries[selected.entries.length - 1].period.includes('–') ? selected.entries[selected.entries.length - 1].period.split('–')[1]?.trim() || 'Present' : selected.entries[selected.entries.length - 1].period}
                </motion.span>
                <motion.h2
                  className="experience__detail-company"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.65, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  {selected.company}
                </motion.h2>
                <motion.div
                  className="experience__detail-header-meta"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.35 }}
                >
                  <span className="experience__detail-count">
                    {selected.entries.length} {selected.entries.length === 1 ? 'Role' : 'Roles'}
                  </span>
                  <span className="experience__detail-meta-sep" />
                  <span className="experience__detail-count">{selected.entries[0].type}</span>
                </motion.div>
              </div>

              {/* Metrics strip — only if entries have metrics */}
              {selected.entries.some(e => e.metrics?.length > 0) && (
                <motion.div
                  className="experience__detail-metrics"
                  initial={{ clipPath: 'inset(0 100% 0 0)' }}
                  animate={{ clipPath: 'inset(0 0 0 0)' }}
                  transition={{ delay: 0.7, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  {selected.entries.flatMap(e => e.metrics || []).map((m, i) => (
                    <div key={i} className="experience__detail-metric">
                      <span className="experience__detail-metric-value">{m.value}</span>
                      <span className="experience__detail-metric-label">{m.label}</span>
                    </div>
                  ))}
                </motion.div>
              )}

              {/* Role entries */}
              <div className="experience__detail-entries">
                {selected.entries.map((exp, i) => (
                  <motion.div
                    key={i}
                    className="experience__detail-entry"
                    initial={{ clipPath: 'inset(0 100% 0 0)' }}
                    animate={{ clipPath: 'inset(0 0 0 0)' }}
                    transition={{ delay: 0.75 + i * 0.15, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
                  >
                    {/* Entry top bar */}
                    <div className="experience__detail-entry-header">
                      <span className="experience__detail-num">{String(i + 1).padStart(2, '0')}</span>
                      <div className="experience__detail-entry-info">
                        <h3 className="experience__detail-role">{exp.role}</h3>
                        <span className="experience__detail-period">{exp.period}</span>
                      </div>
                      <span className="experience__detail-type">{exp.type}</span>
                    </div>

                    {/* Tags */}
                    {exp.tags?.length > 0 && (
                      <div className="experience__detail-tags">
                        {exp.tags.map((tag, ti) => (
                          <span key={ti} className="experience__detail-tag">{tag}</span>
                        ))}
                      </div>
                    )}

                    {/* Details as structured items */}
                    <div className="experience__detail-items">
                      {exp.details.map((d, j) => (
                        <motion.div
                          key={j}
                          className="experience__detail-item"
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.9 + i * 0.15 + j * 0.07, duration: 0.35, ease: 'easeOut' }}
                        >
                          <span className="experience__detail-item-line" />
                          <p>{d}</p>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Footer */}
              <div className="experience__detail-footer">
                <span className="experience__detail-footer-text">
                  {selected.entries.length} {selected.entries.length === 1 ? 'position' : 'positions'} at {selected.company}
                </span>
              </div>
            </motion.div>
          </div>

          <div
            ref={curtainRef}
            className="experience__detail-curtain"
          />
        </div>
      )}
    </section>
  )
}
