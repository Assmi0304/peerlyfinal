import logging

import jwt
import pytest

pytest.importorskip("fastapi")
pytest.importorskip("httpx")

from fastapi.testclient import TestClient  # noqa: E402

from app.auth import hashing  # noqa: E402
from app.auth.otp import MAX_TRIES, OtpStore  # noqa: E402
from app.auth.repository import InMemoryStudentRepository  # noqa: E402
from app.auth.sender import DevConsoleSender  # noqa: E402
from app.auth.service import AuthService  # noqa: E402
from app.auth.tokens import TokenIssuer  # noqa: E402
from app.auth.verifier import MOCK_DOMAIN, MockStudentVerifier  # noqa: E402
from app.config import Settings  # noqa: E402
from app.main import CodeRequest, CodeVerify, create_app  # noqa: E402

SECRET = "s" * 40
SALT = "t" * 40
EMAIL = f"sim0001@{MOCK_DOMAIN}"
EMAIL2 = f"sim0002@{MOCK_DOMAIN}"


class Clock:
    def __init__(self):
        self.now = 1000.0

    def __call__(self):
        return self.now


class RecordingSender:
    """Stands in for email: keeps the codes in memory so tests can read them."""

    def __init__(self):
        self.codes: dict[str, str] = {}
        self.count = 0

    def send_code(self, email, code):
        self.codes[email] = code
        self.count += 1


class Env:
    def __init__(self, require_auth=True, extractor=None):
        self.clock = Clock()
        self.sender = RecordingSender()
        self.repo = InMemoryStudentRepository()
        self.settings = Settings.from_env({
            "PEERLY_JWT_SECRET": SECRET, "PEERLY_ROLL_SALT": SALT,
            "PEERLY_REQUIRE_AUTH": "true" if require_auth else "false",
        })
        self.service = AuthService(
            MockStudentVerifier(SALT), self.repo, OtpStore(SALT, self.clock), self.sender,
            TokenIssuer(SECRET, 900), self.clock,
        )
        self.client = TestClient(create_app(self.settings, self.service, extractor))

    def ask_code(self, email=EMAIL):
        return self.client.post("/auth/request-code", json={"email": email})

    def login(self, email=EMAIL, consent=True, code=None):
        self.ask_code(email)
        code = code or self.sender.codes[email]
        return self.client.post("/auth/verify-code", json={"email": email, "code": code, "consent": consent})

    def token(self, email=EMAIL):
        res = self.login(email)
        assert res.status_code == 200, res.text
        return res.json()["access_token"]

    def auth(self, token):
        return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def env():
    return Env()


# ---------------- the mock "college" ----------------

def test_mock_verifier_has_100_fictional_students_and_no_plain_roll():
    v = MockStudentVerifier(SALT)
    emails = v.emails()
    assert len(emails) == 100
    assert all(e.endswith("@" + MOCK_DOMAIN) for e in emails)
    found = v.lookup(EMAIL)
    assert found is not None and len(found.roll_hash) == 64      # a hash, not a roll number
    assert len({v.lookup(e).roll_hash for e in emails}) == 100   # one hash per student
    assert v.lookup("someone@gmail.com") is None


# ---------------- registration: valid, invalid, duplicate ----------------

def test_valid_registration_and_me(env):
    res = env.login()
    assert res.status_code == 200
    body = res.json()
    assert body["new_account"] is True and body["token_type"] == "bearer"
    me = env.client.get("/me", headers=env.auth(body["access_token"]))
    assert me.status_code == 200
    assert set(me.json()) == {"id", "handle", "branch", "year", "consented_at"}   # never roll hash or email
    assert me.json()["handle"] == "sim0001"                                     # pseudonymous cohort handle only


def test_invalid_registration_gets_the_same_reply_and_no_code(env):
    real = env.ask_code(EMAIL)
    fake = env.ask_code("stranger@gmail.com")
    assert real.status_code == fake.status_code == 200
    assert real.json() == fake.json()                    # nobody can tell who is a student
    assert "stranger@gmail.com" not in env.sender.codes and env.sender.count == 1
    res = env.client.post("/auth/verify-code", json={"email": "stranger@gmail.com", "code": "123456", "consent": True})
    wrong = env.login(EMAIL, code="000000")              # a real student with a wrong code
    assert res.status_code == wrong.status_code == 400
    assert res.json() == wrong.json()                    # same message: no guessing who is on the platform


def test_duplicate_registration_just_logs_in_to_the_same_account(env):
    first = env.login()
    second = env.login()
    assert first.json()["new_account"] is True and second.json()["new_account"] is False
    id1 = env.client.get("/me", headers=env.auth(first.json()["access_token"])).json()["id"]
    id2 = env.client.get("/me", headers=env.auth(second.json()["access_token"])).json()["id"]
    assert id1 == id2 and len(env.repo._by_id) == 1


def test_consent_is_needed_the_first_time_and_the_code_survives(env):
    env.ask_code()
    code = env.sender.codes[EMAIL]
    no = env.client.post("/auth/verify-code", json={"email": EMAIL, "code": code, "consent": False})
    assert no.status_code == 422 and len(env.repo._by_id) == 0
    yes = env.client.post("/auth/verify-code", json={"email": EMAIL, "code": code, "consent": True})
    assert yes.status_code == 200 and len(env.repo._by_id) == 1


# ---------------- codes: wrong, locked, expired, reused ----------------

def test_wrong_code_is_rejected(env):
    assert env.login(code="000000").status_code == 400
    assert len(env.repo._by_id) == 0


def test_too_many_wrong_tries_lock_even_the_right_code(env):
    env.ask_code()
    right = env.sender.codes[EMAIL]
    wrong = "000000" if right != "000000" else "111111"
    for _ in range(MAX_TRIES):
        r = env.client.post("/auth/verify-code", json={"email": EMAIL, "code": wrong, "consent": True})
        assert r.status_code == 400
    late = env.client.post("/auth/verify-code", json={"email": EMAIL, "code": right, "consent": True})
    assert late.status_code == 400                       # locked: needs a fresh code


def test_expired_code_is_rejected(env):
    env.ask_code()
    code = env.sender.codes[EMAIL]
    env.clock.now += 10 * 60 + 1
    r = env.client.post("/auth/verify-code", json={"email": EMAIL, "code": code, "consent": True})
    assert r.status_code == 400


def test_a_code_works_only_once(env):
    env.ask_code()
    code = env.sender.codes[EMAIL]
    body = {"email": EMAIL, "code": code, "consent": True}
    assert env.client.post("/auth/verify-code", json=body).status_code == 200
    assert env.client.post("/auth/verify-code", json=body).status_code == 400


def test_a_new_code_replaces_the_old_one(env):
    env.ask_code()
    old = env.sender.codes[EMAIL]
    env.ask_code()
    new = env.sender.codes[EMAIL]
    if old != new:
        assert env.client.post("/auth/verify-code", json={"email": EMAIL, "code": old, "consent": True}).status_code == 400
    assert env.client.post("/auth/verify-code", json={"email": EMAIL, "code": new, "consent": True}).status_code == 200


def test_codes_are_stored_hashed_only():
    store = OtpStore(SALT)
    code = store.issue(EMAIL)
    pending = next(iter(store._pending.values()))
    assert code not in pending.code_hash and len(pending.code_hash) == 64


# ---------------- rate limits ----------------

def test_code_requests_are_limited_per_email(env):
    codes = [env.ask_code().status_code for _ in range(4)]
    assert codes == [200, 200, 200, 429]
    env.clock.now += 15 * 60 + 1
    assert env.ask_code().status_code == 200             # the window passes


def test_code_requests_are_limited_per_ip(env):
    results = [env.ask_code(f"sim{i:04d}@{MOCK_DOMAIN}").status_code for i in range(1, 13)]
    assert results[:10] == [200] * 10 and results[10] == 429


# ---------------- unauthorised access ----------------

def test_no_token_or_bad_token_is_rejected(env):
    assert env.client.get("/me").status_code == 401
    assert env.client.get("/me", headers={"Authorization": "Bearer garbage"}).status_code == 401
    assert env.client.get("/me", headers={"Authorization": "Basic abc"}).status_code == 401
    assert env.client.delete("/me").status_code == 401


def test_token_signed_with_another_secret_is_rejected(env):
    env.login()
    sid = next(iter(env.repo._by_id))
    forged = TokenIssuer("z" * 40, 900).issue(sid)
    assert env.client.get("/me", headers=env.auth(forged)).status_code == 401


def test_unsigned_alg_none_token_is_rejected(env):
    env.login()
    sid = next(iter(env.repo._by_id))
    unsigned = jwt.encode({"sub": sid, "aud": "authenticated", "exp": 9999999999, "jti": "x"}, key=None, algorithm="none")
    assert env.client.get("/me", headers=env.auth(unsigned)).status_code == 401


def test_expired_token_is_rejected(env):
    env.login()
    sid = next(iter(env.repo._by_id))
    expired = TokenIssuer(SECRET, -10).issue(sid)
    assert env.client.get("/me", headers=env.auth(expired)).status_code == 401


def test_students_only_ever_see_and_delete_themselves(env):
    a, b = env.token(EMAIL), env.token(EMAIL2)
    ida = env.client.get("/me", headers=env.auth(a)).json()["id"]
    idb = env.client.get("/me", headers=env.auth(b)).json()["id"]
    assert ida != idb
    env.client.delete("/me", headers=env.auth(a))
    assert env.client.get("/me", headers=env.auth(b)).json()["id"] == idb   # B untouched
    assert env.repo.get(idb) is not None and env.repo.get(ida) is None


# ---------------- logout and delete-my-data ----------------

def test_logout_kills_the_token(env):
    token = env.token()
    assert env.client.get("/me", headers=env.auth(token)).status_code == 200
    assert env.client.post("/auth/logout", headers=env.auth(token)).status_code == 200
    assert env.client.get("/me", headers=env.auth(token)).status_code == 401


def test_delete_my_data_really_deletes(env):
    token = env.token()
    assert len(env.repo._by_id) == 1
    assert env.client.delete("/me", headers=env.auth(token)).status_code == 200
    assert len(env.repo._by_id) == 0
    assert env.client.get("/me", headers=env.auth(token)).status_code == 401   # token dead too
    again = env.login()                                                         # can join again, fresh
    assert again.json()["new_account"] is True


# ---------------- /match is protected ----------------

def test_match_needs_login_when_auth_is_required(env):
    pytest.importorskip("ortools")
    body = {"idea": "A study planner", "roles": ["Frontend", "Backend"]}
    assert env.client.post("/match", json=body).status_code == 401
    ok = env.client.post("/match", json=body, headers=env.auth(env.token()))
    assert ok.status_code == 200 and "risk" in ok.json()


def test_match_is_open_only_when_auth_is_switched_off():
    pytest.importorskip("ortools")
    open_env = Env(require_auth=False)
    body = {"idea": "A study planner", "roles": ["Frontend", "Backend"]}
    assert open_env.client.post("/match", json=body).status_code == 200


# ---------------- nothing secret leaks; no passwords anywhere ----------------

def test_nothing_secret_is_logged(env, caplog):
    caplog.set_level(logging.DEBUG)
    token = env.token()
    code = env.sender.codes[EMAIL]
    env.client.get("/me", headers=env.auth(token))
    env.client.post("/auth/verify-code", json={"email": EMAIL, "code": "000000", "consent": True})
    env.client.delete("/me", headers=env.auth(token))
    for secret in (code, token, EMAIL, SECRET, SALT):
        assert secret not in caplog.text


def test_responses_never_contain_roll_hashes_or_password_fields(env):
    texts = []
    r = env.login()
    texts.append(r.text)
    texts.append(env.client.get("/me", headers=env.auth(r.json()["access_token"])).text)
    roll_hash = next(iter(env.repo._by_id.values())).roll_hash
    for t in texts:
        assert roll_hash not in t
        assert "password" not in t.lower() and "roll_hash" not in t


def test_no_login_request_accepts_a_password_field():
    for model in (CodeRequest, CodeVerify):
        assert not any("pass" in name.lower() or "erp" in name.lower() for name in model.model_fields)


# ---------------- hashing, config, sender ----------------

def test_hashes_depend_on_the_salt_and_purpose():
    assert hashing.hash_roll("ABC1", "salt-one") != hashing.hash_roll("ABC1", "salt-two")
    assert hashing.hash_roll("abc1 ", "s") == hashing.hash_roll("ABC1", "s")
    assert hashing.hash_roll("123456", "s") != hashing.hash_code("x", "123456", "s")


def test_production_refuses_to_start_without_strong_secrets():
    with pytest.raises(ValueError):
        Settings.from_env({"APP_ENV": "production"})
    with pytest.raises(ValueError):
        Settings.from_env({"APP_ENV": "production", "PEERLY_JWT_SECRET": "short", "PEERLY_ROLL_SALT": "short"})
    ok = Settings.from_env({"APP_ENV": "production", "PEERLY_JWT_SECRET": SECRET, "PEERLY_ROLL_SALT": SALT})
    assert ok.jwt_secret == SECRET


def test_development_gets_random_secrets_and_hides_them_from_repr():
    a, b = Settings.from_env({}), Settings.from_env({})
    assert a.jwt_secret != b.jwt_secret and len(a.jwt_secret) >= 32
    assert a.jwt_secret not in repr(a)


def test_console_sender_refuses_to_run_outside_development():
    DevConsoleSender("development")
    with pytest.raises(RuntimeError):
        DevConsoleSender("production")


# ---------------- /roles ----------------

class _FixedExtractor:
    def __init__(self, roles, name="fixed"):
        self.roles, self.name = roles, name

    def extract(self, idea):
        if self.roles is None:
            raise RuntimeError("model is down")
        return list(self.roles)


def test_roles_needs_login_and_returns_roles():
    env = Env()
    body = {"idea": "A chatbot that summarises lecture notes"}
    assert env.client.post("/roles", json=body).status_code == 401
    ok = env.client.post("/roles", json=body, headers=env.auth(env.token()))
    assert ok.status_code == 200
    data = ok.json()
    assert data["source"] == "keyword rules" and "NLP engineer" in data["roles"]


def test_roles_uses_the_model_when_it_answers_well():
    env = Env(extractor=_FixedExtractor(["Backend", "Designer"], "ollama:qwen"))
    res = env.client.post("/roles", json={"idea": "anything at all"}, headers=env.auth(env.token()))
    assert res.json() == {"roles": ["Backend", "Designer"], "source": "ollama:qwen"}


@pytest.mark.parametrize("answer", [None, ["Backend"], []])
def test_roles_falls_back_to_keywords_and_says_so(answer):
    env = Env(extractor=_FixedExtractor(answer, "ollama:qwen"))
    res = env.client.post("/roles", json={"idea": "A web dashboard"}, headers=env.auth(env.token()))
    data = res.json()
    assert res.status_code == 200 and data["source"] == "keyword rules" and len(data["roles"]) >= 2


def test_cors_allows_the_delete_request_from_the_frontend():
    env = Env()
    res = env.client.options(
        "/me",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "DELETE",
                 "Access-Control-Request-Headers": "authorization"},
    )
    assert res.status_code == 200 and "DELETE" in res.headers["access-control-allow-methods"]


# --- public demo: show the code on screen (simulation only) ---------------------------------
import pytest  # noqa: E402
from app.auth.sender import ScreenCodeSender  # noqa: E402
from app.main import build_auth_service  # noqa: E402


def _demo_client(show: bool):
    env = {"PEERLY_JWT_SECRET": SECRET, "PEERLY_ROLL_SALT": SALT, "APP_ENV": "production",
           "PEERLY_DEMO_SHOW_CODE": "true" if show else "false"}
    settings = Settings.from_env(env)
    return TestClient(create_app(settings, build_auth_service(settings)))


def test_demo_mode_shows_the_code_once_and_it_logs_in():
    client = _demo_client(True)
    res = client.post("/auth/request-code", json={"email": EMAIL}).json()
    assert len(res["demo_code"]) == 6
    ok = client.post("/auth/verify-code", json={"email": EMAIL, "code": res["demo_code"], "consent": True})
    assert ok.status_code == 200


def test_demo_mode_shows_nothing_for_a_non_student():
    res = _demo_client(True).post("/auth/request-code", json={"email": "nobody@example.com"}).json()
    assert "demo_code" not in res


def test_demo_code_is_not_shown_when_the_flag_is_off():
    assert "demo_code" not in Env().ask_code().json()


def test_production_without_demo_flag_refuses_to_use_the_console_sender():
    settings = Settings.from_env({"PEERLY_JWT_SECRET": SECRET, "PEERLY_ROLL_SALT": SALT, "APP_ENV": "production"})
    with pytest.raises(RuntimeError):
        build_auth_service(settings)


def test_screen_sender_refuses_unless_the_demo_flag_is_on_and_forgets_after_one_read():
    with pytest.raises(RuntimeError):
        ScreenCodeSender(False)
    s = ScreenCodeSender(True)
    s.send_code("a@b.c", "123456")
    assert s.take("a@b.c") == "123456"
    assert s.take("a@b.c") is None


def test_health_reports_the_demo_flag():
    assert _demo_client(True).get("/health").json()["demo_show_code"] is True


def test_behind_a_trusted_proxy_each_real_client_gets_its_own_limit_and_forged_entries_are_ignored():
    settings = Settings.from_env({"PEERLY_JWT_SECRET": SECRET, "PEERLY_ROLL_SALT": SALT,
                                  "APP_ENV": "production", "PEERLY_DEMO_SHOW_CODE": "true",
                                  "PEERLY_TRUST_PROXY": "true"})
    client = TestClient(create_app(settings, build_auth_service(settings)))
    # 10 different emails from client A fill A's per-IP allowance of 10
    for i in range(10):
        r = client.post("/auth/request-code", json={"email": f"sim{i+1:04d}@students.peerly-sim.example"},
                        headers={"X-Forwarded-For": "6.6.6.6, 1.1.1.1"})   # 6.6.6.6 is forged, ignored
        assert r.status_code == 200
    again = client.post("/auth/request-code", json={"email": "sim0050@students.peerly-sim.example"},
                        headers={"X-Forwarded-For": "7.7.7.7, 1.1.1.1"})   # new forged value, same real client
    assert again.status_code == 429
    other = client.post("/auth/request-code", json={"email": "sim0051@students.peerly-sim.example"},
                        headers={"X-Forwarded-For": "2.2.2.2"})            # a different real client
    assert other.status_code == 200


def test_proxy_headers_are_ignored_unless_trusted():
    env = Env()
    for i in range(10):
        env.client.post("/auth/request-code", json={"email": f"sim{i+1:04d}@students.peerly-sim.example"},
                        headers={"X-Forwarded-For": f"9.9.9.{i}"})
    r = env.client.post("/auth/request-code", json={"email": "sim0050@students.peerly-sim.example"},
                        headers={"X-Forwarded-For": "8.8.8.8"})
    assert r.status_code == 429
