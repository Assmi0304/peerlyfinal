"""The four baselines Peerly is compared against. Same inputs, same output type (a Team)."""

from __future__ import annotations

import random
from collections import defaultdict

from ..config import DEFAULT_WEIGHTS
from .models import Project, Student, Team
from .score import MIN_OVERLAP_SLOTS, individual_score, overlap_slots, pair_score, skill_cover


def random_team(students: list[Student], project: Project, rng: random.Random) -> Team:
    """Random distinct students, one per role."""
    picks = rng.sample(students, len(project.roles))
    return {r.name: s for r, s in zip(project.roles, picks)}


def friend_formed_team(students: list[Student], project: Project, rng: random.Random) -> Team:
    """A friend group forms the team; roles are handed out among friends without optimising.

    If the chosen group is too small, other students from that group's neighbours fill up.
    """
    groups: dict[str, list[Student]] = defaultdict(list)
    for s in students:
        groups[s.friend_group].append(s)
    need = len(project.roles)
    big_enough = [g for g in groups.values() if len(g) >= need]
    pool = rng.choice(big_enough) if big_enough else students
    picks = rng.sample(pool, need)
    return {r.name: s for r, s in zip(project.roles, picks)}


def skill_only_team(students: list[Student], project: Project) -> Team:
    """For each role in order, take the unused student with the best skill match. Ignores all else."""
    used: set[str] = set()
    team: Team = {}
    for role in project.roles:
        best = max((s for s in students if s.id not in used), key=lambda s: skill_cover(s, role))
        team[role.name] = best
        used.add(best.id)
    return team


def greedy_team(
    students: list[Student], project: Project, weights: dict[str, float] = DEFAULT_WEIGHTS
) -> Team:
    """For each role in order, take the unused student with the best individual score
    (skills + meaning + evidence). Does not look at schedule or style between teammates."""
    used: set[str] = set()
    team: Team = {}
    for role in project.roles:
        best = max(
            (s for s in students if s.id not in used),
            key=lambda s: individual_score(s, role, weights),
        )
        team[role.name] = best
        used.add(best.id)
    return team


def greedy_rule_aware_team(
    students: list[Student], project: Project, weights: dict[str, float] = DEFAULT_WEIGHTS
) -> Team:
    """The strongest fair greedy: it knows the schedule rule AND the pair terms.

    For each role in order it picks the unused student who (1) shares enough free time with
    everyone already chosen and (2) has the best individual score plus pair score with them.
    It still decides one role at a time, so it can paint itself into a corner; if no student
    fits the rule for a role it takes the best remaining one and the team ends up invalid.
    """
    used: set[str] = set()
    chosen: list[Student] = []
    team: Team = {}
    for role in project.roles:
        free = [s for s in students if s.id not in used]
        ok = [s for s in free if all(overlap_slots(s, c) >= MIN_OVERLAP_SLOTS for c in chosen)]
        pool = ok or free

        def value(s: Student) -> float:
            v = individual_score(s, role, weights)
            if chosen:
                v += sum(pair_score(s, c, weights) for c in chosen) / len(chosen)
            return v

        best = max(pool, key=value)
        team[role.name] = best
        used.add(best.id)
        chosen.append(best)
    return team
