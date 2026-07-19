/**
 * heroIntro.js
 * Plain JS module — lives outside React's lifecycle entirely.
 * StrictMode cannot double-run this. No cancelled flags needed.
 *
 * Usage in Hero.jsx:
 *   import { runHeroIntro, skipHeroIntro } from '../../lib/heroIntro'
 *   useEffect(() => {
 *     if (sessionStorage.getItem('heroScrolledAway')) {
 *       skipHeroIntro(refs)
 *     } else {
 *       runHeroIntro(refs)
 *     }
 *   }, [])
 */

let _hasRun = false

const EASE_OUT = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
const EASE_SMOOTH = 'cubic-bezier(0.65, 0, 0.35, 1)'

/**
 * Instantly reveal everything — used for back-navigation skip.
 * Safe to call multiple times.
 */
export function skipHeroIntro(refs) {
  const { bar, content, marquee, blog, theme, hire, creative, star, developer, name } = refs

  // Page-load skip (reduced motion / returning visitor): let CSS drop the long
  // chat-box and scroll-hint reveal delays. Not added on the mid-intro
  // fast-complete path (_hasRun true) so running animations don't restart.
  if (!_hasRun && typeof document !== 'undefined') {
    document.documentElement.classList.add('intro-skipped')
  }

  if (content) { content.style.transition = 'none'; content.style.clipPath = 'inset(0 0 0 0)' }
  if (refs.bg) { refs.bg.style.transition = 'none'; refs.bg.style.clipPath = 'inset(0 0 0 0)' }
  if (bar)     { bar.style.transition = 'none'; bar.style.opacity = '0' }

  ;[blog, theme, hire].forEach(el => {
    if (!el) return
    el.style.transition = 'none'
    el.style.clipPath = 'inset(0 0 0% 0)'
  })

  if (marquee) {
    marquee.style.transition = 'none'
    marquee.style.opacity = '1'
    marquee.style.clipPath = 'inset(0 0 0 0)'
    marquee.style.pointerEvents = ''
  }

  ;[creative, star, developer, name].forEach(el => {
    if (!el) return
    el.style.transition = 'none'
    el.style.clipPath = 'inset(0 0 0 0)'
  })

  if (refs.onComplete) refs.onComplete()
}

/**
 * Run the hero intro animation exactly once per page load.
 */
export function runHeroIntro(refs) {
  if (_hasRun) return
  _hasRun = true

  const { bar, content, bg, marquee, blog, theme, hire, creative, star, developer, name, onComplete } = refs

  if (!bar || !content) {
    skipHeroIntro(refs)
    return
  }

  const t = (fn, ms) => setTimeout(fn, ms)

  // ── Set initial hidden states ─────────────────────────────────────

  // Background hidden (clip from right — will reveal right→left)
  if (bg) {
    bg.style.transition = 'none'
    bg.style.clipPath = 'inset(0 0 0 100%)'
  }

  // Hands hidden (clip from left — will reveal left→right)
  content.style.transition = 'none'
  content.style.clipPath = 'inset(0 100% 0 0)'

  // Bar starts off-screen right (for the first right→left sweep)
  bar.style.transition = 'none'
  bar.style.opacity = '1'
  const panelW = bar.parentElement ? bar.parentElement.offsetWidth : window.innerWidth
  bar.style.transform = `translateX(${panelW}px)`

  // Top buttons hidden
  ;[blog, theme, hire].forEach(el => {
    if (!el) return
    el.style.transition = 'none'
    el.style.clipPath = 'inset(0 0 100% 0)'
  })

  // Marquee hidden
  if (marquee) {
    marquee.style.transition = 'none'
    marquee.style.opacity = '1'
    marquee.style.clipPath = 'inset(100% 0 0 0)'
    marquee.style.pointerEvents = 'none'
  }

  // Text hidden — left-to-right clip
  ;[creative, developer].forEach(el => {
    if (!el) return
    el.style.transition = 'none'
    el.style.clipPath = 'inset(0 100% 0 0)'
  })

  // Star and name hidden — bottom-to-top
  ;[star, name].forEach(el => {
    if (!el) return
    el.style.transition = 'none'
    el.style.clipPath = 'inset(100% 0 0 0)'
  })

  // ══════════════════════════════════════════════════════════════════
  // PHASE 1: Hold — red screen (0ms - 600ms)
  // ══════════════════════════════════════════════════════════════════

  // ══════════════════════════════════════════════════════════════════
  // PHASE 2: Bar sweeps RIGHT → LEFT, revealing background (600ms)
  // ══════════════════════════════════════════════════════════════════
  t(() => {
    // Bar sweeps from right edge to left edge
    bar.style.transition = `transform 0.8s ${EASE_SMOOTH}`
    bar.style.transform = 'translateX(-15px)'

    // Background reveals right→left — starts same time, slightly shorter so it stays just behind bar
    if (bg) {
      bg.style.transition = `clip-path 0.78s ${EASE_SMOOTH}`
      bg.style.clipPath = 'inset(0 0 0 0)'
    }
  }, 600)

  // ══════════════════════════════════════════════════════════════════
  // PHASE 3: Bar sweeps LEFT → RIGHT, revealing hands (1480ms)
  // ══════════════════════════════════════════════════════════════════
  t(() => {
    // Reset bar to left edge instantly
    bar.style.transition = 'none'
    bar.style.transform = 'translateX(-15px)'
    void bar.offsetWidth // force reflow

    // Sweep bar left→right
    bar.style.transition = `transform 0.8s ${EASE_SMOOTH}`
    bar.style.transform = `translateX(${panelW}px)`

    // Hands reveal left→right — slightly longer duration to stay just behind bar
    content.style.transition = `clip-path 0.78s ${EASE_SMOOTH}`
    content.style.clipPath = 'inset(0 0 0 0)'
  }, 1480)

  // Bar disappears
  t(() => {
    bar.style.transition = 'none'
    bar.style.opacity = '0'
  }, 2300)

  // ══════════════════════════════════════════════════════════════════
  // PHASE 4: CREATIVE wipes in left→right (2380ms)
  // ══════════════════════════════════════════════════════════════════
  t(() => {
    if (!creative) return
    void creative.offsetWidth
    creative.style.transition = `clip-path 0.7s ${EASE_SMOOTH}`
    creative.style.clipPath = 'inset(0 0 0 0)'
  }, 2380)

  // ══════════════════════════════════════════════════════════════════
  // PHASE 5: Star reveals (2750ms)
  // ══════════════════════════════════════════════════════════════════
  t(() => {
    if (!star) return
    void star.offsetWidth
    star.style.transition = `clip-path 0.4s ${EASE_OUT}`
    star.style.clipPath = 'inset(0 0 0 0)'
  }, 2750)

  // ══════════════════════════════════════════════════════════════════
  // PHASE 6: DEVELOPER wipes in left→right (2900ms)
  // ══════════════════════════════════════════════════════════════════
  t(() => {
    if (!developer) return
    void developer.offsetWidth
    developer.style.transition = `clip-path 0.7s ${EASE_SMOOTH}`
    developer.style.clipPath = 'inset(0 0 0 0)'
  }, 2900)

  // ══════════════════════════════════════════════════════════════════
  // PHASE 7: Name + marquee + top buttons (3300ms)
  // ══════════════════════════════════════════════════════════════════

  // Name reveals bottom→top
  t(() => {
    if (!name) return
    void name.offsetWidth
    name.style.transition = `clip-path 0.5s ${EASE_OUT}`
    name.style.clipPath = 'inset(0 0 0 0)'
  }, 3300)

  // Blog / theme / hire drop in
  t(() => {
    ;[blog, theme, hire].forEach((el, i) => {
      if (!el) return
      void el.offsetWidth
      el.style.transition = `clip-path 0.5s ${EASE_OUT} ${i * 0.06}s`
      el.style.clipPath = 'inset(0 0 0% 0)'
    })
  }, 3400)

  // Marquee bottom→top reveal
  t(() => {
    if (!marquee) return
    void marquee.offsetWidth
    marquee.style.transition = `clip-path 0.6s ${EASE_OUT}`
    marquee.style.clipPath = 'inset(0 0 0 0)'
    marquee.style.pointerEvents = ''
  }, 3500)

  // ══════════════════════════════════════════════════════════════════
  // PHASE 8: Complete (4200ms)
  // ══════════════════════════════════════════════════════════════════
  t(() => {
    if (onComplete) onComplete()
  }, 4200)
}

/**
 * Dev-only: reset the run guard so HMR can replay the intro.
 * Call from browser console: window.__heroIntroReset?.()
 */
export function _devReset() {
  _hasRun = false
}

if (import.meta.env?.DEV) {
  window.__heroIntroReset = _devReset

  import.meta.hot?.dispose(() => {
    _hasRun = false
  })
}
