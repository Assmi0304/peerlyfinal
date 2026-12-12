"""FastAPI entry point. Run with: uvicorn app.main:app --reload --port 8000"""

from __future__ import annotations

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware

from .config import Settings
from .health import build_health
from .matching import service
from .matching.optimiser import Infeasible


class MatchRequest(BaseModel):
    idea: str = Field(min_length=3, max_length=500)
    roles: list[str] = Field(min_length=2, max_length=6)


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or Settings.from_env()
    app = FastAPI(title="Peerly matching service", version="0.1.0")

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_methods=["GET", "POST"],
        allow_headers=["Authorization", "Content-Type"],
    )

    @app.get("/health")
    def health() -> dict[str, object]:
        return build_health(settings)

    @app.post("/match")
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
