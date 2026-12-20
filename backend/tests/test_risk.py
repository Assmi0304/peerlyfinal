import random

import pytest

from app.matching import baselines, synthetic
from app.matching.models import Project
from app.risk import data
from app.risk.features import FEATURES, as_row, team_features
from app.risk.model import RiskModel, RuleBaseline, load_default, metrics, train


def one_team():
    students = synthetic.make_students(60, seed=3, profile="hard")
    project = synthetic.make_projects(1, seed=4)[0]
    return baselines.random_team(students, project, random.Random(1)), project


def test_features_have_every_name_and_sane_range():
    team, project = one_team()
    f = team_features(team, project)
    assert set(f) == set(FEATURES)
    for name, value in f.items():
        if name != "team_size":
            assert 0.0 <= value <= 1.0, name
    assert f["team_size"] == len(project.roles)
    assert f["min_skill_cover"] <= f["skill_cover"]
    assert f["min_overlap"] <= f["schedule_fit"]


def test_simulation_is_repeatable_and_has_both_outcomes():
    a_rows, a_labels = data.simulate(200, seed=5)
    b_rows, b_labels = data.simulate(200, seed=5)
    assert a_rows == b_rows and a_labels == b_labels
    assert 0.15 < sum(a_labels) / len(a_labels) < 0.85  # neither all stalled nor all fine


def test_model_beats_the_rule_on_held_out_data():
    rows, labels = data.simulate(800, seed=0)
    cut = 560
    model = train(rows[:cut], labels[:cut])
    x_te, y_te = rows[cut:], labels[cut:]
    m = metrics(y_te, [model.predict(r) for r in x_te], [model.predict_proba(r) for r in x_te])
    rule = metrics(y_te, [RuleBaseline().predict(r) for r in x_te])
    assert m["auc"] > 0.75
    assert m["f1"] > rule["f1"]


def test_risk_goes_up_when_a_bad_feature_gets_worse():
    model = load_default()
    assert model is not None
    good = dict.fromkeys(FEATURES, 0.9); good["team_size"] = 3.0; good["style_spread"] = 0.1
    bad = dict(good, schedule_fit=0.2, min_overlap=0.0, min_skill_cover=0.3)
    assert model.predict_proba(as_row(bad)) > model.predict_proba(as_row(good))
    assert model.level(model.predict_proba(as_row(bad))) in ("medium", "high")
    assert any("free time" in r.lower() for r in model.explain(as_row(bad)))


def test_model_round_trips_through_json():
    rows, labels = data.simulate(300, seed=1)
    model = train(rows, labels)
    again = RiskModel.from_json(model.to_json())
    assert again.predict_proba(rows[0]) == pytest.approx(model.predict_proba(rows[0]))


def test_wrong_feature_list_is_rejected():
    with pytest.raises(ValueError):
        RiskModel.from_json('{"features": ["x"], "mean": [0], "scale": [1], "coef": [0], "intercept": 0}')


def test_training_needs_both_classes():
    with pytest.raises(ValueError):
        train([[0.0] * len(FEATURES)] * 4, [0, 0, 0, 0])


def test_metrics_hand_checked():
    m = metrics([1, 1, 0, 0], [1, 0, 1, 0])
    assert m["precision"] == 0.5 and m["recall"] == 0.5 and m["f1"] == 0.5 and m["accuracy"] == 0.5


def test_csv_loader(tmp_path):
    path = tmp_path / "o.csv"
    header = ",".join(FEATURES) + ",stalled"
    path.write_text(header + "\n" + ",".join(["0.5"] * len(FEATURES)) + ",1\n", encoding="utf-8")
    rows, labels = data.load_csv(path)
    assert rows == [[0.5] * len(FEATURES)] and labels == [1]


def test_service_risk_report_shape():
    from app.matching import service

    team, project = one_team()
    report = service.risk_report(team, project)
    assert report is not None
    assert 0.0 <= report["score"] <= 1.0
    assert report["level"] in ("low", "medium", "high")
    assert isinstance(report["reasons"], list)
