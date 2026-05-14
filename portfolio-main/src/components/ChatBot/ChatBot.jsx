import { useState, useRef, useEffect, useCallback } from 'react'
import './ChatBot.css'

const GREETINGS = [
  "Hey! I'm Gagan's digital twin. Ask me anything about his work, skills, or experience.",
  "Hi there! I know everything about Gagan. What would you like to know?",
  "Welcome! I'm here to tell you all about Gagan. Fire away!",
]

export default function ChatPanel({ open, onClose, btnRef }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [pos, setPos] = useState(null)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const hasGreeted = useRef(false)
  const rafRef = useRef(null)

  // Track panel position every frame while open.
  // Mobile: pins panel above the keyboard using visualViewport.
  // Desktop: anchors panel above the CHAT button.
  const updatePos = useCallback(() => {
    if (!btnRef?.current) return
    const vv = window.visualViewport
    const viewH  = vv?.height    ?? window.innerHeight
    const viewTop = vv?.offsetTop ?? 0
    const isMobile = window.innerWidth < 768

    if (isMobile) {
      // Keyboard height = gap between innerHeight and the visible viewport
      const keyboardH = window.innerHeight - viewH - viewTop
      setPos({ bottom: Math.max(0, keyboardH), left: 8 })
    } else {
      const rect = btnRef.current.getBoundingClientRect()
      const offsetY = window.innerHeight - viewH
      setPos({ bottom: window.innerHeight - rect.top - offsetY, left: rect.left })
    }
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

    setTimeout(() => {
      setTyping(false)
      setMessages(prev => [...prev, {
        role: 'bot',
        text: "I'm still being trained on Gagan's data. Check back soon!"
      }])
    }, 1200)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const style = pos ? { bottom: `${pos.bottom}px`, left: `${pos.left}px` } : undefined

  return (
    <div className={`chatbot-panel ${open ? 'chatbot-panel--open' : ''}`} style={style}>
      <div className="chatbot">
        <div className="chatbot__header">
          <div className="chatbot__header-left">
            <span className="chatbot__header-dot" />
            <span className="chatbot__header-title">GAGAN'S TWIN</span>
          </div>
          <button className="chatbot__close" onClick={onClose} aria-label="Close chat">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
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
