"""Training pairs and a fair test for the embedding model. All data is SYNTHETIC.

Idea: a role description (the "query") should sit close to the text profile of a student who
really has the skills, and far from a student who does not. We know the truth because the
synthetic students have real skill levels.

To keep the before/after comparison honest:
  * the test uses students the model never saw in training, AND
  * the test uses role wordings (templates) and skill wordings the model never saw in training.
"""

from __future__ import annotations

import random
from dataclasses import dataclass

from ..matching import score, synthetic
from ..matching.models import Student

# A student is a "good fit" for a role if they meet at least this share of its skill needs.
RELEVANT_COVER = 0.85
# ...and a clear "bad fit" below this (used as hard negatives in training).
IRRELEVANT_COVER = 0.25

ROLE_TEMPLATES_TRAIN: tuple[str, ...] = (
    "{name}: someone who works with {skills}.",
    "We need a {name} who is strong in {skills}.",
    "Looking for a teammate with {skills} skills.",
    "Role: {name}. Required: {skills}.",
)
ROLE_TEMPLATES_TEST: tuple[str, ...] = (  # never used for training
    "Team opening for a {name}; the work involves {skills}.",
    "Who can help with {skills}? We need a {name}.",
    "{skills}: ideal for a {name}.",
)

STUDENT_TEMPLATES_TRAIN: tuple[str, ...] = (
    "A student who is good at {skills}.",
    "Strong in {skills}.",
)
STUDENT_TEMPLATES_TEST: tuple[str, ...] = (  # never used for training
    "I have built projects using {skills}.",
    "My strengths are {skills}.",
)


# How students talk about their own skills. This is deliberately NOT the same wording as the
# role descriptions, so the model has to learn meaning, not match words. Variants 0 and 1 are
# used in training; variant 2 is held out for the test.
STUDENT_PHRASES: dict[str, tuple[str, str, str]] = {
    "react": ("building web pages from components", "single-page web apps", "interactive front ends in the browser"),
    "css_ui": ("styling pages and layouts", "responsive screens", "making interfaces look right on every device"),
    "typescript": ("typed JavaScript code", "JavaScript with static types", "strongly typed browser code"),
    "python_api": ("server code and REST endpoints", "writing web services in Python", "back-end routes and request handling"),
    "sql": ("database tables and queries", "relational data and joins", "storing and fetching records"),
    "devops": ("Docker, servers and build pipelines", "putting apps online and keeping them running", "automating releases and hosting"),
    "ml": ("training models on data", "predictions from datasets", "teaching computers to learn patterns"),
    "nlp": ("text and language processing", "chatbots and text classification", "making software understand sentences"),
    "data_analysis": ("charts, statistics and spreadsheets", "finding patterns in numbers", "cleaning data and reporting insights"),
    "ux_design": ("wireframes and user research", "sketching screens in Figma", "making products easy and pleasant to use"),
    "embedded": ("Arduino and microcontrollers", "sensors and circuits", "programming small hardware boards"),
    "mobile": ("Android and iOS apps", "apps that run on phones", "building software for handheld devices"),
    "writing": ("documentation and reports", "explaining ideas clearly in text", "drafting readable write-ups"),
    "pm": ("organising tasks and deadlines", "leading team meetings", "keeping a group on schedule"),
}


def _skills_phrase(keys) -> str:
    return ", ".join(synthetic.SKILL_WORDS[s] for s in keys)


def _student_phrase(keys, variant) -> str:
    """variant is an int 0..2, or a random.Random to pick 0 or 1 per skill (training wording)."""
    out = []
    for k in keys:
        v = variant if isinstance(variant, int) else variant.choice((0, 1))
        out.append(STUDENT_PHRASES[k][v])
    return ", ".join(out)


def role_query(name: str, template: str) -> str:
    return template.format(name=name, skills=_skills_phrase(synthetic.ROLES[name]))


def student_profile(student: Student, template: str, variant=2) -> str:
    strong = [s for s, v in sorted(student.skills.items(), key=lambda kv: -kv[1]) if v >= 0.5][:4]
    if not strong:
        return "A student still exploring what they like to build."
    return template.format(skills=_student_phrase(strong, variant))


@dataclass(frozen=True)
class Split:
    train_students: list[Student]
    test_students: list[Student]


def make_split(n_students: int = 400, seed: int = 0) -> Split:
    """Students for training and for testing; the two groups never overlap."""
    students = synthetic.make_students(n_students, seed=seed, profile="easy")
    train, test = synthetic.split_train_test(students, test_fraction=0.4, seed=seed)
    return Split(train, test)


def training_triples(
    students: list[Student], per_role_template: int = 40, seed: int = 0
) -> list[tuple[str, str, str]]:
    """(role text, good-fit student text, bad-fit student text), built from TRAIN wording only."""
    rng = random.Random(seed)
    triples: list[tuple[str, str, str]] = []
    for name in synthetic.ROLES:
        role = synthetic.make_role(name)
        good = [s for s in students if score.skill_cover(s, role) >= RELEVANT_COVER]
        bad = [s for s in students if score.skill_cover(s, role) <= IRRELEVANT_COVER]
        if not good or not bad:
            continue
        for rt in ROLE_TEMPLATES_TRAIN:
            for _ in range(per_role_template):
                st = rng.choice(STUDENT_TEMPLATES_TRAIN)
                triples.append((
                    role_query(name, rt),
                    student_profile(rng.choice(good), st, rng),
                    student_profile(rng.choice(bad), st, rng),
                ))
    rng.shuffle(triples)
    return triples
