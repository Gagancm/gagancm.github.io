import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../../ThemeContext'
import './MessagePage.css'

/*
 * Anonymous message page. Sends via FormSubmit.co (no backend needed on
 * GitHub Pages): POST to their AJAX endpoint delivers an email to Gagan.
 * Name and email are optional, so visitors can write anonymously.
 */
const ENDPOINT = 'https://formsubmit.co/ajax/cm.g@northeastern.edu'

export default function MessagePage({ onBack }) {
  const navigate = useNavigate()
  const { theme, cycleTheme } = useTheme()
  const handleBack = onBack || (() => navigate('/'))
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [covering, setCovering] = useState(false)
  const pupilsRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  // Peek buddy's pupils track the cursor while it isn't covering its eyes
  useEffect(() => {
    if (covering) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const onMove = (e) => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const g = pupilsRef.current
        if (!g || !g.ownerSVGElement) return
        const rect = g.ownerSVGElement.getBoundingClientRect()
        const dx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2)))
        const dy = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2)))
        g.style.transform = `translate(${dx * 3}px, ${dy * 2.5}px)`
      })
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [covering])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!message.trim() || status === 'sending') return
    setStatus('sending')
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: name.trim() || 'Anonymous',
          email: email.trim() || 'no-reply@anonymous.visitor',
          message: message.trim(),
          _subject: 'New message from gagancm.github.io',
          _template: 'table',
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && String(data.success) !== 'false') {
        setStatus('sent')
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <section className="msgpage" aria-label="Send a message">
      <div className="msgpage__inner">
        <div className="msgpage__topbar">
          <button type="button" className="msgpage__back" onClick={handleBack}>
            <span>← Back</span>
          </button>
          <button
            type="button"
            className="msgpage__back msgpage__theme"
            onClick={cycleTheme}
            aria-label="Switch color theme"
          >
            <span>✦ {theme}</span>
          </button>
        </div>

        <span className="msgpage__eyebrow">✦ No sign-in. Anonymous is fine.</span>
        <h1 className="msgpage__title">Send a<br />Message</h1>
        <p className="msgpage__desc">
          Job offer, project idea, feedback, or just saying hi. Leave the name and
          email empty if you'd rather stay anonymous.
        </p>

        {status === 'sent' ? (
          <div className="msgpage__done">
            <span className="msgpage__done-star">✦</span>
            <h2 className="msgpage__done-title">Message sent</h2>
            <p className="msgpage__done-text">
              Thanks for writing. Gagan reads everything.
              {email.trim() ? ' He will reply to your email.' : ''}
            </p>
            <button type="button" className="msgpage__submit" onClick={handleBack}>
              <span>Back to contact</span>
            </button>
          </div>
        ) : (
          <form className="msgpage__form" onSubmit={handleSubmit}>
            <div className="msgpage__row">
              <label className="msgpage__field">
                <span className="msgpage__label">Name (optional)</span>
                <input
                  type="text"
                  className="msgpage__input"
                  placeholder="Anonymous"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                />
              </label>
              <label className="msgpage__field">
                <span className="msgpage__label">Email (optional, for a reply)</span>
                <input
                  type="email"
                  className="msgpage__input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={120}
                />
              </label>
            </div>
            <label className="msgpage__field msgpage__field--message">
              <span className="msgpage__label">Message</span>
              <div className={`msgpage__ta-wrap ${covering ? 'msgpage__ta-wrap--covering' : ''}`}>
                {/* Anonymous buddy peeking over the message box; covers its
                    eyes while you type so your secrets stay secret */}
                <div className="msgpage__peek" aria-hidden="true">
                  <svg className="msgpage__peek-svg" viewBox="0 0 120 84" width="96" height="67">
                    <path d="M12 84 C12 30 32 14 60 14 C88 14 108 30 108 84 Z" fill="currentColor" />
                    <text x="60" y="33" textAnchor="middle" fontSize="13" fill="var(--color-red)">✦</text>
                    <g className="msgpage__peek-eyes">
                      <circle cx="44" cy="52" r="8" fill="var(--color-bg)" />
                      <circle cx="76" cy="52" r="8" fill="var(--color-bg)" />
                      <g ref={pupilsRef} className="msgpage__peek-pupils" fill="currentColor">
                        <circle cx="44" cy="52" r="3.4" />
                        <circle cx="76" cy="52" r="3.4" />
                      </g>
                    </g>
                    <g className="msgpage__peek-hand msgpage__peek-hand--l" fill="currentColor" stroke="var(--color-bg)" strokeWidth="1.6">
                      <rect x="22" y="68" width="6" height="16" rx="3" />
                      <rect x="30" y="66" width="6" height="18" rx="3" />
                      <rect x="38" y="68" width="6" height="16" rx="3" />
                    </g>
                    <g className="msgpage__peek-hand msgpage__peek-hand--r" fill="currentColor" stroke="var(--color-bg)" strokeWidth="1.6">
                      <rect x="76" y="68" width="6" height="16" rx="3" />
                      <rect x="84" y="66" width="6" height="18" rx="3" />
                      <rect x="92" y="68" width="6" height="16" rx="3" />
                    </g>
                  </svg>
                </div>
                <span className="msgpage__peek-chip">Not reading. Promise.</span>
                <textarea
                  className="msgpage__input msgpage__textarea"
                  placeholder="Write anything..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onFocus={() => setCovering(true)}
                  onBlur={() => setCovering(false)}
                  required
                  rows={7}
                  maxLength={4000}
                />
              </div>
            </label>

            {status === 'error' && (
              <p className="msgpage__error">
                Could not send right now. Email cm.g@northeastern.edu instead, or try again.
              </p>
            )}

            <button type="submit" className="msgpage__submit" disabled={status === 'sending' || !message.trim()}>
              <span>{status === 'sending' ? 'Sending...' : 'Send message'}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
