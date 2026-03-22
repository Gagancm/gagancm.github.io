import { useEffect, useRef, useState } from 'react'
import './PageWipe.css'

/**
 * PageWipe — full-screen black curtain wipe
 *
 * Wipe IN  (left → right): triggered when active becomes true
 * Wipe OUT (right → left): triggered when active goes false after being true
 * onDone: called when curtain fully covers screen (use to navigate / scroll)
 */
export default function PageWipe({ active, onDone }) {
  const ref = useRef(null)
  const prevActive = useRef(false)

  useEffect(() => {
    if (!ref.current) return
    const el = ref.current

    if (active && !prevActive.current) {
      // ── WIPE IN ──
      el.style.transition = 'none'
      el.style.clipPath = 'inset(0 100% 0 0)'
      el.style.pointerEvents = 'all'
      void el.offsetWidth

      el.style.transition = 'clip-path 0.7s cubic-bezier(0.76, 0, 0.24, 1)'
      el.style.clipPath = 'inset(0 0% 0 0)'

      const timer = setTimeout(() => {
        if (onDone) onDone()
      }, 700)

      prevActive.current = true
      return () => clearTimeout(timer)

    } else if (!active && prevActive.current) {
      // ── WIPE OUT ──
      el.style.transition = 'clip-path 0.6s cubic-bezier(0.76, 0, 0.24, 1)'
      el.style.clipPath = 'inset(0 0 0 100%)'

      const timer = setTimeout(() => {
        // Reset for next use
        el.style.transition = 'none'
        el.style.clipPath = 'inset(0 100% 0 0)'
        el.style.pointerEvents = 'none'
        prevActive.current = false
      }, 600)

      return () => clearTimeout(timer)
    }
  }, [active])

  return <div className="page-wipe" ref={ref} />
}
