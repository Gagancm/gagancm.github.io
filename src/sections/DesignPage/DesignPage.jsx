import { useRef, useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { lockScroll, unlockScroll, forceUnlock } from '../../lib/scrollManager'
import './DesignPage.css'

const PAGE_CONFIG = {
  design: {
    num: '01',
    title: 'Design',
    eyebrow: '01 — Design Projects',
    subtitle: 'UI/UX, Brand Identity, Visual Design & Motion',
    filters: ['All', 'Web Design', 'UI/UX', 'Branding', 'Illustration'],
    dateRange: '2023 — Present',
    projects: [
      { id: 1, num: '01', title: 'Portfolio Website', category: 'Web Design', tags: ['React', 'Vite', 'Framer Motion', 'CSS'], desc: 'Personal portfolio with scroll-driven animations, clip-path wipe reveals, and a bold red-black aesthetic.', year: '2025' },
      { id: 2, num: '02', title: 'FlowSight Dashboard', category: 'UI/UX', tags: ['Figma', 'Data Viz', 'Dashboard', 'SaaS'], desc: 'AI-powered analytics dashboard — real-time data visualization, dark mode, and modular widget system.', year: '2024' },
      { id: 3, num: '03', title: 'Anavarna Brand Identity', category: 'Branding', tags: ['Illustrator', 'Brand Strategy', 'Packaging'], desc: 'End-to-end brand identity for a sustainable product brand — logo, packaging, and visual language.', year: '2023' },
      { id: 4, num: '04', title: 'Fitness App Concept', category: 'UI/UX', tags: ['Figma', 'Prototyping', 'iOS', 'Mobile'], desc: 'iOS fitness app concept with workout tracking, progress visualization, and social features.', year: '2024' },
      { id: 5, num: '05', title: 'SaaS Landing Page', category: 'Web Design', tags: ['Figma', 'Web Design', 'Conversion'], desc: 'High-conversion SaaS landing page design with motion prototypes and responsive layout system.', year: '2024' },
      { id: 6, num: '06', title: 'Design System', category: 'UI/UX', tags: ['Figma', 'Tokens', 'Components', 'Documentation'], desc: 'Scalable component library with design tokens, accessibility standards, and developer handoff specs.', year: '2024' },
      { id: 7, num: '07', title: '3D Product Renders', category: 'Illustration', tags: ['Blender', '3D', 'Product Viz', 'Lighting'], desc: 'Photorealistic 3D product renders and mockups for brand presentations and social media.', year: '2023' },
      { id: 8, num: '08', title: 'Campaign Visuals', category: 'Branding', tags: ['Photoshop', 'Social Media', 'Art Direction'], desc: 'Social media campaign design — visual identity, templates, and motion graphics for brand launches.', year: '2023' },
    ],
  },
  development: {
    num: '02',
    title: 'Development',
    eyebrow: '02 — Development Projects',
    subtitle: 'Full-Stack, Front-End, Cloud & DevOps',
    filters: ['All', 'Full-Stack', 'Front-End', 'Cloud & DevOps'],
    dateRange: '2022 — Present',
    projects: [
      { id: 1, num: '01', title: 'Portfolio V2', category: 'Front-End', tags: ['React', 'Vite', 'Framer Motion', 'CSS'], desc: 'Scroll-driven portfolio with custom animation system, clip-path reveals, and sticky marquee.', year: '2025' },
      { id: 2, num: '02', title: 'SIEM Dashboard', category: 'Full-Stack', tags: ['React.js', 'Splunk', 'REST API', 'Node.js'], desc: 'Enterprise security dashboard integrating Splunk SIEM with real-time threat monitoring and custom alert rules.', year: '2024' },
      { id: 3, num: '03', title: 'Conifer Health Portal', category: 'Full-Stack', tags: ['Angular', 'Blazor', 'MS SQL', 'Python'], desc: 'Healthcare data portal with optimized stored procedures, predictive analytics, and streamlined provider workflows.', year: '2025' },
      { id: 4, num: '04', title: 'Self-Hosted Cloud', category: 'Cloud & DevOps', tags: ['Docker', 'Traefik', 'Linux', 'Nginx'], desc: 'Fully Dockerized self-hosted infrastructure — blog, media server, reverse proxy, and automated backups.', year: '2023' },
      { id: 5, num: '05', title: 'CI/CD Pipeline', category: 'Cloud & DevOps', tags: ['GitHub Actions', 'Docker', 'Terraform', 'AWS'], desc: 'Automated build, test, and deploy pipeline with infrastructure-as-code and multi-environment staging.', year: '2023' },
      { id: 6, num: '06', title: 'Component Library', category: 'Front-End', tags: ['React', 'TypeScript', 'Storybook', 'CSS Modules'], desc: 'Reusable component library with TypeScript, Storybook docs, and automated visual regression tests.', year: '2024' },
    ],
  },
  other: {
    num: '03',
    title: 'Other',
    eyebrow: '03 — Other Projects',
    subtitle: 'Cybersecurity, Research, Self-Hosting & More',
    filters: ['All', 'Cybersecurity', 'Research', 'Personal'],
    dateRange: '2021 — Present',
    projects: [
      { id: 1, num: '01', title: 'Threat Modeling Framework', category: 'Cybersecurity', tags: ['OWASP', 'Threat Modeling', 'Risk Assessment'], desc: 'Structured approach to identifying and mitigating security threats across web applications and APIs.', year: '2024' },
      { id: 2, num: '02', title: 'Malware Analysis Lab', category: 'Cybersecurity', tags: ['AlienVault', 'Wireshark', 'Sandbox', 'Python'], desc: 'Isolated analysis environment for malware behavioral analysis, network traffic inspection, and IOC extraction.', year: '2023' },
      { id: 3, num: '03', title: 'ML Predictive Analytics', category: 'Research', tags: ['Python', 'Scikit-learn', 'Pandas', 'Jupyter'], desc: 'Machine learning models for healthcare operational efficiency — patient flow prediction and resource optimization.', year: '2025' },
      { id: 4, num: '04', title: 'Overgeared Blog', category: 'Personal', tags: ['Ghost CMS', 'Docker', 'Cloudflare', 'Self-Hosted'], desc: 'Self-hosted tech blog on personal infrastructure — writing about development, design, and homelab adventures.', year: '2023' },
    ],
  },
}

const NEXT_CATEGORY = {
  design: { id: 'development', label: 'Development' },
  development: { id: 'other', label: 'Other' },
  other: { id: 'design', label: 'Design' },
}

export default function DesignPage({ category = 'design', onBack, onNavigate }) {
  const config = PAGE_CONFIG[category] || PAGE_CONFIG.design
  const next = NEXT_CATEGORY[category]
  const [closing, setClosing] = useState(false)
  const [activeFilter, setActiveFilter] = useState('All')
  const curtainRef = useRef(null)
  const contentRef = useRef(null)

  useEffect(() => {
    setClosing(false)
    setActiveFilter('All')
    lockScroll()
    const timer = setTimeout(() => {
      const bar = curtainRef.current
      const content = contentRef.current
      if (!bar || !content) return
      const w = content.parentElement.offsetWidth

      bar.style.transition = 'none'
      bar.style.transform = 'translateX(-15px)'
      content.style.transition = 'none'
      content.style.clipPath = 'inset(0 100% 0 0)'
      void bar.offsetWidth

      const easing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
      bar.style.transition = `transform 0.7s ${easing}`
      bar.style.transform = `translateX(${w}px)`
      content.style.transition = `clip-path 0.7s ${easing}`
      content.style.clipPath = 'inset(0 0% 0 0)'
    }, 20)
    return () => { clearTimeout(timer); forceUnlock() }
  }, [category])

  const handleBack = () => {
    setClosing(true)
    const bar = curtainRef.current
    const content = contentRef.current
    if (bar && content) {
      const w = content.parentElement.offsetWidth
      bar.style.transition = 'none'
      bar.style.transform = `translateX(${w}px)`
      content.style.transition = 'none'
      content.style.clipPath = 'inset(0 0% 0 0)'
      void bar.offsetWidth

      const easing = 'cubic-bezier(0.76, 0, 0.24, 1)'
      bar.style.transition = `transform 0.7s ${easing}`
      bar.style.transform = 'translateX(-15px)'
      content.style.transition = `clip-path 0.7s ${easing}`
      content.style.clipPath = 'inset(0 100% 0 0)'
    }
    setTimeout(() => { unlockScroll(); onBack() }, 700)
  }

  const handleNavigate = (id) => {
    setClosing(true)
    const bar = curtainRef.current
    const content = contentRef.current
    if (bar && content) {
      const w = content.parentElement.offsetWidth
      bar.style.transition = 'none'
      bar.style.transform = `translateX(${w}px)`
      content.style.transition = 'none'
      content.style.clipPath = 'inset(0 0% 0 0)'
      void bar.offsetWidth

      const easing = 'cubic-bezier(0.76, 0, 0.24, 1)'
      bar.style.transition = `transform 0.7s ${easing}`
      bar.style.transform = 'translateX(-15px)'
      content.style.transition = `clip-path 0.7s ${easing}`
      content.style.clipPath = 'inset(0 100% 0 0)'
    }
    setTimeout(() => { onNavigate?.(id) }, 700)
  }

  const filtered = activeFilter === 'All'
    ? config.projects
    : config.projects.filter(p => p.category === activeFilter)

  return (
    <div className="dpage">
      <div className="dpage__panel">
        <div ref={contentRef} className="dpage__inner" style={{ clipPath: 'inset(0 100% 0 0)' }}>

          {/* Header */}
          <div className="dpage__header">
            <span className="dpage__watermark" aria-hidden="true">{config.title}</span>
            <div className="dpage__nav-row">
              <button type="button" className="dpage__back" onClick={handleBack}>
                <span>← Back</span>
              </button>
              <button type="button" className="dpage__next" onClick={() => handleNavigate(next.id)}>
                <span>{next.label} →</span>
              </button>
            </div>
            <motion.span
              className="dpage__eyebrow"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.35 }}
            >
              {config.eyebrow}
            </motion.span>
            <motion.h1
              className="dpage__title"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {config.title}
            </motion.h1>
            <motion.p
              className="dpage__subtitle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.75, duration: 0.35 }}
            >
              {config.subtitle}
            </motion.p>
            <motion.div
              className="dpage__meta"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.35 }}
            >
              <span className="dpage__meta-item">{config.projects.length} Projects</span>
              <span className="dpage__meta-sep" />
              <span className="dpage__meta-item">{config.dateRange}</span>
            </motion.div>
          </div>

          {/* Filters */}
          <motion.div
            className="dpage__filters"
            initial={{ clipPath: 'inset(0 100% 0 0)' }}
            animate={{ clipPath: 'inset(0 0 0 0)' }}
            transition={{ delay: 0.75, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            {config.filters.map(f => (
              <button
                key={f}
                type="button"
                className={`dpage__filter ${activeFilter === f ? 'dpage__filter--active' : ''}`}
                onClick={() => setActiveFilter(f)}
              >
                <span>{f}</span>
              </button>
            ))}
          </motion.div>

          {/* Project grid */}
          <div className="dpage__grid">
            {filtered.map((project, i) => (
              <motion.div
                key={project.id}
                className="dpage__card"
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0 0 0)' }}
                transition={{ delay: 0.8 + i * 0.08, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                {/* Image area */}
                <div className="dpage__card-image">
                  <span className="dpage__card-image-label">Preview Coming Soon</span>
                </div>

                {/* Info row */}
                <div className="dpage__card-info">
                  <div className="dpage__card-top">
                    <span className="dpage__card-num">{project.num}</span>
                    <span className="dpage__card-category">{project.category}</span>
                    <span className="dpage__card-year">{project.year}</span>
                  </div>
                  <h3 className="dpage__card-title">{project.title}</h3>
                  <p className="dpage__card-desc">{project.desc}</p>
                  <div className="dpage__card-tags">
                    {project.tags.map((t, ti) => (
                      <span key={ti} className="dpage__card-tag">{t}</span>
                    ))}
                  </div>
                  <div className="dpage__card-action">
                    <span>View Project</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Footer */}
          <div className="dpage__footer">
            <span className="dpage__footer-text">
              {filtered.length} of {config.projects.length} projects shown
            </span>
          </div>
        </div>

        <div ref={curtainRef} className="dpage__curtain" />
      </div>
    </div>
  )
}
