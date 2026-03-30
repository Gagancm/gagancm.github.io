import { useState, useRef, useEffect, useCallback } from 'react'
import { useTheme } from '../../ThemeContext'
import './ThemeToggle.css'

export default function ThemeToggle() {
  const { isDark, toggle } = useTheme()
  const [dropped, setDropped] = useState(false)
  const timeoutRef = useRef(null)
  const inZoneRef = useRef(false)

  const startRetractTimer = useCallback((delay = 5000) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      if (!inZoneRef.current) setDropped(false)
    }, delay)
  }, [])

  const handleChainClick = () => {
    toggle()
    startRetractTimer(3000)
  }

  useEffect(() => {
    const onMouseMove = (e) => {
      const centerX = window.innerWidth / 2
      const inX = Math.abs(e.clientX - centerX) < window.innerWidth * 0.15
      const inY = e.clientY < 80

      if (inX && inY) {
        inZoneRef.current = true
        if (!dropped) setDropped(true)
        if (timeoutRef.current) clearTimeout(timeoutRef.current)
      } else {
        if (inZoneRef.current) {
          inZoneRef.current = false
          if (dropped) startRetractTimer(3000)
        }
      }
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [dropped, startRetractTimer])

  return (
    <div className={`bulb-toggle ${dropped ? 'bulb-toggle--dropped' : ''} ${isDark ? 'bulb-toggle--off' : ''}`}>
      <div className="bulb-toggle__mount" />
      <div className="bulb-toggle__arm" />
      <div className="bulb-toggle__bulb">
        <div className="bulb-toggle__glow" />
      </div>
      <div className="bulb-toggle__chain" onClick={handleChainClick}>
        <div className="bulb-toggle__chain-wire" />
        {[...Array(10)].map((_, i) => (
          <span key={i}>
            <div className="bulb-toggle__chain-bead" />
            <div className="bulb-toggle__chain-segment" />
          </span>
        ))}
        <div className="bulb-toggle__chain-bead" />
        <div className="bulb-toggle__chain-knob" />
      </div>
    </div>
  )
}
