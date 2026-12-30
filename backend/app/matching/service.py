"""Glue between the API and the matching core. No web-framework imports, so it is testable."""

from __future__ import annotations

from dataclasses import replace
from functools import lru_cache

from ..config import DEFAULT_WEIGHTS
from ..embeddings import get_embedder
from ..risk.features import as_row, team_features
from ..risk.model import RiskModel, load_default
from . import score, synthetic
from .models import Project, Student
from .optimiser import optimise_teams


COHORT_SIZE = 100   # equals the number of fictional login accounts


@lru_cache(maxsize=1)
def _embedder():
    """Chosen by PEERLY_EMBEDDINGS. None keeps the old stand-in."""
    return get_embedder()


@lru_cache(maxsize=1)
def demo_cohort() -> tuple[Student, ...]:
    """Until real students are in Supabase, the API matches against a synthetic cohort."""
    students = synthetic.make_students(COHORT_SIZE, seed=0, profile="easy", embedder=_embedder())
    # Same handles as the fictional login accounts (sim0001 ... sim0100), so a matched student
    # and a student who logs in are the same person in the simulation.
    return tuple(replace(st, id=f"sim{i + 1:04d}") for i, st in enumerate(students))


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


def chemistry(team: dict[str, Student]) -> list[dict]:
    """Every pair in the team: shared free slots and work-style closeness, with a plain sentence."""
    out = []
    names = list(team)
    for i, ra in enumerate(names):
        for rb in names[i + 1:]:
            a, b = team[ra], team[rb]
            slots = score.overlap_slots(a, b)
            style = score.style_fit(a, b)
            label = "strong" if slots >= 6 and style >= 0.8 else "ok" if slots >= 3 and style >= 0.65 else "weak"
            out.append({
                "a": {"role": ra, "student_id": a.id}, "b": {"role": rb, "student_id": b.id},
                "shared_slots": slots, "style_match": round(style, 3), "label": label,
                "summary": f"{ra} and {rb} share {slots} free slots a week; work styles {style:.0%} alike.",
            })
    return out


def _option(team: dict[str, Student], project: Project, best: dict[str, Student] | None) -> dict:
    breakdown = score.team_score(team, project, DEFAULT_WEIGHTS)
    changed = [] if best is None else [r.name for r in project.roles if team[r.name].id != best[r.name].id]
    return {
        "members": [{"role": r.name, "student_id": team[r.name].id} for r in project.roles],
        "score": round(breakdown["total"], 4),
        "breakdown": {k: round(v, 4) for k, v in breakdown.items() if k != "total"},
        "reasons": reasons(team, project, breakdown),
        "risk": risk_report(team, project),
        "chemistry": chemistry(team),
        "differs_in": changed,   # roles filled by a different person than option 1
    }


def match_project(idea: str, role_names: list[str], students: list[Student] | None = None, n_options: int = 3) -> dict:
    project = Project(id="request", idea=idea, roles=tuple(synthetic.make_role(r, _embedder()) for r in role_names))
    pool = list(students) if students is not None else list(demo_cohort())
    teams = optimise_teams(pool, project, n_teams=n_options)
    teams.sort(key=lambda t: score.team_score(t, project, DEFAULT_WEIGHTS)["total"], reverse=True)
    options = [_option(t, project, teams[0] if i else None) for i, t in enumerate(teams)]
    # Top-level fields are option 1, so older callers keep working.
    return {**{k: v for k, v in options[0].items() if k != "differs_in"}, "options": options,
            "data_is_synthetic": students is None}
