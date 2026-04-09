# CareCircle – Mental Wellness SPA

A Zen-aesthetic mental wellness web app that demonstrates core AI concepts (A* search, CSP, utility-based agents) through a real, polished product.

## Proposed Changes

---

### Frontend — React + Vite + Framer Motion

#### [NEW] `frontend/` (Vite React SPA)

**Color Palette**
- Background: `#FFFFFF`
- Primary action / crisis: `#8B0000` (Blood Red)
- Text: `#2F2F2F` (Soft Charcoal)
- Accent calm: `#C9D6DF`, `#F2F2F2`

**Tab/Page Structure (SPA with Framer Motion fade/slide)**

| Tab | Contents |
|-----|----------|
| 🧠 Mood Journal | Text area → calls Risk Engine API → displays Risk Score badge |
| 💬 Chat | Chatbot powered by Utility-Based Agent backend |
| 🔍 Therapist Match | A* results card list with cost/heuristic display |
| 📅 Schedule | CSP-driven booking form with constraint feedback |

- **Crisis Alert** button (always visible, Blood Red `#8B0000`) triggers emergency modal
- Framer Motion `AnimatePresence` for tab transitions (fade + lateral slide)

#### Files to create
- `frontend/src/App.jsx` – SPA shell, tab routing
- `frontend/src/main.jsx` – Vite entry point
- `frontend/index.html`
- `frontend/src/pages/MoodJournal.jsx`
- `frontend/src/pages/Chat.jsx`
- `frontend/src/pages/TherapistMatch.jsx`
- `frontend/src/pages/Schedule.jsx`
- `frontend/src/components/CrisisButton.jsx`
- `frontend/src/components/RiskBadge.jsx`
- `frontend/src/components/TherapistCard.jsx`
- `frontend/src/index.css` – global Zen styles

---

### Backend — Python FastAPI

#### [NEW] `backend/main.py`
FastAPI app with CORS, all endpoints wired.

#### [NEW] `backend/risk_engine.py`
Sentiment → Risk Score (0–10):
- Uses keyword matching + polarity scoring (simple ML-free approach for demo)
- Returns `{ risk_score, sentiment_label, color }`

#### [NEW] `backend/astar_matcher.py`
A* Therapist Matching:
- Graph nodes = therapists (static dataset of 8 therapists)
- `g(n)` = normalized cost (price + distance)
- `h(n)` = specialty-risk mismatch heuristic
- `f(n) = g(n) + h(n)`
- Returns ordered list of therapists with `f_score` shown

#### [NEW] `backend/csp_scheduler.py`
CSP Booking:
- Variables: `TimeSlot`, `Therapist`, `Patient`
- Constraints: no double-booking; high-risk → slot within 24h
- Simple backtracking solver
- Returns available slots satisfying constraints

#### [NEW] `backend/chatbot.py`
Utility-Based Agent:
- Maintains `mood_utility` score
- Selects response maximizing utility (comfort, advice, crisis escalation)

#### [NEW] `backend/bfs_safezone.py`
BFS Safe Zone finder on a small hardcoded city graph.

#### [NEW] `backend/requirements.txt`

---

### Project Root

#### [NEW] `README.md`
Setup and run instructions.

---

## Verification Plan

### Automated Tests
Backend unit tests run with:
```
cd backend
python -m pytest tests/ -v
```
Tests cover:
- `test_risk_engine.py` – assert risk score ranges for positive/negative text
- `test_astar.py` – assert A* returns therapists ordered by f-score
- `test_csp.py` – assert high-risk patient always gets <24h slot

### Browser Tests
1. Start backend: `cd backend && uvicorn main:app --reload --port 8000`
2. Start frontend: `cd frontend && npm run dev`
3. Open `http://localhost:5173` in browser
4. Verify:
   - Tab transitions are smooth (fade/slide)
   - Mood Journal entry → Risk Score badge updates
   - Therapist Match tab shows A*-ordered cards with f-score
   - Schedule tab blocks double-booking
   - Crisis Alert button (Blood Red) opens modal
