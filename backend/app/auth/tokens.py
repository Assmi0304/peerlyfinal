"""Short-lived session tokens: standard signed JWTs (PyJWT, HS256), not home-made crypto.

The claims match what Supabase uses (`sub`, `role`, `aud`, `exp`), so when PEERLY_JWT_SECRET is
set to the Supabase project's JWT secret, Supabase row-level security sees `auth.uid()` = the
student's id with no other change.
"""

from __future__ import annotations

import time
import uuid
from dataclasses import dataclass

import jwt

AUDIENCE = "authenticated"


class TokenError(Exception):
    """Bad, expired or tampered token."""


@dataclass(frozen=True)
class Claims:
    student_id: str
    jti: str
    expires_at: int


class TokenIssuer:
    def __init__(self, secret: str, ttl_seconds: int) -> None:
        self._secret = secret
        self._ttl = ttl_seconds

    def issue(self, student_id: str) -> str:
        now = int(time.time())
        payload = {
            "sub": student_id, "role": "authenticated", "aud": AUDIENCE,
            "iat": now, "exp": now + self._ttl, "jti": uuid.uuid4().hex,
        }
        return jwt.encode(payload, self._secret, algorithm="HS256")

    def decode(self, token: str) -> Claims:
        try:
            data = jwt.decode(
                token, self._secret, algorithms=["HS256"], audience=AUDIENCE,
                options={"require": ["exp", "sub", "jti"]},
            )
        except jwt.PyJWTError as exc:   # expired, bad signature, wrong audience, malformed...
            raise TokenError("invalid token") from exc
        return Claims(data["sub"], data["jti"], int(data["exp"]))
