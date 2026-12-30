"""Storage in Supabase (Postgres) through its REST interface, for the real deployment.

The backend talks to the database with the SERVICE ROLE key. That key skips row-level security,
so it lives ONLY in the server's environment settings (never in git, chat or the browser). Row-level
security still protects the data from anyone using the public (anon) key.

What is stored here: students (salted roll hash, branch, year, consent time), one-time codes
(hashes only) and logged-out token ids. Never an email address or a password.
"""

from __future__ import annotations

import time
from datetime import datetime, timezone
from typing import Any, Callable

import httpx

from .hashing import hash_code, hash_email, safe_equal
from .otp import EXPIRY_SECONDS, MAX_TRIES, CODE_DIGITS
from .repository import StudentRecord
from .verifier import VerifiedStudent

import secrets


class StorageError(RuntimeError):
    """The database could not be reached or refused. Callers show a generic message."""


def _iso(epoch: float) -> str:
    return datetime.fromtimestamp(epoch, tz=timezone.utc).isoformat(timespec="seconds")


def _epoch(iso: str) -> float:
    return datetime.fromisoformat(iso.replace("Z", "+00:00")).timestamp()


class SupabaseRest:
    """A very small PostgREST client (only what Peerly needs)."""

    def __init__(self, url: str, service_key: str, transport: httpx.BaseTransport | None = None) -> None:
        if not url or not service_key:
            raise ValueError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for supabase storage")
        headers = {"apikey": service_key, "Content-Type": "application/json"}
        if not service_key.startswith("sb_secret_"):
            # The old-style service_role key is a JWT and goes in both headers. The newer "sb_secret_..."
            # keys are not JWTs: they go in the apikey header only.
            headers["Authorization"] = f"Bearer {service_key}"
        self._http = httpx.Client(
            base_url=url.rstrip("/") + "/rest/v1",
            headers=headers,
            timeout=10,
            transport=transport,
        )

    def request(self, method: str, table: str, *, params: dict[str, str] | None = None,
                json: Any = None, prefer: str = "return=representation") -> list[dict]:
        try:
            r = self._http.request(method, f"/{table}", params=params, json=json, headers={"Prefer": prefer})
        except httpx.HTTPError:
            raise StorageError("database unreachable") from None
        if r.status_code == 409:
            raise ValueError("conflict")
        if r.status_code >= 400:
            raise StorageError(f"database error {r.status_code}")   # body is NOT passed on: it may echo data
        return r.json() if r.content else []


def _record(row: dict) -> StudentRecord:
    return StudentRecord(
        id=row["id"], roll_hash=row["roll_hash"], branch=row.get("branch") or "", year=int(row.get("year") or 0),
        consented_at=row["consented_at"],
    )


class SupabaseStudentRepository:
    def __init__(self, db: SupabaseRest) -> None:
        self._db = db

    def get(self, student_id: str) -> StudentRecord | None:
        rows = self._db.request("GET", "students", params={"id": f"eq.{student_id}", "select": "*", "limit": "1"})
        return _record(rows[0]) if rows else None

    def get_by_roll_hash(self, roll_hash: str) -> StudentRecord | None:
        rows = self._db.request("GET", "students", params={"roll_hash": f"eq.{roll_hash}", "select": "*", "limit": "1"})
        return _record(rows[0]) if rows else None

    def add(self, student: VerifiedStudent) -> StudentRecord:
        try:
            rows = self._db.request("POST", "students", json={
                "roll_hash": student.roll_hash, "branch": student.branch, "year": student.year,
                "consented_at": _iso(time.time()),
            })
        except ValueError:
            raise ValueError("already registered") from None   # one account per student
        return _record(rows[0])

    def delete(self, student_id: str) -> bool:
        rows = self._db.request("DELETE", "students", params={"id": f"eq.{student_id}"})
        return bool(rows)


class SupabaseOtpStore:
    """Same rules as the in-memory OtpStore: hashed, 10 minutes, 5 tries, single use. The try counter
    is raised with a conditional update so two parallel guesses cannot share one try."""

    def __init__(self, salt: str, db: SupabaseRest, clock: Callable[[], float] = time.time) -> None:
        self._salt, self._db, self._clock = salt, db, clock

    def _key(self, email: str) -> str:
        return hash_email(email, self._salt)

    def issue(self, email: str) -> str:
        code = f"{secrets.randbelow(10 ** CODE_DIGITS):0{CODE_DIGITS}d}"
        self._db.request(
            "POST", "otp_codes", params={"on_conflict": "email_hash"},
            json={"email_hash": self._key(email), "code_hash": hash_code(email, code, self._salt),
                  "expires_at": _iso(self._clock() + EXPIRY_SECONDS), "tries": 0},
            prefer="resolution=merge-duplicates,return=representation",
        )
        return code

    def check(self, email: str, code: str) -> bool:
        key = self._key(email)
        for _ in range(5):
            rows = self._db.request("GET", "otp_codes", params={"email_hash": f"eq.{key}", "select": "*"})
            if not rows:
                return False
            row = rows[0]
            if self._clock() >= _epoch(row["expires_at"]):
                self.consume(email)
                return False
            ok = safe_equal(row["code_hash"], hash_code(email, str(code), self._salt))
            tries = int(row["tries"]) + (0 if ok else 1)
            if not ok and tries >= MAX_TRIES:
                self.consume(email)       # locked: must request a fresh code
                return False
            if ok:
                return True
            # wrong code: count the try only if nobody else changed the counter meanwhile
            won = self._db.request("PATCH", "otp_codes",
                                   params={"email_hash": f"eq.{key}", "tries": f"eq.{row['tries']}"},
                                   json={"tries": tries})
            if won:
                return False
        return False

    def consume(self, email: str) -> None:
        self._db.request("DELETE", "otp_codes", params={"email_hash": f"eq.{self._key(email)}"})


class SupabaseRevocations:
    """Logged-out token ids. Behaves like a set (`in` and `.add`) so AuthService needs no change."""

    def __init__(self, db: SupabaseRest, ttl_seconds: int, clock: Callable[[], float] = time.time) -> None:
        self._db, self._ttl, self._clock = db, ttl_seconds, clock

    def add(self, jti: str) -> None:
        now = self._clock()
        self._db.request("DELETE", "revoked_tokens", params={"expires_at": f"lt.{_iso(now)}"})   # tidy up old ones
        self._db.request("POST", "revoked_tokens", params={"on_conflict": "jti"},
                         json={"jti": jti, "expires_at": _iso(now + self._ttl + 60)},
                         prefer="resolution=merge-duplicates,return=representation")

    def __contains__(self, jti: object) -> bool:
        rows = self._db.request("GET", "revoked_tokens", params={"jti": f"eq.{jti}", "select": "jti"})
        return bool(rows)
