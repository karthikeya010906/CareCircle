import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import RiskBadge from '../components/RiskBadge'
import LogStream from '../components/LogStream'

const API = 'http://localhost:8000'

const MOOD_PROMPTS = [
  "I've been feeling overwhelmed with work lately...",
  "Today was actually a good day. I felt calm.",
  "I can't stop worrying. Everything feels hopeless.",
  "I had a panic attack this morning and I'm scared.",
]

export default function MoodJournal({ riskScore, setRiskScore }) {
  const [text, setText]       = useState('')
  const [streaming, setStreaming] = useState(false)
  const [streamUrl, setStreamUrl] = useState(null)
  const [result, setResult]   = useState(null)
  const [history, setHistory] = useState([])

  const analyze = () => {
    if (!text.trim()) return
    setResult(null)
    // Build SSE URL with text as query param
    const url = `${API}/stream/analyze?text=${encodeURIComponent(text)}`
    setStreamUrl(url)
    setStreaming(true)
  }

  const handleDone = (data) => {
    // SSE stream finished — data is the real backend result
    setResult(data)
    setRiskScore(data.risk_score)
    setHistory(h => [{
      text: text.slice(0, 60) + (text.length > 60 ? '…' : ''),
      ...data,
      ts: new Date().toLocaleTimeString(),
    }, ...h.slice(0, 4)])
    setStreaming(false)
  }

  return (
    <div>
      <div className="section-header">
        <h1>Daily Mood Journal</h1>
        <p>Write freely — watch the real backend process your text line by line.</p>
      </div>

      <div className="two-col" style={{ alignItems: 'start' }}>
        {/* ── Left: Input ── */}
        <div>
          <div className="card">
            <div className="card-title">How are you feeling today?</div>
            <div className="card-subtitle">Your entries are private and confidential.</div>

            <div style={{ marginBottom: 14 }}>
              <span className="label">Quick prompts</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {MOOD_PROMPTS.map((p, i) => (
                  <button key={i} onClick={() => setText(p)} style={{
                    background: 'var(--bg-soft)', border: '1px solid var(--border)',
                    borderRadius: 100, padding: '5px 12px', fontSize: '0.78rem',
                    cursor: 'pointer', color: 'var(--mid)', transition: 'var(--transition)',
                  }}
                  onMouseEnter={e => e.target.style.borderColor = 'var(--red)'}
                  onMouseLeave={e => e.target.style.borderColor = 'var(--border)'}
                  >
                    {p.slice(0, 30)}…
                  </button>
                ))}
              </div>
            </div>

            <textarea
              id="mood-journal-input"
              className="input-base"
              placeholder="Start writing... There's no wrong way to begin."
              value={text}
              onChange={e => setText(e.target.value)}
              style={{ minHeight: 160, marginBottom: 16 }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--mid)' }}>{text.length} characters</span>
              <button
                id="analyze-mood-btn"
                className="btn-primary"
                onClick={analyze}
                disabled={streaming || !text.trim()}
                style={{ display: 'flex', alignItems: 'center', gap: 8 }}
              >
                {streaming ? <><span className="spinner" /> Running…</> : '🔬 Analyze Mood'}
              </button>
            </div>
          </div>

          <div className="info-box" style={{ marginTop: 16 }}>
            <strong>🤖 AI Concept — Unit 1:</strong><br />
            The Risk Engine models CareCircle's environment as <strong>Partially Observable</strong> and <strong>Stochastic</strong>.
            Text input is the "sensor". Sentiment keywords are weighted to produce a numerical <strong>Mental Health State</strong> (0–10 scale).
            This score drives both the chatbot utility function and the A* heuristic h(n) for therapist matching.
          </div>
        </div>

        {/* ── Right: Log stream + result ── */}
        <div>
          {/* Real backend log stream */}
          <LogStream
            url={streamUrl}
            active={streaming}
            onDone={handleDone}
            moduleName="risk_engine.py"
          />

          {/* Result card — appears after stream finishes */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <div className="card" style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                    <div>
                      <div className="card-title">Analysis Result</div>
                      <div className="card-subtitle">Risk Engine output</div>
                    </div>
                    <RiskBadge score={result.risk_score} />
                  </div>

                  <div style={{ marginBottom: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span className="label" style={{ marginBottom: 0 }}>Risk Score</span>
                      <span style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--red)' }}>{result.risk_score}/10</span>
                    </div>
                    <div className="fscore-bar" style={{ height: 10 }}>
                      <motion.div
                        className="fscore-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${result.risk_score * 10}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                      />
                    </div>
                    <div className="fscore-label"><span>Safe</span><span>Critical</span></div>
                  </div>

                  <div style={{ marginBottom: 16 }}>
                    <span className="label">Sentiment</span>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {['Positive', 'Neutral', 'Negative'].map(s => (
                        <span key={s} style={{
                          padding: '4px 14px', borderRadius: 100, fontSize: '0.8rem', fontWeight: 600,
                          background: s === result.sentiment_label ? 'var(--red)' : 'var(--bg-soft)',
                          color: s === result.sentiment_label ? 'white' : 'var(--mid)',
                          border: '1px solid var(--border)',
                        }}>{s}</span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="label">Recommendations</span>
                    {result.recommendations?.map((r, i) => (
                      <motion.div key={i}
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * i }}
                        style={{ display: 'flex', gap: 10, marginBottom: 8, fontSize: '0.87rem', color: 'var(--mid)' }}
                      >
                        <span style={{ color: 'var(--red)', fontWeight: 700 }}>→</span>{r}
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {!result && !streaming && (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card" style={{ textAlign: 'center', padding: 40 }}>
                <div style={{ fontSize: '3rem', marginBottom: 12 }}>📝</div>
                <div style={{ color: 'var(--mid)', fontSize: '0.9rem' }}>
                  Write your journal entry and click <strong>Analyze Mood</strong> to see the real backend processing each line of code — live.
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* History */}
          {history.length > 0 && (
            <div className="card" style={{ marginTop: 16 }}>
              <div className="card-title">Recent Entries</div>
              <div className="card-subtitle">Last 5 analyses</div>
              {history.map((h, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < history.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div>
                    <div style={{ fontSize: '0.83rem', color: 'var(--charcoal)', fontWeight: 500 }}>{h.text}</div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--mid)' }}>{h.ts}</div>
                  </div>
                  <RiskBadge score={h.risk_score} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
