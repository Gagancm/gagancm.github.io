import { useState, useCallback, useRef } from 'react'
import Hero from './sections/Hero/Hero'
import About from './sections/About/About'
import Experience from './sections/Experience/Experience'
import Projects from './sections/Projects/Projects'
import Contact from './sections/Contact/Contact'
import DesignPage from './sections/DesignPage/DesignPage'
import SideNav from './components/SideNav/SideNav'
import Cursor from './components/Cursor/Cursor'
import PageWipe from './components/PageWipe/PageWipe'
import { ThemeProvider } from './ThemeContext'
import './App.css'

function App() {
  const marqueeRef = useRef(null)
  const [activeCategory, setActiveCategory] = useState(null)
  const [wipeTarget, setWipeTarget] = useState(null)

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
      {activeCategory && <DesignPage
        category={activeCategory}
        onBack={() => {
          setActiveCategory(null)
          setTimeout(() => {
            const el = document.getElementById('projects')
            if (el) el.scrollIntoView({ behavior: 'instant' })
          }, 50)
        }}
        onNavigate={(id) => setActiveCategory(id)}
      />}
      <PageWipe active={!!wipeTarget} onDone={handleWipeDone} />
      <div className="app">
        <Cursor heroReady={true} />
        <SideNav />
        <div className="page-inner">
          <div className="hero-marquee-wrap">
            <div className="snap-section">
              <Hero
                heroReady={true}
                onBlogClick={handleBlogClick}
                onHireMeClick={handleHireMeClick}
                onThemeClick={handleThemeClick}
                marqueeRef={marqueeRef}
              />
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
              <p className="about-header__subtitle">Who I Am & What I Do</p>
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
            <Projects onCategoryClick={(id) => setActiveCategory(id)} />
          </div>
          <div className="scroll-spacer">
            <h2 className="about-header__title">Contact</h2>
            <p className="about-header__subtitle">Let's Connect</p>
          </div>
          <div className="snap-section snap-section--contact">
            <Contact />
          </div>
        </div>
      </div>
    </ThemeProvider>
  )
}

export default App
