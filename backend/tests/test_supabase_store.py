"""Database-backed accounts, codes and logouts, tested against a fake Supabase (tests/fake_supabase.py)."""

import pytest
from fastapi.testclient import TestClient

from app.auth.supabase_store import (
    StorageError, SupabaseOtpStore, SupabaseRest, SupabaseRevocations, SupabaseStudentRepository,
)
from app.auth.verifier import VerifiedStudent
from app.config import Settings
from app.main import build_auth_service, build_team_repository, create_app
from tests.fake_supabase import FakeSupabase

SECRET = "s" * 40
SALT = "t" * 40
EMAIL = "sim0001@students.peerly-sim.example"


class Clock:
    def __init__(self):
        self.now = 1_800_000_000.0

    def __call__(self):
        return self.now


def make_db(fake):
    return SupabaseRest("https://x.supabase.test", "service-key-123", fake.transport)


def student(n="r1"):
    return VerifiedStudent(roll_hash=n, branch="CSE", year=3)


def test_student_repository_add_get_duplicate_delete():
    repo = SupabaseStudentRepository(make_db(FakeSupabase()))
    rec = repo.add(student())
    assert rec.branch == "CSE" and rec.year == 3 and rec.consented_at
    assert repo.get(rec.id) == rec
    assert repo.get_by_roll_hash("r1") == rec
    with pytest.raises(ValueError):
        repo.add(student())            # one account per student
    assert repo.delete(rec.id) is True
    assert repo.get(rec.id) is None
    assert repo.delete(rec.id) is False


def test_the_service_key_is_sent_and_errors_do_not_leak_database_text():
    fake = FakeSupabase()
    repo = SupabaseStudentRepository(make_db(fake))
    repo.get("nope")
    assert fake.seen_keys == {"service-key-123"}
    fake.fail_with = 500
    with pytest.raises(StorageError) as e:
        repo.get("nope")
    assert "secret details" not in str(e.value)


def test_otp_issue_check_consume_and_only_hashes_are_stored():
    fake, clock = FakeSupabase(), Clock()
    otp = SupabaseOtpStore(SALT, make_db(fake), clock)
    code = otp.issue(EMAIL)
    stored = fake.tables["otp_codes"][0]
    assert code not in str(stored) and EMAIL not in str(stored)       # no code, no email in the table
    assert otp.check(EMAIL, code) is True
    assert otp.check(EMAIL, code) is True                              # check does not use it up
    otp.consume(EMAIL)
    assert otp.check(EMAIL, code) is False                             # single use


def test_otp_expires_and_locks_after_five_wrong_tries():
    fake, clock = FakeSupabase(), Clock()
    otp = SupabaseOtpStore(SALT, make_db(fake), clock)
    code = otp.issue(EMAIL)
    clock.now += 11 * 60
    assert otp.check(EMAIL, code) is False                             # expired
    code = otp.issue(EMAIL)
    wrong = "000000" if code != "000000" else "111111"
    for _ in range(5):
        assert otp.check(EMAIL, wrong) is False
    assert otp.check(EMAIL, code) is False                             # locked, even with the right code


def test_a_new_code_replaces_the_old_one():
    otp = SupabaseOtpStore(SALT, make_db(FakeSupabase()), Clock())
    first = otp.issue(EMAIL)
    second = otp.issue(EMAIL)
    if first != second:
        assert otp.check(EMAIL, first) is False
    assert otp.check(EMAIL, second) is True


def test_revocations_behave_like_a_set_and_old_ones_are_tidied():
    fake, clock = FakeSupabase(), Clock()
    rev = SupabaseRevocations(make_db(fake), 900, clock)
    assert "abc" not in rev
    rev.add("abc")
    assert "abc" in rev
    rev.add("abc")                                                     # twice is fine
    clock.now += 3600
    rev.add("def")                                                     # tidies "abc" (expired)
    assert "abc" not in rev and "def" in rev


def full_client(fake):
    settings = Settings.from_env({
        "PEERLY_JWT_SECRET": SECRET, "PEERLY_ROLL_SALT": SALT, "APP_ENV": "production",
        "PEERLY_DEMO_SHOW_CODE": "true", "PEERLY_STORAGE": "supabase",
        "SUPABASE_URL": "https://x.supabase.test", "SUPABASE_SERVICE_ROLE_KEY": "service-key-123",
    })
    return settings, TestClient(create_app(settings, build_auth_service(settings, fake.transport),
                                         teams=build_team_repository(settings, fake.transport)))


def login(client):
    code = client.post("/auth/request-code", json={"email": EMAIL}).json()["demo_code"]
    r = client.post("/auth/verify-code", json={"email": EMAIL, "code": code, "consent": True})
    assert r.status_code == 200
    return r.json()["access_token"]


def test_whole_flow_with_database_storage_and_a_restart():
    fake = FakeSupabase()
    _, client = full_client(fake)
    token = login(client)
    assert client.get("/me", headers={"Authorization": f"Bearer {token}"}).json()["branch"]
    assert len(fake.tables["students"]) == 1
    assert "roll" not in str(fake.tables["students"][0]).lower().replace("roll_hash", "")

    # "restart": a brand-new app on the same database. The account and the login still work.
    _, client2 = full_client(fake)
    assert client2.get("/me", headers={"Authorization": f"Bearer {token}"}).status_code == 200

    # logout is remembered across another restart
    client2.post("/auth/logout", headers={"Authorization": f"Bearer {token}"})
    _, client3 = full_client(fake)
    assert client3.get("/me", headers={"Authorization": f"Bearer {token}"}).status_code == 401


def test_delete_my_data_removes_the_row_and_logging_in_again_makes_a_new_account():
    fake = FakeSupabase()
    _, client = full_client(fake)
    token = login(client)
    assert client.delete("/me", headers={"Authorization": f"Bearer {token}"}).status_code == 200
    assert fake.tables["students"] == []
    assert client.get("/me", headers={"Authorization": f"Bearer {token}"}).status_code == 401
    assert login(client)
    assert len(fake.tables["students"]) == 1


def test_settings_refuse_supabase_storage_without_keys_and_hide_the_key():
    with pytest.raises(ValueError):
        Settings.from_env({"PEERLY_JWT_SECRET": SECRET, "PEERLY_ROLL_SALT": SALT, "PEERLY_STORAGE": "supabase"})
    with pytest.raises(ValueError):
        Settings.from_env({"PEERLY_JWT_SECRET": SECRET, "PEERLY_ROLL_SALT": SALT, "PEERLY_STORAGE": "oracle"})
    s, _ = full_client(FakeSupabase())
    assert "service-key-123" not in repr(s)


def test_health_says_which_storage_is_used():
    _, client = full_client(FakeSupabase())
    assert client.get("/health").json()["storage"] == "supabase"


def test_old_style_key_goes_in_both_headers_and_new_style_secret_key_only_in_apikey():
    seen = []

    def spy(request):
        import httpx
        seen.append(dict(request.headers))
        return httpx.Response(200, json=[])

    import httpx
    SupabaseRest("https://x.supabase.test", "eyJold.jwt.key", httpx.MockTransport(spy)).request("GET", "students")
    SupabaseRest("https://x.supabase.test", "sb_secret_abc123", httpx.MockTransport(spy)).request("GET", "students")
    assert seen[0]["apikey"] == "eyJold.jwt.key" and seen[0]["authorization"] == "Bearer eyJold.jwt.key"
    assert seen[1]["apikey"] == "sb_secret_abc123" and "authorization" not in seen[1]
