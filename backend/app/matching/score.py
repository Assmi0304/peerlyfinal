"""THE score formula. Every method (Peerly and all baselines) is judged by this one file.

Team score S in [0, 1]:

    S = w_skill  * mean over roles of SkillCover(student, role)
      + w_embed  * mean over roles of EmbedSim(student, role)
      + w_evid   * mean over roles of Evidence(student, role)
      + w_sched  * mean over pairs of ScheduleFit(a, b)
      + w_style  * mean over pairs of StyleFit(a, b)

Individual terms (student with role) and pair terms (two teammates) are kept apart
because the optimiser treats them differently.
"""

from __future__ import annotations

import math
from itertools import combinations

from ..config import DEFAULT_WEIGHTS
from .models import Project, Role, Student, Team

# Two people need at least this many shared free slots to count as fully compatible.
FULL_OVERLAP_SLOTS = 4
# Below this many shared slots a pair is not allowed in the same team (hard rule).
MIN_OVERLAP_SLOTS = 2


def skill_cover(student: Student, role: Role) -> float:
    """How much of the role's required skill levels the student meets, 0 to 1."""
    parts = [min(student.skills.get(s, 0.0) / need, 1.0) for s, need in role.needs.items()]
    return sum(parts) / len(parts)


def embed_sim(student: Student, role: Role) -> float:
    """Cosine similarity of the two meaning vectors, 0 to 1 (vectors are non-negative)."""
    a, b = student.embedding, role.embedding
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    if na == 0 or nb == 0:
        return 0.0
    return max(0.0, min(1.0, dot / (na * nb)))


def evidence(student: Student, role: Role) -> float:
    """Average evidence strength over the role's skills. 0 if the student has none (no GitHub)."""
    parts = [student.evidence.get(s, 0.0) for s in role.needs]
    return sum(parts) / len(parts)


def overlap_slots(a: Student, b: Student) -> int:
    return len(a.availability & b.availability)


def schedule_fit(a: Student, b: Student) -> float:
    return min(1.0, overlap_slots(a, b) / FULL_OVERLAP_SLOTS)


def style_fit(a: Student, b: Student) -> float:
    """1 minus the average gap between work-style traits."""
    gaps = [abs(x - y) for x, y in zip(a.style, b.style)]
    return 1.0 - sum(gaps) / len(gaps)


def individual_score(student: Student, role: Role, weights: dict[str, float] = DEFAULT_WEIGHTS) -> float:
    """The part of the score that depends only on one student in one role (already weighted)."""
    return (
        weights["skill_cover"] * skill_cover(student, role)
        + weights["embed_sim"] * embed_sim(student, role)
        + weights["evidence"] * evidence(student, role)
    )


def pair_score(a: Student, b: Student, weights: dict[str, float] = DEFAULT_WEIGHTS) -> float:
    """The part that depends on two teammates (already weighted)."""
    return weights["schedule_fit"] * schedule_fit(a, b) + weights["style_fit"] * style_fit(a, b)


def team_score(team: Team, project: Project, weights: dict[str, float] = DEFAULT_WEIGHTS) -> dict[str, float]:
    """Full score with a per-term breakdown (used for the 'why this team' reasons)."""
    roles = {r.name: r for r in project.roles}
    n = len(roles)
    members = [team[name] for name in roles]
    pairs = list(combinations(members, 2))

    skill = sum(skill_cover(team[name], r) for name, r in roles.items()) / n
    embed = sum(embed_sim(team[name], r) for name, r in roles.items()) / n
    evid = sum(evidence(team[name], r) for name, r in roles.items()) / n
    sched = sum(schedule_fit(a, b) for a, b in pairs) / len(pairs) if pairs else 1.0
    style = sum(style_fit(a, b) for a, b in pairs) / len(pairs) if pairs else 1.0

    total = (
        weights["skill_cover"] * skill
        + weights["embed_sim"] * embed
        + weights["evidence"] * evid
        + weights["schedule_fit"] * sched
        + weights["style_fit"] * style
    )
    return {
        "skill_cover": skill,
        "embed_sim": embed,
        "evidence": evid,
        "schedule_fit": sched,
        "style_fit": style,
        "total": total,
    }


def is_valid_team(team: Team, project: Project) -> bool:
    """Hard rules: every role filled, nobody twice, every pair shares enough free time."""
    names = [r.name for r in project.roles]
    if set(team) != set(names):
        return False
    members = [team[n] for n in names]
    if len({m.id for m in members}) != len(members):
        return False
    return all(overlap_slots(a, b) >= MIN_OVERLAP_SLOTS for a, b in combinations(members, 2))
