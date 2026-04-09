import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import LogStream from '../components/LogStream'

const API = 'http://localhost:8000'

const THERAPISTS_LOCAL = [
  { id: 1, name: 'Dr. Priya Sharma',  emoji: '👩‍⚕️', specialty: 'Anxiety & Depression',     price: 1200, distance: 2.1, accepts: [0,8],  rating: 4.9, exp: '12 yrs', available: true },
  { id: 2, name: 'Dr. Arjun Mehta',   emoji: '👨‍⚕️', specialty: 'Trauma & PTSD',            price:  900, distance: 4.5, accepts: [0,6],  rating: 4.7, exp: '8 yrs',  available: true },
  { id: 3, name: 'Dr. Kavitha Nair',  emoji: '👩‍⚕️', specialty: 'Grief & Loss',              price:  800, distance: 1.2, accepts: [0,10], rating: 4.8, exp: '15 yrs', available: true },
  { id: 4, name: 'Dr. Sameer Kapoor', emoji: '👨‍⚕️', specialty: 'CBT & Mood Disorders',     price: 1500, distance: 6.0, accepts: [0,8],  rating: 4.6, exp: '10 yrs', available: false },
  { id: 5, name: 'Dr. Lakshmi Rao',   emoji: '👩‍⚕️', specialty: 'Addiction & Recovery',     price: 1100, distance: 3.3, accepts: [0,7],  rating: 4.5, exp: '9 yrs',  available: true },
  { id: 6, name: 'Dr. Rohan Das',     emoji: '👨‍⚕️', specialty: 'Adolescent Mental Health', price:  700, distance: 0.8, accepts: [0,10], rating: 4.8, exp: '6 yrs',  available: true },
  { id: 7, name: 'Dr. Meena Patel',   emoji: '👩‍⚕️', specialty: 'Relationship & Couples',   price: 1300, distance: 5.2, accepts: [0,5],  rating: 4.4, exp: '11 yrs', available: true },
  { id: 8, name: 'Dr. Vikram Singh',  emoji: '👨‍⚕️', specialty: 'OCD & Phobias',            price:  950, distance: 2.9, accepts: [0,9],  rating: 4.7, exp: '13 yrs', available: true },
]

const SPECIALTIES = ['Any','Anxiety & Depression','Trauma & PTSD','Grief & Loss','CBT & Mood Disorders','Addiction & Recovery','Adolescent Mental Health','Relationship & Couples','OCD & Phobias']

export default function TherapistMatch({ riskScore }) {
  const [results, setResults]     = useState(null)
  const [streaming, setStreaming] = useState(false)
  const [streamUrl, setStreamUrl] = useState(null)
  const [maxPrice, setMaxPrice]   = useState(2000)
  const [specialty, setSpecialty] = useState('Any')
  const [selected, setSelected]   = useState(null)
  const [showGraph, setShowGraph] = useState(false)

  const score = riskScore ?? 5

  const runMatch = () => {
    setResults(null)
    const params = new URLSearchParams({
      risk_score: score,
      max_price: maxPrice,
      specialty: specialty === 'Any' ? '' : specialty,
    })
    setStreamUrl(`${API}/stream/match?${params}`)
    setStreaming(true)
  }

  const handleDone = (data) => {
    setStreaming(false)
    if (data?.therapists) setResults(data.therapists)
  }

  const best = results?.[0]

  return (
    <div>
      <div className="section-header">
        <h1>Therapist Match</h1>
        <p>A* Search — watch the real astar_matcher.py compute g(n), h(n), f(n) for each therapist, live.</p>
      </div>

      <div className="two-col" style={{ alignItems: 'start' }}>
        {/* ── Controls ── */}
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-title">Search Parameters</div>
            <div className="card-subtitle">Adjust to refine the A* graph search</div>

            <div style={{ marginBottom: 16 }}>
              <span className="label">Current Risk Score (h-heuristic input)</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input type="range" min={0} max={10} value={score} readOnly style={{ flex: 1, accentColor: 'var(--red)' }} />
                <span style={{ fontWeight: 700, color: 'var(--red)', minWidth: 24 }}>{score}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--mid)', marginTop: 4 }}>← Pulled from your Mood Journal analysis</div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <span className="label">Max Budget ₹/session (g-cost filter)</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input type="range" min={500} max={2000} step={100} value={maxPrice} onChange={e => setMaxPrice(+e.target.value)} style={{ flex: 1, accentColor: 'var(--red)' }} />
                <span style={{ fontWeight: 700, color: 'var(--red)', minWidth: 56 }}>₹{maxPrice}</span>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <span className="label">Specialty Filter</span>
              <select id="specialty-select" className="input-base" value={specialty} onChange={e => setSpecialty(e.target.value)}>
                {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>

            <button id="run-match-btn" className="btn-primary"
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              onClick={runMatch} disabled={streaming}>
              {streaming ? <><span className="spinner" /> Running A* Search…</> : '🔍 Find Best Match'}
            </button>
          </div>

          <div className="info-box">
            <strong>🤖 AI Concept — A* Algorithm (Unit 2):</strong><br />
            Therapists form a weighted <strong>graph</strong>. The algorithm finds the path minimising:<br /><br />
            <code style={{ fontFamily: 'monospace', fontSize: '0.9rem', color: 'var(--red)' }}>f(n) = g(n) + h(n)</code><br /><br />
            <strong>g(n)</strong> = normalised cost (60% price + 40% distance)<br />
            <strong>h(n)</strong> = specialty-risk mismatch heuristic<br /><br />
            BFS is also used to find the nearest physical <strong>Safe Zone</strong> on a city graph.
          </div>

          <button className="btn-secondary" style={{ marginTop: 12, width: '100%' }} onClick={() => setShowGraph(!showGraph)}>
            {showGraph ? 'Hide' : 'View'} A* Graph Diagram
          </button>
          <AnimatePresence>
            {showGraph && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
                <div className="card" style={{ marginTop: 10, fontFamily: 'monospace', fontSize: '0.78rem', lineHeight: 2 }}>
                  <div style={{ marginBottom: 8, fontFamily: 'Inter', fontWeight: 600, color: 'var(--red)' }}>A* Node Expansion (risk={score})</div>
                  <div>START [User, risk={score}]</div>
                  {(results || THERAPISTS_LOCAL.filter(t => t.available)).slice(0, 4).map((t, i) => (
                    <div key={t.id} style={{ marginLeft: i * 12 + 'px', color: i === 0 ? 'var(--red)' : 'var(--charcoal)', fontWeight: i === 0 ? 700 : 400 }}>
                      {'  '.repeat(i + 1)}↳ {t.name?.split(' ').slice(1).join(' ')} {t.fn != null ? `| g=${t.gn} h=${t.hn} f=${t.fn}` : ''} {i === 0 ? '← GOAL ✓' : ''}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Results + Live Log ── */}
        <div>
          {/* Real backend log stream */}
          <LogStream
            url={streamUrl}
            active={streaming}
            onDone={handleDone}
            moduleName="astar_matcher.py"
          />

          {!results && !streaming && (
            <div className="card" style={{ textAlign: 'center', padding: 50 }}>
              <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔍</div>
              <div style={{ color: 'var(--mid)', fontSize: '0.9rem' }}>
                Set your search parameters and click <strong>Find Best Match</strong> to watch the real A* algorithm compute g(n), h(n) and f(n) for each therapist.
              </div>
            </div>
          )}

          <AnimatePresence>
            {results && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{results.length} therapists found</span>
                  {best && <span className="chip">⭐ Best match: {best.name?.split(' ').slice(1).join(' ')}</span>}
                </div>
                <div className="therapist-grid">
                  {results.map((t, i) => (
                    <motion.div key={t.id}
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }}
                      className={`therapist-card ${selected === t.id ? 'selected' : ''}`}
                      style={{ cursor: 'pointer', border: selected === t.id ? '2px solid var(--red)' : undefined }}
                      onClick={() => setSelected(selected === t.id ? null : t.id)}
                    >
                      <div className="therapist-rank">#{i + 1}</div>
                      <div className="therapist-avatar">{t.emoji}</div>
                      <div className="therapist-name">{t.name}</div>
                      <div className="therapist-spec">{t.specialty}</div>
                      <div className="therapist-meta">
                        <span className="meta-pill">₹{t.price}/session</span>
                        <span className="meta-pill">📍 {t.distance} km</span>
                        <span className="meta-pill">⭐ {t.rating}</span>
                        <span className="meta-pill">🎓 {t.exp}</span>
                      </div>
                      {t.fn != null && (
                        <div>
                          <div className="fscore-label" style={{ marginBottom: 4 }}>
                            <span>g(n)={t.gn}</span><span>h(n)={t.hn}</span>
                            <span style={{ fontWeight: 700, color: 'var(--red)' }}>f={t.fn}</span>
                          </div>
                          <div className="fscore-bar">
                            <motion.div className="fscore-fill" initial={{ width: 0 }} animate={{ width: `${Math.min(t.fn * 80, 100)}%` }} transition={{ delay: 0.1 * i, duration: 0.6 }} />
                          </div>
                        </div>
                      )}
                      <AnimatePresence>
                        {selected === t.id && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ marginTop: 14 }}>
                            <div className="divider" style={{ margin: '10px 0' }} />
                            <button className="btn-primary" style={{ width: '100%', fontSize: '0.82rem', padding: '10px 0' }}
                              onClick={e => { e.stopPropagation(); alert(`Session request sent to ${t.name}! Go to Schedule to book.`) }}>
                              📅 Book Session
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
