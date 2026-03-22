import { useEffect, useRef } from 'react'
import './Cursor.css'

export default function Cursor({ heroReady }) {
  const dotRef = useRef(null)
  const glowRef = useRef(null)
  const entered = useRef(false)
  const mousePos = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
  const dotPos = useRef({ x: window.innerWidth / 2, y: window.innerHeight + 100 })
  const glowPos = useRef({ x: window.innerWidth / 2, y: window.innerHeight + 100 })
  const arrivedRef = useRef(false)

  useEffect(() => {
    const onMouseMove = (e) => {
      mousePos.current.x = e.clientX
      mousePos.current.y = e.clientY
    }

    const animate = () => {
      const { x: mx, y: my } = mousePos.current
      const dot = dotPos.current
      const glow = glowPos.current

      if (entered.current) {
        dot.x += (mx - dot.x) * 0.12
        dot.y += (my - dot.y) * 0.12
        glow.x += (mx - glow.x) * 0.08
        glow.y += (my - glow.y) * 0.08

        if (!arrivedRef.current) {
          const dist = Math.abs(dot.x - mx) + Math.abs(dot.y - my)
          if (dist < 5) arrivedRef.current = true
        } else {
          dot.x += (mx - dot.x) * 0.85
          dot.y += (my - dot.y) * 0.85
          glow.x += (mx - glow.x) * 0.15
          glow.y += (my - glow.y) * 0.15
        }
      }

      if (dotRef.current) dotRef.current.style.transform = `translate(${dot.x}px, ${dot.y}px)`
      if (glowRef.current) glowRef.current.style.transform = `translate(${glow.x}px, ${glow.y}px)`
      requestAnimationFrame(animate)
    }

    const onMouseLeave = () => {
      if (dotRef.current) dotRef.current.style.opacity = '0'
      if (glowRef.current) glowRef.current.style.opacity = '0'
    }

    const onMouseEnter = () => {
      if (entered.current) {
        if (dotRef.current) dotRef.current.style.opacity = '1'
        if (glowRef.current) glowRef.current.style.opacity = '1'
      }
    }

    window.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseenter', onMouseEnter)
    document.addEventListener('mouseleave', onMouseLeave)
    requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseenter', onMouseEnter)
      document.removeEventListener('mouseleave', onMouseLeave)
    }
  }, [])

  useEffect(() => {
    if (!heroReady || entered.current) return
    if (dotRef.current) dotRef.current.style.opacity = '1'
    if (glowRef.current) glowRef.current.style.opacity = '1'
    entered.current = true
  }, [heroReady])

  return <div ref={dotRef} className="cursor-dot" style={{ opacity: 0 }} />
}
