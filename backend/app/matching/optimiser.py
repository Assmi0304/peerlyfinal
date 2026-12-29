"""Peerly's team optimiser (Google OR-Tools CP-SAT) and a brute-force reference.

What we tell the solver
  Variables:   x[s, r] = 1 if student s takes role r; y[s] = 1 if s is in the team;
               z[s, t] = 1 if both s and t are in the team (needed for pair terms).
  Rules:       each role gets exactly one student; a student takes at most one role;
               two people who share fewer than MIN_OVERLAP_SLOTS free slots cannot be together.
  Goal:        maximise the team score from score.py (same formula the baselines are judged by).

CP-SAT works with whole numbers, so every score is multiplied by SCALE and rounded.
To keep the model small, each role only considers its TOP_K best individual candidates.
"""

from __future__ import annotations

from itertools import combinations, permutations

from ..config import DEFAULT_WEIGHTS
from .models import Project, Student, Team
from .score import MIN_OVERLAP_SLOTS, individual_score, is_valid_team, overlap_slots, pair_score, team_score

SCALE = 100_000
TOP_K = 12
ALT_TIME_S = 2.0   # options 2 and 3 get at most this long each (measured: same quality as exact on a 5-role test)


class Infeasible(Exception):
    """No team satisfies every hard rule."""


def _candidates(students: list[Student], project: Project, weights: dict[str, float], top_k: int):
    cands: dict[str, list[Student]] = {}
    for role in project.roles:
        ranked = sorted(students, key=lambda s: individual_score(s, role, weights), reverse=True)
        cands[role.name] = ranked[:top_k]
    return cands


def optimise_team(
    students: list[Student],
    project: Project,
    weights: dict[str, float] = DEFAULT_WEIGHTS,
    top_k: int = TOP_K,
    time_limit_s: float = 10.0,
) -> Team:
    """Best team under the rules. Raises Infeasible if none exists."""
    return optimise_teams(students, project, weights, top_k, time_limit_s, n_teams=1)[0]


def optimise_teams(
    students: list[Student],
    project: Project,
    weights: dict[str, float] = DEFAULT_WEIGHTS,
    top_k: int = TOP_K,
    time_limit_s: float = 10.0,
    n_teams: int = 3,
) -> list[Team]:
    """The best `n_teams` DIFFERENT teams, best first.

    After each solve we add a "no-good cut": the people just chosen may not all be picked again
    (at most n-1 of them). So the next team differs from every earlier team by at least one
    PERSON (swapping roles between the same people does not count). Fewer than `n_teams` come
    back if no more valid teams exist. Raises Infeasible only if there is no valid team at all.
    """
    from ortools.sat.python import cp_model  # imported here so the rest of the app runs without it

    roles = list(project.roles)
    n = len(roles)
    n_pairs = n * (n - 1) // 2
    cands = _candidates(students, project, weights, top_k)
    pool: dict[str, Student] = {s.id: s for lst in cands.values() for s in lst}

    m = cp_model.CpModel()
    x = {}
    for role in roles:
        for s in cands[role.name]:
            x[s.id, role.name] = m.NewBoolVar(f"x_{s.id}_{role.name}")

    for role in roles:  # every role filled exactly once
        m.Add(sum(x[s.id, role.name] for s in cands[role.name]) == 1)

    y = {}
    for sid in pool:  # a student takes at most one role
        y[sid] = m.NewBoolVar(f"y_{sid}")
        m.Add(y[sid] == sum(x[k] for k in x if k[0] == sid))

    ids = sorted(pool)
    z = {}
    for a_id, b_id in combinations(ids, 2):
        a, b = pool[a_id], pool[b_id]
        if overlap_slots(a, b) < MIN_OVERLAP_SLOTS:
            m.Add(y[a_id] + y[b_id] <= 1)  # hard rule: not enough shared free time
            continue
        v = m.NewBoolVar(f"z_{a_id}_{b_id}")
        m.Add(v <= y[a_id])
        m.Add(v <= y[b_id])
        z[a_id, b_id] = v

    objective = []
    for (sid, rname), var in x.items():
        role = next(r for r in roles if r.name == rname)
        objective.append(round(SCALE * individual_score(pool[sid], role, weights) / n) * var)
    for (a_id, b_id), var in z.items():
        objective.append(round(SCALE * pair_score(pool[a_id], pool[b_id], weights) / n_pairs) * var)
    m.Maximize(sum(objective))

    teams: list[Team] = []
    for i in range(max(1, n_teams)):
        solver = cp_model.CpSolver()
        solver.parameters.max_time_in_seconds = time_limit_s
        if i > 0:
            # The first team is solved exactly (so option 1 equals the single-team answer).
            # Alternatives get a shorter limit to keep the page quick; the options are sorted by score after.
            solver.parameters.max_time_in_seconds = min(time_limit_s, ALT_TIME_S)
        solver.parameters.num_workers = 4
        status = solver.Solve(m)
        if status not in (cp_model.OPTIMAL, cp_model.FEASIBLE):
            break
        team: Team = {}
        for (sid, rname), var in x.items():
            if solver.Value(var):
                team[rname] = pool[sid]
        teams.append(team)
        m.Add(sum(y[st.id] for st in team.values()) <= n - 1)   # no-good cut: change at least one person
    if not teams:
        raise Infeasible("no team satisfies the hard rules")
    return teams


def brute_force_team(students: list[Student], project: Project, weights: dict[str, float] = DEFAULT_WEIGHTS) -> Team:
    """Try every assignment. Only for small pools: it is the answer key the solver is tested against."""
    names = [r.name for r in project.roles]
    best: Team | None = None
    best_total = -1.0
    for combo in permutations(students, len(names)):
        team = dict(zip(names, combo))
        if not is_valid_team(team, project):
            continue
        total = team_score(team, project, weights)["total"]
        if total > best_total:
            best, best_total = team, total
    if best is None:
        raise Infeasible("no team satisfies the hard rules")
    return best
