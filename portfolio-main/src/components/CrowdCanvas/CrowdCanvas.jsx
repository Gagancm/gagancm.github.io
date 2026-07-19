import { useEffect, useRef } from 'react'
import './CrowdCanvas.css'

/*
 * Walking crowd of OpenPeeps characters on an HTML5 canvas.
 * Adapted from Skiper UI's "Canvas crowd" (skiper39, https://skiper-ui.com/v1/skiper39),
 * itself inspired by https://codepen.io/zadvorsky/pen/xxwbBQV.
 * Illustrations by https://www.openpeeps.com/ (Pablo Stanley, CC0).
 * Rewritten without the GSAP dependency: plain requestAnimationFrame drives
 * the walk (linear x) and the step bob (yoyo y). Pauses offscreen via
 * IntersectionObserver and skips entirely under prefers-reduced-motion.
 */
export default function CrowdCanvas({ src = '/peeps/all-peeps.png', rows = 15, cols = 7, scale = 0.35 }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const randomRange = (min, max) => min + Math.random() * (max - min)
    const easeInQuad = (p) => p * p

    const stage = { width: 0, height: 0 }
    const peeps = []
    const img = new Image()
    let rafId = 0
    let running = true
    let loaded = false
    let last = 0

    const resetPeep = (peep) => {
      const direction = Math.random() > 0.5 ? 1 : -1
      // Cluster along the bottom edge; some peeps sit slightly below it for depth
      const offsetY = 30 - 80 * easeInQuad(Math.random())
      peep.anchorY = stage.height - peep.height + offsetY
      if (direction === 1) {
        peep.startX = -peep.width
        peep.endX = stage.width
      } else {
        peep.startX = stage.width + peep.width
        peep.endX = 0
      }
      peep.scaleX = direction
      peep.x = peep.startX
      peep.y = peep.anchorY
      peep.duration = randomRange(16, 40)
      peep.progress = 0
      peep.bobPhase = Math.random()
    }

    // Peeps shrink on short bands (mobile spacers) so they never fill it fully
    const effectiveScale = () => {
      const rectH = img.naturalHeight / cols
      return Math.min(scale, (stage.height * 0.55) / rectH)
    }

    const buildPeeps = () => {
      const rectW = img.naturalWidth / rows
      const rectH = img.naturalHeight / cols
      for (let i = 0; i < rows * cols; i++) {
        peeps.push({
          sx: (i % rows) * rectW,
          sy: ((i / rows) | 0) * rectH,
          sw: rectW,
          sh: rectH,
          width: rectW * scale,
          height: rectH * scale,
          x: 0, y: 0, anchorY: 0, scaleX: 1,
          startX: 0, endX: 0, duration: 10, progress: 0, bobPhase: 0,
        })
      }
    }

    const initCrowd = () => {
      peeps.forEach((p) => {
        resetPeep(p)
        p.progress = Math.random()
      })
    }

    const bobAmp = Math.max(3, 10 * scale)

    const tick = (now) => {
      rafId = requestAnimationFrame(tick)
      if (!running || !loaded) { last = now; return }
      const dt = Math.min(0.05, (now - last) / 1000 || 0)
      last = now

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.save()
      ctx.scale(devicePixelRatio, devicePixelRatio)

      peeps.sort((a, b) => a.anchorY - b.anchorY)
      for (const p of peeps) {
        p.progress += dt / p.duration
        if (p.progress >= 1) resetPeep(p)
        p.x = p.startX + (p.endX - p.startX) * p.progress
        // step bob: ping-pong every 0.4s (matches the slower stroll)
        const t = (now / 1000 + p.bobPhase) % 0.8
        const k = t < 0.4 ? t / 0.4 : (0.8 - t) / 0.4
        p.y = p.anchorY - bobAmp * k

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.scale(p.scaleX, 1)
        ctx.drawImage(img, p.sx, p.sy, p.sw, p.sh, 0, 0, p.width, p.height)
        ctx.restore()
      }
      ctx.restore()
    }

    const resize = () => {
      stage.width = canvas.clientWidth
      stage.height = canvas.clientHeight
      canvas.width = stage.width * devicePixelRatio
      canvas.height = stage.height * devicePixelRatio
      if (loaded) {
        const s = effectiveScale()
        peeps.forEach((p) => {
          p.width = p.sw * s
          p.height = p.sh * s
        })
        initCrowd()
      }
    }

    img.onload = () => {
      loaded = true
      buildPeeps()
      resize()
    }
    img.src = src

    resize()
    rafId = requestAnimationFrame(tick)

    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting
    })
    io.observe(canvas)

    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      io.disconnect()
      cancelAnimationFrame(rafId)
    }
  }, [src, rows, cols, scale])

  return <canvas ref={canvasRef} className="crowd-canvas" aria-hidden="true" />
}
