import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import LogStream from '../components/LogStream'

const API = 'http://localhost:8000'

const INITIAL_MSG = {
  role: 'bot',
  text: "Hi, I'm CareBot 🌿 — your AI wellness companion. How are you feeling today? You can talk to me about anything on your mind.",
  utility: null,
}

const QUICK_REPLIES = [
  "I'm feeling anxious",
  "I had a good day!",
  "I can't sleep lately",
  "I feel really low",
  "Just checking in",
]

export default function Chat({ riskScore }) {
  const [messages, setMessages]         = useState([INITIAL_MSG])
  const [input, setInput]               = useState('')
  const [streaming, setStreaming]       = useState(false)
  const [streamUrl, setStreamUrl]       = useState(null)
  const [utilityScore, setUtilityScore] = useState(5)
  const [pendingMsg, setPendingMsg]     = useState(null)
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = (msgText) => {
    const text = (msgText || input).trim()
    if (!text || streaming) return
    setInput('')
    setMessages(m => [...m, { role: 'user', text }])
    setPendingMsg(text)

    const url = `${API}/stream/chat?message=${encodeURIComponent(text)}&risk_score=${riskScore ?? 3}`
    setStreamUrl(url)
    setStreaming(true)
  }

  const handleDone = (data) => {
    setStreaming(false)
    if (!data) return
    setMessages(m => [...m, { role: 'bot', text: data.response, utility: data.utility_score, action: data.action }])
    setUtilityScore(data.utility_score ?? utilityScore)
  }

  const onKey = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }

  return (
    <div>
      <div className="section-header">
        <h1>AI Wellness Chat</h1>
        <p>CareBot is a Utility-Based Agent — watch the real chatbot.py code pick its action live.</p>
      </div>

      <div className="two-col" style={{ alignItems: 'start' }}>
        {/* ── Chat Window ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {/* Mood Utility Bar */}
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg-soft)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--mid)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Mood Utility</span>
              <div style={{ flex: 1, background: 'var(--border)', borderRadius: 100, height: 6 }}>
                <motion.div animate={{ width: `${utilityScore * 10}%` }} transition={{ duration: 0.6 }}
                  style={{ height: '100%', background: 'linear-gradient(90deg, var(--red), #e05c5c)', borderRadius: 100 }} />
              </div>
              <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--red)', minWidth: 36 }}>{utilityScore}/10</span>
            </div>

            {/* Messages */}
            <div className="chat-area" id="chat-messages">
              <AnimatePresence>
                {messages.map((msg, i) => (
                  <motion.div key={i} className={`bubble-wrap ${msg.role}`}
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.25 }}
                  >
                    <div className="bubble-label">
                      {msg.role === 'user' ? 'You' : '🌿 CareBot'}
                      {msg.utility != null && <span style={{ marginLeft: 8, color: 'var(--red)', fontSize: '0.7rem' }}>utility: {msg.utility}</span>}
                    </div>
                    <div className={`bubble ${msg.role}`}>
                      {msg.text}
                      {msg.action && <div style={{ marginTop: 8, fontSize: '0.75rem', opacity: 0.75, fontStyle: 'italic' }}>Action: {msg.action}</div>}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {streaming && (
                <div className="bubble-wrap bot">
                  <div className="bubble-label">🌿 CareBot</div>
                  <div className="bubble bot" style={{ padding: '14px 18px' }}>
                    <div className="dot-loader"><span /><span /><span /></div>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Quick Replies */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {QUICK_REPLIES.map((r, i) => (
                <button key={i} onClick={() => send(r)} style={{
                  background: 'var(--bg-soft)', border: '1px solid var(--border)', borderRadius: 100,
                  padding: '5px 12px', fontSize: '0.78rem', cursor: 'pointer', color: 'var(--mid)', transition: 'var(--transition)',
                }}
                onMouseEnter={e => { e.target.style.background = 'var(--red-pale)'; e.target.style.color = 'var(--red)'; e.target.style.borderColor = 'var(--red)' }}
                onMouseLeave={e => { e.target.style.background = 'var(--bg-soft)'; e.target.style.color = 'var(--mid)'; e.target.style.borderColor = 'var(--border)' }}
                >{r}</button>
              ))}
            </div>

            {/* Input */}
            <div className="chat-input-row" style={{ padding: '0 16px 16px' }}>
              <input id="chat-input" className="input-base" placeholder="Type your message…"
                value={input} onChange={e => setInput(e.target.value)} onKeyDown={onKey} />
              <button id="chat-send-btn" className="btn-primary" onClick={() => send()}
                disabled={streaming || !input.trim()} style={{ padding: '12px 20px', whiteSpace: 'nowrap' }}>
                Send ↑
              </button>
            </div>
          </div>
        </div>

        {/* ── Side: Real log stream + PEAS ── */}
        <div>
          {/* Real backend log stream */}
          <LogStream
            url={streamUrl}
            active={streaming}
            onDone={handleDone}
            moduleName="chatbot.py"
          />

          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-title">🤖 PEAS Description</div>
            <div className="card-subtitle">CareBot as a Utility-Based Agent (Unit 3)</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { letter: 'P', label: 'Performance', desc: 'Maximize "Mood Utility" score (0–10). Higher = better emotional state.' },
                { letter: 'E', label: 'Environment', desc: 'Partially Observable — only user text visible, not full mental state.' },
                { letter: 'A', label: 'Actuators',   desc: 'Text responses, crisis escalation, therapist booking suggestions.' },
                { letter: 'S', label: 'Sensors',     desc: 'User text input; current Risk Score from Risk Engine (Unit 1).' },
              ].map(item => (
                <div key={item.letter} style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--red)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', flexShrink: 0 }}>{item.letter}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: 2 }}>{item.label}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--mid)' }}>{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="info-box">
            <strong>Utility Function:</strong><br />
            <code style={{ fontSize: '0.85rem', color: 'var(--red)', fontFamily: 'monospace' }}>U = comfort × 0.4 + insight × 0.3 + action × 0.3</code><br /><br />
            Actions ranked: <em>Crisis escalation</em> {'>'} <em>Therapy suggestion</em> {'>'} <em>Coping tip</em> {'>'} <em>Empathetic response</em>
          </div>
        </div>
      </div>
    </div>
  )
}
