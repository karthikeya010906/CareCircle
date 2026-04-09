import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import MoodJournal from './pages/MoodJournal'
import Chat from './pages/Chat'
import TherapistMatch from './pages/TherapistMatch'
import Schedule from './pages/Schedule'
import GroundingGames from './pages/GroundingGames'
import CrisisModal from './components/CrisisModal'

const TABS = [
  { id: 'mood',      label: 'Mood Journal',     icon: '🧠' },
  { id: 'chat',      label: 'AI Chat',           icon: '💬' },
  { id: 'match',     label: 'Therapist Match',   icon: '🔍' },
  { id: 'schedule',  label: 'Schedule',          icon: '📅' },
  { id: 'games',     label: 'Grounding Games',   icon: '🎮' },
]

const pageVariants = {
  initial: { opacity: 0, x: 30 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } },
  exit:    { opacity: 0, x: -20, transition: { duration: 0.2 } },
}

const PAGE_MAP = {
  mood:     MoodJournal,
  chat:     Chat,
  match:    TherapistMatch,
  schedule: Schedule,
  games:    GroundingGames,
}

export default function App() {
  const [activeTab, setActiveTab] = useState('mood')
  const [crisis, setCrisis]       = useState(false)
  const [riskScore, setRiskScore] = useState(null)

  const ActivePage = PAGE_MAP[activeTab]

  return (
    <div className="app-shell">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-brand">
          <div className="header-logo">🌿</div>
          <span className="header-title">Care<span>Circle</span></span>
        </div>
        <button id="crisis-alert-btn" className="crisis-btn" onClick={() => setCrisis(true)}>
          <span className="pulse-dot" />
          Crisis Alert
        </button>
      </header>

      {/* ── Tab Navigation ── */}
      <nav className="tab-nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>

      {/* ── Page Content ── */}
      <main className="page-container">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ height: '100%' }}
          >
            <ActivePage riskScore={riskScore} setRiskScore={setRiskScore} />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ── Crisis Modal ── */}
      <AnimatePresence>
        {crisis && <CrisisModal onClose={() => setCrisis(false)} />}
      </AnimatePresence>
    </div>
  )
}
