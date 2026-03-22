import { useEffect, useRef, useState } from 'react'
import { runHeroIntro, skipHeroIntro } from '../../lib/heroIntro'
import './Hero.css'

export default function Hero({ heroReady, onBlogClick, onHireMeClick, onThemeClick }) {
  const charWrapRef    = useRef(null)
  const marqueeRef     = useRef(null)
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

  const [scrollProgress, setScrollProgress] = useState(0)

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
    // On a genuine page reload the flag should be cleared so the intro plays.
    // We detect a real reload via the Navigation Timing API — if the page was
    // reloaded (type === 'reload') or navigated fresh (type === 'navigate'),
    // clear the stale flag so the intro fires.
    const navEntry = performance.getEntriesByType('navigation')[0]
    const isReload = navEntry?.type === 'reload' || navEntry?.type === 'navigate'
    if (isReload) sessionStorage.removeItem('heroScrolledAway')

    if (sessionStorage.getItem('heroScrolledAway')) {
      skipHeroIntro(refs)
      introCompleteRef.current = true
    } else {
      runHeroIntro(refs)
    }
    // No cleanup needed — heroIntro.js owns its own timers and is side-effect free
  }, [])

  const handleEmailQrClick = (e) => {
    e.preventDefault()
    window.location.href = 'mailto:cm.g@northeastern.edu'
  }

  // ── Scroll handler ───────────────────────────────────────────────────
  useEffect(() => {
    const getScrollY = () => window.scrollY

    const onScroll = () => {
      const scrollY = getScrollY()
      const vh = window.innerHeight
      const progress = Math.min(scrollY / vh, 1)
      console.log('[hero] scroll', { scrollY, vh, progress })

      document.documentElement.style.setProperty('--light-x', `${10 + progress * 20}%`)
      document.documentElement.style.setProperty('--light-y', `${10 + progress * 60}%`)
      document.documentElement.style.setProperty('--scroll-progress', progress)
      setScrollProgress(progress)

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

      // Marquee scroll-driven repositioning
      if (marqueeRef.current && introCompleteRef.current) {
        const m = marqueeRef.current
        m.style.opacity = '1'
        m.style.pointerEvents = ''
        m.style.transform = ''
        const topPos = Math.max(14.667, vh - 68 - scrollY)
        m.style.position = 'fixed'
        m.style.bottom = 'auto'
        m.style.left = '14.667px'
        m.style.right = '14.667px'
        m.style.zIndex = '100'
        m.style.top = topPos <= 14.667 ? '14.667px' : `${topPos}px`
      }

      if (charWrapRef.current) charWrapRef.current.style.opacity = 1
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    onScroll()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <>
      <section className="hero" id="hero-nav" aria-label="Hero">
        <div className="hero__fixed-layer" aria-hidden="true">
          <div ref={bgRef} className="hero__bg" />
        </div>

        <div className="hero__logo">
          <div ref={creativeRef} className="hero__logo-creative" style={{ clipPath: 'inset(100% 0 0 0)' }}>CREATIVE</div>
          <div ref={starRef} className="hero__logo-star" style={{ clipPath: 'inset(100% 0 0 0)' }}>✦</div>
          <div ref={developerRef} className="hero__logo-developer" style={{ clipPath: 'inset(100% 0 0 0)' }}>DEVELOPER</div>
        </div>

        <div className="hero__char-wipe-panel">
          <div ref={heroCharContentRef} className="hero__char-wipe-content">
            <div className={`hero__character-wrap hero-mask-item ${heroReady ? 'hero-reveal' : ''}`} ref={charWrapRef}>
              <img className="hero__hands" src="/public/hand.png" alt="" />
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

        <div className="hero__hireme-box" ref={themeRef} onClick={onThemeClick} style={{ clipPath: 'inset(0 0 100% 0)' }}>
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

        <div ref={marqueeRef} className="hero__marquee-strip" onClick={() => {
          const track = document.querySelector('.hero__marquee-track')
          if (track) track.style.animationPlayState = track.style.animationPlayState === 'paused' ? 'running' : 'paused'
        }}>
          <div className="hero__marquee-track">
            <span>UI / UX Designer&nbsp;&nbsp;✦&nbsp;&nbsp;Front-End Developer&nbsp;&nbsp;✦&nbsp;&nbsp;Software Engineer&nbsp;&nbsp;✦&nbsp;&nbsp;Cloud &amp; DevOps Enthusiast&nbsp;&nbsp;✦&nbsp;&nbsp;Cybersecurity Engineer&nbsp;&nbsp;✦&nbsp;&nbsp;UI / UX Designer&nbsp;&nbsp;✦&nbsp;&nbsp;Front-End Developer&nbsp;&nbsp;✦&nbsp;&nbsp;Software Engineer&nbsp;&nbsp;✦&nbsp;&nbsp;Cloud &amp; DevOps Enthusiast&nbsp;&nbsp;✦&nbsp;&nbsp;Cybersecurity Engineer&nbsp;&nbsp;✦&nbsp;&nbsp;</span>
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
                <img src="/qr-email.svg" alt="Email QR Code" className="hero__hire-qr" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
