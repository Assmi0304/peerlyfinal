# Step 5 plan: login, identity and security (FOR APPROVAL, no code written yet)

Status: **draft for you to approve.** Nothing here changes code. Reply "approved" (and answer the
questions at the bottom) and I build it on a branch `step5-identity`.

## Permanent rule (from you, 17 Dec)
Peerly never collects, stores, logs or forwards ERP passwords. Students never type ERP
credentials into Peerly. Peerly only receives the minimum verified identity. No scraping, no
unofficial ERP login. Mock login uses fictional data and must not copy real ERP look or
credentials. In one line for the viva: **"Peerly verifies identity, not passwords."**

## What I found in the repo (please read)
- The backend has matching, embeddings, risk, roles. It has **no login code yet**.
- The `src/` frontend in this repo is a small pilot (Home, Team Builder, Community, theme). It
  does **not** contain the 21 pages or the mock auth layer that the plan doc describes for
  `peerly-0-main`. So "swap the frontend repositories to the real API" needs a decision (see
  question 3).
- The database has `students` and `project_ideas` with row-level security switched on but
  **no policies yet**, which means nothing can be read until we write them. Good default.

## Design (simple version)

```
Student ──college email──> Peerly ──asks──> StudentVerifier (one interface)
                                              ├─ MockStudentVerifier  (now: ~100 fictional students)
                                              ├─ CollegeListVerifier  (later: list from the college + email OTP)
                                              └─ OfficialSSOVerifier  (only if PSIT approves)
Verified ──> Supabase Auth session (short-lived) ──> Row-level security decides what is readable
```

1. **StudentVerifier interface.** One small contract: given an identifier, return
   `VerifiedStudent(roll_hash, branch, year)` or "not a student". Nothing else leaves it.
   Swapping Mock for the real one later changes one file.
2. **MockStudentVerifier.** About 100 fictional students on a fake campus domain, clearly
   labelled "simulation". No real names, no real ERP look.
3. **Email one-time code (OTP).** Code is random, stored only as a hash, expires in 10 minutes,
   single use, at most 5 tries, and rate-limited per email and per IP.
4. **Sessions.** Supabase Auth (short-lived access token plus refresh). I will not write my own
   crypto for tokens.
5. **Roll numbers.** Stored only as a salted hash (the `roll_hash` column already exists). The
   salt lives in an environment variable, never in the repo.
6. **Row-level security policies.**
   - A student can read and edit only their own `students` row.
   - Matching sees other students only through a view that hides email and roll hash.
   - `project_ideas`: owner can edit; others read only what the owner marks visible.
7. **Consent and delete-my-data.** A consent screen before any profile is saved, and an endpoint
   that deletes the student row and everything that points to it.
8. **API endpoints.** `POST /auth/request-code`, `POST /auth/verify-code`, `POST /auth/logout`,
   `GET /me`, `DELETE /me`. `/match` requires a valid session.
9. **Logging rule.** Never log codes, tokens, emails or roll numbers. A test checks this.

## Tests I will write (you asked for these)
- valid registration, invalid registration (not on the list), duplicate registration
- wrong code, expired code, reused code, too many tries (locked)
- request without a token rejected; token of student A cannot read student B
- logout kills the session; delete-my-data really removes the rows
- no secret or password-like field ever appears in logs or responses

## What I will NOT do
- Ask for or store any ERP password or cookie.
- Scrape or call any ERP endpoint.
- Copy the look, logo or wording of a real ERP page.
- Change the frontend design (cream look stays).

## Deliverables
`backend/app/auth/` (verifier, OTP, policies glue), `supabase/migrations/0002_rls.sql`,
tests, `docs/STEP5.md` with run steps, the finished `docs/THREAT_MODEL.md`, and a check-quiz.

## Questions I need answered (all have a default so I can start without you)
1. **Session system.** Default: Supabase Auth. (Your plan doc said "Peerly's own JWT"; your 17 Dec
   message said Supabase Auth. I will follow the later message unless you say otherwise.)
2. **Email sending.** Default: for development the code is printed in the server log (mock only).
   For the real pilot we need an email service (Supabase's built-in mail is fine for a small trial).
3. **Frontend.** Default: backend only in Step 5, plus a small `/pilot` login page in the existing
   cream style. Swapping all frontend pages to the API waits until we decide which frontend
   (`peerly-0-main` or this smaller one) is the real one.
4. **Supabase project.** Do you already have one created? I need the project URL and anon key
   only when you run it, never in the chat.
