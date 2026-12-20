"""SYNTHETIC team outcomes for training and testing the risk model.

Honest note (say this in the viva): there is no public dataset of "did this student team's
project continue?", so the outcomes here are simulated. Teams are formed by the five different
methods (so good and bad teams both appear), then each team gets a hidden chance of stalling
that depends on schedule trouble, weak links, clashing styles AND a hidden "motivation" the
model cannot see. That hidden part keeps the task from being perfectly solvable.

What this proves: the pipeline (features, training, metrics, reasons) works and beats a
hand-written rule. What it does NOT prove: that real teams behave like this. The pilot
(real outcomes) is what would prove that, and `load_csv` lets the same code train on it.
"""

from __future__ import annotations

import csv
import math
import random
from pathlib import Path

from ..matching import baselines, synthetic
from .features import FEATURES, as_row, team_features

METHODS = ("random", "friend", "skill_only", "greedy", "greedy_rule_aware")


def stall_probability(f: dict[str, float], hidden_motivation: float) -> float:
    """The made-up world rule. Higher means the project is more likely to stall."""
    z = (
        -4.7
        + 2.4 * (1 - f["schedule_fit"])
        + 1.6 * (1 - f["min_overlap"])
        + 2.4 * (1 - f["min_skill_cover"])
        + 1.4 * f["style_spread"]
        + 0.9 * f["no_evidence_share"]
        + 3.0 * (1 - f["schedule_fit"]) * (1 - f["min_skill_cover"])  # trouble stacks up
        - 0.8 * hidden_motivation
    )
    return 1.0 / (1.0 + math.exp(-z))


def simulate(n_teams: int = 1500, seed: int = 0, profile: str = "hard") -> tuple[list[list[float]], list[int]]:
    """Return (feature rows, labels). Label 1 means the project stalled."""
    rng = random.Random(seed)
    students = synthetic.make_students(150, seed=seed, profile=profile)
    projects = synthetic.make_projects(n_teams, seed=seed + 1)
    rows: list[list[float]] = []
    labels: list[int] = []
    for i, project in enumerate(projects):
        method = METHODS[i % len(METHODS)]
        if method == "random":
            team = baselines.random_team(students, project, rng)
        elif method == "friend":
            team = baselines.friend_formed_team(students, project, rng)
        elif method == "skill_only":
            team = baselines.skill_only_team(students, project)
        elif method == "greedy":
            team = baselines.greedy_team(students, project)
        else:
            team = baselines.greedy_rule_aware_team(students, project)
        feats = team_features(team, project)
        p = stall_probability(feats, rng.gauss(0, 1))
        rows.append(as_row(feats))
        labels.append(1 if rng.random() < p else 0)
    return rows, labels


def load_csv(path: str | Path) -> tuple[list[list[float]], list[int]]:
    """Train on REAL outcomes later. Columns: every name in FEATURES, plus `stalled` (0 or 1)."""
    rows: list[list[float]] = []
    labels: list[int] = []
    with open(path, newline="", encoding="utf-8") as fh:
        for rec in csv.DictReader(fh):
            rows.append([float(rec[name]) for name in FEATURES])
            labels.append(int(rec["stalled"]))
    return rows, labels
