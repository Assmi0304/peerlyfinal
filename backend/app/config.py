"""Settings read from environment variables (see .env.example).

Kept as a plain dataclass so it has no dependency beyond the standard library
and can be tested without installing the web stack.
"""

from __future__ import annotations

import os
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
        default_factory=lambda: ["http://localhost:3000"]
    )
    weights: dict[str, float] = field(default_factory=lambda: dict(DEFAULT_WEIGHTS))

    @classmethod
    def from_env(cls, env: dict[str, str] | None = None) -> "Settings":
        env = dict(os.environ) if env is None else env
        origins = _csv(env.get("ALLOWED_ORIGINS", "http://localhost:3000"))
        return cls(
            app_env=env.get("APP_ENV", "development"),
            allowed_origins=origins,
            weights=validate_weights(dict(DEFAULT_WEIGHTS)),
        )
