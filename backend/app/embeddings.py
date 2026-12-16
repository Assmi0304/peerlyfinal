"""Meaning vectors for students and roles.

Three choices, picked by the PEERLY_EMBEDDINGS setting:
  hash       no downloads, no extra packages. Hashes words into a 384-number vector. It only
             "understands" shared words, so it is for tests and quick runs, not for the claim.
  fastembed  a real small sentence model (BAAI/bge-small-en-v1.5, 384 numbers). Light: no PyTorch.
             Install with: pip install -r requirements-ml.txt
  (none)     the old stand-in built from the skill list, kept so earlier results can be reproduced.

All real choices give 384 numbers, which is what the pgvector column in Supabase expects.
"""

from __future__ import annotations

import hashlib
import math
import os
import re
from typing import Protocol

DIM = 384


class Embedder(Protocol):
    name: str

    def embed(self, texts: list[str]) -> list[tuple[float, ...]]: ...


def _normalise(vec: list[float]) -> tuple[float, ...]:
    norm = math.sqrt(sum(v * v for v in vec))
    if norm == 0:
        return tuple(vec)
    return tuple(v / norm for v in vec)


class HashEmbedder:
    """Bag of words and word pairs hashed into DIM slots. Deterministic on every machine."""

    name = "hash"

    def embed(self, texts: list[str]) -> list[tuple[float, ...]]:
        out = []
        for text in texts:
            words = re.findall(r"[a-z0-9+#]+", text.lower())
            vec = [0.0] * DIM
            grams = words + [f"{a}_{b}" for a, b in zip(words, words[1:])]
            for gram in grams:
                digest = hashlib.md5(gram.encode()).digest()
                slot = int.from_bytes(digest[:4], "big") % DIM
                vec[slot] += 1.0
            out.append(_normalise(vec))
        return out


class FastEmbedEmbedder:
    """Real sentence embeddings through fastembed (ONNX, CPU). The model downloads on first use."""

    name = "fastembed"
    MODEL = "BAAI/bge-small-en-v1.5"

    def __init__(self) -> None:
        try:
            from fastembed import TextEmbedding
        except ImportError as exc:  # pragma: no cover - depends on the install
            raise RuntimeError("fastembed is not installed. Run: pip install -r requirements-ml.txt") from exc
        self._model = TextEmbedding(self.MODEL)

    def embed(self, texts: list[str]) -> list[tuple[float, ...]]:
        return [_normalise([float(x) for x in v]) for v in self._model.embed(texts)]


def get_embedder(name: str | None = None) -> Embedder | None:
    """None means 'use the old stand-in'."""
    choice = (name if name is not None else os.environ.get("PEERLY_EMBEDDINGS", "")).strip().lower()
    if choice in ("", "standin", "none"):
        return None
    if choice == "hash":
        return HashEmbedder()
    if choice == "fastembed":
        return FastEmbedEmbedder()
    raise ValueError(f"unknown PEERLY_EMBEDDINGS value: {choice!r} (use hash, fastembed or standin)")
