"""Teams: choosing an option, the room, tasks, hand-made roles, leaving, delete-my-data."""

import jwt
import pytest

from app.teams.options import sign_option
from app.teams.store import InMemoryTeamRepository
from app.teams.supabase_store import SupabaseTeamRepository
from app.auth.supabase_store import SupabaseRest
from tests.fake_supabase import FakeSupabase
from tests.test_auth import Env, SECRET

ROLES = ["Frontend", "Backend", "Designer"]


def email(n: int) -> str:
    return f"sim{n:04d}@students.peerly-sim.example"


@pytest.fixture(scope="module")
def offer():
    """One real match (it takes a few seconds), reused. Returns (owner number, response)."""
    env = Env()
    tok = env.token(email(1))
    res = env.client.post("/match", json={"idea": "A study planner web app", "roles": ROLES}, headers=env.auth(tok))
    assert res.status_code == 200
    return res.json()


def make_team(env, number=1, option=None):
    tok = env.token(email(number))
    res = env.client.post("/match", json={"idea": "A study planner web app", "roles": ROLES}, headers=env.auth(tok))
    opt = (option or res.json()["options"][0])
    made = env.client.post("/teams", json={"option_token": opt["option_token"]}, headers=env.auth(tok))
    return tok, res.json(), made


def test_match_offers_a_signed_token_per_option_and_none_without_login():
    env = Env()
    tok = env.token(email(1))
    out = env.client.post("/match", json={"idea": "A web app", "roles": ROLES}, headers=env.auth(tok)).json()
    assert all("option_token" in o for o in out["options"]) and out["option_token"] == out["options"][0]["option_token"]
    assert len({o["option_token"] for o in out["options"]}) == len(out["options"])


def test_choosing_an_option_creates_a_team_with_the_owner_in_it_and_a_full_room_view():
    env = Env()
    tok, out, made = make_team(env, number=1)
    assert made.status_code == 200
    room = made.json()
    handles = [m["handle"] for m in room["members"]]
    assert "sim0001" in handles and room["owner"] == "sim0001" and room["you"] == "sim0001"
    matched = [m["student_id"] for m in out["options"][0]["members"]]
    assert set(matched) <= set(handles) and len(handles) == len(set(handles))
    assert room["idea"] == "A study planner web app"
    assert room["health"] is not None and room["chemistry"] and len(room["style_summary"]) == 4
    first = room["members"][0]
    assert set(first["style"]) == {"planning", "pace", "communication", "initiative"} and first["free_slots"] > 0
    assert room["tasks"] == [] and room["roles"] == []


def test_forged_wrong_owner_expired_and_login_tokens_cannot_make_a_team():
    env = Env()
    tok = env.token(email(1))
    post = lambda t: env.client.post("/teams", json={"option_token": t}, headers=env.auth(tok))
    members = [{"role": "Frontend", "student_id": "sim0010"}, {"role": "Backend", "student_id": "sim0011"}]
    assert post("not-a-token-at-all").status_code == 422
    assert post(sign_option("x" * 40, "sim0001", "idea", members)).status_code == 422           # wrong secret
    assert post(sign_option(SECRET, "sim0002", "idea", members)).status_code == 422             # made for someone else
    assert post(tok).status_code == 422                                                         # a login token is no offer
    stuffed = [{"role": "Frontend", "student_id": "sim9999"}, {"role": "Backend", "student_id": "sim0011"}]
    assert post(sign_option(SECRET, "sim0001", "idea", stuffed)).status_code == 422             # not in the cohort
    dup = [{"role": "Frontend", "student_id": "sim0010"}, {"role": "Backend", "student_id": "sim0010"}]
    assert post(sign_option(SECRET, "sim0001", "idea", dup)).status_code == 422                 # same person twice
    expired = jwt.encode({"aud": "peerly-team-option", "sub": "sim0001", "exp": 1, "idea": "i", "members": members},
                         SECRET, algorithm="HS256")
    assert post(expired).status_code == 422


def test_everything_needs_a_login():
    env = Env()
    for method, path in (("get", "/teams"), ("post", "/teams"), ("get", "/teams/abc"), ("delete", "/teams/abc/members/me")):
        res = getattr(env.client, method)(path, **({"json": {"option_token": "x" * 12}} if method == "post" else {}))
        assert res.status_code == 401


def test_only_members_can_open_a_team_and_a_stranger_cannot_tell_it_exists():
    env = Env()
    tok, out, made = make_team(env, 1)
    team_id = made.json()["id"]
    outsider = env.token(email(99))
    assert "sim0099" not in [m["handle"] for m in made.json()["members"]]
    real = env.client.get(f"/teams/{team_id}", headers=env.auth(outsider))
    fake = env.client.get("/teams/00000000-0000-0000-0000-000000000000", headers=env.auth(outsider))
    assert real.status_code == fake.status_code == 404 and real.json() == fake.json()
    for call in (lambda: env.client.post(f"/teams/{team_id}/tasks", json={"title": "x"}, headers=env.auth(outsider)),
                 lambda: env.client.delete(f"/teams/{team_id}/members/me", headers=env.auth(outsider))):
        assert call().status_code == 404
    assert env.client.get("/teams", headers=env.auth(outsider)).json() == {"teams": []}


def test_a_matched_student_sees_the_team_after_logging_in():
    env = Env()
    tok, out, made = make_team(env, 1)
    other = next(m["student_id"] for m in out["options"][0]["members"] if m["student_id"] != "sim0001")
    tok2 = env.token(email(int(other[3:])))
    listed = env.client.get("/teams", headers=env.auth(tok2)).json()["teams"]
    assert [t["id"] for t in listed] == [made.json()["id"]]
    room = env.client.get(f"/teams/{made.json()['id']}", headers=env.auth(tok2)).json()
    assert room["you"] == other


def test_task_board_flow_with_assignee_rules_and_done_time():
    env = Env()
    tok, out, made = make_team(env, 1)
    tid = made.json()["id"]
    h = env.auth(tok)
    room = env.client.post(f"/teams/{tid}/tasks", json={"title": "Draw wireframes", "assignee": "sim0001"}, headers=h).json()
    task = room["tasks"][0]
    assert task["status"] == "todo" and task["assignee"] == "sim0001" and task["done_at"] is None
    assert env.client.post(f"/teams/{tid}/tasks", json={"title": "x", "assignee": "sim0099"}, headers=h).status_code == 422
    room = env.client.patch(f"/teams/{tid}/tasks/{task['id']}", json={"status": "doing"}, headers=h).json()
    assert room["tasks"][0]["status"] == "doing"
    room = env.client.patch(f"/teams/{tid}/tasks/{task['id']}", json={"status": "done"}, headers=h).json()
    assert room["tasks"][0]["done_at"] is not None
    room = env.client.patch(f"/teams/{tid}/tasks/{task['id']}", json={"status": "todo"}, headers=h).json()
    assert room["tasks"][0]["done_at"] is None                                   # moving back clears the finish time
    assert env.client.patch(f"/teams/{tid}/tasks/{task['id']}", json={"status": "flying"}, headers=h).status_code == 422
    room = env.client.patch(f"/teams/{tid}/tasks/{task['id']}", json={"clear_assignee": True}, headers=h).json()
    assert room["tasks"][0]["assignee"] is None
    assert env.client.post(f"/teams/{tid}/tasks", json={"title": ""}, headers=h).status_code == 422
    assert env.client.delete(f"/teams/{tid}/tasks/{task['id']}", headers=h).json()["tasks"] == []
    assert env.client.delete(f"/teams/{tid}/tasks/{task['id']}", headers=h).status_code == 404


def test_task_limit():
    env = Env()
    tok, out, made = make_team(env, 1)
    tid, h = made.json()["id"], env.auth(tok)
    for i in range(100):
        assert env.client.post(f"/teams/{tid}/tasks", json={"title": f"t{i}"}, headers=h).status_code == 200
    assert env.client.post(f"/teams/{tid}/tasks", json={"title": "one too many"}, headers=h).status_code == 422


def test_members_can_add_assign_and_remove_their_own_team_roles():
    env = Env()
    tok, out, made = make_team(env, 1)
    tid, h = made.json()["id"], env.auth(tok)
    room = env.client.post(f"/teams/{tid}/roles", json={"name": " Presenter ", "assignee": "sim0001"}, headers=h).json()
    role = room["roles"][0]
    assert role["name"] == "Presenter" and role["assignee"] == "sim0001"
    other = next(m["handle"] for m in room["members"] if m["handle"] != "sim0001")
    room = env.client.patch(f"/teams/{tid}/roles/{role['id']}", json={"assignee": other}, headers=h).json()
    assert room["roles"][0]["assignee"] == other
    assert env.client.patch(f"/teams/{tid}/roles/{role['id']}", json={"assignee": "sim0099"}, headers=h).status_code == 422
    assert env.client.delete(f"/teams/{tid}/roles/{role['id']}", headers=h).json()["roles"] == []
    for i in range(12):
        assert env.client.post(f"/teams/{tid}/roles", json={"name": f"r{i}"}, headers=h).status_code == 200
    assert env.client.post(f"/teams/{tid}/roles", json={"name": "extra"}, headers=h).status_code == 422


def test_leaving_clears_assignments_hands_over_ownership_and_the_last_one_removes_the_team():
    env = Env()
    tok, out, made = make_team(env, 1)
    tid, h = made.json()["id"], env.auth(tok)
    env.client.post(f"/teams/{tid}/tasks", json={"title": "mine", "assignee": "sim0001"}, headers=h)
    other = next(m["handle"] for m in made.json()["members"] if m["handle"] != "sim0001")
    tok2 = env.token(email(int(other[3:])))
    env.client.delete(f"/teams/{tid}/members/me", headers=h)
    room = env.client.get(f"/teams/{tid}", headers=env.auth(tok2)).json()
    assert "sim0001" not in [m["handle"] for m in room["members"]]
    assert room["tasks"][0]["assignee"] is None and room["owner"] != "sim0001"
    assert env.client.get(f"/teams/{tid}", headers=h).status_code == 404
    for m in room["members"]:
        t = env.token(email(int(m["handle"][3:])))
        env.client.delete(f"/teams/{tid}/members/me", headers=env.auth(t))
    assert env.client.get(f"/teams/{tid}", headers=env.auth(tok2)).status_code == 404


def test_delete_my_data_removes_team_membership_and_assignments():
    env = Env()
    tok, out, made = make_team(env, 1)
    tid = made.json()["id"]
    env.client.post(f"/teams/{tid}/tasks", json={"title": "mine", "assignee": "sim0001"}, headers=env.auth(tok))
    other = next(m["handle"] for m in made.json()["members"] if m["handle"] != "sim0001")
    tok2 = env.token(email(int(other[3:])))
    assert env.client.delete("/me", headers=env.auth(tok)).status_code == 200
    room = env.client.get(f"/teams/{tid}", headers=env.auth(tok2)).json()
    assert "sim0001" not in [m["handle"] for m in room["members"]]
    assert room["tasks"][0]["assignee"] is None and room["tasks"][0]["created_by"] is None


def test_cohort_handles_equal_login_handles():
    from app.matching import service
    ids = [s.id for s in service.demo_cohort()]
    assert ids[0] == "sim0001" and ids[-1] == "sim0100" and len(ids) == len(set(ids)) == 100


# --- the same behaviour on both storage back ends ------------------------------------------------
@pytest.fixture(params=["memory", "supabase"])
def repo(request):
    if request.param == "memory":
        return InMemoryTeamRepository()
    fake = FakeSupabase()
    return SupabaseTeamRepository(SupabaseRest("https://x.supabase.test", "k", fake.transport))


def test_repository_contract(repo):
    t = repo.create_team("sim0001", "idea", [("sim0001", "Frontend"), ("sim0002", "Backend"), ("sim0003", "Designer")])
    assert t["owner"] == "sim0001" and [m["handle"] for m in t["members"]] == ["sim0001", "sim0002", "sim0003"]
    assert repo.get_team("nope") is None
    assert [x["id"] for x in repo.teams_for("sim0002")] == [t["id"]] and repo.teams_for("sim0009") == []

    r = repo.add_role(t["id"], "Presenter", "sim0002")
    assert repo.update_role(t["id"], r["id"], "sim0003")["assignee"] == "sim0003"
    assert repo.update_role(t["id"], "missing", None) is None
    k = repo.add_task(t["id"], "Do it", "sim0002", "sim0001")
    assert repo.update_task(t["id"], k["id"], {"status": "done"})["done_at"] is not None
    assert repo.update_task(t["id"], k["id"], {"status": "todo"})["done_at"] is None
    assert repo.update_task(t["id"], "missing", {"status": "done"}) is None
    repo.add_task(t["id"], "Other", "sim0002", "sim0002")
    assert repo.delete_task(t["id"], "missing") is False
    assert repo.delete_role(t["id"], "missing") is False

    assert repo.leave(t["id"], "sim0002") is True and repo.leave(t["id"], "sim0002") is False
    after = repo.get_team(t["id"])
    assert [m["handle"] for m in after["members"]] == ["sim0001", "sim0003"]
    assert all(x["assignee"] is None for x in after["tasks"])
    assert after["roles"][0]["assignee"] == "sim0003"

    repo.leave(t["id"], "sim0001")                       # the owner leaves: ownership moves on
    assert repo.get_team(t["id"])["owner"] == "sim0003"
    repo.remove_student("sim0003")                       # delete-my-data of the last member: team is gone
    assert repo.get_team(t["id"]) is None
