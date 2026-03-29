/**
 * scrollManager.js
 * Locks/unlocks page scroll on document body.
 * Uses a counter so multiple callers can lock independently.
 * Preserves scroll position so the page doesn't jump.
 */

let _lockCount = 0
let _savedScrollY = 0

export function lockScroll() {
  _lockCount++
  if (_lockCount === 1) {
    _savedScrollY = window.scrollY
    document.body.style.position = 'fixed'
    document.body.style.top = `-${_savedScrollY}px`
    document.body.style.left = '0'
    document.body.style.right = '0'
    document.body.style.overflow = 'hidden'
  }
}

export function unlockScroll() {
  _lockCount = Math.max(0, _lockCount - 1)
  if (_lockCount === 0) {
    const y = _savedScrollY
    document.body.style.position = ''
    document.body.style.top = ''
    document.body.style.left = ''
    document.body.style.right = ''
    document.body.style.overflow = ''
    window.scrollTo({ top: y, behavior: 'instant' })
  }
}

export function forceUnlock() {
  _lockCount = 0
  const y = _savedScrollY
  document.body.style.position = ''
  document.body.style.top = ''
  document.body.style.left = ''
  document.body.style.right = ''
  document.body.style.overflow = ''
  window.scrollTo({ top: y, behavior: 'instant' })
}
