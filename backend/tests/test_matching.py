import random

import pytest

from app.config import DEFAULT_WEIGHTS
from app.matching import baselines, score, synthetic
from app.matching.models import Project, Role, Student
from app.matching.optimiser import Infeasible, brute_force_team


def make_student(sid, skills, slots, style=(0.5, 0.5, 0.5, 0.5), evidence=None):
    vec = tuple(skills.get(s, 0.0) for s in synthetic.SKILLS)
    return Student(sid, skills, frozenset(slots), style, evidence or {}, vec)


def role(name):
    return synthetic.make_role(name)


# ---- score formula ----

def test_skill_cover_full_partial_and_zero():
    r = role("Backend")  # python_api 0.6, sql 0.5
    full = make_student("a", {"python_api": 0.9, "sql": 0.9}, range(10))
    half = make_student("b", {"python_api": 0.3, "sql": 0.5}, range(10))  # 0.5 and 1.0
    none = make_student("c", {}, range(10))
    assert score.skill_cover(full, r) == 1.0
    assert score.skill_cover(half, r) == pytest.approx(0.75)
    assert score.skill_cover(none, r) == 0.0


def test_evidence_is_zero_without_github():
    r = role("Backend")
    s = make_student("a", {"python_api": 0.9, "sql": 0.9}, range(10))
    assert score.evidence(s, r) == 0.0


def test_schedule_fit_caps_at_full_overlap():
    a = make_student("a", {}, range(0, 10))
    b = make_student("b", {}, range(0, 10))
    c = make_student("c", {}, [0, 1])
    assert score.schedule_fit(a, b) == 1.0
    assert score.schedule_fit(a, c) == pytest.approx(0.5)


def test_style_fit_identical_is_one():
    a = make_student("a", {}, [0], style=(0.2, 0.4, 0.6, 0.8))
    assert score.style_fit(a, a) == 1.0


def test_perfect_team_scores_one():
    # one-role-per-person, identical style, full overlap, full evidence, parallel embeddings
    p = Project("p", "x", (role("Backend"), role("Designer")))
    be = make_student("b", {"python_api": 1, "sql": 1}, range(10),
                      evidence={"python_api": 1, "sql": 1})
    de = make_student("d", {"ux_design": 1, "css_ui": 1}, range(10),
                      evidence={"ux_design": 1, "css_ui": 1})
    out = score.team_score({"Backend": be, "Designer": de}, p)
    assert out["skill_cover"] == 1.0 and out["schedule_fit"] == 1.0 and out["style_fit"] == 1.0
    assert 0.0 < out["total"] <= 1.0


def test_team_score_total_matches_weighted_terms():
    p = Project("p", "x", (role("Backend"), role("Designer")))
    be = make_student("b", {"python_api": 0.8, "sql": 0.6}, range(8), style=(0.1,) * 4)
    de = make_student("d", {"ux_design": 0.7, "css_ui": 0.5}, range(4, 12), style=(0.9,) * 4)
    out = score.team_score({"Backend": be, "Designer": de}, p)
    w = DEFAULT_WEIGHTS
    expect = (w["skill_cover"] * out["skill_cover"] + w["embed_sim"] * out["embed_sim"]
              + w["evidence"] * out["evidence"] + w["schedule_fit"] * out["schedule_fit"]
              + w["style_fit"] * out["style_fit"])
    assert out["total"] == pytest.approx(expect)


def test_is_valid_team_rules():
    p = Project("p", "x", (role("Backend"), role("Designer")))
    a = make_student("a", {}, [0, 1, 2])
    b = make_student("b", {}, [2, 3, 4])      # overlap 1 slot < 2
    c = make_student("c", {}, [1, 2, 3])      # overlap with a = 2
    assert not score.is_valid_team({"Backend": a, "Designer": b}, p)
    assert score.is_valid_team({"Backend": a, "Designer": c}, p)
    assert not score.is_valid_team({"Backend": a, "Designer": a}, p)   # same person twice
    assert not score.is_valid_team({"Backend": a}, p)                  # role missing


# ---- synthetic data ----

def test_generator_is_deterministic_and_in_range():
    s1 = synthetic.make_students(60, seed=3)
    s2 = synthetic.make_students(60, seed=3)
    assert s1 == s2
    assert len({s.id for s in s1}) == 60
    for s in s1:
        assert all(0.0 <= v <= 1.0 for v in s.skills.values())
        assert all(0 <= k < 21 for k in s.availability)
        assert len(s.style) == len(synthetic.STYLE_TRAITS)


def test_about_sixty_percent_have_github_evidence():
    students = synthetic.make_students(300, seed=0)
    share = sum(1 for s in students if s.evidence) / len(students)
    assert 0.5 < share < 0.7


def test_friends_are_alike():
    students = synthetic.make_students(300, seed=0)
    by_group = {}
    for s in students:
        by_group.setdefault(s.friend_group, []).append(s)
    # within a group the top skill agrees for most members
    g = next(iter(by_group.values()))
    tops = [max(s.skills, key=s.skills.get) for s in g]
    assert max(tops.count(t) for t in set(tops)) >= len(g) // 2


def test_train_test_split_is_disjoint():
    items = list(range(100))
    tr, te = synthetic.split_train_test(items, 0.3, seed=1)
    assert len(te) == 30 and set(tr).isdisjoint(te) and set(tr) | set(te) == set(items)


def test_hard_profile_is_harder_than_easy():
    easy = synthetic.make_students(120, seed=0, profile="easy")
    hard = synthetic.make_students(120, seed=0, profile="hard")
    avg_free = lambda ss: sum(len(s.availability) for s in ss) / len(ss)
    assert avg_free(hard) < avg_free(easy)


def test_unknown_profile_is_rejected():
    with pytest.raises(KeyError):
        synthetic.make_students(10, profile="nope")


# ---- baselines ----

@pytest.fixture(scope="module")
def world():
    return synthetic.make_students(300, seed=0), synthetic.make_projects(20, seed=1)


def test_baselines_fill_every_role_with_distinct_people(world):
    students, projects = world
    rng = random.Random(0)
    for p in projects:
        for team in (
            baselines.random_team(students, p, rng),
            baselines.friend_formed_team(students, p, rng),
            baselines.skill_only_team(students, p),
            baselines.greedy_team(students, p),
        ):
            assert set(team) == {r.name for r in p.roles}
            assert len({s.id for s in team.values()}) == len(p.roles)


def test_greedy_and_skill_only_beat_random_on_skill_cover(world):
    students, projects = world
    rng = random.Random(0)
    avg = lambda f: sum(score.team_score(f(p), p)["skill_cover"] for p in projects) / len(projects)
    rand = avg(lambda p: baselines.random_team(students, p, rng))
    skill = avg(lambda p: baselines.skill_only_team(students, p))
    greedy = avg(lambda p: baselines.greedy_team(students, p))
    assert skill > rand + 0.2 and greedy > rand + 0.2


# ---- brute force (the answer key for the solver) ----

def test_brute_force_is_at_least_as_good_as_every_baseline_on_small_pool():
    students = synthetic.make_students(10, seed=5, group_size=5)
    p = Project("p", "x", (role("Frontend"), role("Backend"), role("Designer")))
    best = brute_force_team(students, p)
    assert score.is_valid_team(best, p)
    best_total = score.team_score(best, p)["total"]
    g = baselines.greedy_team(students, p)
    if score.is_valid_team(g, p):
        assert best_total >= score.team_score(g, p)["total"] - 1e-12


def test_brute_force_raises_when_no_valid_team():
    a = make_student("a", {}, [0])
    b = make_student("b", {}, [5])
    p = Project("p", "x", (role("Backend"), role("Designer")))
    with pytest.raises(Infeasible):
        brute_force_team([a, b], p)


# ---- CP-SAT: runs only where OR-Tools is installed ----

def test_cpsat_matches_brute_force():
    pytest.importorskip("ortools")
    from app.matching.optimiser import optimise_team
    students = synthetic.make_students(10, seed=5, group_size=5)
    p = Project("p", "x", (role("Frontend"), role("Backend"), role("Designer")))
    cp = optimise_team(students, p, top_k=10)
    bf = brute_force_team(students, p)
    assert score.is_valid_team(cp, p)
    assert score.team_score(cp, p)["total"] == pytest.approx(score.team_score(bf, p)["total"], abs=1e-3)


# ---- evaluation harness and service ----

def test_harness_runs_baselines_and_reports_rates():
    from app.matching import evaluate
    students = synthetic.make_students(60, seed=0, profile="hard")
    projects = synthetic.make_projects(8, seed=1)
    rows = evaluate.run(students, projects, evaluate.build_methods(students, random.Random(0), False))
    assert [r["method"] for r in rows] == ["Random", "Friend-formed", "Skill-only", "Greedy", "Greedy (rule-aware)"]
    for r in rows:
        assert 0.0 <= r["valid_rate"] <= 1.0 and 0.0 <= r["avg_score"] <= 1.0
    assert "| Method |" in evaluate.to_markdown(rows, "meta")


def test_service_rejects_unknown_roles_and_reasons_cover_every_role():
    from app.matching import service
    assert service.unknown_roles(["Backend", "Wizard"]) == ["Wizard"]
    students = synthetic.make_students(20, seed=5, group_size=5)
    p = Project("p", "x", (role("Backend"), role("Designer")))
    team = baselines.greedy_team(students, p)
    out = service.reasons(team, p, score.team_score(team, p))
    assert len(out) == 3 and "Backend" in out[0]


def test_service_match_end_to_end_when_solver_present():
    pytest.importorskip("ortools")
    from app.matching import service
    out = service.match_project("A web app", ["Frontend", "Backend", "Designer"])
    assert len(out["members"]) == 3 and 0.0 < out["score"] <= 1.0 and out["data_is_synthetic"]


def test_rule_aware_greedy_is_valid_more_often_than_plain_greedy():
    students = synthetic.make_students(120, seed=0, profile="hard")
    projects = synthetic.make_projects(30, seed=1)
    plain = sum(score.is_valid_team(baselines.greedy_team(students, p), p) for p in projects)
    aware = sum(score.is_valid_team(baselines.greedy_rule_aware_team(students, p), p) for p in projects)
    assert aware > plain


def test_aggregate_mean_and_std():
    from app.matching import evaluate
    base = {"method": "M", **{m: 0.0 for m in evaluate.METRICS}}
    r1 = [dict(base, avg_score=0.2)]
    r2 = [dict(base, avg_score=0.4)]
    out = evaluate.aggregate([r1, r2])[0]
    assert out["avg_score"] == pytest.approx(0.3) and out["avg_score_std"] == pytest.approx(0.1)
    assert out["n_seeds"] == 2
    assert "±" in evaluate.to_markdown_agg([out], "meta")


# --- Step 7a: three different options, chemistry ------------------------------------------------
def _three_roles():
    return ["Frontend", "Backend", "Designer"]


def test_three_options_are_valid_different_and_best_first():
    pytest.importorskip("ortools")
    from app.matching import service
    out = service.match_project("A web app", _three_roles())
    opts = out["options"]
    assert len(opts) == 3
    scores = [o["score"] for o in opts]
    assert scores == sorted(scores, reverse=True)
    sets = [frozenset(m["student_id"] for m in o["members"]) for o in opts]
    assert len(set(sets)) == 3                                  # every option has a different set of people
    for o in opts:
        assert len({m["student_id"] for m in o["members"]}) == len(o["members"])   # nobody twice
        assert o["risk"] is not None and len(o["chemistry"]) == 3                  # 3 roles -> 3 pairs


def test_option_one_equals_the_old_single_answer_and_top_level_mirrors_it():
    pytest.importorskip("ortools")
    from app.matching import service
    from app.matching.optimiser import optimise_team
    roles = _three_roles()
    out = service.match_project("A web app", roles)
    project = Project("request", "A web app", tuple(synthetic.make_role(r, service._embedder()) for r in roles))
    single = optimise_team(list(service.demo_cohort()), project)
    assert out["options"][0]["members"] == [{"role": r, "student_id": single[r].id} for r in roles]
    assert out["members"] == out["options"][0]["members"] and out["score"] == out["options"][0]["score"]
    assert out["options"][0]["differs_in"] == []


def test_differs_in_names_the_roles_that_changed_and_is_never_empty_for_later_options():
    pytest.importorskip("ortools")
    from app.matching import service
    opts = service.match_project("A web app", _three_roles())["options"]
    first = {m["role"]: m["student_id"] for m in opts[0]["members"]}
    for o in opts[1:]:
        now = {m["role"]: m["student_id"] for m in o["members"]}
        assert o["differs_in"] and set(o["differs_in"]) == {r for r in now if now[r] != first[r]}


def test_fewer_options_come_back_when_not_enough_valid_teams_exist():
    pytest.importorskip("ortools")
    from app.matching.optimiser import optimise_teams
    students = synthetic.make_students(3, seed=3, profile="easy")       # exactly one possible set of 3 people
    p = Project("p", "x", tuple(synthetic.make_role(r) for r in _three_roles()))
    teams = optimise_teams(students, p, n_teams=3)
    assert 1 <= len(teams) <= 3 and len({frozenset(s.id for s in t.values()) for t in teams}) == len(teams)


def test_chemistry_numbers_match_the_score_functions():
    students = synthetic.make_students(6, seed=1, profile="easy")
    team = {"Frontend": students[0], "Backend": students[1]}
    from app.matching import service
    (pair,) = service.chemistry(team)
    assert pair["shared_slots"] == score.overlap_slots(students[0], students[1])
    assert pair["style_match"] == pytest.approx(score.style_fit(students[0], students[1]), abs=1e-3)
    assert pair["label"] in ("strong", "ok", "weak") and "Frontend and Backend" in pair["summary"]
