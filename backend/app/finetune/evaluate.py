"""Top-k accuracy of an embedding model on held-out students and held-out wordings.

    python -m app.finetune.evaluate --embeddings hash          # no downloads
    python -m app.finetune.evaluate --embeddings fastembed     # base model (BEFORE)
    PEERLY_TUNED_MODEL=tuned-model python -m app.finetune.evaluate --embeddings tuned   # AFTER

Two numbers are reported:
  top-1  how often the single best-ranked student really is a good fit
  p@5    of the 5 best-ranked students, the share that really are good fits
"""

from __future__ import annotations

import argparse
import math
from pathlib import Path

from ..embeddings import get_embedder
from ..matching import score, synthetic
from . import pairs

RESULTS_DIR = Path(__file__).resolve().parents[2] / "results"


def _cos(a, b) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na and nb else 0.0


def evaluate_embedder(embedder, seed: int = 0, n_students: int = 400) -> dict[str, float]:
    split = pairs.make_split(n_students, seed)
    test = split.test_students
    texts = [
        pairs.student_profile(s, pairs.STUDENT_TEMPLATES_TEST[i % len(pairs.STUDENT_TEMPLATES_TEST)])
        for i, s in enumerate(test)
    ]
    student_vecs = embedder.embed(texts)

    top1, p5, n = 0.0, 0.0, 0
    for name in synthetic.ROLES:
        role = synthetic.make_role(name)
        relevant = [score.skill_cover(s, role) >= pairs.RELEVANT_COVER for s in test]
        if sum(relevant) < 5:  # not enough good students to test this role fairly
            continue
        for template in pairs.ROLE_TEMPLATES_TEST:
            q = embedder.embed([pairs.role_query(name, template)])[0]
            order = sorted(range(len(test)), key=lambda i: -_cos(q, student_vecs[i]))
            top1 += 1.0 if relevant[order[0]] else 0.0
            p5 += sum(1 for i in order[:5] if relevant[i]) / 5
            n += 1
    if n == 0:
        raise RuntimeError("no role had enough relevant test students; use more students")
    return {"top1": top1 / n, "p_at_5": p5 / n, "queries": float(n)}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--embeddings", default="hash", help="hash, fastembed or tuned")
    ap.add_argument("--seeds", type=int, default=3)
    args = ap.parse_args()

    embedder = get_embedder(args.embeddings)
    if embedder is None:
        raise SystemExit("pick hash, fastembed or tuned")
    runs = [evaluate_embedder(embedder, seed=s) for s in range(args.seeds)]
    top1 = sum(r["top1"] for r in runs) / len(runs)
    p5 = sum(r["p_at_5"] for r in runs) / len(runs)
    line = f"| {embedder.name} | {top1:.3f} | {p5:.3f} | {int(runs[0]['queries'])} queries x {len(runs)} seeds |"
    print("| Embedding model | top-1 | precision@5 | test size |\n|---|---|---|---|\n" + line)
    RESULTS_DIR.mkdir(exist_ok=True)
    with open(RESULTS_DIR / "finetune.md", "a", encoding="utf-8") as fh:
        fh.write(line + "\n")


if __name__ == "__main__":
    main()
