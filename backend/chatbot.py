"""
chatbot.py
Unit 3 — Utility-Based Agents
CareBot is a Utility-Based Agent that selects responses by maximising
a Mood Utility score across three dimensions:
  U = comfort * 0.4 + insight * 0.3 + action_value * 0.3

Actions ranked (highest utility first):
  crisis_escalation > therapy_suggestion > coping_tip > empathetic_response
"""

from typing import Optional

# ── Response library ────────────────────────────────────────────────

ACTIONS = {
    "crisis_escalation": {
        "comfort": 0.9,
        "insight": 0.5,
        "action_value": 1.0,
        "label": "Crisis Escalation",
    },
    "therapy_suggestion": {
        "comfort": 0.7,
        "insight": 0.8,
        "action_value": 0.8,
        "label": "Therapy Suggestion",
    },
    "coping_tip": {
        "comfort": 0.6,
        "insight": 0.7,
        "action_value": 0.6,
        "label": "Coping Tip",
    },
    "empathetic_response": {
        "comfort": 0.8,
        "insight": 0.4,
        "action_value": 0.3,
        "label": "Empathetic Response",
    },
}

CRISIS_KEYWORDS = [
    "suicide", "suicidal", "kill myself", "end my life", "harm myself",
    "self harm", "can't go on", "no reason to live", "want to die",
]

HIGH_DISTRESS_KEYWORDS = [
    "hopeless", "worthless", "give up", "can't cope", "breakdown",
    "terrified", "panicking", "unbearable", "overwhelmed", "depressed",
]

ANXIETY_KEYWORDS = [
    "anxious", "anxiety", "panic attack", "panic", "scared", "worried",
    "nervous", "fear", "stress", "stressed",
]

POSITIVE_KEYWORDS = [
    "happy", "good", "great", "wonderful", "amazing", "calm", "peaceful",
    "excited", "grateful", "content", "hopeful", "joyful",
]

SLEEP_KEYWORDS = ["sleep", "insomnia", "can't sleep", "sleepless", "tired"]

# ── Response templates ───────────────────────────────────────────────

RESPONSES = {
    "crisis_escalation": [
        "I'm very concerned about you right now 🆘. Please call iCall immediately at **9152987821** — they are available 24/7 and will listen without judgment. You are not alone.",
        "What you're sharing tells me you need immediate support. Please reach out to Vandrevala Foundation Helpline: **1860-2662-345** (24/7). You deserve care right now. 💙",
        "I hear you, and I want you to be safe. Please call iCall at **9152987821** or go to your nearest emergency room. Tell someone you trust what you just told me.",
    ],
    "therapy_suggestion": [
        "What you're going through sounds really heavy. Speaking to a therapist regularly can make a meaningful difference — have you tried the **Therapist Match** tab? I can help you find someone suited to your needs. 🌿",
        "Your feelings are completely valid. A professional therapist can offer tools that go beyond what I can provide here. Would you like to explore the **Therapist Match** tab to find someone nearby?",
        "Given what you've shared, I'd gently encourage you to book a session with a therapist. The **Schedule** tab can help you find an available slot that works for you. 💙",
    ],
    "coping_tip": [
        "Try the **4-7-8 breathing technique**: Inhale for 4 seconds, hold for 7 seconds, exhale slowly for 8 seconds. Repeat 3 times. It activates your parasympathetic nervous system. 🌬️",
        "When you feel overwhelmed, the **5-4-3-2-1 grounding technique** helps: name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste. It anchors you to the present moment. 🌱",
        "Journaling can help process difficult emotions — try writing for 5 minutes without stopping. The **Mood Journal** tab is a great place to start. Even a few sentences can lighten the mental load. 📝",
        "Progressive muscle relaxation is very effective: tense each muscle group for 5 seconds, then release for 30 seconds, moving from feet to head. It physically releases stress stored in the body. 🧘",
    ],
    "empathetic_response": [
        "Thank you for sharing that with me. 🌿 Whatever you're feeling right now is valid. Would you like to talk more about it, or would a coping strategy be helpful?",
        "I hear you. It takes courage to talk about how we feel. I'm here to listen — tell me more, or I can suggest something that might help. 💙",
        "That's wonderful to hear! 🌟 Celebrating the good moments matters. What made today feel positive for you? Holding onto these anchors helps during harder times.",
        "You're doing great just by checking in with yourself. 🌱 Self-awareness is the first step toward wellness. Is there anything specific on your mind you'd like to explore?",
    ],
}

SLEEP_RESPONSE = "Poor sleep has a cascading effect on mood and mental health. Try setting a **consistent sleep schedule**, avoid screens 30 minutes before bed, and practice a short body-scan meditation as you lie down. 😴 Would you like more sleep hygiene tips?"

POSITIVE_RESPONSE_IDX = 2  # index in empathetic_response list

# ── Utility function ─────────────────────────────────────────────────

def _utility(action_key: str) -> float:
    a = ACTIONS[action_key]
    return round(a["comfort"] * 0.4 + a["insight"] * 0.3 + a["action_value"] * 0.3, 3)

# ── Agent ─────────────────────────────────────────────────────────────

_response_counters: dict[str, int] = {k: 0 for k in RESPONSES}


def _next_response(key: str) -> str:
    idx = _response_counters[key] % len(RESPONSES[key])
    _response_counters[key] += 1
    return RESPONSES[key][idx]


def reply(message: str, risk_score: int = 3, mood_utility: Optional[float] = None) -> dict:
    """
    Selects the best action for CareBot to take based on:
      - message content (keyword scan)
      - current risk_score (0-10 from Risk Engine)
      - current mood_utility (running session utility)

    Returns:
        response       : str   — the bot's reply
        action         : str   — action label chosen
        utility_score  : float — new mood utility (0-10)
        action_key     : str   — internal key
    """
    t = message.lower()

    # ── Choose action by priority ────────────────────────────────────
    if any(kw in t for kw in CRISIS_KEYWORDS) or risk_score >= 9:
        action_key = "crisis_escalation"
        response = _next_response("crisis_escalation")

    elif risk_score >= 7 or any(kw in t for kw in HIGH_DISTRESS_KEYWORDS):
        action_key = "therapy_suggestion"
        response = _next_response("therapy_suggestion")

    elif any(kw in t for kw in ANXIETY_KEYWORDS) or 4 <= risk_score <= 6:
        action_key = "coping_tip"
        response = _next_response("coping_tip")

    elif any(kw in t for kw in SLEEP_KEYWORDS):
        action_key = "coping_tip"
        response = SLEEP_RESPONSE

    elif any(kw in t for kw in POSITIVE_KEYWORDS) or risk_score <= 2:
        action_key = "empathetic_response"
        response = RESPONSES["empathetic_response"][POSITIVE_RESPONSE_IDX]

    else:
        action_key = "empathetic_response"
        response = _next_response("empathetic_response")

    # ── Calculate utility ────────────────────────────────────────────
    raw_utility = _utility(action_key)
    # Scale to 0-10, blend with prior session utility
    new_utility = round(raw_utility * 10, 1)
    if mood_utility is not None:
        new_utility = round(0.6 * new_utility + 0.4 * mood_utility, 1)

    return {
        "response": response,
        "action": ACTIONS[action_key]["label"],
        "action_key": action_key,
        "utility_score": new_utility,
    }
