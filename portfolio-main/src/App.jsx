import { useState, useCallback, useRef, useEffect, lazy, Suspense, useMemo } from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import Hero from './sections/Hero/Hero'
import About from './sections/About/About'
import Experience from './sections/Experience/Experience'
import Projects from './sections/Projects/Projects'
import Contact from './sections/Contact/Contact'
import SideNav from './components/SideNav/SideNav'
import Cursor from './components/Cursor/Cursor'
import PageWipe from './components/PageWipe/PageWipe'
import ChatPanel from './components/ChatBot/ChatBot'
import { MotionConfig } from 'framer-motion'
import { useTheme } from './ThemeContext'
import './App.css'

const DesignPage = lazy(() => import('./sections/DesignPage/DesignPage'))

/* ── Main portfolio page (all sections) ── */
function HomePage({ onBlogClick, onHireMeClick, onThemeClick, marqueeRef, onCategoryClick, chatBtnRef, onChatClick }) {
  return (
    <>
      <div className="hero-marquee-wrap">
        <div className="snap-section" style={{ position: 'relative' }}>
          <Hero
            heroReady={true}
            onBlogClick={onBlogClick}
            onHireMeClick={onHireMeClick}
            onThemeClick={onThemeClick}
            marqueeRef={marqueeRef}
          />
          <div className="hero__chat-box" ref={chatBtnRef} onClick={onChatClick}>
            <div className="hero__chat-box-inner">
              <div className="hero__chat-box-bg" />
              <span className="hero__chat-box-text">CHAT</span>
              <span className="hero__chat-box-text-inverted">CHAT</span>
            </div>
          </div>
        </div>
        <div ref={marqueeRef} className="hero__marquee-strip" onClick={() => {
          const track = document.querySelector('.hero__marquee-track')
          if (track) track.style.animationPlayState = track.style.animationPlayState === 'paused' ? 'running' : 'paused'
        }}>
          <div className="hero__marquee-track">
            <span>UI / UX Designer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Front-End Developer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Software Engineer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Cloud &amp; DevOps Enthusiast&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Cybersecurity Engineer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;UI / UX Designer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Front-End Developer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Software Engineer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Cloud &amp; DevOps Enthusiast&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Cybersecurity Engineer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;</span>
            <span>UI / UX Designer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Front-End Developer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Software Engineer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Cloud &amp; DevOps Enthusiast&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Cybersecurity Engineer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;UI / UX Designer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Front-End Developer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Software Engineer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Cloud &amp; DevOps Enthusiast&nbsp;&nbsp;&#10022;&nbsp;&nbsp;Cybersecurity Engineer&nbsp;&nbsp;&#10022;&nbsp;&nbsp;</span>
          </div>
        </div>
        <div className="scroll-spacer scroll-spacer--no-top-border">
          <h2 className="about-header__title">About</h2>
          <p className="about-header__subtitle">Who I Am &amp; What I Do</p>
        </div>
        <div className="snap-section snap-section--about">
          <About />
        </div>
      </div>
      <div className="scroll-spacer">
        <h2 className="about-header__title">Experience</h2>
        <p className="about-header__subtitle">Where I've Worked</p>
      </div>
      <div className="snap-section snap-section--experience">
        <Experience />
      </div>
      <div className="scroll-spacer">
        <h2 className="about-header__title">Projects</h2>
        <p className="about-header__subtitle">What I've Built</p>
      </div>
      <div className="snap-section snap-section--projects">
        <Projects onCategoryClick={onCategoryClick} />
      </div>
      <div className="scroll-spacer">
        <h2 className="about-header__title">Contact</h2>
        <p className="about-header__subtitle">Let's Connect</p>
      </div>
      <div className="snap-section snap-section--contact">
        <Contact />
      </div>
    </>
  )
}

function App() {
  const marqueeRef = useRef(null)
  const chatBtnRef = useRef(null)
  const [wipeTarget, setWipeTarget] = useState(null)
  const [returningHome, setReturningHome] = useState(false)
  const [showMobileBanner, setShowMobileBanner] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const isTouchDevice = useMemo(() => typeof matchMedia !== 'undefined' && (matchMedia('(any-pointer: coarse)').matches || 'ontouchstart' in window), [])
  const { cycleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()

  // Check if we're on a DesignPage route
  const isDesignRoute = location.pathname.startsWith('/design') ||
                        location.pathname.startsWith('/development') ||
                        location.pathname.startsWith('/other')

  const handleBlogClick = useCallback(() => {
    sessionStorage.removeItem('heroScrolledAway')
    setWipeTarget({ type: 'external', url: 'https://overgeared.me/blog' })
  }, [])

  const handleHireMeClick = useCallback(() => {
    setWipeTarget({ type: 'internal', section: 'contact' })
  }, [])

  const handleThemeClick = useCallback(() => { cycleTheme() }, [cycleTheme])
  const handleChatToggle = useCallback(() => setChatOpen(prev => !prev), [])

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

  const handleCategoryClick = useCallback((id) => {
    navigate(`/${id}`)
  }, [navigate])

  const handleDesignBack = useCallback(() => {
    sessionStorage.setItem('heroScrolledAway', '1')
    sessionStorage.setItem('returnToProjects', '1')
    setReturningHome(true)
    navigate('/')
    setTimeout(() => {
      const el = document.getElementById('projects')
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' })
      setReturningHome(false)
      sessionStorage.removeItem('returnToProjects')
    }, 120)
  }, [navigate])

  const handleDesignNavigate = useCallback((id) => {
    navigate(`/${id}`)
  }, [navigate])

  // Scroll to top when navigating to home
  useEffect(() => {
    if (location.pathname === '/') {
      // Don't auto-scroll on initial load — heroIntro handles that
    }
  }, [location.pathname])

  // Show mobile experience banner once per session
  useEffect(() => {
    if (isTouchDevice && !sessionStorage.getItem('mobileBannerDismissed')) {
      const timer = setTimeout(() => setShowMobileBanner(true), 1500)
      return () => clearTimeout(timer)
    }
  }, [isTouchDevice])

  // Disable right-click, drag, and text selection on production
  useEffect(() => {
    const prevent = (e) => e.preventDefault()
    document.addEventListener('contextmenu', prevent)
    document.addEventListener('dragstart', prevent)
    document.addEventListener('selectstart', prevent)
    return () => {
      document.removeEventListener('contextmenu', prevent)
      document.removeEventListener('dragstart', prevent)
      document.removeEventListener('selectstart', prevent)
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <PageWipe active={!!wipeTarget} onDone={handleWipeDone} />
      <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} btnRef={chatBtnRef} />
      {showMobileBanner && (
        <div className="mobile-banner" onClick={() => { setShowMobileBanner(false); sessionStorage.setItem('mobileBannerDismissed', '1') }}>
          <div className="mobile-banner__inner">
            <p className="mobile-banner__text">For the best experience, grab a laptop and put on some headphones</p>
            <span className="mobile-banner__dismiss">tap to dismiss</span>
          </div>
        </div>
      )}
      <div className="app">
        <Cursor heroReady={true} />
        <SideNav />
        <div className="page-inner" style={returningHome ? { visibility: 'hidden' } : undefined}>
          <Routes>
            <Route path="/" element={
              <HomePage
                onBlogClick={handleBlogClick}
                onHireMeClick={handleHireMeClick}
                onThemeClick={handleThemeClick}
                marqueeRef={marqueeRef}
                onCategoryClick={handleCategoryClick}
                chatBtnRef={chatBtnRef}
                onChatClick={handleChatToggle}
              />
            } />
            <Route path="/:category" element={
              <Suspense fallback={<div className="page-loader" />}>
                <DesignPage
                  onBack={handleDesignBack}
                  onNavigate={handleDesignNavigate}
                />
              </Suspense>
            } />
            <Route path="/:category/:slug" element={
              <Suspense fallback={<div className="page-loader" />}>
                <DesignPage
                  onBack={handleDesignBack}
                  onNavigate={handleDesignNavigate}
                />
              </Suspense>
            } />
          </Routes>
        </div>
      </div>
    </MotionConfig>
  )
}

export default App
