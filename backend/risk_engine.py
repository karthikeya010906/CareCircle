"""
risk_engine.py
Unit 1 — Problem Space & Agents
Performs sentiment analysis on user text to produce a numerical Mental Health State (0-10).
The CareCircle environment is modelled as Partially Observable and Stochastic.
"""

CRISIS_PHRASES = [
    "suicide", "suicidal", "end my life", "kill myself", "want to die",
    "harm myself", "self harm", "can't go on", "no reason to live"
]

HIGH_RISK_WORDS = [
    "hopeless", "worthless", "trapped", "unbearable", "terrified", "panicking",
    "breakdown", "give up", "exhausted mentally", "can't cope", "depressed",
    "depressing", "overwhelmed", "anxious", "panic attack", "numb", "empty"
]

MEDIUM_RISK_WORDS = [
    "worried", "stressed", "tired", "sad", "alone", "lonely", "scared",
    "unhappy", "struggling", "difficult", "upset", "nervous", "overthinking"
]

POSITIVE_WORDS = [
    "happy", "great", "wonderful", "calm", "peaceful", "grateful", "hopeful",
    "excited", "content", "relaxed", "positive", "good", "joyful", "proud"
]


def analyze(text: str) -> dict:
    """
    Returns:
        risk_score       : int 0-10  (0 = very safe, 10 = critical)
        sentiment_label  : str       (Positive / Neutral / Negative)
        recommendations  : list[str]
    """
    t = text.lower()

    # Crisis → immediate escalation
    if any(phrase in t for phrase in CRISIS_PHRASES):
        return {
            "risk_score": 9,
            "sentiment_label": "Negative",
            "recommendations": [
                "Please call iCall immediately: 9152987821",
                "Tell a trusted person you are in crisis",
                "Go to the nearest emergency room if you feel unsafe",
            ],
        }

    high_hits   = sum(1 for w in HIGH_RISK_WORDS   if w in t)
    medium_hits = sum(1 for w in MEDIUM_RISK_WORDS if w in t)
    pos_hits    = sum(1 for w in POSITIVE_WORDS    if w in t)

    # Raw score
    raw = high_hits * 2 + medium_hits * 1 - pos_hits * 1.5
    score = max(0, min(10, round(raw)))

    # Sentiment label
    if score <= 2:
        label = "Positive"
    elif score <= 5:
        label = "Neutral"
    else:
        label = "Negative"

    # Recommendations
    if score >= 8:
        recs = ["Contact a mental health helpline now", "Seek immediate professional support", "Reach out to someone you trust"]
    elif score >= 6:
        recs = ["Consider speaking to a therapist soon", "Try grounding exercises (5-4-3-2-1 senses)", "Connect with supportive people in your life"]
    elif score >= 3:
        recs = ["Practice daily mindfulness meditation", "Journal your thoughts regularly", "Consider a check-in with a therapist"]
    else:
        recs = ["Keep up your healthy habits!", "Share your wellbeing with loved ones", "Consider helping others — it boosts your own mood"]

    return {
        "risk_score": score,
        "sentiment_label": label,
        "recommendations": recs,
    }
