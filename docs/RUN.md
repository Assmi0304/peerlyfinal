# How to run (Step 2)

## Backend (from `backend/`)
```
python -m venv .venv
.venv\Scripts\activate          # Windows;  macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
pytest                           # expect 0 failures; the CP-SAT test should now RUN, not skip
python -m app.matching.evaluate --profile hard --students 120 --projects 30
uvicorn app.main:app --reload --port 8000
```
- Open http://localhost:8000/health and http://localhost:8000/docs (try `POST /match`).
- Example body for `/match`: `{"idea": "A study planner web app", "roles": ["Frontend", "Backend", "Designer"]}`
- `/match` uses a SYNTHETIC cohort until real students are in Supabase (`data_is_synthetic: true`).

## Frontend (from the project root)
```
npm install
npm run lint
npm run test
npm run build
npm run dev
```
Open `/pilot`. The frontend still uses mock data; do not set `VITE_API_BASE_URL` yet.

## Send back
1. `pytest` output (especially `test_cpsat_matches_brute_force` and `test_service_match_end_to_end_when_solver_present`).
2. The table printed by the evaluate command (also saved in `backend/results/table1.md`).
3. The output of each frontend command, or its first error.
