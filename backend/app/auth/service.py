"""The login logic, with no web-framework code so it is easy to test and explain.

Flow:  request_code(email)  ->  student gets a one-time code by email
       verify_code(email, code, consent)  ->  short-lived session token
       authenticate(token)  /  logout(token)  /  delete_account(token)

Safe by design: the same reply whether or not an email is a student (no guessing who is on the
platform); codes are hashed, expire, work once and lock after 5 wrong tries; everything is
rate limited; nothing secret is ever logged.
"""

from __future__ import annotations

import time
from dataclasses import dataclass
from typing import Callable

from .hashing import normalise_email
from .otp import OtpStore
from .ratelimit import RateLimiter
from .repository import StudentRecord, StudentRepository
from .sender import EmailSender
from .tokens import TokenError, TokenIssuer
from .verifier import StudentVerifier


class AuthError(Exception):
    """Base class. `public` is the only text a student ever sees."""

    public = "Something went wrong."


class RateLimited(AuthError):
    public = "Too many attempts. Please wait a few minutes and try again."


class InvalidCode(AuthError):
    public = "That code is wrong or has expired. Request a new one."


class ConsentRequired(AuthError):
    public = "Please read and accept the consent notice to create your account."


class Unauthorized(AuthError):
    public = "Please log in first."


@dataclass(frozen=True)
class LoginResult:
    token: str
    student: StudentRecord
    new_account: bool


class AuthService:
    def __init__(
        self,
        verifier: StudentVerifier,
        repo: StudentRepository,
        otp: OtpStore,
        sender: EmailSender,
        tokens: TokenIssuer,
        clock: Callable[[], float] = time.monotonic,
        ip_limit_scale: int = 1,
        revocations: "set[str] | None" = None,
    ) -> None:
        self._verifier = verifier
        self._repo = repo
        self._otp = otp
        self._sender = sender
        self._tokens = tokens
        window = 15 * 60
        self._code_requests_per_email = RateLimiter(3, window, clock)
        self._code_requests_per_ip = RateLimiter(10 * ip_limit_scale, window, clock)
        self._verify_tries_per_ip = RateLimiter(30 * ip_limit_scale, window, clock)
        # logged-out token ids (tokens are short-lived anyway). Anything with `in` and `.add` works,
        # so production can keep them in the database and survive a restart.
        self._revoked = revocations if revocations is not None else set()

    def handle_for(self, record: StudentRecord) -> str | None:
        """Cohort handle for a logged-in student (None if the verifier has no such idea)."""
        fn = getattr(self._verifier, "handle_for", None)
        return fn(record.roll_hash) if fn else None

    @property
    def sender(self) -> EmailSender:
        return self._sender

    # --- step 1 -------------------------------------------------------------------------
    def request_code(self, email: str, ip: str) -> None:
        """Always looks the same from outside. Only a real student actually gets a code."""
        email = normalise_email(email)
        if not self._code_requests_per_ip.allow(ip) or not self._code_requests_per_email.allow(email):
            raise RateLimited()
        if self._verifier.lookup(email) is None:
            return   # not a student: say nothing different
        self._sender.send_code(email, self._otp.issue(email))

    # --- step 2 -------------------------------------------------------------------------
    def verify_code(self, email: str, code: str, ip: str, consent: bool) -> LoginResult:
        email = normalise_email(email)
        if not self._verify_tries_per_ip.allow(ip):
            raise RateLimited()
        student = self._verifier.lookup(email)
        if student is None or not self._otp.check(email, code):
            raise InvalidCode()          # same answer for "not a student" and "wrong code"
        existing = self._repo.get_by_roll_hash(student.roll_hash)
        if existing is None and not consent:
            raise ConsentRequired()      # code stays valid so they can tick the box and retry
        self._otp.consume(email)         # the code can never be used again
        record = existing or self._repo.add(student)   # one account per student: a repeat just logs in
        return LoginResult(self._tokens.issue(record.id), record, new_account=existing is None)

    # --- logged-in actions --------------------------------------------------------------
    def authenticate(self, token: str) -> StudentRecord:
        try:
            claims = self._tokens.decode(token)
        except TokenError:
            raise Unauthorized() from None
        if claims.jti in self._revoked:
            raise Unauthorized()
        record = self._repo.get(claims.student_id)
        if record is None:               # e.g. the account was deleted
            raise Unauthorized()
        return record

    def logout(self, token: str) -> None:
        try:
            self._revoked.add(self._tokens.decode(token).jti)
        except TokenError:
            pass                          # already invalid: nothing to do

    def delete_account(self, token: str) -> None:
        """Delete-my-data: the account is removed and the token stops working."""
        record = self.authenticate(token)
        self._repo.delete(record.id)
        self.logout(token)
