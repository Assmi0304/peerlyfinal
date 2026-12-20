# Peerly build status

The project follows the 7-step plan in the Claude doc "Peerly final project plan". Each step
has a doc in `docs/` with run steps.

| Step | What | Status |
|---|---|---|
| 1 | Setup: FastAPI skeleton, Supabase schema, pilot letters | Done (`docs/STEP1.md`) |
| 2 | Matching core: synthetic data, one score formula, CP-SAT optimiser | Done (`docs/STEP2.md`) |
| 3 | Evaluation study: four baselines, Table 1, real embeddings | Done |
| 4 | Risk model, embedding fine-tuning, role extraction | Code merged; Qwen and Colab numbers still to measure (`docs/STEP4.md`) |
| 5 | Login and security: mock verifier, one-time codes, sessions, RLS file | Merged; RLS file not yet run on a real Supabase project (`docs/STEP5.md`, `docs/THREAT_MODEL.md`) |
| 6 | Frontend login, pilot module, deployment | Planned (`docs/STEP6_PLAN.md`) |
| 7 | Paper, deck, demo | Not started |

## Frontend
The real frontend is the small app in `src/` (Home, Team Builder, Community; cream and dark
looks). A larger 200-file mock-backed frontend from the first commit is kept only on the branch
`step2-fair-baseline` for reference. Messaging and other extra pages are deliberately out of scope.

## Rules that never change
- Peerly never collects, stores, logs or forwards ERP passwords. It verifies identity, not passwords.
- All matching data in the evaluation is synthetic, and every result says so.
- Real student data is used only in a pilot that the college has approved.
