"""The risk model: logistic regression, saved as plain JSON (no pickle files).

Logistic regression is chosen on purpose: it is easy to explain in a viva, and each feature's
weight tells us WHY a team is risky, which the matcher shows to students.
"""

from __future__ import annotations

import json
import math
from dataclasses import dataclass
from pathlib import Path

from .features import FEATURES, LABELS

DEFAULT_MODEL_PATH = Path(__file__).with_name("default_model.json")


@dataclass(frozen=True)
class RiskModel:
    features: tuple[str, ...]
    mean: tuple[float, ...]
    scale: tuple[float, ...]
    coef: tuple[float, ...]
    intercept: float
    threshold: float = 0.5

    def _z(self, row: list[float]) -> list[float]:
        return [(x - m) / s for x, m, s in zip(row, self.mean, self.scale)]

    def predict_proba(self, row: list[float]) -> float:
        """Chance (0 to 1) that the project stalls."""
        z = self.intercept + sum(c * v for c, v in zip(self.coef, self._z(row)))
        return 1.0 / (1.0 + math.exp(-z))

    def predict(self, row: list[float]) -> int:
        return 1 if self.predict_proba(row) >= self.threshold else 0

    def level(self, p: float) -> str:
        return "high" if p >= 0.6 else "medium" if p >= 0.35 else "low"

    def explain(self, row: list[float], top: int = 3) -> list[str]:
        """The features that push the risk up the most, in plain English.

        Only for medium or high risk (a low-risk team needs no warning), and team size is left
        out because 'bigger is riskier' is not a reason a student can act on.
        """
        if self.predict_proba(row) < 0.35:
            return []
        contrib = [
            (c * v, name, x)
            for c, v, name, x in zip(self.coef, self._z(row), self.features, row)
            if name != "team_size"
        ]
        out = []
        for value, name, x in sorted(contrib, reverse=True)[:top]:
            if value <= 0.1:
                break
            out.append(f"{LABELS[name]} is {x:.0%}, which raises the risk")
        return out

    def to_json(self) -> str:
        return json.dumps(
            {
                "features": self.features, "mean": self.mean, "scale": self.scale,
                "coef": self.coef, "intercept": self.intercept, "threshold": self.threshold,
            },
            indent=2,
        )

    @classmethod
    def from_json(cls, text: str) -> "RiskModel":
        d = json.loads(text)
        if tuple(d["features"]) != FEATURES:
            raise ValueError("saved risk model was trained on different features; retrain it")
        return cls(
            tuple(d["features"]), tuple(d["mean"]), tuple(d["scale"]),
            tuple(d["coef"]), float(d["intercept"]), float(d.get("threshold", 0.5)),
        )

    def save(self, path: str | Path = DEFAULT_MODEL_PATH) -> None:
        Path(path).write_text(self.to_json(), encoding="utf-8")

    @classmethod
    def load(cls, path: str | Path = DEFAULT_MODEL_PATH) -> "RiskModel":
        return cls.from_json(Path(path).read_text(encoding="utf-8"))


def train(rows: list[list[float]], labels: list[int]) -> RiskModel:
    """Fit on the given rows. Needs both classes present."""
    if len(set(labels)) < 2:
        raise ValueError("need both stalled and continued projects to train")
    from sklearn.linear_model import LogisticRegression
    from sklearn.preprocessing import StandardScaler

    scaler = StandardScaler().fit(rows)
    clf = LogisticRegression(C=1.0, max_iter=1000).fit(scaler.transform(rows), labels)
    return RiskModel(
        features=FEATURES,
        mean=tuple(float(v) for v in scaler.mean_),
        scale=tuple(float(v) if v > 1e-12 else 1.0 for v in scaler.scale_),
        coef=tuple(float(v) for v in clf.coef_[0]),
        intercept=float(clf.intercept_[0]),
    )


class RuleBaseline:
    """What a person would write by hand: flag a team if free time or a weak link looks bad.

    The two cut-offs are fixed in advance (not tuned on the test set).
    """

    name = "hand-written rule"

    def __init__(self, schedule_cut: float = 0.6, skill_cut: float = 0.55) -> None:
        self.schedule_cut = schedule_cut
        self.skill_cut = skill_cut

    def predict(self, row: list[float]) -> int:
        f = dict(zip(FEATURES, row))
        return 1 if (f["schedule_fit"] < self.schedule_cut or f["min_skill_cover"] < self.skill_cut) else 0

    def predict_proba(self, row: list[float]) -> float:
        return float(self.predict(row))


def metrics(y_true: list[int], y_pred: list[int], y_score: list[float] | None = None) -> dict[str, float]:
    """Precision, recall and F1 for the 'stalled' class, plus accuracy (and AUC if scores given)."""
    tp = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 1)
    fp = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 1)
    fn = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 0)
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    out = {
        "precision": precision, "recall": recall, "f1": f1,
        "accuracy": sum(1 for t, p in zip(y_true, y_pred) if t == p) / len(y_true),
    }
    if y_score is not None and len(set(y_true)) == 2:
        from sklearn.metrics import roc_auc_score

        out["auc"] = float(roc_auc_score(y_true, y_score))
    return out


def load_default() -> RiskModel | None:
    """The shipped model, or None if it has not been generated yet."""
    try:
        return RiskModel.load()
    except FileNotFoundError:
        return None
