"""Role-extraction accuracy on the labelled ideas.

    python -m app.roles.evaluate --extractor keyword
    ollama pull qwen2.5:1.5b
    python -m app.roles.evaluate --extractor ollama            # PEERLY_QWEN_MODEL picks the size
    python -m app.roles.evaluate --extractor ollama --limit 10 # quick try first
"""

from __future__ import annotations

import argparse
import time
from pathlib import Path

from .extract import get_extractor
from .labelled_ideas import LABELLED

RESULTS_DIR = Path(__file__).resolve().parents[2] / "results"


def score_predictions(pairs: list[tuple[frozenset[str], set[str]]]) -> dict[str, float]:
    """pairs = (true roles, predicted roles) per idea. Micro precision/recall/F1 over all roles."""
    tp = sum(len(t & p) for t, p in pairs)
    fp = sum(len(p - t) for t, p in pairs)
    fn = sum(len(t - p) for t, p in pairs)
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    exact = sum(1 for t, p in pairs if t == p) / len(pairs)
    jaccard = sum(len(t & p) / len(t | p) for t, p in pairs if t | p) / len(pairs)
    return {"exact_match": exact, "jaccard": jaccard, "precision": precision, "recall": recall, "f1": f1}


def run(extractor, items=LABELLED) -> dict[str, float]:
    pairs = [(truth, set(extractor.extract(idea))) for idea, truth in items]
    return score_predictions(pairs)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--extractor", default="keyword", help="keyword or ollama")
    ap.add_argument("--limit", type=int, default=0, help="only the first N ideas (quick try)")
    args = ap.parse_args()

    extractor = get_extractor(args.extractor)
    items = LABELLED[: args.limit] if args.limit else LABELLED
    start = time.time()
    m = run(extractor, items)
    secs = time.time() - start
    line = (
        f"| {extractor.name} | {len(items)} | {m['exact_match']:.3f} | {m['jaccard']:.3f} | "
        f"{m['precision']:.3f} | {m['recall']:.3f} | {m['f1']:.3f} | {secs / len(items):.1f}s |"
    )
    header = "| Extractor | ideas | exact match | jaccard | precision | recall | F1 | time per idea |\n|---|---|---|---|---|---|---|---|"
    print(header + "\n" + line)
    RESULTS_DIR.mkdir(exist_ok=True)
    with open(RESULTS_DIR / "roles.md", "a", encoding="utf-8") as fh:
        fh.write(line + "\n")


if __name__ == "__main__":
    main()
