import { useRef, useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { lockScroll, unlockScroll, forceUnlock } from '../../lib/scrollManager'
import { useCategory, useProjects, useProject } from '../../hooks/useSanity'
import ModuleRenderer, { flattenImages } from './ModuleRenderer'
import GalleryRenderer from './GalleryRenderer'
import Lightbox from './Lightbox'
import DesignPageLoader from './DesignPageLoader'
import './DesignPage.css'

const NEXT_CATEGORY = {
  design: { id: 'development', label: 'Development' },
  development: { id: 'other', label: 'Other' },
  other: { id: 'design', label: 'Design' },
}

/* ── Project Detail View — Behance-style presentation ── */
function ProjectDetail({ project, onClose }) {
  const detailRef = useRef(null)   // pdetail__inner — scroll container, IO root
  const clipRef = useRef(null)     // pdetail__wrap  — clip-path animation target
  const barRef = useRef(null)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [detailReady, setDetailReady] = useState(false)

  const hasModules = project.modules && project.modules.length > 0
  const hasGallery = project.gallery && project.gallery.length > 0
  const allImages = hasModules
    ? flattenImages(project.modules)
    : hasGallery
      ? project.gallery.map(img => ({ src: img.srcFull || img.src, alt: img.alt || '' }))
      : []

  useEffect(() => {
    // Reset scroll position so items at the top are always in bounds on open
    if (detailRef.current) detailRef.current.scrollTop = 0

    const timer = setTimeout(() => {
      const bar = barRef.current
      const clip = clipRef.current
      if (!bar || !clip) return
      const w = clip.offsetWidth

      bar.style.transition = 'none'
      bar.style.transform = 'translateX(-15px)'
      clip.style.transition = 'none'
      clip.style.clipPath = 'inset(0 100% 0 0)'
      void bar.offsetWidth

      const easing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
      bar.style.transition = `transform 0.7s ${easing}`
      bar.style.transform = `translateX(${w}px)`
      clip.style.transition = `clip-path 0.7s ${easing}`
      clip.style.clipPath = 'inset(0 0% 0 0)'
      setTimeout(() => {
        setDetailReady(true)
        // Recovery: IO may have fired while pdetail__inner was clipped (Chrome clips
        // IO root bounds via clip-path). Re-observe any items that didn't get revealed.
        requestAnimationFrame(() => {
          const inner = detailRef.current
          if (!inner) return
          const missed = inner.querySelectorAll('.pmod:not(.revealed), .pgallery__item:not(.revealed)')
          if (!missed.length) return
          const recoveryIO = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('revealed')
              recoveryIO.unobserve(entry.target)
            }
          }, { threshold: 0.08, root: inner })
          missed.forEach(el => recoveryIO.observe(el))
          setTimeout(() => recoveryIO.disconnect(), 3000)
        })
      }, 750)
    }, 20)
    return () => clearTimeout(timer)
  }, [])

  // Belt-and-suspenders: whenever the panel is ready OR new content arrives (late fetch),
  // force-reveal any items that individual useReveal hooks may have missed.
  const modulesLen = project.modules?.length ?? 0
  const galleryLen = project.gallery?.length ?? 0
  useEffect(() => {
    if (!detailReady) return
    const inner = detailRef.current
    if (!inner) return
    const timer = setTimeout(() => {
      inner.querySelectorAll('.pmod:not(.revealed), .pgallery__item:not(.revealed)')
        .forEach(el => el.classList.add('revealed'))
    }, 50)
    return () => clearTimeout(timer)
  }, [detailReady, modulesLen, galleryLen])

  const handleClose = () => {
    setDetailReady(false)
    const bar = barRef.current
    const clip = clipRef.current
    if (bar && clip) {
      const w = clip.offsetWidth
      bar.style.transition = 'none'
      bar.style.transform = `translateX(${w}px)`
      clip.style.transition = 'none'
      clip.style.clipPath = 'inset(0 0% 0 0)'
      void bar.offsetWidth

      const easing = 'cubic-bezier(0.76, 0, 0.24, 1)'
      bar.style.transition = `transform 0.7s ${easing}`
      bar.style.transform = 'translateX(-15px)'
      clip.style.transition = `clip-path 0.7s ${easing}`
      clip.style.clipPath = 'inset(0 100% 0 0)'
    }
    setTimeout(onClose, 700)
  }

  // Escape closes the detail panel (unless the Lightbox is open; it owns Escape)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (document.querySelector('.lightbox')) return
      handleClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Website-only appreciation: the count lives in localStorage, no backend
  const [appreciations, setAppreciations] = useState(() => {
    try { return JSON.parse(localStorage.getItem('portfolio-appreciations') || '{}') } catch { return {} }
  })
  const appreciateCount = appreciations[project.slug] || 0
  const handleAppreciate = () => {
    setAppreciations(prev => {
      const next = { ...prev, [project.slug]: (prev[project.slug] || 0) + 1 }
      try { localStorage.setItem('portfolio-appreciations', JSON.stringify(next)) } catch { /* storage unavailable */ }
      return next
    })
  }

  return (
    <div className="pdetail">
      <div ref={clipRef} className="pdetail__wrap" style={detailReady ? undefined : { clipPath: 'inset(0 100% 0 0)' }}>
        <div ref={detailRef} className="pdetail__inner">

          {/* ── Floating sidebar ── */}
          <motion.div className="pdetail__sidebar"
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}>
            <button className="pdetail__sidebar-btn" onClick={handleClose} title="Close">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </button>
            {project.behance && (
              <a href={project.behance} target="_blank" rel="noreferrer" className="pdetail__sidebar-btn" title="Behance">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M3 3h8c1.1 0 2 .3 2.7.9.7.6 1 1.4 1 2.3 0 .8-.2 1.5-.7 2-.5.6-1.1.9-1.9 1.1.9.1 1.7.5 2.3 1.1.6.6.9 1.4.9 2.3 0 1-.4 1.9-1.1 2.5-.8.7-1.8 1-3 1H3V3zm8.2 5.5c.4-.3.6-.8.6-1.3 0-.5-.2-.9-.6-1.2-.4-.3-.9-.4-1.5-.4H6.5v3.3h3.2c.6 0 1.1-.1 1.5-.4zm.3 5.8c.4-.3.7-.8.7-1.4 0-.6-.2-1.1-.7-1.4-.4-.3-1-.5-1.6-.5H6.5v3.8h3.6c.7 0 1.2-.2 1.6-.5zM15 3h6v1.5h-6V3zm3 18c-1.2 0-2.2-.4-3-1.1-.8-.8-1.2-1.7-1.2-2.9 0-1.2.4-2.2 1.2-2.9.8-.8 1.8-1.1 3-1.1s2.2.4 3 1.1c.8.8 1.2 1.7 1.2 2.9 0 1.2-.4 2.2-1.2 2.9-.8.7-1.8 1.1-3 1.1zm0-6.5c-.7 0-1.2.2-1.6.7-.4.4-.6 1-.6 1.8 0 .7.2 1.3.6 1.8.4.4 1 .7 1.6.7.7 0 1.2-.2 1.6-.7.4-.4.6-1 .6-1.8 0-.7-.2-1.3-.6-1.8-.4-.4-1-.7-1.6-.7z" fill="currentColor"/>
                </svg>
              </a>
            )}
            {project.github && (
              <a href={project.github} target="_blank" rel="noreferrer" className="pdetail__sidebar-btn" title="GitHub">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            )}
            {project.live && (
              <a href={project.live} target="_blank" rel="noreferrer" className="pdetail__sidebar-btn" title="Live Site">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            )}
            <div className="pdetail__sidebar-sep" />
            <button type="button" className="pdetail__sidebar-btn pdetail__sidebar-btn--appreciate" title="Appreciate this project" onClick={handleAppreciate}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M7 22V11M2 13v7a2 2 0 002 2h12.8a2 2 0 002-1.7l1.4-9A2 2 0 0018.2 9H14V5a3 3 0 00-3-3l-4 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </motion.div>

          {/* ── Presentation content ── */}
          <div className="pdetail__presentation">

            {/* Hero banner — always shown */}
            <motion.div className="pdetail__slide pdetail__slide--hero"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}>
              <div className="pdetail__slide-inner">
                <span className="pdetail__hero-watermark" aria-hidden="true">{project.num}</span>
                <div className="pdetail__hero-nav">
                  <button type="button" className="pdetail__close-btn" onClick={handleClose}>
                    <span>← Back</span>
                  </button>
                  {project.behance && (
                    <a href={project.behance} target="_blank" rel="noreferrer" className="pdetail__close-btn">
                      <span>View on Behance →</span>
                    </a>
                  )}
                </div>
                <div className="pdetail__hero-top">
                  <span className="pdetail__hero-badge">
                    {Array.isArray(project.subcategory) ? project.subcategory.join(' · ') : project.subcategory}
                  </span>
                  <span className="pdetail__hero-year">{project.year}</span>
                </div>
                <h1 className="pdetail__hero-title">{project.title}</h1>
                <p className="pdetail__hero-tagline">{project.desc}</p>
                <div className="pdetail__hero-meta">
                  {project.tags?.map((t, i) => (
                    <span key={i} className="pdetail__hero-tag">{t}</span>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* ── Module-based content (Design projects) ── */}
            {hasModules && (
              <ModuleRenderer
                modules={project.modules}
                onImageClick={(idx) => setLightboxIndex(idx)}
              />
            )}

            {/* ── Gallery content (Other/photo projects) ── */}
            {hasGallery && !hasModules && (
              <GalleryRenderer
                images={project.gallery}
                onImageClick={(idx) => setLightboxIndex(idx)}
              />
            )}

            {/* ── Legacy fallback (no modules, no gallery) ── */}
            {!hasModules && !hasGallery && (
              <>
                <motion.div className="pdetail__slide pdetail__slide--info"
                  initial={{ clipPath: 'inset(0 100% 0 0)' }}
                  animate={{ clipPath: 'inset(0 0 0 0)' }}
                  transition={{ delay: 0.7, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}>
                  <div className="pdetail__info-grid">
                    <div className="pdetail__info-cell">
                      <span className="pdetail__info-num">01</span>
                      <span className="pdetail__info-label">Role</span>
                      <span className="pdetail__info-value">{project.role}</span>
                    </div>
                    <div className="pdetail__info-cell">
                      <span className="pdetail__info-num">02</span>
                      <span className="pdetail__info-label">Duration</span>
                      <span className="pdetail__info-value">{project.duration}</span>
                    </div>
                    <div className="pdetail__info-cell">
                      <span className="pdetail__info-num">03</span>
                      <span className="pdetail__info-label">Client</span>
                      <span className="pdetail__info-value">{project.client}</span>
                    </div>
                    <div className="pdetail__info-cell">
                      <span className="pdetail__info-num">04</span>
                      <span className="pdetail__info-label">Year</span>
                      <span className="pdetail__info-value">{project.year}</span>
                    </div>
                  </div>
                </motion.div>

                <motion.div className="pdetail__slide pdetail__slide--cover"
                  initial={{ clipPath: 'inset(100% 0 0 0)' }}
                  animate={{ clipPath: 'inset(0 0 0 0)' }}
                  transition={{ delay: 0.85, duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}>
                  <div className="pdetail__cover-placeholder">
                    <span className="pdetail__cover-label">Project Cover</span>
                    <span className="pdetail__cover-sub">Images Coming Soon</span>
                  </div>
                </motion.div>

                <motion.div className="pdetail__slide pdetail__slide--statement"
                  initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.95, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
                  <p className="pdetail__statement-text">{project.desc}</p>
                </motion.div>
              </>
            )}

            {/* Bottom CTA — always shown */}
            <motion.div className="pdetail__slide pdetail__slide--bottom"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: hasModules || hasGallery ? 0.8 : 1.6, duration: 0.5 }}>
              <div className="pdetail__bottom-inner">
                <button type="button" className="pdetail__appreciate-btn" onClick={handleAppreciate}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path d="M7 22V11M2 13v7a2 2 0 002 2h12.8a2 2 0 002-1.7l1.4-9A2 2 0 0018.2 9H14V5a3 3 0 00-3-3l-4 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span>Appreciate This Project</span>
                  <span className="pdetail__appreciate-count">{appreciateCount}</span>
                </button>
                <div className="pdetail__bottom-info">
                  <h3 className="pdetail__bottom-title">{project.title}</h3>
                  <span className="pdetail__bottom-meta">{project.role} — {project.year}</span>
                </div>
                <div className="pdetail__bottom-links">
                  {project.behance && (
                    <a href={project.behance} target="_blank" rel="noreferrer" className="pdetail__bottom-link">
                      <span>Behance</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </a>
                  )}
                  {project.github && (
                    <a href={project.github} target="_blank" rel="noreferrer" className="pdetail__bottom-link">
                      <span>GitHub</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </a>
                  )}
                  {project.live && (
                    <a href={project.live} target="_blank" rel="noreferrer" className="pdetail__bottom-link">
                      <span>Live Site</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </a>
                  )}
                </div>
              </div>
              <div className="pdetail__footer">
                <span className="pdetail__footer-text">Project {project.num} — {project.title}</span>
                <span className="pdetail__footer-text">{project.year}</span>
              </div>
            </motion.div>

          </div>
        </div>
        <div ref={barRef} className="dpage__curtain" />
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && allImages.length > 0 && (
        <Lightbox
          images={allImages}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  )
}

/* ── Main Page ── */
export default function DesignPage({ onBack, onNavigate }) {
  const { category: categoryParam, slug } = useParams()
  const navigate = useNavigate()
  const category = categoryParam || 'design'
  const next = NEXT_CATEGORY[category]

  // Fetch category config + projects from Sanity
  const { category: config, loading: configLoading, error: configError } = useCategory(category)
  const { projects, loading: projectsLoading, error: projectsError } = useProjects(category)

  // Fetch single project when slug is present (detail view)
  const { project: detailProject, loading: detailLoading } = useProject(slug)

  // Derive selectedProject — no state, no sync effect, no race conditions.
  // Prefers full detail data (has modules/gallery); falls back to grid data for instant transition.
  const selectedProject = slug
    ? (detailProject?.slug === slug ? detailProject : projects.find(p => p.slug === slug) || null)
    : null

  const [closing, setClosing] = useState(false)
  const [activeFilter, setActiveFilter] = useState('All')
  const [filterKey, setFilterKey] = useState(0)
  const [entryDone, setEntryDone] = useState(false)
  const curtainRef = useRef(null)
  const contentRef = useRef(null)

  const isLoading = configLoading || projectsLoading || (slug && detailLoading && !selectedProject)
  const animIdRef = useRef(0)

  // Reset state + play entry animation when category changes
  useEffect(() => {
    setClosing(false)
    setActiveFilter('All')
    setFilterKey(0)
    setEntryDone(false)
    forceUnlock()
    lockScroll()

    // Bump animation ID so stale timers are ignored
    const id = ++animIdRef.current

    function tryAnimate() {
      if (animIdRef.current !== id) return
      const bar = curtainRef.current
      const content = contentRef.current
      if (!bar || !content) {
        // Refs not ready (loader showing) — retry next frame
        requestAnimationFrame(tryAnimate)
        return
      }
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

      // Mark entry done after animation completes so React stops fighting the clipPath
      setTimeout(() => {
        if (animIdRef.current === id) setEntryDone(true)
      }, 750)
    }

    requestAnimationFrame(tryAnimate)

    return () => { animIdRef.current++; forceUnlock() }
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
    setTimeout(() => { forceUnlock(); onNavigate?.(id) }, 700)
  }

  const handleProjectClick = (project) => {
    if (project.projectType === 'development' && project.github) {
      window.open(project.github, '_blank')
    } else if (project.projectType === 'development' && project.live) {
      window.open(project.live, '_blank')
    } else {
      navigate(`/${category}/${project.slug}`)
    }
  }

  const handleProjectClose = () => {
    navigate(`/${category}`)
  }

  // Error state — show message if data failed to load
  if ((configError || projectsError) && !configLoading && !projectsLoading) {
    return (
      <div className="dpage">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--color-bg)', flexDirection: 'column', gap: '16px' }}>
          <p style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '18px', color: '#000', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Failed to load projects
          </p>
          <button onClick={() => window.location.reload()} style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '14px', padding: '8px 24px', background: '#000', color: 'var(--color-bg)', border: 'none', cursor: 'pointer', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Retry
          </button>
          <button onClick={onBack} style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: '14px', padding: '8px 24px', background: 'transparent', color: '#000', border: '1px solid #000', cursor: 'pointer', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Go Back
          </button>
        </div>
      </div>
    )
  }

  // Loading state — show loader whenever core data isn't ready
  if (isLoading) {
    return <DesignPageLoader />
  }

  // Fallback if category not found (only after loading is done)
  if (!config && !configLoading) {
    return <DesignPageLoader />
  }

  const filtered = activeFilter === 'All'
    ? projects
    : projects.filter(p => Array.isArray(p.subcategory)
        ? p.subcategory.includes(activeFilter)
        : p.subcategory === activeFilter)

  return (
    <div className="dpage">
      <div className="dpage__panel">
        <div ref={contentRef} className="dpage__inner" style={entryDone ? undefined : { clipPath: 'inset(0 100% 0 0)' }}>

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
            <motion.span className="dpage__eyebrow"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.35 }}>
              {config.eyebrow}
            </motion.span>
            <motion.h1 className="dpage__title"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
              {config.title}
            </motion.h1>
            <motion.p className="dpage__subtitle"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.75, duration: 0.35 }}>
              {config.subtitle}
            </motion.p>
            <motion.div className="dpage__meta"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.35 }}>
              <span className="dpage__meta-item">{projects.length} Projects</span>
              <span className="dpage__meta-sep" />
              <span className="dpage__meta-item">{config.dateRange}</span>
            </motion.div>
          </div>

          {/* Filters */}
          <motion.div className="dpage__filters"
            initial={{ clipPath: 'inset(0 100% 0 0)' }}
            animate={{ clipPath: 'inset(0 0 0 0)' }}
            transition={{ delay: 0.75, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}>
            {config.filters?.map(f => (
              <button key={f} type="button"
                className={`dpage__filter ${activeFilter === f ? 'dpage__filter--active' : ''}`}
                onClick={() => { setActiveFilter(f); setFilterKey(k => k + 1) }}>
                <span>{f}</span>
              </button>
            ))}
          </motion.div>

          {/* Project grid */}
          <div className="dpage__grid">
            <AnimatePresence mode="wait">
            {filtered.map((project, i) => (
              <motion.div key={`${filterKey}-${project.slug}`} className="dpage__card"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: 0.1 + i * 0.06, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => handleProjectClick(project)}>
                {project.coverUrl ? (
                <div className="dpage__card-image">
                  <img src={project.coverUrl} alt={project.title} loading="lazy" />
                </div>
              ) : (
                <div className="dpage__card-image dpage__card-image--empty" aria-hidden="true">
                  <span className="dpage__card-image-star">✦</span>
                  <span className="dpage__card-image-num">{project.num}</span>
                </div>
              )}
                <div className="dpage__card-info">
                  <div className="dpage__card-top">
                    <span className="dpage__card-num">{project.num}</span>
                    <span className="dpage__card-category">
                      {Array.isArray(project.subcategory) ? project.subcategory.join(' · ') : project.subcategory}
                    </span>
                    <span className="dpage__card-year">{project.year}</span>
                  </div>
                  <h3 className="dpage__card-title">{project.title}</h3>
                  <p className="dpage__card-desc">{project.desc}</p>
                  <div className="dpage__card-tags">
                    {project.tags?.map((t, ti) => <span key={ti} className="dpage__card-tag">{t}</span>)}
                  </div>
                  <div className="dpage__card-action">
                    <span>{project.projectType === 'development' ? (project.github ? 'View on GitHub' : project.live ? 'Visit Live Site' : 'View Project') : 'View Project'}</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>
              </motion.div>
            ))}
            </AnimatePresence>
          </div>

          {/* Footer */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`footer-${filterKey}-${filtered.length}`}
              className="dpage__footer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.1 + filtered.length * 0.06, duration: 0.3 }}
            >
              <span className="dpage__footer-text">
                {filtered.length} of {projects.length} projects shown
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
        <div ref={curtainRef} className="dpage__curtain" />
      </div>

      {/* Project detail overlay */}
      {selectedProject && (
        <ProjectDetail
          key={selectedProject.slug}
          project={selectedProject}
          onClose={handleProjectClose}
        />
      )}
    </div>
  )
}
