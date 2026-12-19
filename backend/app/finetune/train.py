"""Fine-tune the embedding model. Run this on Google Colab (free GPU), not on your laptop.

    pip install -r requirements-finetune.txt
    python -m app.finetune.train --out tuned-model

It prints top-1 and precision@5 BEFORE and AFTER on students and wordings never used for
training, and saves the tuned model to the --out folder (download that folder from Colab).
"""

from __future__ import annotations

import argparse


class _STEmbedder:
    """Wraps a sentence-transformers model so the evaluation code can use it."""

    def __init__(self, model, name: str) -> None:
        self._model = model
        self.name = name

    def embed(self, texts: list[str]) -> list[tuple[float, ...]]:
        vecs = self._model.encode(texts, normalize_embeddings=True, show_progress_bar=False)
        return [tuple(float(x) for x in v) for v in vecs]


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="BAAI/bge-small-en-v1.5", help="model to start from (384 numbers)")
    ap.add_argument("--out", default="tuned-model")
    ap.add_argument("--epochs", type=int, default=3)
    ap.add_argument("--batch", type=int, default=32)
    ap.add_argument("--per-template", type=int, default=40, help="training triples per role and wording")
    ap.add_argument("--seed", type=int, default=0)
    args = ap.parse_args()

    try:
        from datasets import Dataset
        from sentence_transformers import (
            SentenceTransformer, SentenceTransformerTrainer, SentenceTransformerTrainingArguments,
        )
        try:
            from sentence_transformers import losses
        except ImportError:  # pragma: no cover - newer layout
            from sentence_transformers.sentence_transformer import losses
    except ImportError as exc:  # pragma: no cover - depends on the install
        raise SystemExit("Install first: pip install -r requirements-finetune.txt") from exc

    from . import pairs
    from .evaluate import evaluate_embedder

    split = pairs.make_split(seed=args.seed)
    triples = pairs.training_triples(split.train_students, args.per_template, args.seed)
    print(f"{len(triples)} training triples, {len(split.train_students)} train students, "
          f"{len(split.test_students)} held-out test students")

    model = SentenceTransformer(args.base)
    before = evaluate_embedder(_STEmbedder(model, "base"), seed=args.seed)
    print(f"BEFORE  top-1 {before['top1']:.3f}   precision@5 {before['p_at_5']:.3f}")

    train_ds = Dataset.from_dict({
        "anchor": [t[0] for t in triples],
        "positive": [t[1] for t in triples],
        "negative": [t[2] for t in triples],
    })
    targs = SentenceTransformerTrainingArguments(
        output_dir=f"{args.out}-checkpoints",
        num_train_epochs=args.epochs,
        per_device_train_batch_size=args.batch,
        learning_rate=2e-5,
        warmup_ratio=0.1,
        batch_sampler="no_duplicates",   # same role text twice in a batch would be a false negative
        save_strategy="no",
        report_to="none",
        seed=args.seed,
    )
    SentenceTransformerTrainer(
        model=model, args=targs, train_dataset=train_ds,
        loss=losses.MultipleNegativesRankingLoss(model),
    ).train()

    after = evaluate_embedder(_STEmbedder(model, "tuned"), seed=args.seed)
    print(f"AFTER   top-1 {after['top1']:.3f}   precision@5 {after['p_at_5']:.3f}")
    model.save(args.out)
    print(f"saved tuned model to {args.out}/  (download this folder)")
    with open(f"{args.out}-results.md", "w", encoding="utf-8") as fh:
        fh.write("| Model | top-1 | precision@5 |\n|---|---|---|\n")
        fh.write(f"| base ({args.base}) | {before['top1']:.3f} | {before['p_at_5']:.3f} |\n")
        fh.write(f"| fine-tuned | {after['top1']:.3f} | {after['p_at_5']:.3f} |\n")


if __name__ == "__main__":
    main()
