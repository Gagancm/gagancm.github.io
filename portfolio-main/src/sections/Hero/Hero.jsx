import { useEffect, useRef, useState, memo } from 'react'
import { runHeroIntro, skipHeroIntro } from '../../lib/heroIntro'
import { useTheme, THEME_MODES } from '../../ThemeContext'
import './Hero.css'

/* Theme-specific hand art: bold keeps the fresco, dark/soft use marble renders */
const HAND_SRC = { bold: '/hand.webp', dark: '/hand-dark.webp', soft: '/hand-white.webp' }

/* ── Letter shuffle animation (wodniack.dev style) ── */
const SHUFFLE_INTERVAL = 4000
const ANIM_DURATION = 800
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

function shuffleLetter(letter, forcedDir) {
  if (letter.dataset.animating === 'true') return

  const inner = letter.querySelector('.hero__letter-inner')
  if (!inner) return

  letter.dataset.animating = 'true'

  const dir = forcedDir || (Math.random() > 0.5 ? -1 : 1)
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

/* Fire fn on Enter/Space so onClick divs work from the keyboard */
const keyActivate = (fn) => (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    if (fn) fn()
  }
}

/* Rolling-text hover: every letter of the word rolls upward with a small
   left-to-right stagger (idle keeps the random single-letter shuffle) */
function rollWord(container) {
  const letters = container?.querySelectorAll('.hero__letter') || []
  letters.forEach((letter, i) => {
    setTimeout(() => shuffleLetter(letter, -1), i * 40)
  })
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
  const tooltipRef = useRef(null)
  const rollCooldown = useRef(0)

  // Hover: roll the whole word (skiper-ui style rolling text); cooldown so
  // re-entries mid-roll don't stack
  const handleWordRoll = (ref) => () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const now = Date.now()
    if (now < rollCooldown.current) return
    rollCooldown.current = now + 1200
    rollWord(ref.current)
  }

  const { theme } = useTheme()

  // Preload the theme hand + background variants so cycling swaps instantly
  useEffect(() => {
    const variants = [...Object.values(HAND_SRC), '/background-dark.webp', '/background-white.webp']
    variants.forEach(src => { const img = new Image(); img.src = src })
  }, [])

  const [showThemeTooltip, setShowThemeTooltip] = useState(false)
  const [tooltipMsg, setTooltipMsg] = useState('')
  const [showScrollHint, setShowScrollHint] = useState(true)
  const [scrollMsg, setScrollMsg] = useState('psst... scroll down, I made stuff')
  const tooltipTimer = useRef(null)
  const tooltipRafRef = useRef(null)
  const scrollIdleTimer = useRef(null)
  const scrollMsgIndex = useRef(0)
  const hintVisibleRef = useRef(true)
  const scrolledAwayRef = useRef(false)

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

  // Theme-contextual messages — keyed by the mode you're switching TO
  const themeActivatedMessages = {
    soft: [
      'Soft mode — easy on the eyes',
      'Cream vibes activated',
      'Going soft, staying sharp',
      'Smooth & minimal 🌸',
    ],
    dark: [
      'Dark mode on — into the void',
      'Darkness rises 🌑',
      'Finally dark mode. I\'ve waited.',
      'The dark side has cookies',
    ],
    bold: [
      'Bold is back! Red energy 🔴',
      'Back to bold. You\'re welcome.',
      'Full power restored ⚡',
      'Red alert — looking good',
    ],
  }

  // ── Intro animation ───────────────────────────────────────────────────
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

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion || sessionStorage.getItem('heroScrolledAway')) {
      skipHeroIntro(refs)
      introCompleteRef.current = true
    } else {
      runHeroIntro(refs)
    }
    // No cleanup needed — heroIntro.js owns its own timers and is side-effect free
  }, [])

  // ── Letter shuffle (starts after intro) ──────────────────────────────
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const shuffleInterval = { current: null }
    const logoVisible = { current: true }
    let visibilityObserver = null

    const checkReady = setInterval(() => {
      if (introCompleteRef.current) {
        clearInterval(checkReady)

        // Combine all letters into one pool — only one animates at a time
        const allLetters = [
          ...(creativeRef.current?.querySelectorAll('.hero__letter') || []),
          ...(developerRef.current?.querySelectorAll('.hero__letter') || []),
        ]
        if (!allLetters.length) return

        shuffleInterval.current = setInterval(() => {
          if (!logoVisible.current) return // skip work while hero is offscreen
          const idx = Math.floor(Math.random() * allLetters.length)
          shuffleLetter(allLetters[idx])
        }, SHUFFLE_INTERVAL)

        const logo = creativeRef.current?.closest('.hero__logo')
        if (logo) {
          visibilityObserver = new IntersectionObserver(([entry]) => {
            logoVisible.current = entry.isIntersecting
          })
          visibilityObserver.observe(logo)
        }
      }
    }, 200)

    return () => {
      clearInterval(checkReady)
      if (shuffleInterval.current) clearInterval(shuffleInterval.current)
      if (visibilityObserver) visibilityObserver.disconnect()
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

  // Cleanup tooltip RAF + timer on unmount
  useEffect(() => {
    return () => {
      clearTimeout(tooltipTimer.current)
      cancelAnimationFrame(tooltipRafRef.current)
    }
  }, [])

  const handleEmailQrClick = (e) => {
    e.preventDefault()
    window.location.href = 'mailto:cm.g@northeastern.edu'
  }

  const showTooltip = (duration, targetTheme) => {
    const msgs = themeActivatedMessages[targetTheme] || themeActivatedMessages.bold
    const msg = msgs[Math.floor(Math.random() * msgs.length)]
    setTooltipMsg(msg)
    setShowThemeTooltip(true)

    // RAF loop — writes directly to DOM, no React state, zero lag during scroll
    cancelAnimationFrame(tooltipRafRef.current)
    const trackPos = () => {
      const box = themeRef.current
      const tip = tooltipRef.current
      if (box && tip) {
        const rect = box.getBoundingClientRect()
        tip.style.top  = `${rect.top + rect.height / 2}px`
        tip.style.left = `${rect.right + 12}px`
      }
      tooltipRafRef.current = requestAnimationFrame(trackPos)
    }
    trackPos()

    clearTimeout(tooltipTimer.current)
    tooltipTimer.current = setTimeout(() => {
      setShowThemeTooltip(false)
      cancelAnimationFrame(tooltipRafRef.current)
    }, duration)
  }

  // Next theme in the cycle (what clicking will switch TO)
  const nextTheme = THEME_MODES[(THEME_MODES.indexOf(theme) + 1) % THEME_MODES.length]

  const handleThemeHover = () => showTooltip(2500, nextTheme)

  const handleThemeClickLocal = () => {
    showTooltip(3000, nextTheme)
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

      // Hide scroll hint while scrolling, show again with new message after 3s idle.
      // Refs guard the state writes so scrolling doesn't re-render every frame.
      if (hintVisibleRef.current) {
        hintVisibleRef.current = false
        setShowScrollHint(false)
      }
      clearTimeout(scrollIdleTimer.current)
      scrollIdleTimer.current = setTimeout(() => {
        setScrollMsg(scrollMessages[scrollMsgIndex.current % scrollMessages.length])
        scrollMsgIndex.current++
        hintVisibleRef.current = true
        setShowScrollHint(true)
      }, 3000)

      if (scrollY > vh * 0.5 && !scrolledAwayRef.current) {
        scrolledAwayRef.current = true
        sessionStorage.setItem('heroScrolledAway', '1')
      }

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
        <h1 className="sr-only">Gagan CM, Creative Developer and Designer</h1>
        <div className="hero__fixed-layer" aria-hidden="true">
          <div ref={bgRef} className="hero__bg" />
        </div>

        <div className="hero__logo">
          <div ref={creativeRef} className="hero__logo-creative" style={{ clipPath: 'inset(100% 0 0 0)' }} onMouseEnter={handleWordRoll(creativeRef)}>
            {'CREATIVE'.split('').map((ch, i) => (
              <span key={i} className="hero__letter"><span className="hero__letter-inner">{ch}</span></span>
            ))}
          </div>
          <div ref={starRef} className="hero__logo-star" style={{ clipPath: 'inset(100% 0 0 0)' }}>✦</div>
          <div ref={developerRef} className="hero__logo-developer" style={{ clipPath: 'inset(100% 0 0 0)' }} onMouseEnter={handleWordRoll(developerRef)}>
            {'DEVELOPER'.split('').map((ch, i) => (
              <span key={i} className="hero__letter"><span className="hero__letter-inner">{ch}</span></span>
            ))}
            <span className="hero__logo-tagline">Designer-Engineer · React · Cloud · Security</span>
          </div>
        </div>

        <div className="hero__char-wipe-panel">
          <div ref={heroCharContentRef} className="hero__char-wipe-content">
            <div className={`hero__character-wrap hero-mask-item ${heroReady ? 'hero-reveal' : ''}`} ref={charWrapRef}>
              <img className="hero__hands" src={HAND_SRC[theme] || '/hand.webp'} alt="" />
            </div>
          </div>
          <div ref={heroBarRef} className="hero__char-wipe-bar" />
        </div>

        <div className="hero__content">
          <div ref={nameRef} className="hero__name" style={{ clipPath: 'inset(100% 0 0 0)' }}>
            Gagan CM
          </div>
        </div>

        <div className="hero__blog-box" ref={blogRef} onClick={onBlogClick} onKeyDown={keyActivate(onBlogClick)} role="button" tabIndex={0} aria-label="Read my blog" style={{ clipPath: 'inset(0 0 100% 0)' }}>
          <div className="hero__blog-box-inner">
            <div className="hero__blog-box-bg" />
            <span className="hero__blog-box-text">BLOG</span>
            <span className="hero__blog-box-text-inverted">BLOG</span>
          </div>
        </div>

        <div className="hero__hireme-box" ref={themeRef} onClick={handleThemeClickLocal} onKeyDown={keyActivate(handleThemeClickLocal)} onMouseEnter={handleThemeHover} role="button" tabIndex={0} aria-label="Switch color theme" style={{ clipPath: 'inset(0 0 100% 0)' }}>
          <div className="hero__hireme-box-inner">
            <div className="hero__hireme-box-bg" />
            {/* 3-dot mode indicator — normal state (black dots) */}
            <div className="hero__theme-dots">
              <span className={`hero__theme-dot${theme === 'bold' ? ' hero__theme-dot--active' : ''}`} />
              <span className={`hero__theme-dot${theme === 'soft' ? ' hero__theme-dot--active' : ''}`} />
              <span className={`hero__theme-dot${theme === 'dark' ? ' hero__theme-dot--active' : ''}`} />
            </div>
            {/* 3-dot mode indicator — inverted state (red dots, reveals on hover) */}
            <div className="hero__theme-dots hero__theme-dots--inverted">
              <span className={`hero__theme-dot${theme === 'bold' ? ' hero__theme-dot--active' : ''}`} />
              <span className={`hero__theme-dot${theme === 'soft' ? ' hero__theme-dot--active' : ''}`} />
              <span className={`hero__theme-dot${theme === 'dark' ? ' hero__theme-dot--active' : ''}`} />
            </div>
          </div>
        </div>


        <div className="hero__hire-card" ref={hireRef} onClick={onHireMeClick} onKeyDown={keyActivate(onHireMeClick)} role="button" tabIndex={0} aria-label="Hire me, go to contact" style={{ clipPath: 'inset(0 0 100% 0)' }}>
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
            <path d="M7 0v14M1 9l6 6 6-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

      </section>
      <div
        ref={tooltipRef}
        className={`hero__theme-tooltip ${showThemeTooltip ? 'hero__theme-tooltip--visible' : ''}`}
      >
        {tooltipMsg}
      </div>
    </>
  )
})

export default Hero
