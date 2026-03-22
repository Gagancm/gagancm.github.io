import { useEffect, useRef, useState } from 'react'

/**
 * Scroll-linked card tilt hook.
 * Returns { sectionRef, scrollProgress, visibleCards }
 *
 * scrollProgress: 0 (section top at viewport bottom) → 1 (section top at viewport top)
 * visibleCards:   array of booleans — card[i] becomes true when progress crosses i's threshold
 */
export function useScrollCards(cardCount, staggerStep = 0.12) {
  const sectionRef = useRef(null)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [visibleCards, setVisibleCards] = useState(Array(cardCount).fill(false))

  useEffect(() => {
    // Support both window scroll and custom snap-container scroll
    const scrollEl = sectionRef.current?.closest('.snap-container') || window

    const onScroll = () => {
      if (!sectionRef.current) return
      const rect = sectionRef.current.getBoundingClientRect()
      const vh = window.innerHeight
      // 0 when section bottom touches viewport bottom, 1 when section top at viewport top
      const raw = 1 - rect.top / vh
      const progress = Math.max(0, Math.min(1.5, raw))
      setScrollProgress(progress)

      // Each card triggers at its stagger threshold
      setVisibleCards(
        Array.from({ length: cardCount }, (_, i) => progress >= i * staggerStep + 0.05)
      )
    }

    scrollEl.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => scrollEl.removeEventListener('scroll', onScroll)
  }, [cardCount, staggerStep])

  return { sectionRef, scrollProgress, visibleCards }
}

/**
 * Get the inline style for a scroll-linked tilt card.
 *
 * @param {boolean} visible       - whether the card has entered
 * @param {number}  index         - card index (0-based)
 * @param {number}  progress      - scrollProgress from hook (0–1.5)
 * @param {object}  opts
 *   tiltX       - max X rotation when entering (default 18)
 *   tiltY       - max Y rotation when entering (default 6)
 *   tiltPassive - subtle tilt applied while scrolling past (default 4)
 *   translateY  - starting Y offset in px (default 90)
 */
export function getCardStyle(visible, index, progress, opts = {}) {
  const {
    tiltX = 18,
    tiltY = 6,
    tiltPassive = 4,
    translateY = 90,
  } = opts

  if (!visible) {
    return {
      opacity: 0,
      transform: `perspective(900px) translateY(${translateY}px) rotateX(${tiltX}deg) rotateY(${-tiltY}deg)`,
      transition: 'none',
    }
  }

  // Subtle passive tilt while scrolling past — leans the card back slightly
  const passiveTilt = Math.min(tiltPassive, Math.max(0, (progress - 0.3) * tiltPassive * 1.2))

  return {
    opacity: 1,
    transform: `perspective(900px) translateY(0px) rotateX(${-passiveTilt}deg) rotateY(0deg)`,
    transition: `opacity 0.65s cubic-bezier(0.22,1,0.36,1) ${index * 0.08}s,
                 transform 0.65s cubic-bezier(0.22,1,0.36,1) ${index * 0.08}s`,
  }
}
