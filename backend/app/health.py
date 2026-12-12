"""Health report, kept free of web-framework imports so it is easy to test."""

from __future__ import annotations

from . import __version__
from .config import Settings


def build_health(settings: Settings) -> dict[str, object]:
    return {
        "status": "ok",
        "service": "peerly-matching",
        "version": __version__,
        "env": settings.app_env,
        "weights": settings.weights,
    }
