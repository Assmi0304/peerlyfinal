# Step 5: login, identity and security

**Peerly verifies identity, not passwords.** No ERP password is asked for, stored, logged or
forwarded anywhere. No login field even accepts one (a test checks this).

## What is new
| Part | File | What it does |
|---|---|---|
| Who is a student | `backend/app/auth/verifier.py` | `StudentVerifier` interface. Now: `MockStudentVerifier`, about 100 **fictional** students (`sim0001@students.peerly-sim.example`). Later: a college list or official SSO, by changing this file only. |
| One-time codes | `otp.py`, `hashing.py` | 6-digit code, stored as a salted hash, expires in 10 min, works once, locks after 5 wrong tries. |
| Rate limits | `ratelimit.py`, `service.py` | 3 code requests per email and 10 per IP per 15 min; verify attempts limited per IP. |
| Sessions | `tokens.py` | Standard signed JWT (PyJWT), valid 15 min, claims like Supabase (`sub`, `role`, `aud`, `exp`). |
| Login logic | `service.py` | request code, verify code, authenticate, logout, delete account. |
| API | `backend/app/main.py` | `POST /auth/request-code`, `POST /auth/verify-code`, `POST /auth/logout`, `GET /me`, `DELETE /me`. `/match` now needs a login. |
| Database security | `supabase/migrations/0002_rls.sql` | Row-level security, a safe public view, a one-time-code table. |
| Threat model | `docs/THREAT_MODEL.md` | 19 attacks with honest status. |

## Try it on your laptop (from `backend/`, venv active)
```
pip install -r requirements-dev.txt
pytest
uvicorn app.main:app --reload --port 8000
```
Open http://localhost:8000/docs. In the terminal where uvicorn runs, codes appear as
`[SIMULATION ONLY] login code for ...`.

1. `POST /auth/request-code` with `{"email": "sim0001@students.peerly-sim.example"}`.
2. Read the code from the uvicorn terminal.
3. `POST /auth/verify-code` with `{"email": "...", "code": "123456", "consent": true}`.
4. Copy `access_token`. The /docs page has no "Authorize" button for this, so send the token in a
   header `Authorization: Bearer <token>`. Easiest in PowerShell (this was tested):
```
$r = Invoke-RestMethod -Method Post -Uri http://localhost:8000/auth/request-code -ContentType application/json -Body '{"email":"sim0001@students.peerly-sim.example"}'
# read the code from the uvicorn terminal, then:
$t = Invoke-RestMethod -Method Post -Uri http://localhost:8000/auth/verify-code -ContentType application/json -Body '{"email":"sim0001@students.peerly-sim.example","code":"PUT-CODE-HERE","consent":true}'
Invoke-RestMethod -Uri http://localhost:8000/me -Headers @{Authorization="Bearer $($t.access_token)"}
```
Quick demo without login: set `PEERLY_REQUIRE_AUTH=false` (PowerShell: `$env:PEERLY_REQUIRE_AUTH="false"`).

## Secrets (never put these in git)
| Variable | Meaning |
|---|---|
| `PEERLY_JWT_SECRET` | at least 32 characters; signs session tokens. For Supabase RLS, use the project's JWT secret. |
| `PEERLY_ROLL_SALT` | at least 32 characters; salt for roll and code hashes. |
| `APP_ENV=production` | refuses to start if the two secrets are missing or short. |

In development both are random on every start, so tokens stop working after a restart.

## Honest limits (say these in the viva)
- **Mock identity.** The 100 students are fictional. The real pilot needs a PSIT student list or SSO, which needs approval.
- **In-memory accounts, rate limits and revoked tokens.** They reset when the server restarts. The Supabase version is the next step.
- **`0002_rls.sql` was syntax-checked but not run** against a real Supabase project yet. You run it; the check query at the bottom of the file should show `true` for all three tables.
- **Email delivery is a terminal printout** for the simulation. A real pilot needs a real email sender.
- **No login page in the frontend yet.** See question below.

## Send back
1. `pytest` output (about 91 passed, 1 skipped).
2. Anything that fails in the try-it steps above.
3. Later: the result of running `0002_rls.sql` in a Supabase project.
