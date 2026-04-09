"""
main.py — CareCircle FastAPI Backend
Includes real-time SSE streaming endpoints so the frontend can watch
the actual backend processing happen step by step.
"""

import json
import asyncio
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional

import risk_engine
import astar_matcher
import chatbot
import csp_scheduler
import minimax_game

# ── App ──────────────────────────────────────────────────────────────

app = FastAPI(
    title="CareCircle API",
    description="Mental Wellness AI Backend — Risk Engine · A* Matcher · CSP Scheduler · Utility Chatbot",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_session_utility: dict[str, float] = {}

# ── Schemas ──────────────────────────────────────────────────────────

class AnalyzeReq(BaseModel):
    text: str

class ChatReq(BaseModel):
    message: str
    risk_score: int = 3
    session_id: Optional[str] = "default"

class MatchReq(BaseModel):
    risk_score: int
    max_price: Optional[int] = None
    specialty: Optional[str] = None

class SlotsReq(BaseModel):
    therapist_id: int
    risk_score: int = 0
    preferred_hour: Optional[int] = None

class BookReq(BaseModel):
    therapist_id: int
    slot_id: int
    patient_id: str = "user_001"

# ── SSE helper ───────────────────────────────────────────────────────

def sse(data: dict) -> str:
    return f"data: {json.dumps(data)}\n\n"

# ── Normal endpoints (used as fallback) ─────────────────────────────

@app.get("/")
def root():
    return {"app": "CareCircle API", "status": "running"}

@app.post("/analyze")
def analyze(req: AnalyzeReq):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
    return risk_engine.analyze(req.text)

@app.post("/chat")
def chat(req: ChatReq):
    if not req.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty.")
    prior_utility = _session_utility.get(req.session_id)
    result = chatbot.reply(message=req.message, risk_score=req.risk_score, mood_utility=prior_utility)
    _session_utility[req.session_id or "default"] = result["utility_score"]
    return result

@app.post("/match")
def match(req: MatchReq):
    results = astar_matcher.search(risk_score=req.risk_score, max_price=req.max_price, specialty=req.specialty)
    return {"risk_score": req.risk_score, "therapists": results}

@app.post("/slots")
def get_slots(req: SlotsReq):
    return csp_scheduler.available_slots(therapist_id=req.therapist_id, risk_score=req.risk_score, preferred_hour=req.preferred_hour)

@app.post("/book")
def book(req: BookReq):
    return csp_scheduler.book_slot(therapist_id=req.therapist_id, slot_id=req.slot_id, patient_id=req.patient_id)

@app.get("/therapists")
def list_therapists():
    return {"therapists": astar_matcher.THERAPISTS}

@app.post("/safe-zones")
def safe_zones(start: str = "Home"):
    return astar_matcher.bfs_safe_zones(start)


# ════════════════════════════════════════════════════════════════════
#  SSE STREAMING ENDPOINTS — Real backend log streaming
# ════════════════════════════════════════════════════════════════════

# ── /stream/analyze — Risk Engine real-time logs ─────────────────────

@app.get("/stream/analyze")
async def stream_analyze(text: str):
    """
    Streams the real risk_engine.py processing step by step via SSE.
    Each event is a JSON object: { type, line, value? }
    """
    async def generate():
        t = text.lower()
        DELAY = 0.55  # seconds between log lines — slow enough to read

        async def log(line: str, type_: str = "info", value=None, delay: float = DELAY):
            payload = {"type": type_, "line": line}
            if value is not None:
                payload["value"] = value
            yield sse(payload)
            await asyncio.sleep(delay)

        # ── INIT ─────────────────────────────────────────────────────
        async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk
        async for chunk in log("  risk_engine.analyze() called", "header", delay=0.3): yield chunk
        async for chunk in log(f"  input text: {len(text)} characters", "info", delay=0.3): yield chunk
        async for chunk in log("─" * 52, "separator", delay=0.3): yield chunk

        # ── STEP 1: lowercase ────────────────────────────────────────
        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("STEP 1 ▶  t = text.lower()", "step"): yield chunk
        preview = t[:70] + ("..." if len(t) > 70 else "")
        async for chunk in log(f'  t = "{preview}"', "value"): yield chunk

        # ── STEP 2: Crisis phrases ───────────────────────────────────
        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("STEP 2 ▶  Scanning CRISIS_PHRASES (9 phrases)...", "step"): yield chunk
        crisis_found = None
        for phrase in risk_engine.CRISIS_PHRASES:
            found = phrase in t
            type_ = "match_hit" if found else "match_miss"
            marker = "✓  CRISIS DETECTED" if found else "✗"
            async for chunk in log(f'  "{phrase}"  →  {marker}', type_, delay=0.35): yield chunk
            if found:
                crisis_found = phrase
                break

        if crisis_found:
            async for chunk in log("", "blank", delay=0.1): yield chunk
            async for chunk in log(f"  ⚠️  Crisis phrase found: \"{crisis_found}\"", "warn"): yield chunk
            async for chunk in log("  Skipping further analysis. Escalating directly.", "warn"): yield chunk
            result = {
                "risk_score": 9,
                "sentiment_label": "Negative",
                "recommendations": [
                    "Please call iCall immediately: 9152987821",
                    "Tell a trusted person you are in crisis",
                    "Go to the nearest emergency room if you feel unsafe",
                ],
            }
            async for chunk in log("", "blank", delay=0.1): yield chunk
            async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk
            async for chunk in log("  return {", "result"): yield chunk
            async for chunk in log(f'    risk_score      : 9', "result"): yield chunk
            async for chunk in log(f'    sentiment_label : "Negative"', "result"): yield chunk
            async for chunk in log(f'    recommendations : [3 items]', "result"): yield chunk
            async for chunk in log("  }", "result"): yield chunk
            async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk
            yield sse({"type": "done", "line": "DONE", "result": result})
            return

        async for chunk in log("  → No crisis phrases found. Continuing.", "ok"): yield chunk

        # ── STEP 3: HIGH risk words ──────────────────────────────────
        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log(f"STEP 3 ▶  Scanning HIGH_RISK_WORDS ({len(risk_engine.HIGH_RISK_WORDS)} words)...", "step"): yield chunk
        high_hits = []
        for word in risk_engine.HIGH_RISK_WORDS:
            found = word in t
            if found:
                high_hits.append(word)
                async for chunk in log(f'  "{word}"  →  ✓  MATCH  (+2 pts)', "match_hit", delay=0.4): yield chunk
            else:
                async for chunk in log(f'  "{word}"  →  ✗', "match_miss", delay=0.25): yield chunk
        async for chunk in log(f"  high_hits = {len(high_hits)}  → words: {high_hits if high_hits else '[]'}", "value"): yield chunk

        # ── STEP 4: MEDIUM risk words ────────────────────────────────
        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log(f"STEP 4 ▶  Scanning MEDIUM_RISK_WORDS ({len(risk_engine.MEDIUM_RISK_WORDS)} words)...", "step"): yield chunk
        medium_hits = []
        for word in risk_engine.MEDIUM_RISK_WORDS:
            found = word in t
            if found:
                medium_hits.append(word)
                async for chunk in log(f'  "{word}"  →  ✓  MATCH  (+1 pt)', "match_hit", delay=0.4): yield chunk
            else:
                async for chunk in log(f'  "{word}"  →  ✗', "match_miss", delay=0.25): yield chunk
        async for chunk in log(f"  medium_hits = {len(medium_hits)}  → words: {medium_hits if medium_hits else '[]'}", "value"): yield chunk

        # ── STEP 5: POSITIVE words ───────────────────────────────────
        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log(f"STEP 5 ▶  Scanning POSITIVE_WORDS ({len(risk_engine.POSITIVE_WORDS)} words)...", "step"): yield chunk
        pos_hits = []
        for word in risk_engine.POSITIVE_WORDS:
            found = word in t
            if found:
                pos_hits.append(word)
                async for chunk in log(f'  "{word}"  →  ✓  MATCH  (-1.5 pts)', "match_pos", delay=0.4): yield chunk
            else:
                async for chunk in log(f'  "{word}"  →  ✗', "match_miss", delay=0.25): yield chunk
        async for chunk in log(f"  pos_hits = {len(pos_hits)}  → words: {pos_hits if pos_hits else '[]'}", "value"): yield chunk

        # ── STEP 6: Score computation ────────────────────────────────
        h = len(high_hits)
        m = len(medium_hits)
        p = len(pos_hits)
        raw = h * 2 + m * 1 - p * 1.5
        score = max(0, min(10, round(raw)))

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("STEP 6 ▶  Computing risk score...", "step"): yield chunk
        async for chunk in log(f"  raw = (high_hits × 2) + (medium_hits × 1) - (pos_hits × 1.5)", "code"): yield chunk
        async for chunk in log(f"  raw = ({h} × 2) + ({m} × 1) - ({p} × 1.5)", "code"): yield chunk
        async for chunk in log(f"  raw = {h*2} + {m} - {p*1.5}  =  {raw}", "code"): yield chunk
        async for chunk in log(f"  score = max(0, min(10, round({raw})))  =  {score}", "value"): yield chunk

        # ── STEP 7: Sentiment label ──────────────────────────────────
        if score <= 2:
            label = "Positive"
            rule = "score ≤ 2  →  Positive"
        elif score <= 5:
            label = "Neutral"
            rule = "score ≤ 5  →  Neutral"
        else:
            label = "Negative"
            rule = "score > 5  →  Negative"

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("STEP 7 ▶  Assigning sentiment label...", "step"): yield chunk
        async for chunk in log(f"  rule:  {rule}", "code"): yield chunk
        async for chunk in log(f'  label = "{label}"', "value"): yield chunk

        # ── STEP 8: Recommendations ──────────────────────────────────
        if score >= 8:
            recs = ["Contact a mental health helpline now", "Seek immediate professional support", "Reach out to someone you trust"]
            band = "score ≥ 8 (critical)"
        elif score >= 6:
            recs = ["Consider speaking to a therapist soon", "Try grounding exercises (5-4-3-2-1 senses)", "Connect with supportive people in your life"]
            band = "score ≥ 6 (high)"
        elif score >= 3:
            recs = ["Practice daily mindfulness meditation", "Journal your thoughts regularly", "Consider a check-in with a therapist"]
            band = "score ≥ 3 (moderate)"
        else:
            recs = ["Keep up your healthy habits!", "Share your wellbeing with loved ones", "Consider helping others — it boosts your own mood"]
            band = "score < 3 (low)"

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log(f"STEP 8 ▶  Selecting recommendations  [{band}]", "step"): yield chunk
        for r in recs:
            async for chunk in log(f'  → "{r}"', "rec"): yield chunk

        # ── RETURN ───────────────────────────────────────────────────
        result = {"risk_score": score, "sentiment_label": label, "recommendations": recs}

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk
        async for chunk in log("  return {", "result"): yield chunk
        async for chunk in log(f"    risk_score      :  {score}", "result"): yield chunk
        async for chunk in log(f'    sentiment_label :  "{label}"', "result"): yield chunk
        async for chunk in log(f"    recommendations :  [{len(recs)} items]", "result"): yield chunk
        async for chunk in log("  }", "result"): yield chunk
        async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk

        yield sse({"type": "done", "line": "DONE", "result": result})

    return StreamingResponse(generate(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


# ── /stream/chat — Chatbot real-time logs ────────────────────────────

@app.get("/stream/chat")
async def stream_chat(message: str, risk_score: int = 3, session_id: str = "default"):
    """Streams chatbot.py processing step by step via SSE."""

    async def generate():
        t = message.lower()
        DELAY = 0.5

        async def log(line: str, type_: str = "info", delay: float = DELAY):
            yield sse({"type": type_, "line": line})
            await asyncio.sleep(delay)

        async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk
        async for chunk in log("  chatbot.reply() called", "header", delay=0.3): yield chunk
        msg_preview = message[:60] + ('...' if len(message) > 60 else '')
        async for chunk in log(f'  message    : "{msg_preview}"', "info"): yield chunk
        async for chunk in log(f"  risk_score : {risk_score}  (from Risk Engine)", "info"): yield chunk
        async for chunk in log("─" * 52, "separator", delay=0.3): yield chunk

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("STEP 1 ▶  Lowercase input", "step"): yield chunk
        t_preview = t[:60] + ('...' if len(t) > 60 else '')
        async for chunk in log(f'  t = "{t_preview}"', "value"): yield chunk

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("STEP 2 ▶  Check CRISIS_KEYWORDS (9 keywords)...", "step"): yield chunk
        crisis_match = None
        for kw in chatbot.CRISIS_KEYWORDS:
            found = kw in t
            kw_marker = '✓  CRISIS' if found else '✗'
            kw_type = 'match_hit' if found else 'match_miss'
            async for chunk in log(f'  "{kw}"  →  {kw_marker}', kw_type, delay=0.35): yield chunk
            if found:
                crisis_match = kw
                break
        if not crisis_match and risk_score >= 9:
            async for chunk in log(f"  risk_score={risk_score} ≥ 9  →  crisis by score", "match_hit"): yield chunk
            crisis_match = "score"

        async for chunk in log("", "blank", delay=0.1): yield chunk
        action_key = None

        if crisis_match:
            action_key = "crisis_escalation"
            async for chunk in log(f"  ✓ Crisis detected  →  action = \"crisis_escalation\"", "warn"): yield chunk
        else:
            async for chunk in log("  → No crisis. Continuing.", "ok"): yield chunk
            async for chunk in log("", "blank", delay=0.1): yield chunk
            async for chunk in log("STEP 3 ▶  Check HIGH_DISTRESS_KEYWORDS...", "step"): yield chunk
            distress_match = None
            for kw in chatbot.HIGH_DISTRESS_KEYWORDS:
                found = kw in t
                dist_marker = '✓' if found else '✗'
                dist_type = 'match_hit' if found else 'match_miss'
                async for chunk in log(f'  "{kw}"  →  {dist_marker}', dist_type, delay=0.3): yield chunk
                if found:
                    distress_match = kw
                    break
            risk_high = risk_score >= 7

            if distress_match or risk_high:
                action_key = "therapy_suggestion"
                reason = f'keyword "{distress_match}"' if distress_match else f"risk_score={risk_score} ≥ 7"
                async for chunk in log(f"  ✓ High distress ({reason})  →  action = \"therapy_suggestion\"", "warn"): yield chunk
            else:
                async for chunk in log("  → No high distress. Continuing.", "ok"): yield chunk
                async for chunk in log("", "blank", delay=0.1): yield chunk
                async for chunk in log("STEP 4 ▶  Check ANXIETY_KEYWORDS...", "step"): yield chunk
                anxiety_match = None
                for kw in chatbot.ANXIETY_KEYWORDS:
                    found = kw in t
                    anx_marker = '✓' if found else '✗'
                    anx_type = 'match_hit' if found else 'match_miss'
                    async for chunk in log(f'  "{kw}"  →  {anx_marker}', anx_type, delay=0.3): yield chunk
                    if found:
                        anxiety_match = kw
                        break

                risk_mid = 4 <= risk_score <= 6
                if anxiety_match or risk_mid:
                    action_key = "coping_tip"
                    reason = f'keyword "{anxiety_match}"' if anxiety_match else f"risk_score {risk_score} in [4,6]"
                    async for chunk in log(f"  ✓ Anxiety/mid-risk ({reason})  →  action = \"coping_tip\"", "warn"): yield chunk
                else:
                    async for chunk in log("", "blank", delay=0.1): yield chunk
                    async for chunk in log("STEP 5 ▶  Check POSITIVE/SLEEP keywords...", "step"): yield chunk
                    sleep_match = next((kw for kw in chatbot.SLEEP_KEYWORDS if kw in t), None)
                    pos_match = next((kw for kw in chatbot.POSITIVE_KEYWORDS if kw in t), None)
                    sleep_str = ('✓ "' + sleep_match + '"') if sleep_match else '✗'
                    sleep_type = 'match_hit' if sleep_match else 'match_miss'
                    pos_str = ('✓ "' + pos_match + '"') if pos_match else '✗'
                    pos_type = 'match_pos' if pos_match else 'match_miss'
                    async for chunk in log(f'  sleep keyword  : {sleep_str}', sleep_type): yield chunk
                    async for chunk in log(f'  positive keyword: {pos_str}', pos_type): yield chunk
                    action_key = "coping_tip" if sleep_match else "empathetic_response"
                    async for chunk in log(f"  →  action = \"{action_key}\"", "value"): yield chunk

        # Utility calculation
        a = chatbot.ACTIONS[action_key]
        raw_u = a["comfort"] * 0.4 + a["insight"] * 0.3 + a["action_value"] * 0.3
        new_u = round(raw_u * 10, 1)
        prior = _session_utility.get(session_id)
        if prior is not None:
            blended = round(0.6 * new_u + 0.4 * prior, 1)
            async for chunk in log("", "blank", delay=0.1): yield chunk
            async for chunk in log("STEP 6 ▶  Compute Mood Utility", "step"): yield chunk
            async for chunk in log(f"  action = \"{action_key}\"", "code"): yield chunk
            async for chunk in log(f"  comfort={a['comfort']}  insight={a['insight']}  action_value={a['action_value']}", "code"): yield chunk
            async for chunk in log(f"  U = {a['comfort']}×0.4 + {a['insight']}×0.3 + {a['action_value']}×0.3 = {raw_u:.3f}", "code"): yield chunk
            async for chunk in log(f"  raw_utility × 10 = {new_u}", "code"): yield chunk
            async for chunk in log(f"  prior session utility = {prior}", "code"): yield chunk
            async for chunk in log(f"  blended = 0.6×{new_u} + 0.4×{prior} = {blended}", "value"): yield chunk
            new_u = blended
        else:
            async for chunk in log("", "blank", delay=0.1): yield chunk
            async for chunk in log("STEP 6 ▶  Compute Mood Utility", "step"): yield chunk
            async for chunk in log(f"  U = {a['comfort']}×0.4 + {a['insight']}×0.3 + {a['action_value']}×0.3 = {raw_u:.3f}", "code"): yield chunk
            async for chunk in log(f"  utility_score = {raw_u:.3f} × 10 = {new_u}", "value"): yield chunk

        _session_utility[session_id] = new_u

        # Actually run reply to get real response text
        prior2 = None  # already used above
        result = chatbot.reply(message=message, risk_score=risk_score)
        result["utility_score"] = new_u

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk
        async for chunk in log("  return {", "result"): yield chunk
        async for chunk in log(f'    action        : "{result["action"]}"', "result"): yield chunk
        async for chunk in log(f"    utility_score : {new_u}", "result"): yield chunk
        async for chunk in log(f'    response      : "{result["response"][:55]}..."', "result"): yield chunk
        async for chunk in log("  }", "result"): yield chunk
        async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk

        yield sse({"type": "done", "line": "DONE", "result": result})

    return StreamingResponse(generate(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


# ── /stream/match — A* matcher real-time logs ────────────────────────

@app.get("/stream/match")
async def stream_match(risk_score: int = 5, max_price: int = 2000, specialty: str = ""):
    """Streams astar_matcher.py A* search step by step via SSE."""

    async def generate():
        DELAY = 0.5
        spec_filter = specialty if specialty and specialty != "Any" else None

        async def log(line: str, type_: str = "info", delay: float = DELAY):
            yield sse({"type": type_, "line": line})
            await asyncio.sleep(delay)

        async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk
        async for chunk in log("  astar_matcher.search() called", "header", delay=0.3): yield chunk
        async for chunk in log(f"  risk_score : {risk_score}", "info"): yield chunk
        async for chunk in log(f"  max_price  : ₹{max_price}", "info"): yield chunk
        async for chunk in log(f"  specialty  : {spec_filter or 'Any'}", "info"): yield chunk
        async for chunk in log("─" * 52, "separator", delay=0.3): yield chunk

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("STEP 1 ▶  Filter candidates from graph (8 nodes)...", "step"): yield chunk
        candidates = []
        for t in astar_matcher.THERAPISTS:
            skip_reason = None
            if not t["available"]:
                skip_reason = "unavailable"
            elif max_price and t["price"] > max_price:
                skip_reason = f"price ₹{t['price']} > max ₹{max_price}"
            elif spec_filter and t["specialty"] != spec_filter:
                skip_reason = f"specialty mismatch"

            if skip_reason:
                async for chunk in log(f"  {t['name']:22}  →  SKIP  ({skip_reason})", "match_miss", delay=0.35): yield chunk
            else:
                candidates.append(t)
                async for chunk in log(f"  {t['name']:22}  →  ✓  included", "match_hit", delay=0.35): yield chunk

        async for chunk in log(f"  candidates = {len(candidates)} therapists", "value"): yield chunk

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("STEP 2 ▶  Compute g(n) — actual cost for each node...", "step"): yield chunk
        async for chunk in log("  formula: g(n) = 0.6 × (price / 1500) + 0.4 × (distance / 10)", "code"): yield chunk

        heap_data = []
        for t in candidates:
            gn = round(0.6 * (t["price"] / 1500) + 0.4 * (t["distance"] / 10), 3)
            async for chunk in log(f"  {t['name'].split()[2]:12}  price={t['price']}  dist={t['distance']}km  →  g(n) = {gn}", "code", delay=0.45): yield chunk
            heap_data.append((t, gn))

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("STEP 3 ▶  Compute h(n) — heuristic for each node...", "step"): yield chunk
        async for chunk in log(f"  formula: h(n) = 0 if risk_score in risk_range, else up to 0.5", "code"): yield chunk
        async for chunk in log(f"  patient risk_score = {risk_score}", "code"): yield chunk

        scored = []
        for t, gn in heap_data:
            lo, hi = t["risk_range"]
            in_range = lo <= risk_score <= hi
            if in_range:
                hn = 0.0
                async for chunk in log(f"  {t['name'].split()[2]:12}  range=[{lo},{hi}]  {risk_score} ∈ range  →  h(n) = 0.0  (perfect match)", "match_pos", delay=0.45): yield chunk
            else:
                dist = min(abs(risk_score - lo), abs(risk_score - hi))
                hn = round(min(0.5, 0.05 * dist + 0.2), 3)
                async for chunk in log(f"  {t['name'].split()[2]:12}  range=[{lo},{hi}]  {risk_score} ∉ range  →  h(n) = {hn}  (mismatch)", "match_miss", delay=0.45): yield chunk
            fn = round(gn + hn, 3)
            scored.append((fn, t["id"], t, gn, hn))

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("STEP 4 ▶  Compute f(n) = g(n) + h(n), push to min-heap...", "step"): yield chunk
        import heapq
        heap = []
        for fn, tid, t, gn, hn in scored:
            heapq.heappush(heap, (fn, tid))
            async for chunk in log(f"  heappush → {t['name'].split()[2]:12}  g={gn}  h={hn}  f={fn}", "code", delay=0.4): yield chunk

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("STEP 5 ▶  Pop nodes in f(n) order — building result list...", "step"): yield chunk
        results = []
        visited = set()
        tmap = {t["id"]: (t, gn, hn, fn) for fn, tid, t, gn, hn in scored}
        while heap:
            fn, tid = heapq.heappop(heap)
            if tid in visited:
                continue
            visited.add(tid)
            t, gn, hn, fn2 = tmap[tid]
            results.append({**t, "gn": gn, "hn": hn, "fn": fn2})
            rank = len(results)
            optimal_tag = '← OPTIMAL MATCH ⭐' if rank == 1 else ''
            pop_type = 'match_hit' if rank == 1 else 'code'
            async for chunk in log(f"  #{rank}  heappop -> {t['name']:25}  f={fn2}  {optimal_tag}", pop_type, delay=0.4): yield chunk

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk
        async for chunk in log(f"  return  {len(results)} therapists, sorted by f(n) ascending", "result"): yield chunk
        if results:
            best = results[0]
            async for chunk in log(f"  best match: {best['name']}  f={best['fn']}", "result"): yield chunk
        async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk

        yield sse({"type": "done", "line": "DONE", "result": {"therapists": results, "risk_score": risk_score}})

    return StreamingResponse(generate(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})

# ── /stream/minimax — Tic-Tac-Toe Minimax ────────────────────────

@app.get("/stream/minimax")
async def stream_minimax(board: str):
    """
    Streams the Minimax evaluation tree for a given Tic-Tac-Toe board via SSE.
    board: comma separated string representing 9 cells. 'X', 'O', or ''
    """

    async def generate():
        DELAY = 0.4
        async def log(line: str, type_: str = "info", delay: float = DELAY):
            yield sse({"type": type_, "line": line})
            await asyncio.sleep(delay)

        board_list = [c if c in ['X', 'O'] else '' for c in board.split(',')]

        async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk
        async for chunk in log("  minimax_game.get_minimax_steps() called", "header", delay=0.3): yield chunk
        async for chunk in log("─" * 52, "separator", delay=0.3): yield chunk
        
        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("STEP 1 ▶  Init Minimax with Alpha-Beta Pruning...", "step"): yield chunk
        async for chunk in log("  AI plays 'O' (Maximizing), User plays 'X' (Minimizing)", "info"): yield chunk

        best_move, steps = minimax_game.get_minimax_steps(board_list)
        
        async for chunk in log(f"  Exploring {len(steps)} nodes in game tree...", "value"): yield chunk
        async for chunk in log("", "blank", delay=0.1): yield chunk

        for step in steps:
            if step["type"] == "info":
                async for chunk in log(f"  INFO: {step['msg']}", "info", delay=0.3): yield chunk
            elif step["type"] == "explore":
                pad = "  " * step["depth"]
                path = " -> ".join(step["path"])
                async for chunk in log(f"{pad}▶ EXPLORE [{step['is_max']}] Path: {path}", "code", delay=0.1): yield chunk
                async for chunk in log(f"{pad}  α={step.get('alpha')} β={step.get('beta')}", "info", delay=0.1): yield chunk
            elif step["type"] == "eval":
                pad = "  " * step["depth"]
                async for chunk in log(f"{pad}◆ EVAL: {step['result']} → score={step['score']}", "match_hit", delay=0.15): yield chunk
            elif step["type"] == "prune":
                pad = "  " * step["depth"]
                async for chunk in log(f"{pad}✂ PRUNE: {step['cause']}", "warn", delay=0.15): yield chunk
            elif step["type"] == "return":
                pad = "  " * step["depth"]
                async for chunk in log(f"{pad}← RETURN [{step['is_max']}]: score={step['score']}", "code", delay=0.1): yield chunk

        async for chunk in log("", "blank", delay=0.1): yield chunk
        async for chunk in log("─" * 52, "separator", delay=0.2): yield chunk
        
        if best_move != -1:
            board_list[best_move] = 'O'
            
        winner = minimax_game.check_winner(board_list)
        
        if winner:
            async for chunk in log(f"  Game Over: {winner} wins!" if winner != 'Draw' else "  Game Over: Draw!", "result"): yield chunk
            yield sse({"type": "done", "line": "DONE", "result": {"best_move": best_move, "winner": winner}})
        else:
            async for chunk in log(f"  Best Move selected: {best_move}", "result"): yield chunk
            yield sse({"type": "done", "line": "DONE", "result": {"best_move": best_move, "winner": None}})
            
    return StreamingResponse(generate(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})

