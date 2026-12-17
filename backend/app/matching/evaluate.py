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
from ..embeddings import get_embedder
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
        "Greedy (rule-aware)": lambda p: baselines.greedy_rule_aware_team(students, p),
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


METRICS = ("valid_rate", "avg_score", "raw_score", "skill_cover", "schedule_fit", "seconds_per_project")


def aggregate(runs: list[list[dict]]) -> list[dict]:
    """Combine several seeds: mean and standard deviation of every metric, per method."""
    out = []
    for i, first in enumerate(runs[0]):
        row = {"method": first["method"], "n_seeds": len(runs)}
        for m in METRICS:
            vals = [run[i][m] for run in runs]
            mean = sum(vals) / len(vals)
            row[m] = mean
            row[m + "_std"] = (sum((v - mean) ** 2 for v in vals) / len(vals)) ** 0.5
        out.append(row)
    return out


def to_markdown_agg(rows: list[dict], meta: str) -> str:
    head = ("| Method | Valid teams | Avg score (invalid = 0) | Raw score (rule ignored) | Skill cover "
            "| Schedule fit | s/project |\n|---|---|---|---|---|---|---|\n")
    f = lambda r, m, pct=False: (f"{r[m]:.0%} ± {r[m + '_std']:.0%}" if pct
                                  else f"{r[m]:.3f} ± {r[m + '_std']:.3f}")
    body = "".join(
        f"| {r['method']} | {f(r, 'valid_rate', True)} | {f(r, 'avg_score')} | {f(r, 'raw_score')} "
        f"| {f(r, 'skill_cover')} | {f(r, 'schedule_fit')} | {r['seconds_per_project']:.3f} |\n"
        for r in rows
    )
    return f"{meta}\n\n{head}{body}"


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
    ap.add_argument("--seed", type=int, default=0, help="first seed")
    ap.add_argument("--seeds", type=int, default=10, help="how many seeds to average over")
    ap.add_argument("--out", default="results")
    ap.add_argument("--embeddings", default=None, help="hash, fastembed or standin (default: PEERLY_EMBEDDINGS)")
    a = ap.parse_args()
    embedder = get_embedder(a.embeddings)
    emb_name = embedder.name if embedder else "standin"

    try:
        import ortools  # noqa: F401
        have = True
    except ImportError:
        have = False
        print("OR-Tools not installed: running baselines only. Run: pip install ortools")

    runs = []
    for k in range(a.seeds):
        seed = a.seed + k
        students = synthetic.make_students(a.students, seed=seed, profile=a.profile, embedder=embedder)
        projects = synthetic.make_projects(a.projects, seed=seed + 1000, embedder=embedder)
        runs.append(run(students, projects, build_methods(students, random.Random(seed), have)))
        print(f"seed {seed} done", flush=True)

    rows = aggregate(runs)
    meta = (f"Synthetic data. profile={a.profile}, students={a.students}, projects per seed={a.projects}, "
            f"seeds={a.seeds} (mean ± std), embeddings={emb_name}, weights={DEFAULT_WEIGHTS}")
    md = to_markdown_agg(rows, meta)
    print()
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
