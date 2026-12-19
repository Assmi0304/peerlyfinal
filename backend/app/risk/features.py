"""Turn a formed team into a few plain numbers the risk model can read.

Every feature is in [0, 1] except team_size. They come from the same score functions the
matcher uses, so the risk model and the matcher always agree on what "schedule fit" means.
"""

from __future__ import annotations

import statistics
from itertools import combinations

from ..matching import score
from ..matching.models import Project, Team

FEATURES: tuple[str, ...] = (
    "skill_cover",        # average skill match over the roles
    "min_skill_cover",    # the weakest role: one weak link can sink a project
    "schedule_fit",       # average free-time overlap over pairs
    "min_overlap",        # the worst pair
    "style_spread",       # how different the members' work styles are (one number covers style)
    "evidence",           # average GitHub-style evidence
    "no_evidence_share",  # share of members with no evidence at all
    "team_size",
)

# Plain-English names, used in the "why is this risky" reasons.
LABELS: dict[str, str] = {
    "skill_cover": "Average skill match",
    "min_skill_cover": "Weakest role's skill match",
    "schedule_fit": "Shared free time",
    "min_overlap": "Free time of the least-matched pair",
    "style_spread": "Work-style differences",
    "evidence": "Proof of skills",
    "no_evidence_share": "Members with no proof of skills",
    "team_size": "Team size",
}


def team_features(team: Team, project: Project) -> dict[str, float]:
    roles = {r.name: r for r in project.roles}
    members = [team[name] for name in roles]
    pairs = list(combinations(members, 2))

    covers = [score.skill_cover(team[name], r) for name, r in roles.items()]
    evid = [score.evidence(team[name], r) for name, r in roles.items()]
    overlaps = [score.schedule_fit(a, b) for a, b in pairs] or [1.0]
    n_traits = len(members[0].style)
    spread = statistics.fmean(
        statistics.pstdev([m.style[k] for m in members]) for k in range(n_traits)
    )
    return {
        "skill_cover": statistics.fmean(covers),
        "min_skill_cover": min(covers),
        "schedule_fit": statistics.fmean(overlaps),
        "min_overlap": min(overlaps),
        "style_spread": spread,
        "evidence": statistics.fmean(evid),
        "no_evidence_share": sum(1 for m in members if not m.evidence) / len(members),
        "team_size": float(len(members)),
    }


def as_row(features: dict[str, float]) -> list[float]:
    return [features[name] for name in FEATURES]
