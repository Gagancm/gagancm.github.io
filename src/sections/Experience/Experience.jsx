import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { lockScroll, unlockScroll } from '../../lib/scrollManager'
import './Experience.css'

const EXPERIENCES = [
  {
    role: 'Software Development Intern',
    company: 'Conifer Health Solutions',
    period: 'Jul 2025 – Nov 2025',
    type: 'Full-time · Remote',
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
  const [openGroup, setOpenGroup] = useState(null)
  const [selected, setSelected] = useState(null) // { company, entries[] }
  const [detailMounted, setDetailMounted] = useState(false)
  const curtainRef = useRef(null)
  const contentRef = useRef(null)

  const toggleGroup = (i) => {
    console.log('[experience] toggleGroup', { index: i })
    setOpenGroup(prev => prev === i ? null : i)
  }

  const openDetail = (exp) => {
    console.log('[experience] openDetail', { company: exp.company, entries: exp.entries.length })
    setSelected(exp)
    setDetailMounted(true)
    // Lock main scroll container
    lockScroll()
    setTimeout(() => {
      const bar = curtainRef.current
      const content = contentRef.current
      if (!bar || !content) return
      const panelW = bar.parentElement.offsetWidth

      // Bar: start just off left edge, sweep to right
      bar.style.transition = 'none'
      bar.style.transform = 'translateX(-15px)'
      // Content: fully clipped (hidden), reveal left-to-right in sync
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
    console.log('[experience] closeDetail start')
    const bar = curtainRef.current
    const content = contentRef.current
    if (!bar || !content) return
    const panelW = bar.parentElement.offsetWidth

    // Bar sweeps back in from right to left
    bar.style.transition = 'none'
    bar.style.transform = `translateX(${panelW}px)`
    // Content: start revealed, clip from right-to-left in sync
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
      // Restore main scroll container
      unlockScroll()
      console.log('[experience] closeDetail complete')
    }, 700)
  }

  return (
    <section className="experience" id="experience" aria-label="Experience">
      {/* Middle divider — always visible */}
      <div className="experience__divider" />

      {/* LIST VIEW */}
      <div className="experience__content">
        <h2 className="experience__title">Experience</h2>
        <p className="experience__subtitle">Work History</p>
        <div className="experience__list">
          {GROUPED.map((group, gi) => {
            const isOpen = openGroup === gi
            return (
              <div key={gi} className={`experience__group ${isOpen ? 'experience__group--open' : ''}`}>
                <button
                  type="button"
                  className="experience__company-btn"
                  onClick={() => toggleGroup(gi)}
                  aria-expanded={isOpen}
                >
                  <span className="experience__company-name">{group.company}</span>
                  <span className="experience__company-arrow">
                    {isOpen
                      ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      : <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    }
                  </span>
                </button>
                <div className="experience__group-body">
                  <div className="experience__group-inner">
                    {group.entries.map((exp, ei) => (
                      <div key={ei} className="experience__card">
                        <div className="experience__card-accent" />
                        <div className="experience__card-body">
                          <strong className="experience__card-role">{exp.role}</strong>
                          <span className="experience__card-period">{exp.period} · {exp.type}</span>
                          <button
                            type="button"
                            className="experience__card-btn"
                            onClick={() => openDetail(group)}
                          >
                            <span>View details →</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* DETAIL PANEL — occupies right of middle divider */}
      {detailMounted && selected && (
        <div className="experience__detail-panel">

          {/* Red content — hidden until bar sweeps past */}
          <div ref={contentRef} className="experience__detail-inner" style={{ clipPath: 'inset(0 100% 0 0)' }}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.4, ease: 'easeOut' }}
            >
              <button type="button" className="experience__back" onClick={closeDetail}>
                <span>← Back</span>
              </button>
              <motion.p
                className="experience__detail-company"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.65, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                {selected.company}
              </motion.p>
              {selected.entries.map((exp, i) => (
                <motion.div
                  key={i}
                  className="experience__detail-entry"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + i * 0.12, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h3 className="experience__detail-role">{exp.role}</h3>
                  <p className="experience__detail-period">{exp.period} · {exp.type}</p>
                  <ul className="experience__detail-list">
                    {exp.details.map((d, j) => (
                      <motion.li
                        key={j}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8 + i * 0.12 + j * 0.06, duration: 0.3, ease: 'easeOut' }}
                      >
                        {d}
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Black curtain — starts covering, wipes off right to reveal content */}
          <div
            ref={curtainRef}
            className="experience__detail-curtain"

          />
        </div>
      )}
    </section>
  )
}
