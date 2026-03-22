import { useState, useEffect, useCallback, useRef } from 'react'
import './LoadingScreen.css'

const TEXT = 'Gagan CM'
const MIN_DURATION = 3000

const LoadingScreen = ({ onComplete, progress = 0 }) => {
  const [transitioning, setTransitioning] = useState(false)
  const [charCount, setCharCount] = useState(0)
  const [displayProgress, setDisplayProgress] = useState(0)
  const startTime = useRef(Date.now())

  const handleComplete = useCallback(() => { onComplete() }, [onComplete])

  useEffect(() => {
    const target = Math.round(progress)
    if (displayProgress < target) {
      const t = setTimeout(() => setDisplayProgress(p => Math.min(p + 1, target)), 20)
      return () => clearTimeout(t)
    }
  }, [progress, displayProgress])

  useEffect(() => {
    const startTransition = () => {
      const elapsed = Date.now() - startTime.current
      const remaining = Math.max(0, MIN_DURATION - elapsed)
      setTimeout(() => {
        setDisplayProgress(100)
        setTimeout(() => {
          setTransitioning(true)
          handleComplete()
        }, 300)
      }, remaining)
    }

    if (document.readyState === 'complete') setTimeout(startTransition, 800)
    else window.addEventListener('load', () => setTimeout(startTransition, 800), { once: true })
  }, [handleComplete])

  useEffect(() => {
    if (charCount >= TEXT.length) return
    const delay = charCount === 0 ? 200 : 80
    const t = setTimeout(() => setCharCount(c => c + 1), delay)
    return () => clearTimeout(t)
  }, [charCount])

  return (
    <div className={`loading-screen ${transitioning ? 'transitioning' : ''}`}>
      <div className="loading-name">
        <span className="loading-name-visible">{TEXT.slice(0, charCount)}</span>
        <span className="loading-name-hidden">{TEXT.slice(charCount)}</span>
        {charCount < TEXT.length && <span className="loading-cursor">|</span>}
      </div>
      <div className="loading-progress-wrap">
        <div className="loading-progress-bar">
          <div className="loading-progress-fill" style={{ width: `${displayProgress}%` }} />
        </div>
        <span className="loading-progress-text">{displayProgress}%</span>
      </div>
    </div>
  )
}

export default LoadingScreen
