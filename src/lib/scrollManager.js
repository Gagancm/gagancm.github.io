/**
 * scrollManager.js
 * Single source of truth for snap-container scroll locking.
 * Both App.jsx (section wipe) and Experience.jsx (detail panel) use this.
 * Uses a counter so two callers can lock independently — scroll only
 * unlocks when ALL callers have released it.
 */

let _snap = null
let _lockCount = 0

export function initScrollManager(snapEl) {
  _snap = snapEl
}

export function lockScroll() {
  _lockCount++
  if (_snap) _snap.style.overflow = 'hidden'
}

export function unlockScroll() {
  _lockCount = Math.max(0, _lockCount - 1)
  if (_lockCount === 0 && _snap) _snap.style.overflow = ''
}

export function forceUnlock() {
  _lockCount = 0
  if (_snap) _snap.style.overflow = ''
}
