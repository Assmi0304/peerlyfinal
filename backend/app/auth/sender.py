"""How a one-time code reaches the student.

DevConsoleSender prints the code to the terminal. It is for the SIMULATION only (fictional
students) and refuses to run unless APP_ENV=development, so real codes can never end up in a
production console. It prints with print(), not the logging system, so codes stay out of logs.
A real sender (Supabase mail or another email service) implements the same one method.
"""

from __future__ import annotations

import sys
from typing import Protocol


class EmailSender(Protocol):
    def send_code(self, email: str, code: str) -> None: ...


class DevConsoleSender:
    def __init__(self, app_env: str) -> None:
        if app_env != "development":
            raise RuntimeError("DevConsoleSender is for development only; configure a real EmailSender")

    def send_code(self, email: str, code: str) -> None:
        print(f"[SIMULATION ONLY] login code for {email}: {code}", file=sys.stderr)


class ScreenCodeSender:
    """PUBLIC DEMO ONLY. Keeps the code so the server can show it on screen in a marked simulation box.
    The students are fictional, so nothing private is shown. Turned on only by PEERLY_DEMO_SHOW_CODE=true,
    which must never be set for a real pilot (real codes must go to the student's own inbox)."""

    def __init__(self, demo_enabled: bool) -> None:
        if not demo_enabled:
            raise RuntimeError("ScreenCodeSender needs PEERLY_DEMO_SHOW_CODE=true (simulation only)")
        self._last: dict[str, str] = {}

    def send_code(self, email: str, code: str) -> None:
        self._last[email] = code

    def take(self, email: str) -> str | None:
        """Hand the code over once, then forget it."""
        return self._last.pop(email, None)
