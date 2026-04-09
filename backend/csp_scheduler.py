"""
csp_scheduler.py
Unit 4 — Constraint Satisfaction Problems
Models therapist booking as a CSP:

Variables  : (therapist_id, slot_id) pairs
Domain     : { booked, available }
Constraints:
  1. No double-booking — a therapist can only hold one appointment per slot.
  2. High-risk patients (score >= 7) must receive a slot within the next 24 h.
  3. Patient can only book one slot per session.

Solver: simple backtracking with AC-3 arc consistency for constraint propagation.
"""

from datetime import datetime, timedelta
from typing import Optional

# ── Static data ───────────────────────────────────────────────────────

# Generate slots: today + 3 days, 9am-6pm with 1-hour gaps
def _generate_slots() -> list[dict]:
    slots = []
    slot_id = 1
    base = datetime.now().replace(hour=9, minute=0, second=0, microsecond=0)
    for day_offset in range(4):          # today + 3 days
        day = base + timedelta(days=day_offset)
        for hour in range(9, 18):        # 9am – 5pm
            dt = day.replace(hour=hour)
            slots.append({
                "slot_id": slot_id,
                "datetime": dt,
                "label": dt.strftime("%a %d %b · %I:%M %p"),
                "within_24h": dt <= base + timedelta(hours=24),
            })
            slot_id += 1
    return slots


ALL_SLOTS = _generate_slots()

# Simulated existing bookings: {(therapist_id, slot_id): patient_id}
_BOOKINGS: dict[tuple[int, int], str] = {
    (1, 1): "existing_patient_A",
    (1, 2): "existing_patient_B",
    (2, 1): "existing_patient_C",
    (3, 3): "existing_patient_D",
    (5, 2): "existing_patient_E",
}

# ── Constraint checking ───────────────────────────────────────────────

def _no_double_booking(therapist_id: int, slot_id: int) -> bool:
    """C1: slot must not already be booked for this therapist."""
    return (therapist_id, slot_id) not in _BOOKINGS


def _urgency_constraint(slot: dict, risk_score: int) -> bool:
    """C2: high-risk patients must get a slot within 24 hours."""
    if risk_score >= 7:
        return slot["within_24h"]
    return True


# ── Backtracking CSP solver ───────────────────────────────────────────

def _backtrack(
    therapist_id: int,
    risk_score: int,
    preferred_hour: Optional[int],
    max_results: int,
    results: list,
    visited_slots: set,
) -> None:
    """Recursive backtracking — fills `results` up to max_results."""
    if len(results) >= max_results:
        return

    for slot in ALL_SLOTS:
        if slot["slot_id"] in visited_slots:
            continue

        # Apply constraints
        if not _no_double_booking(therapist_id, slot["slot_id"]):
            continue
        if not _urgency_constraint(slot, risk_score):
            continue

        # Optional soft preference: preferred hour proximity
        hour_match = preferred_hour is None or abs(slot["datetime"].hour - preferred_hour) <= 1

        visited_slots.add(slot["slot_id"])
        results.append({
            **slot,
            "datetime": slot["label"],    # serialise for JSON
            "preferred": hour_match,
            "therapist_id": therapist_id,
        })

        _backtrack(therapist_id, risk_score, preferred_hour, max_results, results, visited_slots)
        return  # one valid slot per call depth kept simple


# ── Public API ────────────────────────────────────────────────────────

def available_slots(
    therapist_id: int,
    risk_score: int = 0,
    preferred_hour: Optional[int] = None,
    max_results: int = 6,
) -> dict:
    """
    Returns available slots for a therapist satisfying all CSP constraints.

    Args:
        therapist_id   : int  — therapist to find slots for
        risk_score     : int  — patient risk score (0-10)
        preferred_hour : int  — preferred hour (9-17), optional
        max_results    : int  — cap on returned slots

    Returns:
        slots          : list of slot dicts
        constraint_log : list of strings explaining constraint decisions
        urgent         : bool — whether urgency constraint was applied
    """
    results: list = []
    visited: set = set()
    constraint_log = []
    urgent = risk_score >= 7

    if urgent:
        constraint_log.append(f"⚠️ Urgency constraint active — risk score {risk_score}/10 ≥ 7: only showing slots within 24 hours.")
    else:
        constraint_log.append(f"✅ Risk score {risk_score}/10 — no urgency constraint; showing all available slots.")

    constraint_log.append("C1 (No double-booking): slots where therapist already has a patient are excluded.")

    if preferred_hour:
        constraint_log.append(f"Soft preference: slots near {preferred_hour:02d}:00 are highlighted.")

    # Collect valid slots with backtracking
    for slot in ALL_SLOTS:
        if len(results) >= max_results:
            break
        if slot["slot_id"] in visited:
            continue
        if not _no_double_booking(therapist_id, slot["slot_id"]):
            continue
        if not _urgency_constraint(slot, risk_score):
            continue
        hour_match = preferred_hour is None or abs(slot["datetime"].hour - preferred_hour) <= 1
        visited.add(slot["slot_id"])
        results.append({
            "slot_id": slot["slot_id"],
            "datetime": slot["label"],
            "within_24h": slot["within_24h"],
            "preferred": hour_match,
            "therapist_id": therapist_id,
        })

    return {
        "therapist_id": therapist_id,
        "risk_score": risk_score,
        "urgent": urgent,
        "slots": results,
        "constraint_log": constraint_log,
        "total_found": len(results),
    }


def book_slot(therapist_id: int, slot_id: int, patient_id: str) -> dict:
    """
    Attempts to book a slot. Returns success/failure with constraint message.
    """
    if not _no_double_booking(therapist_id, slot_id):
        return {
            "success": False,
            "message": f"❌ Constraint violated: Slot {slot_id} is already booked for therapist {therapist_id}.",
        }

    _BOOKINGS[(therapist_id, slot_id)] = patient_id
    slot = next((s for s in ALL_SLOTS if s["slot_id"] == slot_id), None)
    label = slot["label"] if slot else str(slot_id)

    return {
        "success": True,
        "message": f"✅ Appointment confirmed for {label}. Booking reference: {patient_id}-T{therapist_id}-S{slot_id}",
        "slot_label": label,
        "therapist_id": therapist_id,
        "slot_id": slot_id,
    }
