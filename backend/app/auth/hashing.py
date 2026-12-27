"""Salted hashes for roll numbers and one-time codes (HMAC-SHA256 with a secret salt).

The salt comes from the environment (PEERLY_ROLL_SALT), so a leaked database alone cannot be
used to guess roll numbers or codes offline.
"""

from __future__ import annotations

import hashlib
import hmac


def _h(salt: str, purpose: str, value: str) -> str:
    # `purpose` keeps a roll hash and a code hash from ever being comparable to each other.
    return hmac.new(salt.encode(), f"{purpose}:{value}".encode(), hashlib.sha256).hexdigest()


def hash_roll(roll: str, salt: str) -> str:
    return _h(salt, "roll", roll.strip().upper())


def hash_code(email: str, code: str, salt: str) -> str:
    return _h(salt, "code", f"{normalise_email(email)}|{code}")


def hash_email(email: str, salt: str) -> str:
    return _h(salt, "email", normalise_email(email))


def safe_equal(a: str, b: str) -> bool:
    return hmac.compare_digest(a.encode(), b.encode())


def normalise_email(email: str) -> str:
    return email.strip().lower()
