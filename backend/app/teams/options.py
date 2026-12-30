"""A signed "team option": proof that THIS server offered THIS team to THIS student.

POST /teams takes only this token, never a list of people typed by the client. Otherwise anyone
could put any student into a team just by sending a made-up member list. The token is a normal
signed JWT (HS256) with its own audience, so it can never be used as a login token.
"""

from __future__ import annotations

import time

import jwt

AUDIENCE = "peerly-team-option"
TTL_SECONDS = 60 * 60


class OptionTokenError(Exception):
    pass


def sign_option(secret: str, owner: str, idea: str, members: list[dict]) -> str:
    now = int(time.time())
    payload = {"aud": AUDIENCE, "sub": owner, "iat": now, "exp": now + TTL_SECONDS,
               "idea": idea, "members": [{"role": m["role"], "student_id": m["student_id"]} for m in members]}
    return jwt.encode(payload, secret, algorithm="HS256")


def read_option(secret: str, token: str) -> dict:
    try:
        return jwt.decode(token, secret, algorithms=["HS256"], audience=AUDIENCE,
                          options={"require": ["exp", "sub", "members", "idea"]})
    except jwt.PyJWTError as exc:
        raise OptionTokenError("invalid or expired team option") from exc
