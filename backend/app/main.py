"""FastAPI entry point. Run with: uvicorn app.main:app --reload --port 8000"""

from __future__ import annotations

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .auth.otp import OtpStore
from .auth.repository import InMemoryStudentRepository, StudentRecord
from .auth.sender import DevConsoleSender, ScreenCodeSender
from .auth.hashing import normalise_email
from .auth.supabase_store import SupabaseOtpStore, SupabaseRest, SupabaseRevocations, SupabaseStudentRepository
from .auth.service import AuthError, AuthService, ConsentRequired, InvalidCode, RateLimited, Unauthorized
from .auth.tokens import TokenIssuer
from .auth.verifier import MockStudentVerifier
from .config import Settings
from .health import build_health
from .matching import service
from .matching.optimiser import Infeasible
from .roles.extract import Extractor, KeywordExtractor, get_extractor


class MatchRequest(BaseModel):
    idea: str = Field(min_length=3, max_length=500)
    roles: list[str] = Field(min_length=2, max_length=6)


class RolesRequest(BaseModel):
    idea: str = Field(min_length=3, max_length=500)


class CodeRequest(BaseModel):
    email: str = Field(min_length=3, max_length=254)


class CodeVerify(BaseModel):
    email: str = Field(min_length=3, max_length=254)
    code: str = Field(min_length=4, max_length=12)
    consent: bool = False   # must be true the first time (creating an account)


def build_auth_service(settings: Settings, db_transport=None) -> AuthService:
    """Fictional students. Accounts, codes and logouts live in memory, or in Supabase when
    PEERLY_STORAGE=supabase. `db_transport` is only for tests."""
    ttl = settings.token_ttl_minutes * 60
    if settings.storage == "supabase":
        db = SupabaseRest(settings.supabase_url, settings.supabase_service_key, db_transport)
        repo = SupabaseStudentRepository(db)
        otp = SupabaseOtpStore(settings.roll_salt, db)
        revocations = SupabaseRevocations(db, ttl)
    else:
        repo, otp, revocations = InMemoryStudentRepository(), OtpStore(settings.roll_salt), None
    return AuthService(
        verifier=MockStudentVerifier(settings.roll_salt),
        repo=repo,
        otp=otp,
        revocations=revocations,
        sender=ScreenCodeSender(True) if settings.demo_show_code else DevConsoleSender(settings.app_env),
        tokens=TokenIssuer(settings.jwt_secret, settings.token_ttl_minutes * 60),
        ip_limit_scale=settings.ip_limit_scale,
    )


_STATUS = {RateLimited: 429, InvalidCode: 400, ConsentRequired: 422, Unauthorized: 401}


def _http(exc: AuthError) -> HTTPException:
    return HTTPException(status_code=_STATUS.get(type(exc), 400), detail=exc.public)


def _bearer(request: Request) -> str:
    header = request.headers.get("authorization", "")
    scheme, _, token = header.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(status_code=401, detail=Unauthorized.public)
    return token


def create_app(
    settings: Settings | None = None,
    auth: AuthService | None = None,
    extractor: Extractor | None = None,
) -> FastAPI:
    settings = settings or Settings.from_env()
    auth = auth or build_auth_service(settings)
    extractor = extractor or get_extractor(settings.role_extractor)
    app = FastAPI(title="Peerly matching service", version="0.1.0")
    app.state.auth = auth

    def current_student(request: Request) -> StudentRecord:
        try:
            return auth.authenticate(_bearer(request))
        except AuthError as exc:
            raise _http(exc) from None

    def match_guard(request: Request) -> None:
        if settings.require_auth:
            current_student(request)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_methods=["GET", "POST", "DELETE"],
        allow_headers=["Authorization", "Content-Type"],
    )

    @app.get("/health")
    def health() -> dict[str, object]:
        return {**build_health(settings), "demo_show_code": settings.demo_show_code, "storage": settings.storage}

    def client_ip(request: Request) -> str:
        if settings.trust_proxy:
            # Behind Render's proxy every request looks like it comes from the proxy. The proxy
            # appends the real client address LAST; earlier entries can be forged by the client.
            forwarded = request.headers.get("x-forwarded-for", "").split(",")[-1].strip()
            if forwarded:
                return forwarded
        return request.client.host if request.client else "unknown"

    @app.post("/auth/request-code")
    def request_code(req: CodeRequest, request: Request) -> dict[str, str]:
        try:
            auth.request_code(req.email, client_ip(request))
        except AuthError as exc:
            raise _http(exc) from None
        # Same reply whether or not the email is a student.
        reply = {"status": "If this email belongs to a student, a code has been sent."}
        sender = auth.sender
        if settings.demo_show_code and isinstance(sender, ScreenCodeSender):
            # Simulation only: the demo students are fictional and public, so showing the code
            # (and so who is a student) leaks nothing real. Never enabled for a real pilot.
            code = sender.take(normalise_email(req.email))
            if code:
                reply["demo_code"] = code
        return reply

    @app.post("/auth/verify-code")
    def verify_code(req: CodeVerify, request: Request) -> dict:
        try:
            result = auth.verify_code(req.email, req.code, client_ip(request), req.consent)
        except AuthError as exc:
            raise _http(exc) from None
        return {
            "access_token": result.token, "token_type": "bearer",
            "expires_in": settings.token_ttl_minutes * 60, "new_account": result.new_account,
        }

    @app.post("/auth/logout")
    def logout(request: Request) -> dict[str, str]:
        auth.logout(_bearer(request))
        return {"status": "logged out"}

    @app.get("/me")
    def me(student: StudentRecord = Depends(current_student)) -> dict:
        # Only what the student needs. Never the roll hash.
        return {"id": student.id, "branch": student.branch, "year": student.year, "consented_at": student.consented_at}

    @app.delete("/me")
    def delete_me(request: Request) -> dict[str, str]:
        try:
            auth.delete_account(_bearer(request))
        except AuthError as exc:
            raise _http(exc) from None
        return {"status": "your account and data were deleted"}

    @app.post("/roles", dependencies=[Depends(match_guard)])
    def roles(req: RolesRequest) -> dict:
        """Idea in, roles out. Uses Qwen if configured; if it fails or answers too little, the
        keyword rules answer instead, and `source` always tells the truth about which one did."""
        source = extractor.name
        try:
            found = extractor.extract(req.idea)
        except RuntimeError:
            found = []
        if len(found) < 2:
            found, source = KeywordExtractor().extract(req.idea), "keyword rules"
        return {"roles": found, "source": source}

    @app.post("/match", dependencies=[Depends(match_guard)])
    def match(req: MatchRequest) -> dict:
        bad = service.unknown_roles(req.roles)
        if bad or len(set(req.roles)) != len(req.roles):
            raise HTTPException(status_code=422, detail=f"unknown or repeated roles: {bad}")
        try:
            return service.match_project(req.idea, req.roles)
        except Infeasible:
            raise HTTPException(status_code=409, detail="no team satisfies the rules")

    return app


app = create_app()
