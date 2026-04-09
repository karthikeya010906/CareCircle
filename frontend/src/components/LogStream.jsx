/**
 * LogStream.jsx
 * Connects to a backend SSE endpoint and renders each log line
 * as it arrives — real backend output, not simulated.
 */
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// Colour mapping per log type
const TYPE_STYLE = {
  header:      { color: '#c084fc', fontWeight: 700 },
  separator:   { color: '#2a2a4a', fontWeight: 400 },
  step:        { color: '#60a5fa', fontWeight: 700 },
  info:        { color: '#94a3b8' },
  code:        { color: '#cbd5e1', fontFamily: 'monospace' },
  value:       { color: '#fbbf24', fontWeight: 600 },
  match_hit:   { color: '#4ade80', fontWeight: 600 },
  match_miss:  { color: '#475569' },
  match_pos:   { color: '#34d399' },
  warn:        { color: '#f87171', fontWeight: 600 },
  ok:          { color: '#86efac' },
  rec:         { color: '#a78bfa' },
  result:      { color: '#e2e8f0', fontFamily: 'monospace' },
  blank:       { color: 'transparent' },
}

export default function LogStream({ url, active, onDone, moduleName }) {
  const [lines, setLines]     = useState([])
  const [status, setStatus]   = useState('idle')   // idle | running | done | error
  const bottomRef             = useRef(null)
  const esRef                 = useRef(null)

  useEffect(() => {
    if (!active || !url) return

    // Reset
    setLines([])
    setStatus('running')

    // Close any existing connection
    if (esRef.current) esRef.current.close()

    const es = new EventSource(url)
    esRef.current = es

    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data)

        if (data.type === 'done') {
          setStatus('done')
          es.close()
          if (onDone) onDone(data.result)
          return
        }

        setLines(prev => [...prev, { ...data, id: Date.now() + Math.random() }])
      } catch (err) {
        console.error('SSE parse error', err)
      }
    }

    es.onerror = () => {
      setStatus('error')
      es.close()
    }

    return () => {
      es.close()
    }
  }, [active, url])

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [lines])

  if (!active && status === 'idle') return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: '#090910',
        border: `1px solid ${status === 'done' ? '#22c55e44' : status === 'error' ? '#ef444444' : '#1e1e3a'}`,
        borderRadius: 14,
        overflow: 'hidden',
        marginBottom: 18,
        boxShadow: status === 'done' ? '0 0 24px #22c55e11' : '0 4px 32px #00000066',
      }}
    >
      {/* ── Terminal title bar ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '10px 16px',
        background: '#0f0f1a',
        borderBottom: '1px solid #1a1a2e',
      }}>
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5f57' }} />
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#febc2e' }} />
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#28c840' }} />
        <span style={{
          flex: 1, marginLeft: 10,
          fontSize: '0.7rem', color: '#44445a',
          textTransform: 'uppercase', letterSpacing: '0.08em',
        }}>
          {moduleName}
        </span>

        {/* Status badge */}
        <span style={{
          fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.06em',
          padding: '2px 8px', borderRadius: 100,
          background: status === 'running' ? '#60a5fa22' : status === 'done' ? '#22c55e22' : status === 'error' ? '#ef444422' : '#ffffff11',
          color: status === 'running' ? '#60a5fa' : status === 'done' ? '#22c55e' : status === 'error' ? '#ef4444' : '#666',
          border: `1px solid ${status === 'running' ? '#60a5fa44' : status === 'done' ? '#22c55e44' : status === 'error' ? '#ef444444' : '#333'}`,
        }}>
          {status === 'running' && <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1 }}>● </motion.span>}
          {status.toUpperCase()}
        </span>
      </div>

      {/* ── Log output ── */}
      <div style={{
        maxHeight: 380,
        overflowY: 'auto',
        padding: '14px 18px',
        fontFamily: "'JetBrains Mono','Fira Code','Courier New',monospace",
        fontSize: '0.72rem',
        lineHeight: 1.85,
      }}>
        <AnimatePresence initial={false}>
          {lines.map((line) => {
            const style = TYPE_STYLE[line.type] || TYPE_STYLE.info
            return (
              <motion.div
                key={line.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.18 }}
                style={{
                  ...style,
                  whiteSpace: 'pre',
                  minHeight: '1.3em',
                }}
              >
                {line.line}
              </motion.div>
            )
          })}
        </AnimatePresence>

        {/* Running cursor */}
        {status === 'running' && (
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            style={{ color: '#60a5fa', fontSize: '0.78rem' }}
          >
            █
          </motion.span>
        )}

        {status === 'done' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ color: '#22c55e', marginTop: 4, fontWeight: 700 }}
          >
            ✓ Complete
          </motion.div>
        )}

        {status === 'error' && (
          <div style={{ color: '#ef4444', marginTop: 4 }}>
            ✗ Connection error — backend may be offline
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </motion.div>
  )
}
