/**
 * BackendPipeline.jsx — Shared animated backend process visualiser
 * Used by Chat, TherapistMatch, and Schedule pages.
 */
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/* ── Typing cursor animation ─────────────────────────────────────── */
export function TypingText({ text }) {
  const [displayed, setDisplayed] = useState('')
  useEffect(() => {
    setDisplayed('')
    let i = 0
    const id = setInterval(() => {
      setDisplayed(text.slice(0, i + 1))
      i++
      if (i >= text.length) clearInterval(id)
    }, 16)
    return () => clearInterval(id)
  }, [text])
  return <span>{displayed}<motion.span animate={{ opacity: [1, 0, 1] }} transition={{ repeat: Infinity, duration: 0.8 }} style={{ marginLeft: 1 }}>▋</motion.span></span>
}

/* ── Single pipeline step row ────────────────────────────────────── */
function StepRow({ step, isDone, isCurrent, isPending, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -14 }}
      animate={{ opacity: isPending ? 0.22 : 1, x: 0 }}
      transition={{ delay: 0.04 * index, duration: 0.28 }}
      style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}
    >
      {/* Status circle */}
      <div style={{
        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
        border: `2px solid ${isCurrent ? step.color : isDone ? '#22c55e' : '#2a2a3e'}`,
        background: isCurrent ? `${step.color}22` : isDone ? '#22c55e22' : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.74rem', transition: 'all 0.3s ease',
        boxShadow: isCurrent ? `0 0 14px ${step.color}66` : 'none',
      }}>
        {isDone
          ? <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300 }}
              style={{ color: '#22c55e', fontWeight: 700, fontSize: '0.8rem' }}>✓</motion.span>
          : isCurrent
            ? <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                style={{ display: 'inline-block', color: step.color }}>⟳</motion.span>
            : <span style={{ opacity: 0.35 }}>{step.icon}</span>
        }
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: '0.77rem', fontWeight: 700, letterSpacing: '0.02em',
          color: isCurrent ? step.color : isDone ? '#e2e8f0' : '#3a3a55',
          marginBottom: 2, transition: 'color 0.3s',
        }}>
          {step.icon} {step.label}
        </div>
        <AnimatePresence>
          {(isCurrent || isDone) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              style={{ fontSize: '0.66rem', color: isCurrent ? '#9ca3af' : '#3d3d60', fontFamily: 'monospace', lineHeight: 1.5, overflow: 'hidden' }}
            >
              {isCurrent
                ? <TypingText text={`→ ${step.detail}`} />
                : <span style={{ color: '#22c55e66' }}>→ {step.detail}</span>
              }
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Timing badge */}
      {isDone && (
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
          style={{
            fontSize: '0.61rem', color: '#22c55e99', background: '#22c55e11',
            border: '1px solid #22c55e33', borderRadius: 4, padding: '2px 6px',
            whiteSpace: 'nowrap', flexShrink: 0,
          }}
        >
          {step.duration}ms
        </motion.span>
      )}
    </motion.div>
  )
}

/* ── Main Pipeline Visualiser ────────────────────────────────────── */
export default function BackendPipeline({ steps, active, finishedStep, result, moduleName }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28 }}
      style={{
        background: '#0c0c12',
        border: '1px solid #1c1c2e',
        borderRadius: 14,
        padding: '18px 22px',
        marginBottom: 16,
        fontFamily: "'JetBrains Mono','Fira Code',monospace",
        overflow: 'hidden',
      }}
    >
      {/* Terminal chrome */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 16 }}>
        <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#ff5f57' }} />
        <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#febc2e' }} />
        <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#28c840' }} />
        <span style={{ marginLeft: 10, fontSize: '0.7rem', color: '#55556a', letterSpacing: '0.05em', textTransform: 'uppercase', flex: 1 }}>
          {moduleName} — CareCircle Backend
        </span>
        <motion.div
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{ repeat: Infinity, duration: 1.1 }}
          style={{ width: 7, height: 7, borderRadius: '50%', background: active ? '#22c55e' : result ? '#6366f1' : '#333' }}
        />
        <span style={{ fontSize: '0.66rem', color: active ? '#22c55e' : result ? '#6366f1' : '#444', letterSpacing: '0.05em' }}>
          {active ? 'RUNNING' : result ? 'DONE' : 'IDLE'}
        </span>
      </div>

      {/* Steps */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
        {steps.map((step, i) => (
          <StepRow
            key={step.id}
            step={step}
            index={i}
            isDone={finishedStep > i}
            isCurrent={finishedStep === i && active}
            isPending={finishedStep < i}
          />
        ))}
      </div>

      {/* Return value flash */}
      <AnimatePresence>
        {result && !active && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            style={{
              marginTop: 16, padding: '10px 14px',
              background: '#22c55e0d', border: '1px solid #22c55e33', borderRadius: 8,
              fontSize: '0.7rem', color: '#22c55e', fontFamily: 'monospace', lineHeight: 1.7,
            }}
          >
            {result}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ── usePipeline hook — drives step animation timing ─────────────── */
export function usePipeline(steps) {
  const [pipelineStep, setPipelineStep] = useState(-1)
  const [pipelineActive, setPipelineActive] = useState(false)
  const [pipelineResult, setPipelineResult] = useState(null)
  const timerRef = { current: null }

  const startPipeline = (onAllDone) => {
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
        onAllDone()
      }
    }
    timerRef.current = setTimeout(advance, steps[0].duration)
  }

  const resetPipeline = () => {
    setPipelineStep(-1)
    setPipelineActive(false)
    setPipelineResult(null)
  }

  return { pipelineStep, pipelineActive, pipelineResult, setPipelineResult, startPipeline, resetPipeline }
}
