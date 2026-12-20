"""Train and test the risk model against the hand-written rule.

    python -m app.risk.evaluate                       # table over 5 seeds (synthetic data)
    python -m app.risk.evaluate --save-default        # also save app/risk/default_model.json
    python -m app.risk.evaluate --csv outcomes.csv    # real outcomes later (pilot)
"""

from __future__ import annotations

import argparse
import random
import statistics
from pathlib import Path

from . import data
from .model import RiskModel, RuleBaseline, metrics, train

RESULTS_DIR = Path(__file__).resolve().parents[2] / "results"


def split(rows, labels, test_fraction: float, seed: int):
    idx = list(range(len(rows)))
    random.Random(seed).shuffle(idx)
    cut = int(len(idx) * (1 - test_fraction))
    tr, te = idx[:cut], idx[cut:]
    return (
        [rows[i] for i in tr], [labels[i] for i in tr],
        [rows[i] for i in te], [labels[i] for i in te],
    )


def run_once(rows, labels, seed: int) -> dict[str, dict[str, float]]:
    x_tr, y_tr, x_te, y_te = split(rows, labels, 0.3, seed)
    model = train(x_tr, y_tr)
    rule = RuleBaseline()
    scores = [model.predict_proba(r) for r in x_te]
    return {
        "Hand-written rule": metrics(y_te, [rule.predict(r) for r in x_te]),
        "Logistic regression": metrics(y_te, [model.predict(r) for r in x_te], scores),
        "_stall_rate": {"value": sum(y_te) / len(y_te)},
    }


def table(per_seed: list[dict[str, dict[str, float]]]) -> str:
    cols = ("precision", "recall", "f1", "accuracy", "auc")
    lines = ["| Method | " + " | ".join(cols) + " |", "|---|" + "---|" * len(cols)]
    for method in ("Hand-written rule", "Logistic regression"):
        cells = []
        for c in cols:
            vals = [r[method][c] for r in per_seed if c in r[method]]
            if not vals:
                cells.append("n/a")
            else:
                sd = statistics.pstdev(vals) if len(vals) > 1 else 0.0
                cells.append(f"{statistics.fmean(vals):.3f} ± {sd:.3f}")
        lines.append(f"| {method} | " + " | ".join(cells) + " |")
    rate = statistics.fmean(r["_stall_rate"]["value"] for r in per_seed)
    return "\n".join(lines) + f"\n\nShare of projects that stalled in the test sets: {rate:.0%}"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--teams", type=int, default=1500)
    ap.add_argument("--seeds", type=int, default=5)
    ap.add_argument("--csv", help="real outcomes file instead of synthetic data")
    ap.add_argument("--save-default", action="store_true", help="train on all data (seed 0) and save the shipped model")
    args = ap.parse_args()

    per_seed = []
    if args.csv:
        rows, labels = data.load_csv(args.csv)
        per_seed = [run_once(rows, labels, s) for s in range(args.seeds)]
    else:
        for s in range(args.seeds):
            rows, labels = data.simulate(args.teams, seed=s)
            per_seed.append(run_once(rows, labels, s))

    out = table(per_seed)
    source = "REAL outcomes" if args.csv else "SYNTHETIC outcomes"
    text = f"Risk model on {source}, mean ± sd over {args.seeds} seeds\n\n{out}\n"
    print(text)
    RESULTS_DIR.mkdir(exist_ok=True)
    (RESULTS_DIR / "risk.md").write_text(text, encoding="utf-8")

    if args.save_default:
        rows, labels = data.load_csv(args.csv) if args.csv else data.simulate(args.teams, seed=0)
        model: RiskModel = train(rows, labels)
        model.save()
        print("saved app/risk/default_model.json")


if __name__ == "__main__":
    main()
