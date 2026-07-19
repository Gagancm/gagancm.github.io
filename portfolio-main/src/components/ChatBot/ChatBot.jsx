import { useState, useRef, useEffect, useCallback } from 'react'
import { getBotReply, typingDelayFor } from '../../lib/chatBrain'
import './ChatBot.css'

const GREETINGS = [
  "Hey! I'm Gagan's digital twin, trained on his resume and project history. Ask me about his skills, experience, projects, or hackathon wins.",
  "Hi! I know Gagan's work inside out: skills, experience, projects, awards. Ask away, or use the quick buttons below.",
]

const QUICK_ACTIONS = [
  { label: 'Email me', type: 'email' },
  { label: 'LinkedIn', type: 'link', href: 'https://linkedin.com/in/gagancm' },
  { label: 'GitHub', type: 'link', href: 'https://github.com/Gagancm' },
  { label: 'See projects', type: 'projects' },
]

export default function ChatPanel({ open, onClose, btnRef }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [expanded, setExpanded] = useState(() => {
    try { return localStorage.getItem('portfolio-chat-expanded') === '1' } catch { return false }
  })

  const toggleExpanded = () => {
    setExpanded(prev => {
      const next = !prev
      try { localStorage.setItem('portfolio-chat-expanded', next ? '1' : '0') } catch { /* storage unavailable */ }
      return next
    })
  }
  const panelRef = useRef(null)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const hasGreeted = useRef(false)
  const rafRef = useRef(null)

  // Track panel position every frame while open, writing straight to the DOM
  // (no React re-render per frame; styles only touched when values change).
  // Mobile: pins panel above the keyboard using visualViewport.
  // Desktop: anchors panel above the CHAT button.
  const updatePos = useCallback(() => {
    const panel = panelRef.current
    if (!btnRef?.current || !panel) return
    const vv = window.visualViewport
    const viewH  = vv?.height    ?? window.innerHeight
    const viewTop = vv?.offsetTop ?? 0
    const isMobile = window.innerWidth < 768

    let bottom, left
    if (isMobile) {
      // Keyboard height = gap between innerHeight and the visible viewport
      const keyboardH = window.innerHeight - viewH - viewTop
      bottom = Math.max(0, keyboardH)
      left = 8
    } else {
      const rect = btnRef.current.getBoundingClientRect()
      const offsetY = window.innerHeight - viewH
      bottom = window.innerHeight - rect.top - offsetY
      left = rect.left
    }

    const b = `${bottom}px`
    const l = `${left}px`
    if (panel.style.bottom !== b) panel.style.bottom = b
    if (panel.style.left !== l) panel.style.left = l
    rafRef.current = requestAnimationFrame(updatePos)
  }, [btnRef])

  useEffect(() => {
    if (open) {
      updatePos()
      return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
    }
  }, [open, updatePos])

  useEffect(() => {
    if (open && !hasGreeted.current) {
      hasGreeted.current = true
      const greeting = GREETINGS[Math.floor(Math.random() * GREETINGS.length)]
      setMessages([{ role: 'bot', text: greeting }])
    }
  }, [open])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 400)
  }, [open])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const handleSend = () => {
    const text = input.trim()
    if (!text) return
    setMessages(prev => [...prev, { role: 'user', text }])
    setInput('')
    setTyping(true)

    const reply = getBotReply(text)
    setTimeout(() => {
      setTyping(false)
      setMessages(prev => [...prev, { role: 'bot', text: reply }])
    }, typingDelayFor(reply))
  }

  const handleQuickAction = (action) => {
    if (action.type === 'email') {
      window.location.href = 'mailto:cm.g@northeastern.edu'
    } else if (action.type === 'link') {
      window.open(action.href, '_blank', 'noopener')
    } else if (action.type === 'projects') {
      onClose()
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className={`chatbot-panel ${open ? 'chatbot-panel--open' : ''} ${expanded ? 'chatbot-panel--expanded' : ''}`} ref={panelRef}>
      <div className="chatbot">
        <div className="chatbot__header">
          <div className="chatbot__header-left">
            <span className="chatbot__header-dot" />
            <span className="chatbot__header-title">GAGAN'S TWIN</span>
          </div>
          <div className="chatbot__header-actions">
            <button className="chatbot__expand" onClick={toggleExpanded} aria-label={expanded ? 'Shrink chat' : 'Expand chat'} title={expanded ? 'Shrink' : 'Expand'}>
              {expanded ? (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M6 1v5H1M8 13V8h5M1 1l5 5M13 13L8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M9 1h4v4M5 13H1V9M13 1L8 6M1 13l5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
            <button className="chatbot__close" onClick={onClose} aria-label="Close chat">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
        </div>

        <div className="chatbot__messages">
          {messages.map((msg, i) => (
            <div key={i} className={`chatbot__msg chatbot__msg--${msg.role}`}>
              {msg.role === 'bot' && <span className="chatbot__msg-avatar">G</span>}
              <div className="chatbot__msg-bubble">{msg.text}</div>
            </div>
          ))}
          {typing && (
            <div className="chatbot__msg chatbot__msg--bot">
              <span className="chatbot__msg-avatar">G</span>
              <div className="chatbot__msg-bubble chatbot__typing">
                <span /><span /><span />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chatbot__quick">
          {QUICK_ACTIONS.map((a) => (
            <button key={a.label} type="button" className="chatbot__quick-btn" onClick={() => handleQuickAction(a)}>
              {a.label}
            </button>
          ))}
        </div>

        <div className="chatbot__input-wrap">
          <input
            ref={inputRef}
            className="chatbot__input"
            type="text"
            placeholder="Ask me anything..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button className="chatbot__send" onClick={handleSend} disabled={!input.trim()}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M1 8h12M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
