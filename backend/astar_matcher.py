"""
astar_matcher.py
Unit 2 — Informed Search
Uses A* Search to find the therapist with the lowest f(n) = g(n) + h(n)

Graph: nodes = therapists, edges = transition cost based on price & distance.
g(n): normalised cost = 0.6 * (price/max_price) + 0.4 * (distance/max_dist)
h(n): heuristic = specialty-risk mismatch (0 if perfect match, up to 0.5 if poor fit)
f(n): total estimated cost — sort ascending → first element is the A* optimal goal.

Also exposes bfs_safe_zones() to find nearest safe zones via BFS.
"""

import heapq
from typing import Optional

THERAPISTS = [
    {"id": 1, "name": "Dr. Priya Sharma",  "emoji": "👩‍⚕️", "specialty": "Anxiety & Depression",     "price": 1200, "distance": 2.1, "risk_range": (0, 8),  "rating": 4.9, "exp": "12 yrs", "available": True},
    {"id": 2, "name": "Dr. Arjun Mehta",   "emoji": "👨‍⚕️", "specialty": "Trauma & PTSD",            "price":  900, "distance": 4.5, "risk_range": (0, 6),  "rating": 4.7, "exp": "8 yrs",  "available": True},
    {"id": 3, "name": "Dr. Kavitha Nair",  "emoji": "👩‍⚕️", "specialty": "Grief & Loss",              "price":  800, "distance": 1.2, "risk_range": (0, 10), "rating": 4.8, "exp": "15 yrs", "available": True},
    {"id": 4, "name": "Dr. Sameer Kapoor", "emoji": "👨‍⚕️", "specialty": "CBT & Mood Disorders",     "price": 1500, "distance": 6.0, "risk_range": (0, 8),  "rating": 4.6, "exp": "10 yrs", "available": False},
    {"id": 5, "name": "Dr. Lakshmi Rao",   "emoji": "👩‍⚕️", "specialty": "Addiction & Recovery",     "price": 1100, "distance": 3.3, "risk_range": (0, 7),  "rating": 4.5, "exp": "9 yrs",  "available": True},
    {"id": 6, "name": "Dr. Rohan Das",     "emoji": "👨‍⚕️", "specialty": "Adolescent Mental Health", "price":  700, "distance": 0.8, "risk_range": (0, 10), "rating": 4.8, "exp": "6 yrs",  "available": True},
    {"id": 7, "name": "Dr. Meena Patel",   "emoji": "👩‍⚕️", "specialty": "Relationship & Couples",   "price": 1300, "distance": 5.2, "risk_range": (0, 5),  "rating": 4.4, "exp": "11 yrs", "available": True},
    {"id": 8, "name": "Dr. Vikram Singh",  "emoji": "👨‍⚕️", "specialty": "OCD & Phobias",            "price":  950, "distance": 2.9, "risk_range": (0, 9),  "rating": 4.7, "exp": "13 yrs", "available": True},
]

MAX_PRICE = 1500.0
MAX_DIST  = 10.0


def _gn(t: dict) -> float:
    """Actual cost: price (60%) + distance (40%), normalised to [0,1]."""
    return round(0.6 * (t["price"] / MAX_PRICE) + 0.4 * (t["distance"] / MAX_DIST), 3)


def _hn(t: dict, risk_score: int) -> float:
    """Heuristic: specialty-risk mismatch. 0 = perfect match."""
    lo, hi = t["risk_range"]
    if lo <= risk_score <= hi:
        return 0.0
    dist = min(abs(risk_score - lo), abs(risk_score - hi))
    return round(min(0.5, 0.05 * dist + 0.2), 3)


def search(risk_score: int, max_price: Optional[int] = None, specialty: Optional[str] = None) -> list[dict]:
    """
    A* search over the therapist graph.
    Returns list sorted by f(n) ascending (best first).
    """
    # Filter candidates
    candidates = []
    for t in THERAPISTS:
        if not t["available"]:
            continue
        if max_price and t["price"] > max_price:
            continue
        if specialty and t["specialty"] != specialty:
            continue
        candidates.append(t)

    # Priority queue: (f_score, therapist_id)
    heap = []
    results = []

    for t in candidates:
        gn = _gn(t)
        hn = _hn(t, risk_score)
        fn = round(gn + hn, 3)
        heapq.heappush(heap, (fn, t["id"]))

    # Pop all in order (goal = lowest f)
    visited = set()
    while heap:
        fn, tid = heapq.heappop(heap)
        if tid in visited:
            continue
        visited.add(tid)
        t = next(x for x in candidates if x["id"] == tid)
        gn = _gn(t)
        hn = _hn(t, risk_score)
        results.append({**t, "gn": gn, "hn": hn, "fn": fn})

    return results


# ── BFS Safe Zones ─────────────────────────────────────────────────

CITY_GRAPH = {
    "Home": ["Park", "Clinic_A"],
    "Park": ["Home", "Clinic_B", "Hospital"],
    "Clinic_A": ["Home", "Hospital"],
    "Clinic_B": ["Park", "Safe_House"],
    "Hospital": ["Park", "Clinic_A", "Crisis_Centre"],
    "Safe_House": ["Clinic_B"],
    "Crisis_Centre": ["Hospital"],
}

SAFE_ZONES = {"Clinic_A", "Clinic_B", "Hospital", "Safe_House", "Crisis_Centre"}


def bfs_safe_zones(start: str = "Home") -> dict:
    """BFS from user's location to find nearest safe zones."""
    from collections import deque
    queue = deque([(start, [start])])
    visited = {start}
    found = []

    while queue:
        node, path = queue.popleft()
        if node in SAFE_ZONES:
            found.append({"location": node, "path": path, "steps": len(path) - 1})
        for neighbor in CITY_GRAPH.get(node, []):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append((neighbor, path + [neighbor]))

    return {"start": start, "safe_zones": found}
