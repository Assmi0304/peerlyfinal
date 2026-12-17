"""Synthetic students and project ideas for the evaluation.

All data here is SYNTHETIC. It is made to look like a college cohort (friend groups share
skills, only some students have GitHub evidence, free time is patchy) so the baselines face a
fair test. Say "synthetic" in the viva and in the paper.

Embeddings are a stand-in: the skill vector plus noise. They are replaced by a real
sentence-transformer later; the rest of the code does not change.
"""

from __future__ import annotations

import random
from dataclasses import replace

from .models import N_SLOTS, Project, Role, Student

SKILLS: tuple[str, ...] = (
    "react", "css_ui", "typescript", "python_api", "sql", "devops",
    "ml", "nlp", "data_analysis", "ux_design", "embedded", "mobile",
    "writing", "pm",
)
STYLE_TRAITS = ("planning", "pace", "communication", "initiative")

# Role archetypes: required skill -> minimum level wanted.
ROLES: dict[str, dict[str, float]] = {
    "Frontend":      {"react": 0.6, "css_ui": 0.5, "typescript": 0.4},
    "Backend":       {"python_api": 0.6, "sql": 0.5},
    "ML engineer":   {"ml": 0.6, "python_api": 0.4},
    "NLP engineer":  {"nlp": 0.6, "ml": 0.4},
    "Data analyst":  {"data_analysis": 0.6, "sql": 0.4},
    "Designer":      {"ux_design": 0.6, "css_ui": 0.4},
    "DevOps":        {"devops": 0.6, "python_api": 0.3},
    "Mobile dev":    {"mobile": 0.6, "typescript": 0.4},
    "Embedded dev":  {"embedded": 0.6, "python_api": 0.3},
    "Project lead":  {"pm": 0.6, "writing": 0.4},
}

# Which skills a student with a given primary archetype tends to be good at.
ARCHETYPE_SKILLS: dict[str, tuple[str, ...]] = {
    "Frontend": ("react", "css_ui", "typescript"),
    "Backend": ("python_api", "sql", "devops"),
    "ML engineer": ("ml", "python_api", "data_analysis"),
    "NLP engineer": ("nlp", "ml", "python_api"),
    "Data analyst": ("data_analysis", "sql"),
    "Designer": ("ux_design", "css_ui", "writing"),
    "DevOps": ("devops", "python_api"),
    "Mobile dev": ("mobile", "typescript", "react"),
    "Embedded dev": ("embedded", "python_api"),
    "Project lead": ("pm", "writing"),
}

PROJECT_TEMPLATES: list[tuple[str, tuple[str, ...]]] = [
    ("A study-planner web app with smart reminders", ("Frontend", "Backend", "Designer")),
    ("Chatbot that answers college FAQs", ("NLP engineer", "Backend", "Frontend")),
    ("Campus crowd prediction dashboard", ("Data analyst", "ML engineer", "Frontend", "Backend")),
    ("Smart attendance system with a mobile app", ("Mobile dev", "Backend", "ML engineer")),
    ("Plant monitoring system using sensors", ("Embedded dev", "Backend", "Mobile dev", "Designer")),
    ("Resume analyser using language models", ("NLP engineer", "Frontend", "Backend", "Project lead")),
    ("Event discovery platform for clubs", ("Frontend", "Backend", "Designer", "DevOps")),
    ("Fake-news detector for student groups", ("NLP engineer", "ML engineer", "Data analyst")),
]


def _vector(levels: dict[str, float]) -> tuple[float, ...]:
    return tuple(levels.get(s, 0.0) for s in SKILLS)


SKILL_WORDS: dict[str, str] = {
    "react": "React", "css_ui": "CSS and interface building", "typescript": "TypeScript",
    "python_api": "Python and FastAPI backends", "sql": "SQL databases", "devops": "deployment and DevOps",
    "ml": "machine learning", "nlp": "natural language processing", "data_analysis": "data analysis",
    "ux_design": "UX and visual design", "embedded": "embedded systems and sensors",
    "mobile": "mobile apps", "writing": "clear writing", "pm": "project planning",
}


def role_text(name: str) -> str:
    """Plain-English description of a role, used for its meaning vector."""
    skills = ", ".join(SKILL_WORDS[s] for s in ROLES[name])
    return f"{name}: someone who works with {skills}."


def student_text(skills: dict[str, float]) -> str:
    """Plain-English profile of a student, from their strongest skills."""
    strong = [s for s, v in sorted(skills.items(), key=lambda kv: -kv[1]) if v >= 0.5][:4]
    if not strong:
        return "A student still exploring what they like to build."
    return "A student who is good at " + ", ".join(SKILL_WORDS[s] for s in strong) + "."


def make_role(name: str, embedder=None) -> Role:
    needs = ROLES[name]
    if embedder is None:
        return Role(name=name, needs=dict(needs), embedding=_vector(needs))
    return Role(name=name, needs=dict(needs), embedding=embedder.embed([role_text(name)])[0])


def make_projects(n: int, seed: int = 1, embedder=None) -> list[Project]:
    rng = random.Random(seed)
    cache: dict[str, Role] = {}
    projects = []
    for i in range(n):
        idea, role_names = rng.choice(PROJECT_TEMPLATES)
        roles = tuple(cache.setdefault(r, make_role(r, embedder)) for r in role_names)
        projects.append(Project(id=f"p{i:03d}", idea=idea, roles=roles))
    return projects


# Difficulty profiles. "easy" is a plain cohort; "hard" is the one used for the evaluation:
# students are free less often and their strong skills are weaker, so the best-skilled people
# often clash on schedule and a method that ignores teamwork produces unusable teams.
PROFILES: dict[str, dict[str, float]] = {
    "easy": {"free_lo": 0.3, "free_hi": 0.7, "strong_a": 5.0, "strong_b": 2.0},
    "hard": {"free_lo": 0.1, "free_hi": 0.4, "strong_a": 4.0, "strong_b": 3.0},
}


def make_students(
    n: int, seed: int = 0, group_size: int = 5, profile: str = "easy", embedder=None
) -> list[Student]:
    """n students in friend groups. Friends are alike: a group shares one 'home' archetype."""
    cfg = PROFILES[profile]
    rng = random.Random(seed)
    archetypes = list(ARCHETYPE_SKILLS)
    n_groups = max(1, n // group_size)
    group_home = {f"g{g:02d}": rng.choice(archetypes) for g in range(n_groups)}
    group_ids = list(group_home)

    students: list[Student] = []
    for i in range(n):
        gid = group_ids[i % n_groups]
        # 70% of students follow their group's archetype, 30% have their own.
        arche = group_home[gid] if rng.random() < 0.7 else rng.choice(archetypes)
        strong = set(ARCHETYPE_SKILLS[arche])

        skills: dict[str, float] = {}
        for s in SKILLS:
            base = rng.betavariate(cfg["strong_a"], cfg["strong_b"]) if s in strong else rng.betavariate(1.2, 5)
            skills[s] = round(min(1.0, base), 3)

        # Free time: each student is free in a random share of slots (range set by the profile).
        p_free = rng.uniform(cfg["free_lo"], cfg["free_hi"])
        availability = frozenset(k for k in range(N_SLOTS) if rng.random() < p_free)

        style = tuple(round(rng.random(), 3) for _ in STYLE_TRAITS)

        # 60% have public GitHub activity; evidence follows skill level with noise.
        has_github = rng.random() < 0.6
        evidence = (
            {s: round(max(0.0, min(1.0, skills[s] + rng.gauss(0, 0.15))), 3) for s in SKILLS}
            if has_github else {}
        )

        embedding = tuple(max(0.0, v + rng.gauss(0, 0.05)) for v in _vector(skills))

        students.append(Student(
            id=f"s{i:04d}", skills=skills, availability=availability, style=style,
            evidence=evidence, embedding=embedding, friend_group=gid,
        ))
    if embedder is not None:  # real meaning vectors, computed in one batch
        vectors = embedder.embed([student_text(st.skills) for st in students])
        students = [replace(st, embedding=vec) for st, vec in zip(students, vectors)]
    return students


def split_train_test(items: list, test_fraction: float = 0.3, seed: int = 0) -> tuple[list, list]:
    """Hold out part of the data so tuning never touches the test set."""
    rng = random.Random(seed)
    shuffled = list(items)
    rng.shuffle(shuffled)
    cut = int(len(shuffled) * (1 - test_fraction))
    return shuffled[:cut], shuffled[cut:]
