"""Email one-time codes. Codes are random, stored only as a salted hash, expire, work once,
and lock after too many wrong tries."""

from __future__ import annotations

import secrets
import time
from dataclasses import dataclass
from typing import Callable

from .hashing import hash_code, normalise_email, safe_equal

CODE_DIGITS = 6
EXPIRY_SECONDS = 10 * 60
MAX_TRIES = 5


@dataclass
class _Pending:
    code_hash: str
    expires_at: float
    tries: int = 0


class OtpStore:
    def __init__(self, salt: str, clock: Callable[[], float] = time.monotonic) -> None:
        self._salt = salt
        self._clock = clock
        self._pending: dict[str, _Pending] = {}

    def issue(self, email: str) -> str:
        """Create a new code (replaces any older one for this email) and return it ONCE."""
        email = normalise_email(email)
        code = f"{secrets.randbelow(10 ** CODE_DIGITS):0{CODE_DIGITS}d}"
        self._pending[email] = _Pending(hash_code(email, code, self._salt), self._clock() + EXPIRY_SECONDS)
        return code

    def check(self, email: str, code: str) -> bool:
        """True if the code is right. Does not use it up. A wrong try counts; too many wipe the code."""
        email = normalise_email(email)
        p = self._pending.get(email)
        if p is None:
            return False
        if self._clock() >= p.expires_at:
            del self._pending[email]
            return False
        p.tries += 1
        ok = safe_equal(p.code_hash, hash_code(email, str(code), self._salt))
        if ok:
            p.tries -= 1  # a right code is not a failed try
            return True
        if p.tries >= MAX_TRIES:
            del self._pending[email]   # locked: they must request a fresh code (which is rate limited)
        return False

    def consume(self, email: str) -> None:
        """Use the code up so it can never work again."""
        self._pending.pop(normalise_email(email), None)
