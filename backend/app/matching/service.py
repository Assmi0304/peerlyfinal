"""Glue between the API and the matching core. No web-framework imports, so it is testable."""

from __future__ import annotations

from functools import lru_cache

from ..config import DEFAULT_WEIGHTS
from ..embeddings import get_embedder
from ..risk.features import as_row, team_features
from ..risk.model import RiskModel, load_default
from . import score, synthetic
from .models import Project, Student
from .optimiser import optimise_team


@lru_cache(maxsize=1)
def _embedder():
    """Chosen by PEERLY_EMBEDDINGS. None keeps the old stand-in."""
    return get_embedder()


@lru_cache(maxsize=1)
def demo_cohort() -> tuple[Student, ...]:
    """Until real students are in Supabase, the API matches against a synthetic cohort."""
    return tuple(synthetic.make_students(120, seed=0, profile="easy", embedder=_embedder()))


@lru_cache(maxsize=1)
def _risk_model() -> RiskModel | None:
    return load_default()


def risk_report(team: dict[str, Student], project: Project) -> dict | None:
    """How likely the project is to stall, with reasons. None if no risk model is shipped."""
    model = _risk_model()
    if model is None:
        return None
    row = as_row(team_features(team, project))
    p = model.predict_proba(row)
    return {"score": round(p, 3), "level": model.level(p), "reasons": model.explain(row)}


def unknown_roles(role_names: list[str]) -> list[str]:
    return [r for r in role_names if r not in synthetic.ROLES]


def reasons(team: dict[str, Student], project: Project, breakdown: dict[str, float]) -> list[str]:
    out = []
    for role in project.roles:
        s = team[role.name]
        out.append(f"{s.id} as {role.name}: skill match {score.skill_cover(s, role):.0%}")
    out.append(f"Schedule fit between teammates {breakdown['schedule_fit']:.0%}, work-style fit {breakdown['style_fit']:.0%}")
    return out


def match_project(idea: str, role_names: list[str], students: list[Student] | None = None) -> dict:
    project = Project(id="request", idea=idea, roles=tuple(synthetic.make_role(r, _embedder()) for r in role_names))
    pool = list(students) if students is not None else list(demo_cohort())
    team = optimise_team(pool, project)
    breakdown = score.team_score(team, project, DEFAULT_WEIGHTS)
    return {
        "members": [{"role": r.name, "student_id": team[r.name].id} for r in project.roles],
        "score": round(breakdown["total"], 4),
        "breakdown": {k: round(v, 4) for k, v in breakdown.items() if k != "total"},
        "reasons": reasons(team, project, breakdown),
        "risk": risk_report(team, project),
        "data_is_synthetic": students is None,
    }
