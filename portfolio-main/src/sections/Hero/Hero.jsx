import { useEffect, useRef, useState, memo } from 'react'
import { runHeroIntro, skipHeroIntro } from '../../lib/heroIntro'
import './Hero.css'

/* ── Letter shuffle animation (wodniack.dev style) ── */
const SHUFFLE_INTERVAL = 4000
const ANIM_DURATION = 800
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

function shuffleLetter(letter) {
  if (letter.dataset.animating === 'true') return

  const inner = letter.querySelector('.hero__letter-inner')
  if (!inner) return

  letter.dataset.animating = 'true'

  const dir = Math.random() > 0.5 ? -1 : 1
  const h = letter.offsetHeight

  // Create incoming letter — same text, positioned off-screen
  const clone = document.createElement('span')
  clone.className = 'hero__letter-inner'
  clone.textContent = inner.textContent
  clone.style.position = 'absolute'
  clone.style.left = '0'
  clone.style.top = '0'
  clone.style.transform = `translateY(${-dir * h}px)`
  letter.appendChild(clone)

  // Force browser to register clone's initial position
  void letter.offsetHeight

  // Start transition — both move in the same direction
  const t = `transform ${ANIM_DURATION}ms ${EASE}`
  inner.style.transition = t
  clone.style.transition = t
  inner.style.transform = `translateY(${dir * h}px)`
  clone.style.transform = 'translateY(0)'

  // Cleanup: REPLACE old inner with clone (don't try to reset transforms)
  let cleaned = false
  function cleanup() {
    if (cleaned) return
    cleaned = true
    // Remove old inner (it's off-screen)
    if (inner.parentNode) inner.remove()
    // Promote clone to be the new permanent inner
    clone.style.position = ''
    clone.style.left = ''
    clone.style.top = ''
    clone.style.transition = 'none'
    clone.style.transform = ''
    letter.dataset.animating = 'false'
  }

  // Primary: transition finishes naturally
  clone.addEventListener('transitionend', cleanup, { once: true })
  // Safety net: if transitionend doesn't fire
  setTimeout(cleanup, ANIM_DURATION + 200)
}

function startLetterShuffle(allLetters, intervalRef) {
  if (!allLetters.length) return
  intervalRef.current = setInterval(() => {
    const idx = Math.floor(Math.random() * allLetters.length)
    shuffleLetter(allLetters[idx])
  }, SHUFFLE_INTERVAL)
}

const Hero = memo(function Hero({ heroReady, onBlogClick, onHireMeClick, onThemeClick, marqueeRef }) {
  const charWrapRef    = useRef(null)
  const heroBarRef     = useRef(null)
  const heroCharContentRef = useRef(null)
  const bgRef          = useRef(null)
  const blogRef        = useRef(null)
  const themeRef       = useRef(null)
  const hireRef        = useRef(null)
  const creativeRef    = useRef(null)
  const starRef        = useRef(null)
  const developerRef   = useRef(null)
  const nameRef        = useRef(null)
  const introCompleteRef = useRef(false)

  const [showThemeTooltip, setShowThemeTooltip] = useState(false)
  const [tooltipMsg, setTooltipMsg] = useState('')
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 })
  const [showScrollHint, setShowScrollHint] = useState(true)
  const [scrollMsg, setScrollMsg] = useState('psst... scroll down, I made stuff')
  const tooltipTimer = useRef(null)
  const scrollIdleTimer = useRef(null)
  const msgIndex = useRef(0)
  const scrollMsgIndex = useRef(0)

  const scrollMessages = [
    'psst... scroll down, I made stuff',
    'go on, it gets better down there',
    'the good stuff is below, trust me',
    'still here? scroll already!',
    'I didn\'t build this for nothing',
    'your scroll wheel is lonely',
    'there\'s a whole portfolio down there',
    'gravity called, it says go down',
    'plot twist: there\'s more below',
    'my projects won\'t view themselves',
  ]

  const themeMessages = [
    'Give the man some creative time',
    'Dark mode is loading... in my brain',
    'Under construction, like my sleep schedule',
    'Patience, young padawan',
    'The dark side is coming... eventually',
    'Still picking the perfect shade of black',
    'Rome wasn\'t themed in a day',
    'My designer ego needs more time',
  ]

  // ── Intro animation ──────────────────────────────────────────────────
  useEffect(() => {
    const refs = {
      bar:       heroBarRef.current,
      content:   heroCharContentRef.current,
      bg:        bgRef.current,
      marquee:   marqueeRef.current,
      blog:      blogRef.current,
      theme:     themeRef.current,
      hire:      hireRef.current,
      creative:  creativeRef.current,
      star:      starRef.current,
      developer: developerRef.current,
      name:      nameRef.current,
      onComplete: () => { introCompleteRef.current = true },
    }

    // 'heroScrolledAway' is set when user scrolls past the hero mid-session.
    // Clear on reload or back/forward (returning from external page like /blog).
    // Keep it only for React Router navigation (e.g. back from /design).
    const navEntry = performance.getEntriesByType('navigation')[0]
    const navType = navEntry?.type
    if (navType === 'reload' || navType === 'back_forward') {
      sessionStorage.removeItem('heroScrolledAway')
    }

    if (sessionStorage.getItem('heroScrolledAway')) {
      skipHeroIntro(refs)
      introCompleteRef.current = true
    } else {
      runHeroIntro(refs)
    }
    // No cleanup needed — heroIntro.js owns its own timers and is side-effect free
  }, [])

  // ── Letter shuffle (starts after intro) ──────────────────────────────
  useEffect(() => {
    const shuffleInterval = { current: null }

    const checkReady = setInterval(() => {
      if (introCompleteRef.current) {
        clearInterval(checkReady)

        // Combine all letters into one pool — only one animates at a time
        const allLetters = [
          ...(creativeRef.current?.querySelectorAll('.hero__letter') || []),
          ...(developerRef.current?.querySelectorAll('.hero__letter') || []),
        ]
        startLetterShuffle(allLetters, shuffleInterval)
      }
    }, 200)

    return () => {
      clearInterval(checkReady)
      if (shuffleInterval.current) clearInterval(shuffleInterval.current)
    }
  }, [])

  // Handle bfcache restoration (e.g. browser back from blog)
  useEffect(() => {
    const onPageShow = (e) => {
      if (e.persisted) {
        sessionStorage.removeItem('heroScrolledAway')
        window.scrollTo(0, 0)
      }
    }
    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [])

  const handleEmailQrClick = (e) => {
    e.preventDefault()
    window.location.href = 'mailto:cm.g@northeastern.edu'
  }

  const showTooltip = (duration) => {
    const box = themeRef.current
    if (box) {
      const rect = box.getBoundingClientRect()
      setTooltipPos({ top: rect.top + rect.height / 2, left: rect.right + 12 })
    }
    setTooltipMsg(themeMessages[msgIndex.current % themeMessages.length])
    msgIndex.current++
    setShowThemeTooltip(true)
    clearTimeout(tooltipTimer.current)
    tooltipTimer.current = setTimeout(() => setShowThemeTooltip(false), duration)
  }

  const handleThemeHover = () => showTooltip(2500)

  const handleThemeClickLocal = () => {
    showTooltip(3000)
    if (onThemeClick) onThemeClick()
  }

  // ── Scroll handler (rAF-throttled) ────────────────────────────────────
  useEffect(() => {
    let rafId = 0

    const onScrollWork = () => {
      const scrollY = window.scrollY
      const vh = window.innerHeight
      const progress = Math.min(scrollY / vh, 1)

      document.documentElement.style.setProperty('--light-x', `${10 + progress * 20}%`)
      document.documentElement.style.setProperty('--light-y', `${10 + progress * 60}%`)
      document.documentElement.style.setProperty('--scroll-progress', progress)

      // Hide scroll hint while scrolling, show again with new message after 3s idle
      setShowScrollHint(false)
      clearTimeout(scrollIdleTimer.current)
      scrollIdleTimer.current = setTimeout(() => {
        setScrollMsg(scrollMessages[scrollMsgIndex.current % scrollMessages.length])
        scrollMsgIndex.current++
        setShowScrollHint(true)
      }, 3000)

      if (scrollY > vh * 0.5) sessionStorage.setItem('heroScrolledAway', '1')

      // If user scrolls before intro finishes — fast-complete everything
      if (scrollY > vh * 0.1 && !introCompleteRef.current) {
        introCompleteRef.current = true
        const fastRefs = {
          bar:       heroBarRef.current,
          content:   heroCharContentRef.current,
          bg:        bgRef.current,
          marquee:   marqueeRef.current,
          blog:      blogRef.current,
          theme:     themeRef.current,
          hire:      hireRef.current,
              creative:  creativeRef.current,
          star:      starRef.current,
          developer: developerRef.current,
          name:      nameRef.current,
        }
        skipHeroIntro(fastRefs)
      }

      // Marquee: reveal after intro (styling handled by CSS sticky)
      if (marqueeRef.current && introCompleteRef.current) {
        marqueeRef.current.style.opacity = '1'
        marqueeRef.current.style.pointerEvents = ''
      }

      if (charWrapRef.current) charWrapRef.current.style.opacity = 1
      rafId = 0
    }

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(onScrollWork)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    onScrollWork()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <>
      <section className="hero" id="hero-nav" aria-label="Hero">
        <div className="hero__fixed-layer" aria-hidden="true">
          <div ref={bgRef} className="hero__bg" />
        </div>

        <div className="hero__logo">
          <div ref={creativeRef} className="hero__logo-creative" style={{ clipPath: 'inset(100% 0 0 0)' }}>
            {'CREATIVE'.split('').map((ch, i) => (
              <span key={i} className="hero__letter"><span className="hero__letter-inner">{ch}</span></span>
            ))}
          </div>
          <div ref={starRef} className="hero__logo-star" style={{ clipPath: 'inset(100% 0 0 0)' }}>✦</div>
          <div ref={developerRef} className="hero__logo-developer" style={{ clipPath: 'inset(100% 0 0 0)' }}>
            {'DEVELOPER'.split('').map((ch, i) => (
              <span key={i} className="hero__letter"><span className="hero__letter-inner">{ch}</span></span>
            ))}
          </div>
        </div>

        <div className="hero__char-wipe-panel">
          <div ref={heroCharContentRef} className="hero__char-wipe-content">
            <div className={`hero__character-wrap hero-mask-item ${heroReady ? 'hero-reveal' : ''}`} ref={charWrapRef}>
              <img className="hero__hands" src="/hand.webp" alt="" />
            </div>
          </div>
          <div ref={heroBarRef} className="hero__char-wipe-bar" />
        </div>

        <div className="hero__content">
          <div ref={nameRef} className="hero__name" style={{ clipPath: 'inset(100% 0 0 0)' }}>
            Gagan CM
          </div>
        </div>

        <div className="hero__blog-box" ref={blogRef} onClick={onBlogClick} style={{ clipPath: 'inset(0 0 100% 0)' }}>
          <div className="hero__blog-box-inner">
            <div className="hero__blog-box-bg" />
            <span className="hero__blog-box-text">BLOG</span>
            <span className="hero__blog-box-text-inverted">BLOG</span>
          </div>
        </div>

        <div className="hero__hireme-box" ref={themeRef} onClick={handleThemeClickLocal} onMouseEnter={handleThemeHover} style={{ clipPath: 'inset(0 0 100% 0)' }}>
          <div className="hero__hireme-box-inner">
            <div className="hero__hireme-box-bg" />
            <svg className="hero__theme-icon" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="#000" strokeWidth="1.5"/>
              <path d="M12 2a10 10 0 0 0 0 20V2z" fill="#000"/>
            </svg>
            <svg className="hero__theme-icon-inverted" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="#F40C3F" strokeWidth="1.5"/>
              <path d="M12 2a10 10 0 0 0 0 20V2z" fill="#F40C3F"/>
            </svg>
          </div>
        </div>


        <div className="hero__hire-card" ref={hireRef} onClick={onHireMeClick} style={{ clipPath: 'inset(0 0 100% 0)' }}>
          <div className="hero__hire-card-inner">
            <div className="hero__hire-label-bg" />
            <div className="hero__hire-square-bg" />
            <span className="hero__hire-text">HIRE ME</span>
            <span className="hero__hire-text-inverted">HIRE ME</span>
            <div className="hero__hire-qr-wrap" onClick={e => e.stopPropagation()}>
              <a href="#" onClick={handleEmailQrClick} className="hero__hire-square-white">
                <img src="/logos/qr-email.svg" alt="Email QR Code" className="hero__hire-qr" />
              </a>
            </div>
          </div>
        </div>
        <div className={`hero__scroll-hint ${showScrollHint ? '' : 'hero__scroll-hint--hidden'}`}>
          <span className="hero__scroll-hint-text">{scrollMsg}</span>
          <svg className="hero__scroll-hint-arrow" width="14" height="18" viewBox="0 0 14 18" fill="none">
            <path d="M7 0v14M1 9l6 6 6-6" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

      </section>
      <div
        className={`hero__theme-tooltip ${showThemeTooltip ? 'hero__theme-tooltip--visible' : ''}`}
        style={{ top: tooltipPos.top, left: tooltipPos.left }}
      >
        {tooltipMsg}
      </div>
    </>
  )
})

export default Hero
