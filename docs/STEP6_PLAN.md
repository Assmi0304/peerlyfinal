# Step 6 plan: frontend login, pilot module, deployment (FOR APPROVAL, no code written yet)

Decision made (20 Dec): the real frontend is the small `src/` (Home, Team Builder, Community,
cream and dark looks). The old 200-file frontend stays on branch `step2-fair-baseline` for reference only.

## What the frontend does today
- `findTeam()` in `src/lib/match.ts` calls `POST /match` only if `VITE_API_BASE_URL` is set. Otherwise it shows an offline demo team.
- Roles are suggested by a small keyword list in the browser.
- There is **no login**. But the backend's `/match` now needs one, so the two must be joined.

## Build in four small branches (each ends with something you can show)

### 6a. Frontend joins the real API
- **Login page** (`/login`): email, then the code, then a consent checkbox with the consent text. A banner says "Simulation: fictional students. Peerly never asks for your ERP password."
- **Session handling** in `src/lib/api.ts`: the 15-minute token is kept **in memory only** (not in browser storage), so a script injected into the page cannot steal it from storage. Trade-off: a page refresh means logging in again.
- **Team Builder** uses the real `/match` with the token; a 401 sends the student to the login page. The result card shows the **risk level and reasons** from Step 4.
- **Roles from the backend:** new `POST /roles` (idea in, roles out). It uses the keyword extractor by default and Qwen when `PEERLY_ROLE_EXTRACTOR=ollama` is set.
- **My account** page: branch and year, Log out, and **Delete my data**.
- Offline demo still works when `VITE_API_BASE_URL` is not set.
- Tests: vitest for the login flow and delete flow with a fake server; pytest for `/roles`.

### 6b. Pilot module (the "simulated pilot" from your plan)
- `/pilot` page: simulation banner, how the pilot works, the consent text, a sample of the 100 fictional students.
- **Results page** with Table 1 (baselines), the risk table and the embedding numbers as **static, honest figures** taken from the evaluation runs. No faculty login in this step.
- Everything is labelled simulated. It never copies PSIT's ERP look or branding.

### 6c. Deploy a public demo
- **Backend:** Docker on Render (Dockerfile exists; I add the model download at build time and a health check).
- **Frontend:** Render static site (or Vercel if you prefer).
- Environment settings on Render: `APP_ENV`, the two secrets, `ALLOWED_ORIGINS`. In a real deployment the codes cannot print to a terminal, so the demo needs a decision (see question 4).
- **Small load test** script (`backend/scripts/loadtest.py`): 50 simulated students, reports speed (median and slowest 5%) and errors. Numbers go into `docs/STEP6.md`.
- Deployment diagram for the paper.

### 6d. Real storage in Supabase (needs your Supabase project)
- `SupabaseStudentRepository` and a database-backed code store, so accounts, rate limits and logged-out tokens survive restarts.
- You run `0001` and `0002` first (see the Supabase steps I gave you); keys go only into Render settings, never into chat or git.

### Real pilot (only if PSIT approves)
Needs the approval letter (`docs/pilot/approval-letter.md`), a student list, and a real email sender. Code for the real verifier is a small file because of the `StudentVerifier` design. Until approval, the simulated pilot is what we show.

## What I will NOT do
Ask for ERP passwords, scrape anything, copy the ERP look, or change your cream and dark design.

## Honest risks
- Free Render servers sleep when idle and take about a minute to wake. Do the demo warm-up first.
- Real sentence embeddings need memory. The free 512 MB server might be too small; the load test will show it. Fallback: the simple hash embeddings (lower quality, and we say so).
- Until 6d, accounts are in memory, so a restart logs everyone out.

## Questions (each has a default, so "approved" alone is enough)
1. **Token storage.** Default: in memory only.
2. **Faculty view.** Default: static results page, no faculty login.
3. **Hosting.** Default: Render for backend and frontend.
4. **Codes on the public demo.** Default: the demo shows the code on screen in a clearly marked "simulation" box, because the students are fictional. This is allowed only when `PEERLY_DEMO_SHOW_CODE=true`, which is never set for a real pilot.
5. **Accounts.** Do you have a Render account and a Supabase project yet? (Needed for 6c and 6d, not for 6a and 6b.)
6. **Deck check.** Does your review deck still show the 21 pages? If so, the deck and the demo will disagree.

I would build in order 6a, 6b, 6c, 6d, with a pull request for each.
