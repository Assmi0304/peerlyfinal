"""Where student accounts live. In-memory for development and tests; the Supabase table
(`students`, see supabase/migrations) replaces it for the real deployment."""

from __future__ import annotations

import uuid
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Protocol

from .verifier import VerifiedStudent


@dataclass(frozen=True)
class StudentRecord:
    id: str
    roll_hash: str
    branch: str
    year: int
    consented_at: str


class StudentRepository(Protocol):
    def get(self, student_id: str) -> StudentRecord | None: ...
    def get_by_roll_hash(self, roll_hash: str) -> StudentRecord | None: ...
    def add(self, student: VerifiedStudent) -> StudentRecord: ...
    def delete(self, student_id: str) -> bool: ...


class InMemoryStudentRepository:
    def __init__(self) -> None:
        self._by_id: dict[str, StudentRecord] = {}

    def get(self, student_id: str) -> StudentRecord | None:
        return self._by_id.get(student_id)

    def get_by_roll_hash(self, roll_hash: str) -> StudentRecord | None:
        return next((r for r in self._by_id.values() if r.roll_hash == roll_hash), None)

    def add(self, student: VerifiedStudent) -> StudentRecord:
        if self.get_by_roll_hash(student.roll_hash) is not None:   # one account per student
            raise ValueError("already registered")
        rec = StudentRecord(
            id=str(uuid.uuid4()), roll_hash=student.roll_hash, branch=student.branch, year=student.year,
            consented_at=datetime.now(timezone.utc).isoformat(timespec="seconds"),
        )
        self._by_id[rec.id] = rec
        return rec

    def delete(self, student_id: str) -> bool:
        return self._by_id.pop(student_id, None) is not None


