import pytest

from app.embeddings import HashEmbedder
from app.finetune import pairs
from app.finetune.evaluate import evaluate_embedder
from app.matching import score, synthetic


def test_split_has_no_overlap():
    split = pairs.make_split(200, seed=1)
    train_ids = {s.id for s in split.train_students}
    assert train_ids.isdisjoint(s.id for s in split.test_students)
    assert split.train_students and split.test_students


def test_test_wording_is_never_used_in_training():
    split = pairs.make_split(300, seed=0)
    triples = pairs.training_triples(split.train_students, per_role_template=3, seed=0)
    assert triples
    test_roles = {pairs.role_query(n, t) for n in synthetic.ROLES for t in pairs.ROLE_TEMPLATES_TEST}
    assert not any(t[0] in test_roles for t in triples)
    # held-out skill wording (variant 2) never appears in a training student text
    held_out = {v[2] for v in pairs.STUDENT_PHRASES.values()}
    assert not any(p in t[1] or p in t[2] for t in triples for p in held_out)


def test_positive_is_a_real_fit_and_negative_is_not():
    split = pairs.make_split(300, seed=0)
    for name in ("Backend", "Designer"):
        role = synthetic.make_role(name)
        good = [s for s in split.train_students if score.skill_cover(s, role) >= pairs.RELEVANT_COVER]
        bad = [s for s in split.train_students if score.skill_cover(s, role) <= pairs.IRRELEVANT_COVER]
        assert good and bad


def test_training_is_repeatable():
    split = pairs.make_split(200, seed=2)
    a = pairs.training_triples(split.train_students, 2, seed=5)
    b = pairs.training_triples(split.train_students, 2, seed=5)
    assert a == b


def test_every_skill_has_three_phrases():
    assert set(pairs.STUDENT_PHRASES) == set(synthetic.SKILLS)
    assert all(len(v) == 3 for v in pairs.STUDENT_PHRASES.values())


def test_evaluation_runs_and_a_word_matcher_is_weak_here():
    r = evaluate_embedder(HashEmbedder(), seed=0)
    assert 0.0 <= r["top1"] <= 1.0 and 0.0 <= r["p_at_5"] <= 1.0
    # the test is built so that matching words is not enough; this is the room fine-tuning fills
    assert r["p_at_5"] < 0.6
