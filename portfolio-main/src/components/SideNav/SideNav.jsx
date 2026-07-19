import { useState, useEffect, useRef, useCallback } from 'react'
import './SideNav.css'

const sections = [
  { id: 'hero-nav', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'contact', label: 'Contact' },
]

/* Find the topmost visible scroll container (highest z-layer first) */
function getActiveContainer() {
  // Project detail (inside DesignPage) is highest layer
  const pdetail = document.querySelector('.pdetail__inner')
  if (pdetail) return pdetail
  // DesignPage category view
  const dpage = document.querySelector('.dpage__inner')
  if (dpage) return dpage
  // Experience detail panel
  const expDetail = document.querySelector('.experience__detail-inner')
  if (expDetail && expDetail.scrollHeight > expDetail.clientHeight) return expDetail
  return null // means use window
}

export default function SideNav() {
  const [dragging, setDragging] = useState(false)
  const [pulse, setPulse] = useState(false)
  const trackRef = useRef(null)
  const indicatorRef = useRef(null)
  const labelRef = useRef(null)
  const draggingRef = useRef(false)
  const dragStartY = useRef(0)
  const didDrag = useRef(false)

  // One-time discoverability hint: pulse the indicator + show the label
  useEffect(() => {
    if (localStorage.getItem('sidenavHinted')) return
    setPulse(true)
    const t = setTimeout(() => {
      setPulse(false)
      localStorage.setItem('sidenavHinted', '1')
    }, 5000)
    return () => clearTimeout(t)
  }, [])

  const getScrollInfo = useCallback(() => {
    const container = getActiveContainer()
    if (container) {
      const scrollTop = container.scrollTop
      const totalHeight = container.scrollHeight - container.clientHeight
      return { container, scrollTop, totalHeight }
    }
    const docHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight
    )
    return { container: null, scrollTop: window.scrollY, totalHeight: docHeight - window.innerHeight }
  }, [])

  // Writes indicator position straight to the DOM (transform only, no React
  // re-render per scroll frame)
  const positionIndicator = useCallback((pct) => {
    const track = trackRef.current
    const indicator = indicatorRef.current
    if (!track || !indicator) return
    const y = 15 + pct * (track.clientHeight - 30)
    indicator.style.transform = `translate(-50%, ${y}px)`

    const label = labelRef.current
    if (label) {
      const idx = Math.max(0, Math.min(sections.length - 1, Math.floor(pct * sections.length)))
      if (label.textContent !== sections[idx].label) label.textContent = sections[idx].label
      label.style.transform = `translateY(${y - 8}px)`
    }
  }, [])

  const scrollToPercent = useCallback((clientY) => {
    const track = trackRef.current
    if (!track) return
    const rect = track.getBoundingClientRect()
    const pct = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
    const { container, totalHeight } = getScrollInfo()
    const target = pct * totalHeight
    if (container) {
      container.scrollTop = target
    } else {
      // 'instant' so the global smooth scroll-behavior can't lag behind the pointer
      window.scrollTo({ top: target, behavior: 'instant' })
    }
    positionIndicator(pct)
  }, [getScrollInfo, positionIndicator])

  // One capturing scroll listener covers window AND overlay containers
  // (scroll doesn't bubble, but it does capture), rAF-throttled.
  useEffect(() => {
    let rafId = 0

    const update = () => {
      rafId = 0
      if (draggingRef.current) return
      const { scrollTop, totalHeight } = getScrollInfo()
      positionIndicator(totalHeight > 0 ? scrollTop / totalHeight : 0)
    }

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', schedule, { passive: true, capture: true })
    window.addEventListener('resize', schedule, { passive: true })
    update()

    return () => {
      window.removeEventListener('scroll', schedule, { capture: true })
      window.removeEventListener('resize', schedule)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [getScrollInfo, positionIndicator])

  // Drag handlers
  useEffect(() => {
    if (!dragging) return

    const onMove = (e) => {
      e.preventDefault()
      const clientY = e.touches ? e.touches[0].clientY : e.clientY
      if (Math.abs(clientY - dragStartY.current) > 3) didDrag.current = true
      scrollToPercent(clientY)
    }

    const onUp = (e) => {
      const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY

      // Click (not drag) → navigate to section (only on main page)
      if (!didDrag.current && !getActiveContainer()) {
        const track = trackRef.current
        if (track) {
          const rect = track.getBoundingClientRect()
          const pct = (clientY - rect.top) / rect.height
          const idx = Math.max(0, Math.min(sections.length - 1, Math.floor(pct * sections.length)))
          const s = sections[idx]
          if (s.id === 'hero-nav') {
            window.scrollTo({ top: 0, behavior: 'smooth' })
          } else {
            const el = document.getElementById(s.id)
            if (el) {
              window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top, behavior: 'smooth' })
            }
          }
        }
      }

      draggingRef.current = false
      setDragging(false)
      document.body.style.userSelect = ''
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('touchend', onUp)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onUp)
    }
  }, [dragging, scrollToPercent])

  const handleTrackMouseDown = (e) => {
    e.preventDefault()
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    dragStartY.current = clientY
    didDrag.current = false
    draggingRef.current = true
    setDragging(true)
    document.body.style.userSelect = 'none'
  }

  return (
    <nav
      className={`sidenav ${dragging ? 'sidenav--dragging' : ''} ${pulse ? 'sidenav--pulse' : ''}`}
      aria-label="Section navigation"
    >
      <div
        className="sidenav__track"
        ref={trackRef}
        onMouseDown={handleTrackMouseDown}
        onTouchStart={handleTrackMouseDown}
      >
        <div className="sidenav__label" ref={labelRef} aria-hidden="true" />
        <div className="sidenav__indicator" ref={indicatorRef} />
      </div>
    </nav>
  )
}
