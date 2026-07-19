import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Contact.css'

const LINKS = [
  { num: '01', label: 'Email', value: 'cm.g@northeastern.edu', href: 'mailto:cm.g@northeastern.edu' },
  { num: '02', label: 'LinkedIn', value: 'linkedin.com/in/gagancm', href: 'https://linkedin.com/in/gagancm' },
  { num: '03', label: 'GitHub', value: 'github.com/Gagancm', href: 'https://github.com/Gagancm' },
  { num: '04', label: 'Behance', value: 'behance.net/gagancm', href: 'https://behance.net/gagancm' },
  { num: '05', label: 'Blog', value: 'overgeared.me/blog', href: 'https://overgeared.me/blog' },
]

export default function Contact() {
  const sectionRef = useRef(null)
  const navigate = useNavigate()
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    if (!sectionRef.current) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setRevealed(true)
      },
      { rootMargin: '0px 0px -20% 0px', threshold: 0 }
    )
    obs.observe(sectionRef.current)
    return () => obs.disconnect()
  }, [])

  const r = revealed ? 'contact__revealed' : ''

  return (
    <section className="contact" id="contact" aria-label="Contact" ref={sectionRef}>
      <div className={`contact__face contact__wipe-lr contact__delay-face ${r}`} aria-hidden="true">
        <img src="/faces/broken face bottom.webp" alt="" className="contact__face-img" decoding="async" />
        <img src="/faces/broken face top.webp" alt="" className="contact__face-img contact__piece contact__piece--top" decoding="async" />
        <img src="/faces/left piece.webp" alt="" className="contact__face-img contact__piece contact__piece--left" decoding="async" />
        <img src="/faces/right piece 1.webp" alt="" className="contact__face-img contact__piece contact__piece--right1" decoding="async" />
        <img src="/faces/right piece 2.webp" alt="" className="contact__face-img contact__piece contact__piece--right2" decoding="async" />
      </div>
      <div className="contact__layout">
        {/* Left side — big CTA */}
        <div className="contact__left">
          <span className={`contact__eyebrow contact__wipe-lr contact__delay-0 ${r}`}>
            ✦ Get In Touch
          </span>
          <h2 className={`contact__title contact__wipe-lr contact__delay-1 ${r}`}>
            Let's Work<br />Together
          </h2>
          <div className={`contact__status contact__wipe-lr contact__delay-2 ${r}`}>
            <div className="contact__status-dot" />
            <span className="contact__status-text">Available for work</span>
          </div>
          <p className={`contact__desc contact__wipe-lr contact__delay-3 ${r}`}>
            Open to full-time roles, freelance projects, and collaborations in design & engineering.
          </p>
          <button
            type="button"
            className={`contact__cta contact__wipe-lr contact__delay-4 ${r}`}
            onClick={() => navigate('/message')}
          >
            <span>Send a message</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        {/* Right side — links */}
        <div className="contact__right">
          <div className="contact__links">
            {LINKS.map((link, i) => (
              <a
                key={link.num}
                href={link.href}
                target={link.href.startsWith('mailto') ? undefined : '_blank'}
                rel="noreferrer"
                className={`contact__link contact__wipe-lr contact__delay-link-${i} ${r}`}
              >
                <span className="contact__link-num">{link.num}</span>
                <div className="contact__link-info">
                  <span className="contact__link-label">{link.label}</span>
                  <span className="contact__link-value">{link.value}</span>
                </div>
                <span className="contact__link-arrow">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Footer bar */}
      <div className={`contact__footer contact__wipe-lr contact__delay-5 ${r}`}>
        <span className="contact__footer-text">© {new Date().getFullYear()} Gagan CM</span>
        <span className="contact__footer-text">Boston, MA</span>
        <span className="contact__footer-text">Built with React + Vite</span>
      </div>
    </section>
  )
}
