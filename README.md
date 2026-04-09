<div align="center">

<br/>

<!-- LOGO / HERO BANNER -->

```
  ██████╗ █████╗ ██████╗ ███████╗ ██████╗██╗██████╗  ██████╗██╗     ███████╗
 ██╔════╝██╔══██╗██╔══██╗██╔════╝██╔════╝██║██╔══██╗██╔════╝██║     ██╔════╝
 ██║     ███████║██████╔╝█████╗  ██║     ██║██████╔╝██║     ██║     █████╗
 ██║     ██╔══██║██╔══██╗██╔══╝  ██║     ██║██╔══██╗██║     ██║     ██╔══╝
 ╚██████╗██║  ██║██║  ██║███████╗╚██████╗██║██║  ██║╚██████╗███████╗███████╗
  ╚═════╝╚═╝  ╚═╝╚═╝  ╚═╝╚══════╝ ╚═════╝╚═╝╚═╝  ╚═╝ ╚═════╝╚══════╝╚══════╝
```

<h1>🩺 CareCircle</h1>

<h3><em>An AI Syllabus Demonstration Engine · Mental Wellness Rational Agent</em></h3>

<br/>

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)

<br/>

![Status](https://img.shields.io/badge/Status-Local%20Development-8B0000?style=for-the-badge)
![AI Units](https://img.shields.io/badge/AI%20Curriculum-4%20Units%20Covered-C9D6DF?style=for-the-badge&labelColor=2F2F2F)
![SSE](https://img.shields.io/badge/Protocol-REST%20%2B%20SSE%20Streaming-F2F2F2?style=for-the-badge&labelColor=8B0000)
![License](https://img.shields.io/badge/License-Academic%20Use-2F2F2F?style=for-the-badge)

<br/>

> **CareCircle** is not just a mental wellness app — it is a transparent, interactive window into classical AI.
> Every therapist match, every chatbot reply, every unbeatable Tic-Tac-Toe move is powered by a **real algorithm**,
> and that algorithm broadcasts its own execution to your screen — live.

<br/>

---

</div>

<br/>

## 🗂️ Table of Contents

- [The Core Vision](#-the-core-vision)
- [Dual-View Architecture](#-dual-view-architecture)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Academic Curriculum Mapping](#-academic-curriculum-mapping--unit-by-unit)
  - [Unit 1 — Mood Journal · Problem Space & Agents](#unit-1--mood-journal--problem-space--agents)
  - [Unit 2 — Therapist Match · Informed Search (A★)](#unit-2--therapist-match--informed-search-a)
  - [Unit 3 — AI Chat · Utility-Based Agents](#unit-3--ai-chat--utility-based-agents)
  - [Unit 3 — Grounding Games · Adversarial Search](#unit-3--grounding-games--adversarial-search)
  - [Unit 4 — Schedule · Constraint Satisfaction](#unit-4--schedule--constraint-satisfaction)
- [Color & Design System](#-color--design-system)
- [Getting Started](#-getting-started)
- [API Reference](#-api-reference)
- [Known Bugs & Implementation Roadmap](#-known-bugs--implementation-roadmap)
- [Contributing](#-contributing)

<br/>

---

## 🧬 The Core Vision

Most AI textbook demonstrations are abstract — pseudocode on a whiteboard, a static diagram in a PDF. **CareCircle breaks that wall**.

It wraps a clinically-themed student wellness application around live, instrumented AI algorithms. Every action a "patient" takes in the UI triggers real Python logic on the backend. That logic is not hidden: it narrates itself — step by step, variable by variable — through a streaming terminal rendered directly on the right half of your screen.

The dual goal:

| For the Patient (Left View) | For the Professor (Right View) |
|---|---|
| A calm, supportive UI to journal, chat, match therapists, play, and schedule | A live Python terminal showing graph traversals, heuristic values, utility scores, and pruned branches — in real time |
| Framer Motion fade/slide transitions, warm colour palette | SSE-streamed execution logs, mathematical formula output, node state dumps |

This makes CareCircle uniquely suited as a **teaching artefact** for any undergraduate AI course.

<br/>

---

## 🖥️ Dual-View Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CareCircle · SPA Shell                             │
│  ┌──────────────────────────────┐  ┌──────────────────────────────────────┐ │
│  │         USER VIEW            │  │         PROFESSOR / ADMIN VIEW       │ │
│  │      (Patient-facing)        │  │       (Algorithm Terminal)           │ │
│  │                              │  │                                      │ │
│  │  ╔══════════════════════╗    │  │  ╔══════════════════════════════╗   │ │
│  │  ║  Chat Interface      ║    │  │  ║ > [A*] Evaluating node 3...  ║   │ │
│  │  ║  Therapist Cards     ║    │  │  ║   g(n) = 120 + 18.4 = 138.4  ║   │ │
│  │  ║  Tic-Tac-Toe Board   ║    │  │  ║   h(n) = |7 - [5,8]| = 0    ║   │ │
│  │  ║  Booking Calendar    ║    │  │  ║ > [MINIMAX] α=−∞  β=+∞       ║   │ │
│  │  ║  Mood Journal        ║    │  │  ║   Depth 4 pruned (β ≤ α)     ║   │ │
│  │  ╚══════════════════════╝    │  │  ╚══════════════════════════════╝   │ │
│  │                              │  │                                      │ │
│  │  bg: #FFFFFF                 │  │  bg: #1A1A1A  fg: #00FF41 (terminal) │ │
│  └──────────────────────────────┘  └──────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘

           Communication: REST (JSON) + SSE (real-time log stream)
                 Frontend: localhost:5173
                 Backend:  localhost:8000
```

<br/>

---

## 🏗️ Technology Stack

<table>
<thead>
<tr>
<th>Layer</th>
<th>Technology</th>
<th>Purpose</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>Frontend Framework</strong></td>
<td>React.js + Vite</td>
<td>SPA shell, tab routing, component tree</td>
</tr>
<tr>
<td><strong>Animations</strong></td>
<td>Framer Motion</td>
<td>Page fade/slide transitions, micro-interactions</td>
</tr>
<tr>
<td><strong>Styling</strong></td>
<td>Raw CSS (no framework)</td>
<td>Full palette control — blood red, charcoal, calm accents</td>
</tr>
<tr>
<td><strong>Backend Runtime</strong></td>
<td>Python 3.10+</td>
<td>All AI algorithm execution</td>
</tr>
<tr>
<td><strong>API Framework</strong></td>
<td>FastAPI</td>
<td>REST endpoints + SSE event-stream endpoints</td>
</tr>
<tr>
<td><strong>Server</strong></td>
<td>Uvicorn (ASGI)</td>
<td>Async server powering FastAPI</td>
</tr>
<tr>
<td><strong>Communication</strong></td>
<td>REST + SSE</td>
<td>REST for actions; SSE for live log streaming to the terminal pane</td>
</tr>
</tbody>
</table>

<br/>

---

## 📁 Project Structure

```
CareCircle/
│
├── 📂 frontend/                    # React + Vite SPA
│   ├── 📂 src/
│   │   ├── 📂 components/
│   │   │   ├── MoodJournal.jsx     # Unit 1 — Risk Engine UI
│   │   │   ├── TherapistMatch.jsx  # Unit 2 — A* Search UI
│   │   │   ├── AIChat.jsx          # Unit 3 — CareBot Chat UI
│   │   │   ├── GroundingGames.jsx  # Unit 3 — Minimax Tic-Tac-Toe UI
│   │   │   ├── Schedule.jsx        # Unit 4 — CSP Scheduler UI
│   │   │   └── AlgoTerminal.jsx    # SSE-powered live log terminal
│   │   ├── App.jsx                 # SPA shell + Framer Motion routing
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── 📂 backend/                     # Python FastAPI server
│   ├── main.py                     # FastAPI app, CORS, SSE endpoint router
│   ├── risk_engine.py              # Unit 1: Keyword-based risk scoring
│   ├── astar_matcher.py            # Unit 2: A* therapist matching
│   ├── chatbot.py                  # Unit 3: Utility-based CareBot
│   ├── minimax_game.py             # Unit 3: Minimax + Alpha-Beta pruning
│   ├── csp_scheduler.py            # Unit 4: CSP backtracking scheduler
│   └── requirements.txt
│
├── implementation_plan.md          # Phased execution roadmap
├── .gitignore
└── README.md
```

<br/>

---

## 🧠 Academic Curriculum Mapping — Unit by Unit

CareCircle maps directly onto four units of a standard university AI curriculum. Each feature is a live, instrumented demonstration of its underlying algorithm.

<br/>

### Unit 1 — Mood Journal · Problem Space & Agents

> **File:** `backend/risk_engine.py`

**What the patient sees:** A clean text area to write a daily mood journal entry. After submission, a risk score badge (1–10) appears on screen.

**What the terminal reveals:**

```
[RISK ENGINE] Input received: "I've been stressed about exams lately..."
[AGENT MODEL] Environment type: Partially Observable, Stochastic
[SENSOR PARSE] Scanning for affective keywords...
  → Detected: "stressed" (+2.5), "exams" (+1.0)
  → Detected: "lately" (temporal modifier, weight ×0.8)
[SCORE CALC] Raw score: 2.8 → Normalised: 4.2 / 10
[OUTPUT] Risk Classification: MODERATE
```

**AI Concepts Demonstrated:**

| Concept | Mapping |
|---|---|
| Rational Agent | The system as an agent sensing the environment (journal text) |
| Partially Observable Environment | Agent cannot "see" full mental state — only keyword proxies |
| Stochastic Environment | Same words can indicate different risk levels per person |
| Problem Space | States = Risk Scores (1–10); Initial State = neutral text; Goal State = accurate risk label |
| Sensors / Actuators | Keywords as percepts; Risk badge as actuator output |

<br/>

---

### Unit 2 — Therapist Match · Informed Search (A★)

> **File:** `backend/astar_matcher.py`

**What the patient sees:** A list of therapist cards ranked by compatibility. Each card shows the therapist's name, price, distance, and specialty, with the best match highlighted.

**What the terminal reveals:**

```
[A*] Patient Risk Score: 7.2
[A*] Open List initialised with 5 therapist nodes
[A*] Evaluating: Dr. Priya Sharma
  → g(n) = price_cost(800) + dist_cost(3.2km) = 118.4
  → h(n) = |risk_drift| = |7.2 − [6,9]| = 0  ✓ Perfect range
  → f(n) = g(n) + h(n) = 118.4
[A*] Evaluating: Dr. Rahul Menon
  → g(n) = 95.0 + 42.6 = 137.6
  → h(n) = |7.2 − [3,6]| = 1.2
  → f(n) = 138.8
[A*] Optimal Node: Dr. Priya Sharma  (f = 118.4)
[A*] GOAL STATE REACHED.
```

**AI Concepts Demonstrated:**

| Symbol | Meaning |
|---|---|
| `g(n)` | Actual cost — weighted sum of `price` + `geographical distance` |
| `h(n)` | Heuristic — clinical risk drift: `\|patient_risk − therapist_target_range\|`; zero means perfect clinical fit |
| `f(n) = g(n) + h(n)` | Total estimated path cost to optimal match |
| Admissibility | h(n) never overestimates true clinical fit — the heuristic is admissible |
| Goal State | The therapist node where f(n) is globally minimum |

<br/>

---

### Unit 3 — AI Chat · Utility-Based Agents

> **File:** `backend/chatbot.py`

**What the patient sees:** A conversational chat interface with "CareBot". The bot responds with empathy, coping strategies, therapy suggestions, or — when needed — crisis escalation.

**What the terminal reveals:**

```
[CAREBOT] Input: "I don't feel like doing anything today."
[PEAS MODEL]
  Performance: maximise Mood Utility Score
  Environment: patient conversation turn
  Actuators:   message response
  Sensors:     user text input
[UTILITY CALC] Candidate responses scored:
  → "That sounds really tough. I'm here." 
       U = 0.9×0.4 + 0.2×0.3 + 0.1×0.3 = 0.45
  → "Try a 5-minute breathing exercise."
       U = 0.5×0.4 + 0.7×0.3 + 0.6×0.3 = 0.59  ← SELECTED
  → "You should speak to a therapist."
       U = 0.3×0.4 + 0.8×0.3 + 0.9×0.3 = 0.63
[UTILITY FORMULA] U = comfort×0.4 + insight×0.3 + action_value×0.3
[AGENT ACTION] Dispatching highest-utility response.
```

**Utility Formula:**

$$U = (\text{comfort} \times 0.4) + (\text{insight} \times 0.3) + (\text{action\_value} \times 0.3)$$

| Weight | Factor | Meaning |
|---|---|---|
| 0.4 | `comfort` | How emotionally validating the response feels |
| 0.3 | `insight` | How much new awareness the response provides |
| 0.3 | `action_value` | Whether the response suggests a concrete next step |

**Crisis escalation** is a hard override: if any crisis keyword is detected, CareBot bypasses the utility scorer entirely and routes to emergency resources — modelled as an **emergency reflex agent layer** above the utility agent.

<br/>

---

### Unit 3 — Grounding Games · Adversarial Search

> **File:** `backend/minimax_game.py`

**What the patient sees:** A Tic-Tac-Toe board. The AI (`O`) is unbeatable. This game is framed as a grounding exercise — a therapeutic distraction technique.

**What the terminal reveals:**

```
[MINIMAX] Board State:
  X | _ | O
  _ | X | _
  _ | _ | _
[MINIMAX] Maximising player: O  |  Depth: 0  |  α = −∞  β = +∞
  → Expanding child node (row=2, col=0)
    Depth 1 | MIN node | α=−∞  β=+∞
      → Expanding (row=1, col=1) ...
        Depth 2 | MAX node | Evaluated: +10
      ✂ PRUNED at depth=2  (β=−∞ ≤ α=10)  — 4 nodes skipped
  → Best move found: (row=2, col=2)  Score: +10
[ALPHA-BETA] Nodes evaluated: 12 / 47 total possible  (74% pruning efficiency)
```

**AI Concepts Demonstrated:**

| Concept | Detail |
|---|---|
| Game Tree | Every board state is a node; children are all legal next moves |
| Minimax | MAX (AI) maximises score; MIN (opponent) minimises it |
| Terminal States | Win = +10, Loss = −10, Draw = 0 |
| Alpha (α) | Best score the MAX player can guarantee — lower bound |
| Beta (β) | Best score the MIN player can guarantee — upper bound |
| Pruning Condition | Branch cut when `β ≤ α` — subtree cannot influence root decision |
| Efficiency Gain | Terminal demonstrates live node-skip count showing pruning improvement |

<br/>

---

### Unit 4 — Schedule · Constraint Satisfaction

> **File:** `backend/csp_scheduler.py`

**What the patient sees:** A booking calendar showing available appointment slots for their matched therapist.

**What the terminal reveals:**

```
[CSP] Variables: {Mon_10am, Mon_2pm, Tue_10am, Tue_3pm, Wed_11am}
[CSP] Domains: Available slots per therapist
[CSP] Constraints:
  C1: No double-booking (hard)
  C2: Slot must be within therapist availability window (hard)
  C3: [HIGH RISK OVERRIDE] All slots must fall within next 24 hours (hard)
[BACKTRACK] Assigning Mon_10am → Dr. Priya Sharma ... OK
[BACKTRACK] Assigning Mon_10am → Patient #2342 ... CONFLICT (C1)
[BACKTRACK] ↩ Backtracking...
[BACKTRACK] Assigning Mon_2pm → Patient #2342 ... OK
[CSP] Solution found. 3 valid slots surfaced.
```

**AI Concepts Demonstrated:**

| Concept | Detail |
|---|---|
| Variables | Each potential appointment slot |
| Domain | Set of therapists available for that slot |
| Constraints | No double-booking; therapist availability; high-risk 24h window |
| Backtracking Search | Systematic assignment with rollback on constraint violation |
| Hard Constraint Injection | If patient risk score ≥ 8, the CSP domain is narrowed to next-24h slots only — modelled as a dynamic domain reduction at solve time |

<br/>

---

## 🎨 Color & Design System

CareCircle uses a deliberate, psychologically informed colour palette. Every colour choice reflects both the clinical context and the UI's calm authority.

```
╔═══════════════════════════════════════════════════════════════╗
║                    CARECIRCLE PALETTE                         ║
╠══════════════╦═══════════╦══════════════════════════════════╣
║  Role        ║  Hex      ║  Usage                           ║
╠══════════════╬═══════════╬══════════════════════════════════╣
║  Background  ║  #FFFFFF  ║  All page backgrounds, cards     ║
║  Primary /   ║           ║  CTAs, crisis alerts, crisis     ║
║  Crisis      ║  #8B0000  ║  escalation badges, nav active   ║
║  Text        ║  #2F2F2F  ║  Body copy, labels, headings     ║
║  Calm Accent ║  #C9D6DF  ║  Input borders, card shadows     ║
║  Calm Soft   ║  #F2F2F2  ║  Page section fills, tab wells   ║
╚══════════════╩═══════════╩══════════════════════════════════╝
```

**Design Rationale:**
- `#8B0000` (Blood Red) is reserved exclusively for urgency — active navigation, crisis keywords, high-risk badges. It is never used decoratively, which preserves its signal strength.
- `#C9D6DF` and `#F2F2F2` create a visual "breathing room" that counterbalances the high-alert red — important for a mental wellness context.
- `#2F2F2F` (Soft Charcoal) over white achieves strong readability without the harshness of pure black — psychologically softer for emotionally vulnerable users.

**Animation System (Framer Motion):**

```jsx
// Standard page transition variant
const pageVariants = {
  initial:  { opacity: 0, x: -24 },
  animate:  { opacity: 1, x: 0,   transition: { duration: 0.35, ease: "easeOut" } },
  exit:     { opacity: 0, x: 24,  transition: { duration: 0.2 } }
};
```

<br/>

---

## 🚀 Getting Started

### Prerequisites

| Requirement | Version |
|---|---|
| Node.js | ≥ 18.x |
| npm | ≥ 9.x |
| Python | ≥ 3.10 |
| pip | latest |

<br/>

### 1 · Clone the Repository

```bash
git clone https://github.com/karthikeya010906/CareCircle.git
cd CareCircle
```

<br/>

### 2 · Start the Backend

```bash
cd backend

# Create a virtual environment (recommended)
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
uvicorn main:app --reload --port 8000
```

> Backend available at: **http://localhost:8000**
> Interactive API docs at: **http://localhost:8000/docs**

<br/>

### 3 · Start the Frontend

```bash
# Open a new terminal from project root
cd frontend

npm install
npm run dev
```

> Frontend available at: **http://localhost:5173**

<br/>

### 4 · Use the Application

1. Open **http://localhost:5173** in your browser.
2. The screen splits: **left = patient view**, **right = algorithm terminal**.
3. Navigate tabs — each tab fires its corresponding AI backend module.
4. Watch the terminal pane for live algorithm execution logs streamed via SSE.

<br/>

---

## 📡 API Reference

All endpoints are prefixed at `http://localhost:8000`.

| Method | Endpoint | Module | Description |
|---|---|---|---|
| `POST` | `/journal/analyze` | `risk_engine.py` | Submit journal text → returns risk score (1–10) |
| `GET` | `/journal/stream` | `risk_engine.py` | SSE stream of risk engine execution logs |
| `POST` | `/therapist/match` | `astar_matcher.py` | Submit risk score → returns ranked therapist list |
| `GET` | `/therapist/stream` | `astar_matcher.py` | SSE stream of A* traversal logs |
| `POST` | `/chat/message` | `chatbot.py` | Submit user message → returns CareBot response |
| `GET` | `/chat/stream` | `chatbot.py` | SSE stream of utility calculation logs |
| `POST` | `/game/move` | `minimax_game.py` | Submit board state → returns AI move |
| `GET` | `/game/stream` | `minimax_game.py` | SSE stream of Minimax tree exploration logs |
| `POST` | `/schedule/slots` | `csp_scheduler.py` | Submit therapist + risk level → returns available slots |
| `GET` | `/schedule/stream` | `csp_scheduler.py` | SSE stream of CSP backtracking logs |

**SSE Event Format:**
```
Content-Type: text/event-stream

data: [A*] Evaluating node 3... g(n)=138.4  h(n)=0  f(n)=138.4\n\n
data: [A*] GOAL STATE REACHED.\n\n
data: __STREAM_END__\n\n
```

<br/>

---

## ⚠️ Known Bugs & Implementation Roadmap

The project is in active development. The following bugs are logged and pending the phased execution plan.

<table>
<thead>
<tr>
<th>ID</th>
<th>Severity</th>
<th>Component</th>
<th>Description</th>
<th>Status</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>BUG-01</code></td>
<td>🔴 High</td>
<td>Chat / Tab Navigation</td>
<td><strong>Unresponsive UI</strong> — Framer Motion animation lifecycle conflicts with SSE connection drops, causing the tab bar and chat input to freeze on certain transitions.</td>
<td>Pending Phase 2</td>
</tr>
<tr>
<td><code>BUG-02</code></td>
<td>🔴 High</td>
<td><code>minimax_game.py</code></td>
<td><strong>AI Blindness</strong> — The Tic-Tac-Toe Minimax engine aborts prematurely when the search tree depth overwhelms its current recursion budget, causing the AI to make suboptimal moves mid-game.</td>
<td>Pending Phase 3</td>
</tr>
<tr>
<td><code>BUG-03</code></td>
<td>🟡 Medium</td>
<td><code>risk_engine.py</code></td>
<td><strong>Sentiment Conflation</strong> — Minor stressors (e.g., "a bit tired") are misclassified as <em>Positive</em> sentiment due to weak negation handling in the keyword parser. Risk score skews low.</td>
<td>Pending Phase 2</td>
</tr>
</tbody>
</table>

### Implementation Phases

```
Phase 1 · Foundation ──────── [COMPLETE]
  ✓ Project scaffold (Vite + FastAPI)
  ✓ Dual-view layout with SSE terminal pane
  ✓ All 5 algorithm backends scaffolded

Phase 2 · Stability ─────────── [IN PROGRESS]
  ○ Fix Framer Motion / SSE race condition (BUG-01)
  ○ Improve risk_engine negation parsing (BUG-03)
  ○ Add SSE reconnection logic on dropped connections

Phase 3 · Algorithm Hardening ── [PLANNED]
  ○ Fix Minimax depth abort (BUG-02) — implement iterative deepening
  ○ Add A* tie-breaking logic for equal-cost therapist nodes
  ○ CSP: add arc consistency (AC-3) preprocessing

Phase 4 · Polish & Deployment ── [PLANNED]
  ○ Production build (Vite static + FastAPI Docker container)
  ○ Persistent sessions (localStorage / JWT)
  ○ Mobile-responsive layout pass
```

<br/>

---

## 🤝 Contributing

Contributions are welcome, especially from students working through an AI curriculum who want to add their own algorithm demonstrations.

```bash
# Fork and clone
git clone https://github.com/<your-username>/CareCircle.git

# Create a feature branch
git checkout -b feature/your-algorithm-name

# Make your changes
# Ensure backend changes include SSE log streaming
# Ensure frontend includes a terminal pane wired to the new stream

# Commit and push
git commit -m "feat: add <algorithm> to Unit <N>"
git push origin feature/your-algorithm-name

# Open a Pull Request
```

**Contribution Standards:**
- Every new AI algorithm **must** include SSE log streaming — the terminal pane is the point.
- Log messages should follow the format: `[MODULE_NAME] Step description → variable: value`
- Mathematical formulas in logs should be rendered in plain ASCII for the terminal (e.g., `f(n) = g(n) + h(n) = 138.4`)

<br/>

---

<div align="center">

---

<h3>Built with 🩺 and 🧠 as an AI Curriculum Demonstration</h3>

<sub>
CareCircle is an academic demonstration project.<br/>
It is not a substitute for professional mental health support.<br/>
If you are struggling, please reach out to a licensed counsellor or crisis helpline.
</sub>

<br/><br/>

![Made with Python](https://img.shields.io/badge/Made%20with-Python-3776AB?style=flat-square&logo=python)
![Made with React](https://img.shields.io/badge/Made%20with-React-61DAFB?style=flat-square&logo=react)
![AI Algorithms](https://img.shields.io/badge/AI-A*%20·%20Minimax%20·%20CSP%20·%20Utility-8B0000?style=flat-square)

</div>
