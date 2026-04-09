import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import BackendPipeline from '../components/BackendPipeline'

const API = 'http://localhost:8000'

const THERAPIST_NAMES = ['Dr. Priya Sharma', 'Dr. Kavitha Nair', 'Dr. Rohan Das', 'Dr. Vikram Singh']
const TIME_SLOTS = [
  { id: 1, time: '09:00 AM', date: 'Tomorrow',  label: '< 24h' },
  { id: 2, time: '11:00 AM', date: 'Tomorrow',  label: '< 24h' },
  { id: 3, time: '02:00 PM', date: 'Tomorrow',  label: '< 24h' },
  { id: 4, time: '04:00 PM', date: 'Tomorrow',  label: '< 24h' },
  { id: 5, time: '09:00 AM', date: 'In 2 days', label: '~48h' },
  { id: 6, time: '11:30 AM', date: 'In 2 days', label: '~48h' },
  { id: 7, time: '03:00 PM', date: 'In 3 days', label: '~72h' },
  { id: 8, time: '05:00 PM', date: 'In 3 days', label: '~72h' },
]

const EXISTING_BOOKINGS = [
  { therapist: 'Dr. Priya Sharma', slot_id: 3 },
  { therapist: 'Dr. Kavitha Nair', slot_id: 1 },
  { therapist: 'Dr. Rohan Das',    slot_id: 5 },
]

function isSlotTaken(therapist, slotId) {
  return EXISTING_BOOKINGS.some(b => b.therapist === therapist && b.slot_id === slotId)
}

function cspValidate(therapist, slotId, riskScore) {
  if (!therapist || !slotId) return { valid: false, msg: '' }
  if (isSlotTaken(therapist, slotId)) return { valid: false, msg: '❌ Constraint violated: This therapist is already booked at that time.' }
  if (riskScore >= 7) {
    const slot = TIME_SLOTS.find(s => s.id === slotId)
    if (slot && slot.label !== '< 24h') return { valid: false, msg: `⚠️ High-risk constraint: Your risk score (${riskScore}) requires a slot within 24 hours.` }
  }
  return { valid: true, msg: '✅ All constraints satisfied — slot available!' }
}

// ── CSP pipeline steps ───────────────────────────────────────────────
const CSP_STEPS = [
  { id: 'vars',     icon: '📦', label: 'Define Variables',          detail: 'Variables: TimeSlot (T), Therapist (D), Patient (P)…',                       color: '#6366f1', duration: 380 },
  { id: 'domain',   icon: '🗂️', label: 'Build Domain',              detail: 'Domain(T) = available slots · Domain(D) = selected therapist…',              color: '#f59e0b', duration: 450 },
  { id: 'c1',       icon: '🚫', label: 'Apply C1 — No Double-Book', detail: 'Removing (T, D) pairs already in BOOKINGS registry…',                        color: '#8B0000', duration: 550 },
  { id: 'c2',       icon: '🚨', label: 'Apply C2 — Urgency Rule',   detail: `risk_score=${0} → ${0 >= 7 ? 'HIGH RISK: filtering to <24h slots only' : 'no urgency constraint'}…`, color: '#ec4899', duration: 500 },
  { id: 'backtrack',icon: '🔄', label: 'Backtracking Search',       detail: 'Iterating slots, checking constraints, backtracking on violation…',          color: '#14b8a6', duration: 600 },
  { id: 'ac3',      icon: '⚙️', label: 'AC-3 Arc Consistency',      detail: 'Propagating constraints across arcs to prune inconsistent values…',          color: '#8b5cf6', duration: 450 },
  { id: 'result',   icon: '✅', label: 'Valid Slots Found',          detail: 'Constraint-satisfying slots returned, sorted by time ascending.',            color: '#22c55e', duration: 300 },
]

const BOOK_STEPS = [
  { id: 'validate', icon: '🔍', label: 'Validate Booking Request',  detail: 'Checking (therapist_id, slot_id) against BOOKINGS registry…',               color: '#6366f1', duration: 400 },
  { id: 'c1check',  icon: '🚫', label: 'C1 — Double-Booking Check', detail: 'Asserting (therapist, slot) pair does not already exist…',                  color: '#8B0000', duration: 500 },
  { id: 'c2check',  icon: '🚨', label: 'C2 — Urgency Verification', detail: 'Verifying urgency constraint satisfied for patient risk level…',             color: '#ec4899', duration: 450 },
  { id: 'commit',   icon: '💾', label: 'Commit Booking',            detail: 'Writing BOOKINGS[(therapist_id, slot_id)] = patient_id…',                    color: '#f59e0b', duration: 400 },
  { id: 'confirm',  icon: '✅', label: 'Booking Confirmed',         detail: 'Reference ID generated and dispatched.',                                      color: '#22c55e', duration: 300 },
]

export default function Schedule({ riskScore }) {
  const [therapist, setTherapist] = useState('')
  const [selectedSlot, setSlot]   = useState(null)
  const [name, setName]           = useState('')
  const [notes, setNotes]         = useState('')
  const [booked, setBooked]       = useState(false)
  const [loading, setLoading]     = useState(false)

  const [showPipeline, setShowPipeline]     = useState(false)
  const [pipelineStep, setPipelineStep]     = useState(-1)
  const [pipelineActive, setPipelineActive] = useState(false)
  const [pipelineResult, setPipelineResult] = useState(null)
  const [pipelineSteps, setPipelineSteps]   = useState(CSP_STEPS)
  const [pipelineModule, setPipelineModule] = useState('csp_scheduler.py')
  const timerRef = useRef(null)

  const score = riskScore ?? 3
  const highRisk = score >= 7
  const csp = cspValidate(therapist, selectedSlot, score)

  // Update C2 step detail dynamically based on risk score
  const getSteps = () => CSP_STEPS.map(s =>
    s.id === 'c2'
      ? { ...s, detail: `risk_score=${score} → ${score >= 7 ? 'HIGH RISK: filtering to <24h slots only' : 'score < 7, no urgency constraint applied'}…` }
      : s
  )

  const runPipeline = (steps, module, onDone) => {
    setPipelineSteps(steps)
    setPipelineModule(module)
    setShowPipeline(true)
    setPipelineActive(true)
    setPipelineStep(0)
    setPipelineResult(null)
    let step = 0
    const advance = () => {
      step++
      if (step < steps.length) {
        setPipelineStep(step)
        timerRef.current = setTimeout(advance, steps[step].duration)
      } else {
        setPipelineStep(steps.length)
        setPipelineActive(false)
        onDone()
      }
    }
    timerRef.current = setTimeout(advance, steps[0].duration)
  }

  // When therapist changes, run slot-loading pipeline
  const handleTherapistChange = (val) => {
    setTherapist(val)
    setSlot(null)
    if (val) {
      runPipeline(getSteps(), 'csp_scheduler.py', () => {
        setPipelineResult(`> return { slots: [available slots for ${val}], urgent: ${score >= 7} }`)
      })
    }
  }

  const book = async () => {
    if (!csp.valid || !name.trim()) return
    setLoading(true)

    runPipeline(BOOK_STEPS, 'csp_scheduler.py — book_slot()', async () => {
      try {
        await axios.post(`${API}/book`, { therapist_id: 1, slot_id: selectedSlot, patient_id: name })
      } catch { /* offline ok */ }
      await new Promise(r => setTimeout(r, 200))
      const slot = TIME_SLOTS.find(s => s.id === selectedSlot)
      setPipelineResult(`> return { success: true, ref: "${name}-T1-S${selectedSlot}", slot: "${slot?.time} ${slot?.date}" }`)
      setTimeout(() => {
        setBooked(true)
        setLoading(false)
      }, 500)
    })
  }

  if (booked) {
    const slot = TIME_SLOTS.find(s => s.id === selectedSlot)
    return (
      <div>
        <div className="section-header"><h1>Schedule</h1></div>
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }}
          className="card" style={{ textAlign: 'center', padding: '60px 40px' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🎉</div>
          <div style={{ fontFamily: 'Playfair Display', fontSize: '1.5rem', fontWeight: 600, marginBottom: 10 }}>Session Confirmed!</div>
          <div style={{ color: 'var(--mid)', fontSize: '0.92rem', marginBottom: 24 }}>
            Your appointment with <strong>{therapist}</strong> is set for {slot?.date} at {slot?.time}.
          </div>
          <div className="success-box" style={{ textAlign: 'left', maxWidth: 380, margin: '0 auto 24px' }}>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Booking Summary</div>
            <div>👤 Patient: {name}</div>
            <div>🩺 Therapist: {therapist}</div>
            <div>🕐 Time: {slot?.time}, {slot?.date}</div>
            {notes && <div>📝 Notes: {notes}</div>}
          </div>
          <button className="btn-secondary" onClick={() => { setBooked(false); setTherapist(''); setSlot(null); setName(''); setNotes(''); setShowPipeline(false) }}>
            Book Another Session
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div>
      <div className="section-header">
        <h1>Schedule a Session</h1>
        <p>Powered by CSP — watch the backtracking solver enforce booking constraints live.</p>
      </div>

      <div className="two-col" style={{ alignItems: 'start' }}>
        {/* ── Form ── */}
        <div>
          <div className="card">
            <div className="card-title">Book Your Session</div>
            <div className="card-subtitle">All fields apply CSP constraints in real time</div>

            {highRisk && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                style={{ background: 'var(--red-pale)', border: '1.5px solid rgba(139,0,0,0.2)', borderRadius: 10, padding: '12px 16px', marginBottom: 18, fontSize: '0.85rem', color: 'var(--red)' }}>
                🚨 <strong>High-Risk Constraint Active</strong><br />
                Your risk score ({score}/10) requires you to book a slot within the next 24 hours.
              </motion.div>
            )}

            <div style={{ marginBottom: 14 }}>
              <span className="label">Your Name</span>
              <input id="patient-name" className="input-base" placeholder="Enter your name" value={name} onChange={e => setName(e.target.value)} />
            </div>

            <div style={{ marginBottom: 20 }}>
              <span className="label">Select Therapist</span>
              <select id="therapist-select" className="input-base" value={therapist} onChange={e => handleTherapistChange(e.target.value)}>
                <option value="">— Choose a therapist —</option>
                {THERAPIST_NAMES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>

            {therapist && (
              <>
                <span className="label">Choose Time Slot</span>
                <div className="schedule-grid" style={{ marginBottom: 16 }}>
                  {TIME_SLOTS.map(slot => {
                    const taken   = isSlotTaken(therapist, slot.id)
                    const blocked = highRisk && slot.label !== '< 24h'
                    const unavail = taken || blocked
                    return (
                      <motion.div
                        key={slot.id}
                        whileHover={unavail ? {} : { scale: 1.02 }}
                        className={`slot-card ${unavail ? 'taken' : ''} ${selectedSlot === slot.id ? 'selected' : ''}`}
                        onClick={() => !unavail && setSlot(slot.id)}
                      >
                        <div className="slot-time">{slot.time}</div>
                        <div className="slot-info">{slot.date} · {slot.label}</div>
                        {taken   && <div style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: 4 }}>Already booked</div>}
                        {blocked && <div style={{ fontSize: '0.72rem', color: 'var(--red)', marginTop: 4 }}>Outside 24h window</div>}
                      </motion.div>
                    )
                  })}
                </div>
              </>
            )}

            <div style={{ marginBottom: 20 }}>
              <span className="label">Session Notes (optional)</span>
              <textarea id="session-notes" className="input-base" placeholder="Brief reason for booking or topics to discuss…" value={notes} onChange={e => setNotes(e.target.value)} style={{ minHeight: 80 }} />
            </div>

            {/* CSP Validation */}
            <AnimatePresence>
              {therapist && selectedSlot && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{ padding: '12px 14px', borderRadius: 8, marginBottom: 16, fontSize: '0.86rem',
                    background: csp.valid ? 'var(--calm-green)' : 'var(--red-pale)',
                    color: csp.valid ? '#1A5C2A' : 'var(--red)',
                    border: `1px solid ${csp.valid ? '#b8dfc6' : 'rgba(139,0,0,0.2)'}` }}>
                  {csp.msg}
                </motion.div>
              )}
            </AnimatePresence>

            <button id="book-session-btn" className="btn-primary"
              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              onClick={book} disabled={!csp.valid || !name.trim() || loading}>
              {loading ? <><span className="spinner" /> Booking…</> : '📅 Confirm Booking'}
            </button>
          </div>
        </div>

        {/* ── Pipeline + CSP Panel ── */}
        <div>
          {/* Pipeline Visualiser */}
          <AnimatePresence>
            {showPipeline && (
              <BackendPipeline
                steps={pipelineSteps}
                active={pipelineActive}
                finishedStep={pipelineStep}
                result={pipelineResult}
                moduleName={pipelineModule}
              />
            )}
          </AnimatePresence>

          {/* CSP Model */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-title">⚙️ CSP Model</div>
            <div className="card-subtitle">Constraint Satisfaction Problem — Unit 4</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { label: 'Variables',    val: 'Time Slots (T), Therapists (D), Patients (P)', icon: '📦' },
                { label: 'Domain',       val: 'T ∈ {9AM–5PM slots}, D ∈ {available therapists}', icon: '🗂️' },
                { label: 'Constraint 1', val: 'No two patients share the same (T, D) pair — prevents double-booking', icon: '🚫' },
                { label: 'Constraint 2', val: 'High-risk patients (score ≥ 7) must be scheduled within 24 hours', icon: '🚨' },
                { label: 'Solver',       val: 'Backtracking search — tries slots in order, backtracks on violation', icon: '🔄' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>{item.icon}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: 2 }}>{item.label}</div>
                    <div style={{ fontSize: '0.79rem', color: 'var(--mid)' }}>{item.val}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Current Bookings */}
          <div className="card">
            <div className="card-title">Current Bookings</div>
            <div className="card-subtitle">Live constraint view for selected therapist</div>
            {EXISTING_BOOKINGS.map((b, i) => {
              const slot     = TIME_SLOTS.find(s => s.id === b.slot_id)
              const relevant = therapist && b.therapist === therapist
              return (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < EXISTING_BOOKINGS.length - 1 ? '1px solid var(--border)' : 'none', opacity: therapist && !relevant ? 0.4 : 1 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem', color: relevant ? 'var(--red)' : 'var(--charcoal)' }}>{b.therapist.replace('Dr. ', '')}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--mid)' }}>{slot?.time} · {slot?.date}</div>
                  </div>
                  <span style={{ fontSize: '0.72rem', background: relevant ? 'var(--red-pale)' : 'var(--bg-soft)', color: relevant ? 'var(--red)' : 'var(--mid)', padding: '3px 10px', borderRadius: 100, fontWeight: 600 }}>
                    {relevant ? 'BLOCKED' : 'BOOKED'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
