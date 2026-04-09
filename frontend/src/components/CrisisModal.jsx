import { motion } from 'framer-motion'

export default function CrisisModal({ onClose }) {
  return (
    <motion.div
      className="modal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="modal-box"
        initial={{ scale: 0.85, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 25 } }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-icon">🆘</div>
        <div className="modal-title">You Are Not Alone</div>
        <div className="modal-body">
          If you or someone you know is in crisis, trained counselors are available 24/7.
          Reaching out is a sign of strength. You matter.
        </div>
        <div className="hotline-number">iCall: 9152987821</div>
        <div style={{ fontSize: '0.8rem', color: 'var(--mid)', marginBottom: 24 }}>
          Vandrevala Foundation (India) — 24/7 Free Helpline
        </div>

        <div style={{ marginBottom: 20, background: 'var(--bg-soft)', borderRadius: 10, padding: '14px 18px', textAlign: 'left' }}>
          <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: 10, color: 'var(--charcoal)' }}>Immediate Steps:</div>
          {['Call the hotline above', 'Tell someone you trust you need help', 'Go to your nearest emergency room', 'Text "HELLO" to 741741 (Crisis Text Line)'].map((s, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 6, fontSize: '0.85rem', color: 'var(--mid)' }}>
              <span style={{ color: 'var(--red)', fontWeight: 700 }}>{i + 1}.</span> {s}
            </div>
          ))}
        </div>

        <div className="modal-actions">
          <a href="tel:9152987821" style={{ textDecoration: 'none' }}>
            <button id="crisis-call-btn" className="btn-primary">📞 Call Now</button>
          </a>
          <button id="crisis-close-btn" className="btn-secondary" onClick={onClose}>I'm Safe</button>
        </div>
      </motion.div>
    </motion.div>
  )
}
