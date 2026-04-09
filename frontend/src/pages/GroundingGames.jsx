import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import LogStream from '../components/LogStream'

const API = 'http://localhost:8000'

export default function GroundingGames() {
  const [board, setBoard] = useState(Array(9).fill(''))
  const [winner, setWinner] = useState(null)
  const [streaming, setStreaming] = useState(false)
  const [streamUrl, setStreamUrl] = useState(null)
  
  const checkWinLocal = (b) => {
    const winLines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ]
    for (let line of winLines) {
      if (b[line[0]] && b[line[0]] === b[line[1]] && b[line[0]] === b[line[2]]) {
        return b[line[0]]
      }
    }
    if (!b.includes('')) return 'Draw'
    return null
  }

  const handleCellClick = (index) => {
    if (board[index] || winner || streaming) return

    // User Move
    const newBoard = [...board]
    newBoard[index] = 'X'
    setBoard(newBoard)
    
    const localWin = checkWinLocal(newBoard)
    if (localWin) {
      setWinner(localWin)
      return
    }

    // AI Move
    setStreaming(true)
    const boardStateStr = newBoard.map(c => c || ' ').join(',')
    setStreamUrl(`${API}/stream/minimax?board=${encodeURIComponent(boardStateStr)}`)
  }

  const handleDone = (data) => {
    setStreaming(false)
    if (data?.best_move !== -1 && data?.best_move !== undefined) {
      setBoard(prev => {
        const nb = [...prev]
        nb[data.best_move] = 'O'
        return nb
      })
    }
    if (data?.winner) {
      setWinner(data.winner)
    }
  }

  const resetGame = () => {
    setBoard(Array(9).fill(''))
    setWinner(null)
    setStreamUrl(null)
  }

  return (
    <div>
      <div className="section-header">
        <h1>Grounding Games</h1>
        <p>Unit 1 & 3: Play Tic-Tac-Toe against Minimax AI with Alpha-Beta Pruning.</p>
      </div>

      <div className="two-col" style={{ alignItems: 'start' }}>
        {/* ── Left: Game Board ── */}
        <div>
          <div className="card" style={{ textAlign: 'center' }}>
            <div className="card-title">Tic-Tac-Toe</div>
            <div className="card-subtitle">You are X. The AI is O.</div>
            
            <div className="tic-tac-toe-board">
              {board.map((cell, idx) => (
                <button
                  key={idx}
                  className={`ttt-cell ${cell === 'X' ? 'ttt-x' : cell === 'O' ? 'ttt-o' : ''}`}
                  onClick={() => handleCellClick(idx)}
                  disabled={streaming || !!winner || !!cell}
                >
                  {cell}
                </button>
              ))}
            </div>
            
            <AnimatePresence>
              {winner && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  className="winner-banner"
                >
                  {winner === 'Draw' ? "It's a Draw!" : `${winner} Wins!`}
                </motion.div>
              )}
            </AnimatePresence>
            
            <button className="btn-secondary" style={{ marginTop: 24, width: '100%' }} onClick={resetGame}>
              Restart Game
            </button>
          </div>

          <div className="info-box" style={{ marginTop: 16 }}>
            <strong>🤖 AI Concept — Minimax (Unit 3):</strong><br />
            The AI explores all possible future moves to pick the optimal one. <br/><br/>
            <strong>Alpha-Beta Pruning:</strong> Optimizes Minimax by cutting off branches (pruning) that cannot possibly influence the final decision, saving computation time!
          </div>
        </div>

        {/* ── Right: Log stream ── */}
        <div>
          <LogStream
            url={streamUrl}
            active={streaming}
            onDone={handleDone}
            moduleName="minimax_game.py"
          />
          
          {!streaming && !streamUrl && (
            <div className="card" style={{ textAlign: 'center', padding: 50 }}>
              <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎮</div>
              <div style={{ color: 'var(--mid)', fontSize: '0.9rem' }}>
                Make a move to watch the <strong>Minimax Algorithm</strong> build out its game tree and prune suboptimal paths!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
