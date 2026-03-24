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
  const charRef = useRef(null)

  useEffect(() => {
    let visible = false
    const onScroll = () => {
      const about = document.querySelector('.snap-section--about')
      const el = charRef.current
      if (!about || !el) return
      const rect = about.getBoundingClientRect()
      const vh = window.innerHeight
      const show = rect.top < vh && rect.bottom > vh * 0.3
      if (show !== visible) {
        visible = show
        el.style.display = show ? 'block' : 'none'
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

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



  return (
    <ThemeProvider>
      {showDesign && <DesignPage onBack={() => setShowDesign(false)} />}
      <PageWipe active={!!wipeTarget} onDone={handleWipeDone} />
      <div className="app">
        <Cursor heroReady={true} />
        <SideNav />
        <div ref={charRef} className="about-character" style={{ display: 'none' }}>
          <img src="/about-character.png" alt="" className="about-character__img" />
        </div>
        <div className="page-inner">
          <div className="snap-section">
            <Hero
              heroReady={true}
              onBlogClick={handleBlogClick}
              onHireMeClick={handleHireMeClick}
              onThemeClick={handleThemeClick}
            />
          </div>
          <div className="scroll-spacer">
            <h2 className="about-header__title">About</h2>
            <p className="about-header__subtitle">Who I Am & What I Do</p>
          </div>
          <div className="snap-section snap-section--about">
            <About />
          </div>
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
