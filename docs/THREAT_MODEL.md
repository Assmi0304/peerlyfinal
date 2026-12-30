# Peerly threat model (security chapter)

Scope: the Peerly API, the Supabase database and the student login.
**Status words, used honestly:**
- **in code + tests**: exists in the repo and a test fails if it breaks.
- **written, not run**: written but not yet run against a real Supabase project.
- **planned**: not done yet. Do not claim it in the viva.

| # | Attack | Impact | Mitigation | Status |
|---|---|---|---|---|
| 1 | Guessing the email one-time code | Attacker logs in as a student | 6-digit random code, stored only as a salted hash, expires in 10 min, 5 wrong tries lock the code, codes limited to 3 per email and 10 per IP per 15 min, verify attempts limited per IP | in code + tests |
| 2 | Replaying an old code | A second login with a used code | Code is deleted on first success; a new code replaces the old one | in code + tests |
| 3 | Stolen session token | Access as that student until it expires | Token lives 15 minutes; logout revokes it; HTTPS at deployment; token never logged. No refresh tokens yet, so a student logs in again after 15 minutes | in code + tests (HTTPS: planned at deployment) |
| 4 | Forged or tampered token | Access without logging in | Standard signed JWT (HS256, PyJWT); wrong secret, "alg none", wrong audience and expired tokens are rejected | in code + tests |
| 5 | Fake accounts (not a student) | Pollutes matching, scrapes students | Only identities that pass `StudentVerifier` can register; one account per salted roll hash; sign-up needs a code sent to a college email | in code + tests (real verifier: planned, needs PSIT list) |
| 6 | Phishing page that copies the ERP login | Students type ERP passwords into a fake site | Peerly never asks for ERP credentials and never copies the ERP look; no login field accepts a password (a test checks this) | in code + tests, plus the design rule |
| 7 | Reading other students' data through the API | Privacy breach | `/me` returns only the caller's own record without the roll hash; `/match` needs a login | in code + tests |
| 8 | Reading other students' rows in the database | Privacy breach | Row-level security: own row only; other students seen only through a view that hides the roll hash; anonymous users read nothing | written, not run (`0002_rls.sql`) |
| 9 | Guessing who is on the platform (enumeration) | Learn which students use Peerly | Same reply for a student and a non-student, and same error for "not a student" and "wrong code"; roll numbers stored only as salted hashes. Not handled: tiny timing differences | in code + tests (timing: not handled) |
| 10 | Database leak | Hashes and profiles exposed | No passwords exist to steal; salt is outside the database; roll numbers and codes are HMAC hashes; Supabase encrypts at rest and in transit | partly in code; Supabase settings: planned |
| 11 | Secrets committed to GitHub | Keys abused | `.env*` is git-ignored; production refuses to start without strong `PEERLY_JWT_SECRET` and `PEERLY_ROLL_SALT`; development uses random per-run secrets | in code + tests |
| 12 | Login codes shown in a real console | Codes leak in production | The console email sender refuses to run unless `APP_ENV=development`; it prints with `print`, not the logger | in code + tests |
| 13 | Logs leaking personal data | Privacy breach | Codes, tokens, emails and secrets are never passed to the logger; a test runs a full login at DEBUG level and searches the log | in code + tests |
| 14 | "Delete my data" not honoured | Legal and trust problem | `DELETE /me` removes the account and kills the token; the SQL foreign key cascades so deleting the login deletes the student and their ideas | in code + tests (SQL: written, not run) |
| 15 | Prompt injection through a project idea sent to Qwen | Model outputs unwanted roles | Output is cleaned to the 10 allowed role names; idea length is limited; output is never executed | in code + tests (Step 4) |
| 16 | Cross-site requests from another website | Actions on behalf of a student | CORS allow-list; bearer tokens in a header, not cookies | in code |
| 17 | Synthetic and real data mixed in results | Wrong claims in the paper | `/match` returns `data_is_synthetic`; the real pilot would use separate tables | in code |
| 18 | Vulnerable dependencies | Known exploit | Version ranges in requirements; run `pip-audit` before the demo | planned |
| 19 | Rate-limit state and revoked tokens lost on restart or with several servers | Limits reset; a logged-out token works until it expires (max 15 min) | Known limit of the in-memory version. Fix: move limits and revocations into Supabase or Redis before scaling | known limitation, planned |

## Out of scope (say so honestly)
Physical access to the server, attacks on Supabase or Render themselves, the college's own ERP security, and a student whose college email is already hacked.

## Added in Step 6c (public demo)
- Demo shows login codes on screen: allowed only with `PEERLY_DEMO_SHOW_CODE=true`, only fictional students, labelled in the UI. A real pilot must keep it off. Status: mitigated by flag + tests.
- Behind a proxy all users share one address: fixed with `PEERLY_TRUST_PROXY` reading the last `X-Forwarded-For` entry (forged earlier entries ignored). Status: mitigated, tested.
- `PEERLY_IP_LIMIT_SCALE` weakens limits; load test only, remove afterwards. Status: accepted, documented.

## Added in Step 6d (database storage)
- Service-role key skips RLS: server environment only, hidden from repr, never sent to the browser; database error bodies are not passed to users. Status: mitigated, tested with a fake database.
- Restarts logged everyone out and forgot logouts: now stored in Supabase when `PEERLY_STORAGE=supabase`. Status: mitigated, tested.
- OTP try counter is raised with a conditional update, so parallel guesses cannot share one try. Status: mitigated, tested.
- Rate limits are still in memory (reset on restart, per server). Status: open, acceptable for one demo server.
- NOT yet verified against a real Supabase project (my workspace cannot reach it). Status: open until you run the check in docs/STEP6D.md.

## Added in Step 7b (teams and team room)
- Forged member lists: `POST /teams` takes ONLY a signed offer made by `/match` for that student (own audience, 1 hour), never a list typed by the client. Wrong owner, wrong secret, expired, login token and unknown/duplicate students are all refused. Status: mitigated, tested.
- Seeing other teams: a team is visible only to its members; a stranger gets the same "not found" as for a missing id. Enforced in the backend; RLS is on with no policies so direct database access is blocked. Status: mitigated, tested.
- Delete-my-data: removes team membership and clears the student's assignments and "created by". A team with nobody left is deleted. Status: mitigated, tested (memory and database versions).
- Abuse limits: 100 tasks and 12 roles per team, title lengths capped. Status: mitigated.
- Matched students join automatically in the simulation. A real pilot needs an invite and accept step. Status: open (not needed for fictional students).
- Handles are pseudonyms (sim0047), not names, emails or roll numbers. Status: by design.
