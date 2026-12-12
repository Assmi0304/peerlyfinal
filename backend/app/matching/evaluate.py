"""Evaluation harness: judges every method with the same formula on the same data (Table 1).

Run from backend/:   python -m app.matching.evaluate --profile hard --students 120 --projects 30
Writes results/table1.md and results/table1.csv. All data is synthetic.
"""

from __future__ import annotations

import argparse
import csv
import random
import time
from pathlib import Path

from ..config import DEFAULT_WEIGHTS
from . import baselines, score, synthetic
from .optimiser import Infeasible, optimise_team


def _no_pair_weights() -> dict[str, float]:
    """Ablation: Peerly's optimiser that ignores schedule and style quality (hard rule still applies)."""
    w = dict(DEFAULT_WEIGHTS)
    w["schedule_fit"] = 0.0
    w["style_fit"] = 0.0
    total = sum(w.values())
    return {k: v / total for k, v in w.items()}


def build_methods(students, rng, include_peerly: bool):
    methods = {
        "Random": lambda p: baselines.random_team(students, p, rng),
        "Friend-formed": lambda p: baselines.friend_formed_team(students, p, rng),
        "Skill-only": lambda p: baselines.skill_only_team(students, p),
        "Greedy": lambda p: baselines.greedy_team(students, p),
    }
    if include_peerly:
        methods["Peerly (no pair terms)"] = lambda p: optimise_team(students, p, weights=_no_pair_weights())
        methods["Peerly (full)"] = lambda p: optimise_team(students, p)
    return methods


def run(students, projects, methods) -> list[dict]:
    rows = []
    for name, build in methods.items():
        valid = 0
        totals, raws, skills, scheds = [], [], [], []
        t0 = time.perf_counter()
        for p in projects:
            try:
                team = build(p)
            except Infeasible:
                totals.append(0.0)
                raws.append(0.0)
                skills.append(0.0)
                scheds.append(0.0)
                continue
            s = score.team_score(team, p)  # always judged with the default weights
            ok = score.is_valid_team(team, p)
            valid += ok
            totals.append(s["total"] if ok else 0.0)  # an unusable team scores 0
            raws.append(s["total"])  # score ignoring the hard rule, for a fair second view
            skills.append(s["skill_cover"])
            scheds.append(s["schedule_fit"])
        n = len(projects)
        rows.append({
            "method": name,
            "valid_rate": valid / n,
            "avg_score": sum(totals) / n,
            "raw_score": sum(raws) / n,
            "skill_cover": sum(skills) / n,
            "schedule_fit": sum(scheds) / n,
            "seconds_per_project": (time.perf_counter() - t0) / n,
        })
    return rows


def to_markdown(rows: list[dict], meta: str) -> str:
    head = "| Method | Valid teams | Avg score (invalid = 0) | Raw score (rule ignored) | Skill cover | Schedule fit | s/project |\n|---|---|---|---|---|---|---|\n"
    body = "".join(
        f"| {r['method']} | {r['valid_rate']:.0%} | {r['avg_score']:.3f} | {r['raw_score']:.3f} | {r['skill_cover']:.3f} "
        f"| {r['schedule_fit']:.3f} | {r['seconds_per_project']:.3f} |\n"
        for r in rows
    )
    return f"{meta}\n\n{head}{body}"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--students", type=int, default=120)
    ap.add_argument("--projects", type=int, default=30)
    ap.add_argument("--profile", default="hard", choices=list(synthetic.PROFILES))
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--out", default="results")
    a = ap.parse_args()

    students = synthetic.make_students(a.students, seed=a.seed, profile=a.profile)
    projects = synthetic.make_projects(a.projects, seed=a.seed + 1)
    rng = random.Random(a.seed)

    try:
        import ortools  # noqa: F401
        have = True
    except ImportError:
        have = False
        print("OR-Tools not installed: running baselines only. Run: pip install ortools")

    rows = run(students, projects, build_methods(students, rng, have))
    meta = (f"Synthetic data. profile={a.profile}, students={a.students}, projects={a.projects}, seed={a.seed}, "
            f"weights={DEFAULT_WEIGHTS}")
    md = to_markdown(rows, meta)
    print(md)

    out = Path(a.out)
    out.mkdir(exist_ok=True)
    (out / "table1.md").write_text(md)
    with open(out / "table1.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)


if __name__ == "__main__":
    main()
