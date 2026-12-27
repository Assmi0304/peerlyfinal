"""Settings read from environment variables (see .env.example).

Kept as a plain dataclass so it has no dependency beyond the standard library
and can be tested without installing the web stack.
"""

from __future__ import annotations

import os
import secrets
from dataclasses import dataclass, field

# Initial score weights from the project plan. They are a starting point and
# will be learned/tuned in the evaluation step, so they live in one place.
DEFAULT_WEIGHTS: dict[str, float] = {
    "skill_cover": 0.35,
    "embed_sim": 0.25,
    "schedule_fit": 0.15,
    "style_fit": 0.15,
    "evidence": 0.10,
}


MIN_SECRET_LEN = 32


def validate_weights(weights: dict[str, float]) -> dict[str, float]:
    """Return the weights if they are non-negative and sum to 1, else raise."""
    if any(w < 0 for w in weights.values()):
        raise ValueError("weights must be non-negative")
    total = sum(weights.values())
    if abs(total - 1.0) > 1e-9:
        raise ValueError(f"weights must sum to 1.0, got {total}")
    return weights


def _csv(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


@dataclass(frozen=True)
class Settings:
    app_env: str = "development"
    allowed_origins: list[str] = field(
        default_factory=lambda: ["http://localhost:5173"]
    )
    weights: dict[str, float] = field(default_factory=lambda: dict(DEFAULT_WEIGHTS))
    # --- login and security (Step 5). Secrets come from the environment only, never from git.
    jwt_secret: str = field(default="", repr=False)   # signs short-lived session tokens
    roll_salt: str = field(default="", repr=False)    # salt for hashing roll numbers and codes
    token_ttl_minutes: int = 15
    require_auth: bool = True                         # /match and /roles need a logged-in student
    storage: str = "memory"                           # "memory" (restart forgets everyone) or "supabase"
    supabase_url: str = ""
    supabase_service_key: str = field(default="", repr=False)   # SERVER ONLY, skips row-level security
    trust_proxy: bool = False                         # behind Render's proxy: read the real client address
    ip_limit_scale: int = 1                           # >1 ONLY during a load test from one machine
    demo_show_code: bool = False                      # PUBLIC SIMULATION ONLY: show the code on screen
    role_extractor: str = "keyword"                   # "keyword" or "ollama" (Qwen2.5 on this machine)

    @classmethod
    def from_env(cls, env: dict[str, str] | None = None) -> "Settings":
        env = dict(os.environ) if env is None else env
        origins = _csv(env.get("ALLOWED_ORIGINS", "http://localhost:5173"))
        app_env = env.get("APP_ENV", "development")
        jwt_secret = env.get("PEERLY_JWT_SECRET", "")
        roll_salt = env.get("PEERLY_ROLL_SALT", "")
        if app_env == "production":
            # Never start a real deployment with missing or weak secrets.
            if len(jwt_secret) < MIN_SECRET_LEN or len(roll_salt) < MIN_SECRET_LEN:
                raise ValueError(
                    f"PEERLY_JWT_SECRET and PEERLY_ROLL_SALT must be set (at least {MIN_SECRET_LEN} characters) in production"
                )
        else:
            # Development and tests: a random secret per start. Tokens stop working on restart.
            jwt_secret = jwt_secret or secrets.token_urlsafe(32)
            roll_salt = roll_salt or secrets.token_urlsafe(32)
        storage = env.get("PEERLY_STORAGE", "memory").strip().lower()
        if storage not in ("memory", "supabase"):
            raise ValueError("PEERLY_STORAGE must be memory or supabase")
        if storage == "supabase" and not (env.get("SUPABASE_URL") and env.get("SUPABASE_SERVICE_ROLE_KEY")):
            raise ValueError("PEERLY_STORAGE=supabase needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY")
        if len(jwt_secret) < MIN_SECRET_LEN:
            raise ValueError(f"PEERLY_JWT_SECRET must be at least {MIN_SECRET_LEN} characters")
        return cls(
            app_env=app_env,
            allowed_origins=origins,
            weights=validate_weights(dict(DEFAULT_WEIGHTS)),
            jwt_secret=jwt_secret,
            roll_salt=roll_salt,
            token_ttl_minutes=int(env.get("PEERLY_TOKEN_TTL_MINUTES", "15")),
            require_auth=env.get("PEERLY_REQUIRE_AUTH", "true").strip().lower() not in ("0", "false", "no"),
            storage=storage,
            supabase_url=env.get("SUPABASE_URL", "").strip(),
            supabase_service_key=env.get("SUPABASE_SERVICE_ROLE_KEY", "").strip(),
            trust_proxy=env.get("PEERLY_TRUST_PROXY", "false").strip().lower() in ("1", "true", "yes"),
            ip_limit_scale=max(1, int(env.get("PEERLY_IP_LIMIT_SCALE", "1"))),
            demo_show_code=env.get("PEERLY_DEMO_SHOW_CODE", "false").strip().lower() in ("1", "true", "yes"),
            role_extractor=env.get("PEERLY_ROLE_EXTRACTOR", "keyword").strip().lower(),
        )
