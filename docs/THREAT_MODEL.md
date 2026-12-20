# Peerly threat model (draft, for the security chapter)

Scope: the Peerly API, the Supabase database, and the student login. "Status" says whether the
protection exists in code today or is planned for Step 5. Nothing marked *planned* may be
claimed as done in the viva.

| # | Attack | Impact | Mitigation | Status |
|---|---|---|---|---|
| 1 | Guessing the email one-time code (brute force) | Attacker logs in as a student | 6+ digit random code, hashed at rest, expires in 10 min, single use, max 5 tries then lock, rate limit per email and IP | planned |
| 2 | Replaying an old code or token | Second login with stolen code | Code marked used on first success; short-lived tokens; logout revokes session | planned |
| 3 | Stolen session token | Access as that student until it expires | Short expiry, refresh rotation, HTTPS only, token never stored in logs | planned |
| 4 | Fake accounts (not a PSIT student) | Pollutes matching, scrapes students | Only identities that pass `StudentVerifier` can register; one account per `roll_hash`; rate limit sign-ups | planned |
| 5 | Phishing page that copies the ERP login | Students type ERP passwords into a fake site | Peerly **never** asks for ERP credentials and never copies the ERP look; the login page says so in plain words | design rule, in docs |
| 6 | Reading other students' data through the API | Privacy breach | Row-level security: own row only; matching through a view without email or roll hash; `/match` needs a session | planned (RLS is on, policies not written) |
| 7 | Roll-number enumeration (guess roll numbers) | Learn who is on the platform | Roll stored only as a salted hash; same generic reply for "not found" and "wrong code"; rate limits | partly in schema (hash column) |
| 8 | Database leak | Hashes and profiles exposed | Salt kept outside the database; no passwords exist to steal; encryption at rest and in transit (Supabase); minimal fields | partly (no passwords by design) |
| 9 | Secrets committed to GitHub | Keys abused | `.env*` ignored in git; CI has no secrets; keys only in Render/Supabase settings | `.gitignore` in place |
| 10 | Prompt injection through a project idea sent to Qwen | Model outputs unwanted roles or text | Output is cleaned to the 10 allowed role names only (already coded); idea length limited; model output never executed | in code (roles/extract.py) |
| 11 | Cross-site requests from another website | Actions on behalf of a logged-in student | CORS allow-list (already coded), bearer tokens instead of cookies | CORS in code |
| 12 | Logs leaking personal data | Privacy breach via logs | Never log codes, tokens, emails, roll numbers; a test scans responses and logs | planned |
| 13 | "Delete my data" not honoured | Legal and trust problem | `DELETE /me` removes the student and dependants; test checks rows are gone | planned |
| 14 | Synthetic and real data mixed in results | Wrong claims in the paper | `data_is_synthetic` flag already returned by `/match`; real pilot data kept in separate tables | flag in code |
| 15 | Vulnerable dependencies | Known exploit | CI installs pinned ranges; run `pip-audit` in CI before the demo | planned |

## Out of scope (say so honestly)
Physical access to the server, attacks on Supabase or Render themselves, and the college's own ERP security.
