import { useState, useEffect, useRef, useCallback } from 'react'
import './SideNav.css'

const sections = [
  { id: 'hero-nav', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'about2', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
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
  const [scrollPercent, setScrollPercent] = useState(0)
  const [dragging, setDragging] = useState(false)
  const trackRef = useRef(null)
  const draggingRef = useRef(false)
  const dragStartY = useRef(0)
  const didDrag = useRef(false)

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
      window.scrollTo({ top: target })
    }
    setScrollPercent(pct)
  }, [getScrollInfo])

  // Listen to scroll on both window and overlay containers
  useEffect(() => {
    const update = () => {
      if (draggingRef.current) return
      const { scrollTop, totalHeight } = getScrollInfo()
      setScrollPercent(totalHeight > 0 ? scrollTop / totalHeight : 0)
    }

    // Poll for container changes and attach listeners
    let currentContainer = null
    let interval

    const attachListener = () => {
      const container = getActiveContainer()

      // Container changed — swap listeners
      if (container !== currentContainer) {
        if (currentContainer) currentContainer.removeEventListener('scroll', update)
        currentContainer = container
        if (currentContainer) currentContainer.addEventListener('scroll', update, { passive: true })
        update() // immediate sync
      }
    }

    window.addEventListener('scroll', update, { passive: true })
    // Check for overlay containers appearing/disappearing
    interval = setInterval(attachListener, 200)
    attachListener()
    update()

    return () => {
      window.removeEventListener('scroll', update)
      if (currentContainer) currentContainer.removeEventListener('scroll', update)
      clearInterval(interval)
    }
  }, [getScrollInfo])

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

  const indicatorTop = `calc(15px + ${scrollPercent} * (100% - 30px))`

  return (
    <nav
      className={`sidenav ${dragging ? 'sidenav--dragging' : ''}`}
      aria-label="Section navigation"
    >
      <div
        className="sidenav__track"
        ref={trackRef}
        onMouseDown={handleTrackMouseDown}
        onTouchStart={handleTrackMouseDown}
      >
        <div className="sidenav__indicator" style={{ top: indicatorTop }} />
      </div>
    </nav>
  )
}
