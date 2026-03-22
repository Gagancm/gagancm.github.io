import { useEffect, useRef, useState } from 'react'
import './Contact.css'

export default function Contact() {
  const sectionRef = useRef(null)
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    if (!sectionRef.current) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true)
          obs.disconnect()
        }
      },
      { threshold: 0.15 }
    )
    obs.observe(sectionRef.current)
    return () => obs.disconnect()
  }, [])

  const r = revealed ? 'contact__revealed' : ''

  return (
    <section className="contact" id="contact" aria-label="Contact" ref={sectionRef}>
      <div className="contact__header">
        <span className={`contact__label contact__wipe-lr contact__delay-0 ${r}`}>✦ GET IN TOUCH</span>
        <h2 className={`contact__title contact__wipe-lr contact__delay-1 ${r}`}>Let's Work<br />Together</h2>
      </div>

      <div className={`contact__body contact__wipe-bt contact__delay-2 ${r}`}>
        {/* Left column — links */}
        <div className="contact__col contact__col--left">
          <div className="contact__item">
            <span className="contact__item-num">01</span>
            <a href="mailto:cm.g@northeastern.edu" className="contact__item-link">
              <span className="contact__item-label">EMAIL</span>
              <span className="contact__item-value">cm.g@northeastern.edu</span>
            </a>
            <div className="contact__item-line" />
          </div>

          <div className="contact__item">
            <span className="contact__item-num">02</span>
            <a href="https://linkedin.com/in/gagancm" target="_blank" rel="noreferrer" className="contact__item-link">
              <span className="contact__item-label">LINKEDIN</span>
              <span className="contact__item-value">linkedin.com/in/gagancm</span>
            </a>
            <div className="contact__item-line" />
          </div>

          <div className="contact__item">
            <span className="contact__item-num">03</span>
            <a href="https://github.com/Gagancm" target="_blank" rel="noreferrer" className="contact__item-link">
              <span className="contact__item-label">GITHUB</span>
              <span className="contact__item-value">github.com/Gagancm</span>
            </a>
            <div className="contact__item-line" />
          </div>

          <div className="contact__item">
            <span className="contact__item-num">04</span>
            <a href="https://overgeared.me" target="_blank" rel="noreferrer" className="contact__item-link">
              <span className="contact__item-label">BLOG</span>
              <span className="contact__item-value">overgeared.me</span>
            </a>
            <div className="contact__item-line" />
          </div>
        </div>

        {/* Right column — availability status box */}
        <div className="contact__col contact__col--right">
          <div className="contact__status-box">
            <div className="contact__status-dot" />
            <span className="contact__status-label">AVAILABLE FOR WORK</span>
            <p className="contact__status-desc">
              Open to full-time roles, freelance projects,<br />
              and collaborations in design & engineering.
            </p>
            <a href="mailto:cm.g@northeastern.edu" className="contact__cta">
              <span>SEND A MESSAGE</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </a>
          </div>
          <div className="contact__footer-label">Gagan CM &nbsp;✦&nbsp; Boston, MA</div>
        </div>
      </div>
    </section>
  )
}
