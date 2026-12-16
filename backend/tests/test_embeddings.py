import math

import pytest

from app import embeddings
from app.matching import score, synthetic


def cosine(a, b):
    return sum(x * y for x, y in zip(a, b)) / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))


def test_default_is_the_old_standin():
    assert embeddings.get_embedder("standin") is None
    assert embeddings.get_embedder("") is None


def test_unknown_choice_is_rejected():
    with pytest.raises(ValueError):
        embeddings.get_embedder("nope")


def test_hash_embedder_is_384_numbers_and_unit_length():
    vec = embeddings.HashEmbedder().embed(["react developer"])[0]
    assert len(vec) == embeddings.DIM == 384
    assert math.isclose(sum(v * v for v in vec), 1.0, rel_tol=1e-9)


def test_hash_embedder_is_repeatable():
    e = embeddings.HashEmbedder()
    assert e.embed(["a student who knows React"]) == e.embed(["a student who knows React"])


def test_students_and_roles_get_384_dim_vectors_when_an_embedder_is_given():
    e = embeddings.HashEmbedder()
    students = synthetic.make_students(10, seed=1, embedder=e)
    role = synthetic.make_role("Frontend", e)
    assert all(len(s.embedding) == 384 for s in students)
    assert len(role.embedding) == 384
    assert 0.0 <= score.embed_sim(students[0], role) <= 1.0


def test_standin_path_is_unchanged():
    students = synthetic.make_students(5, seed=1)
    assert len(students[0].embedding) == len(synthetic.SKILLS)


def test_profile_text_names_the_strong_skills():
    text = synthetic.student_text({"react": 0.9, "sql": 0.1})
    assert "React" in text and "SQL" not in text


def test_real_model_puts_a_react_student_nearer_frontend_than_embedded():
    pytest.importorskip("fastembed")
    e = embeddings.get_embedder("fastembed")
    student, frontend, embedded = e.embed([
        "A student who is good at React, CSS and interface building.",
        synthetic.role_text("Frontend"),
        synthetic.role_text("Embedded dev"),
    ])
    assert cosine(student, frontend) > cosine(student, embedded)
