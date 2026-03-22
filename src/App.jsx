import { useState, useEffect, useRef, useCallback } from 'react'
import Hero from './sections/Hero/Hero'
import About from './sections/About/About'
import Experience from './sections/Experience/Experience'
import Contact from './sections/Contact/Contact'
import DesignPage from './sections/DesignPage/DesignPage'
import SideNav from './components/SideNav/SideNav'
import Cursor from './components/Cursor/Cursor'
import PageWipe from './components/PageWipe/PageWipe'
import { ThemeProvider } from './ThemeContext'
import './App.css'

function App() {
  const [showDesign, setShowDesign] = useState(false)
  const [wipeTarget, setWipeTarget] = useState(null)
  const [wipePhase, setWipePhase] = useState('idle')
  const sentinelRef = useRef(null)
  const wipeTriggeredRef = useRef(false)
  const reverseTriggeredRef = useRef(false)
  const cooldownRef = useRef(false)

  const handleBlogClick = useCallback(() => {
    setWipeTarget({ type: 'external', url: 'https://overgeared.me' })
  }, [])

  const handleHireMeClick = useCallback(() => {
    setWipeTarget({ type: 'internal', section: 'contact' })
  }, [])

  const handleThemeClick = useCallback(() => {}, [])

  const handleWipeDone = useCallback(() => {
    if (!wipeTarget) return
    if (wipeTarget.type === 'external') {
      window.location.href = wipeTarget.url
    } else if (wipeTarget.type === 'internal') {
      const target = document.querySelector(`#${wipeTarget.section}`)
      if (target) target.scrollIntoView({ behavior: 'instant' })
      setTimeout(() => { setWipeTarget(null) }, 100)
    }
  }, [wipeTarget])

  // ── Section transition: about → experience (window scroll) ─────────────
  useEffect(() => {
    const triggerForward = () => {
      wipeTriggeredRef.current = true
      cooldownRef.current = true

      const marquee = document.querySelector('.hero__marquee-strip')
      if (marquee) {
        marquee.style.transition = 'opacity 0.3s ease'
        marquee.style.opacity = '0'
        setTimeout(() => { marquee.style.display = 'none' }, 300)
      }

      setWipePhase('in')
      setTimeout(() => {
        const expEl = document.querySelector('#experience')
        if (expEl) {
          expEl.scrollIntoView({ behavior: 'instant', block: 'start' })
        }
        setWipePhase('hold')
      }, 650)
      setTimeout(() => { setWipePhase('out') }, 750)
      setTimeout(() => {
        setWipePhase('idle')
        setTimeout(() => { cooldownRef.current = false }, 2000)
      }, 1400)
    }

    const onScroll = () => {
      if (wipeTriggeredRef.current || cooldownRef.current) return
      const sentinel = sentinelRef.current
      if (!sentinel) return
      if (sentinel.getBoundingClientRect().top <= window.innerHeight - 95) {
        triggerForward()
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // ── Reverse wipe: experience → about (window scroll) ───────────────────
  const wipePhaseRef = useRef('idle')
  useEffect(() => {
    wipePhaseRef.current = wipePhase
  }, [wipePhase])

  useEffect(() => {
    let lastScrollY = window.scrollY

    const onScroll = () => {
      const sy = window.scrollY
      const scrollingUp = sy < lastScrollY
      lastScrollY = sy
      if (!scrollingUp) return
      if (reverseTriggeredRef.current || !wipeTriggeredRef.current) return
      if (wipePhaseRef.current !== 'idle') return

      const sentinel = sentinelRef.current
      if (!sentinel) return
      if (sentinel.getBoundingClientRect().top >= 5) {
        reverseTriggeredRef.current = true
        cooldownRef.current = true

        setWipePhase('in')
        wipePhaseRef.current = 'in'

        setTimeout(() => {
          const aboutSnap = document.querySelector('.snap-section--about')
          if (aboutSnap) {
            const vh = window.innerHeight
            const rect = aboutSnap.getBoundingClientRect()
            const targetTop = window.scrollY + rect.bottom - vh
            window.scrollTo({ top: targetTop, behavior: 'instant' })
          }
          const marquee = document.querySelector('.hero__marquee-strip')
          if (marquee) {
            marquee.style.display = ''
            setTimeout(() => { marquee.style.opacity = '1' }, 50)
          }
          wipeTriggeredRef.current = false
          reverseTriggeredRef.current = false
          setWipePhase('hold')
          wipePhaseRef.current = 'hold'
        }, 650)

        setTimeout(() => {
          setWipePhase('out')
          wipePhaseRef.current = 'out'
        }, 750)

        setTimeout(() => {
          setWipePhase('idle')
          wipePhaseRef.current = 'idle'
          setTimeout(() => { cooldownRef.current = false }, 2000)
        }, 1400)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <ThemeProvider>
      {showDesign && <DesignPage onBack={() => setShowDesign(false)} />}
      <PageWipe active={!!wipeTarget} onDone={handleWipeDone} />
      <div className="app">
        <Cursor heroReady={true} />
        <SideNav />
        <div className="page-inner">
          <div className="snap-section">
            <Hero
              heroReady={true}
              onBlogClick={handleBlogClick}
              onHireMeClick={handleHireMeClick}
              onThemeClick={handleThemeClick}
            />
          </div>
          <div className="scroll-spacer" />
          <div className="snap-section snap-section--about">
            <About />
          </div>
          <div className="section-divider" ref={sentinelRef} />
          <div className={`section-wipe section-wipe--${wipePhase}`} />
          <div className="snap-section snap-section--experience">
            <Experience />
          </div>
          {/* <div className="snap-section"><Contact /></div> */}
          {/* TODO: Projects section will be redesigned and re-added here later */}
        </div>
      </div>
    </ThemeProvider>
  )
}

export default App
