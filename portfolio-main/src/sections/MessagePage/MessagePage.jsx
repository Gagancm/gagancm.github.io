import { useState, useEffect } from 'react'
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

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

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
            <label className="msgpage__field">
              <span className="msgpage__label">Message</span>
              <textarea
                className="msgpage__input msgpage__textarea"
                placeholder="Write anything..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={7}
                maxLength={4000}
              />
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
