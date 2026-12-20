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
