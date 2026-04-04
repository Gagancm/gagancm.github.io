import { useEffect, useRef } from 'react'
import './Cursor.css'

export default function Cursor({ heroReady }) {
  const isTouch = typeof matchMedia !== 'undefined' &&
    (matchMedia('(any-pointer: coarse)').matches || 'ontouchstart' in window)
  const dotRef = useRef(null)
  const entered = useRef(false)
  const mousePos = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
  const dotPos = useRef({ x: window.innerWidth / 2, y: window.innerHeight + 100 })
  const arrivedRef = useRef(false)
  const rafRef = useRef(null)

  useEffect(() => {
    if (isTouch) return
    const onMouseMove = (e) => {
      mousePos.current.x = e.clientX
      mousePos.current.y = e.clientY
    }

    const animate = () => {
      const { x: mx, y: my } = mousePos.current
      const dot = dotPos.current

      if (entered.current) {
        if (!arrivedRef.current) {
          dot.x += (mx - dot.x) * 0.12
          dot.y += (my - dot.y) * 0.12
          const dist = Math.abs(dot.x - mx) + Math.abs(dot.y - my)
          if (dist < 5) arrivedRef.current = true
        } else {
          dot.x += (mx - dot.x) * 0.85
          dot.y += (my - dot.y) * 0.85
        }
      }

      if (dotRef.current) dotRef.current.style.transform = `translate(${dot.x}px, ${dot.y}px)`
      rafRef.current = requestAnimationFrame(animate)
    }

    const onMouseLeave = () => {
      if (dotRef.current) dotRef.current.style.opacity = '0'
    }

    const onMouseEnter = () => {
      if (entered.current && dotRef.current) dotRef.current.style.opacity = '1'
    }

    window.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseenter', onMouseEnter)
    document.addEventListener('mouseleave', onMouseLeave)
    rafRef.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseenter', onMouseEnter)
      document.removeEventListener('mouseleave', onMouseLeave)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  useEffect(() => {
    if (isTouch || !heroReady || entered.current) return
    if (dotRef.current) dotRef.current.style.opacity = '1'
    entered.current = true
  }, [heroReady])

  if (isTouch) return null
  return <div ref={dotRef} className="cursor-dot" style={{ opacity: 0 }} />
}
