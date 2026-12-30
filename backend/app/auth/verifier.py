"""StudentVerifier: the ONE place that decides "is this person a student?".

The rest of Peerly only ever sees a `VerifiedStudent` (hashed roll, branch, year). Swapping the
mock for a real college list or an official SSO later changes this file only.

    MockStudentVerifier   now: about 100 FICTIONAL students on a fake campus domain
    (later)               a college-supplied list plus email code, or official PSIT SSO if approved

RULE: no verifier may ask for, receive or store an ERP password.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol

from .hashing import hash_roll, normalise_email

MOCK_DOMAIN = "students.peerly-sim.example"   # not a real domain; clearly a simulation
BRANCHES = ("CSE", "IT", "ECE", "ME", "EE", "CE")


@dataclass(frozen=True)
class VerifiedStudent:
    """The minimum identity Peerly receives. No name, no email, no roll number."""

    roll_hash: str
    branch: str
    year: int


class StudentVerifier(Protocol):
    def lookup(self, email: str) -> VerifiedStudent | None:
        """Return the verified student for this email, or None if it is not a student."""


class MockStudentVerifier:
    """About 100 fictional students: sim0001 ... sim0100 at the fake simulation domain."""

    def __init__(self, salt: str, count: int = 100) -> None:
        self._by_email: dict[str, VerifiedStudent] = {}
        self._handle_by_hash: dict[str, str] = {}
        for i in range(1, count + 1):
            roll = f"SIM-{i:04d}"   # deliberately NOT the shape of a real roll number
            self._by_email[f"sim{i:04d}@{MOCK_DOMAIN}"] = VerifiedStudent(
                roll_hash=hash_roll(roll, salt),
                branch=BRANCHES[(i - 1) % len(BRANCHES)],
                year=1 + (i - 1) % 4,
            )
            self._handle_by_hash[hash_roll(roll, salt)] = f"sim{i:04d}"

    def lookup(self, email: str) -> VerifiedStudent | None:
        return self._by_email.get(normalise_email(email))

    def handle_for(self, roll_hash: str) -> str | None:
        """The pseudonymous cohort handle (sim0047) for a student. Used to put them in teams."""
        return self._handle_by_hash.get(roll_hash)

    def emails(self) -> list[str]:
        """Fictional login emails, for demos and tests."""
        return sorted(self._by_email)
