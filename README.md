# Peerly

> **Find your people. Build something together.**

Peerly is a college-only (PSIT Kanpur) teammate-matching system. You describe a project idea;
Peerly finds the roles it needs and picks the best students under real constraints (skills,
free time, work style), with a reason for every match and a risk check for the finished team.

This is a final-year project. **All student data in the demo and the evaluation is synthetic.**
Peerly never asks for an ERP password. See `PHASE.md` for the current status.

## What is in the repo

| Folder | What |
|---|---|
| `src/` | Frontend: React 19, Vite, TypeScript, Tailwind. Home, Team Builder, Community, Login, Account, Pilot, Results; cream and dark looks. |
| `backend/` | FastAPI service: matching (CP-SAT), embeddings, risk model, role extraction, login. |
| `supabase/migrations/` | Database schema (pgvector) and row-level security. |
| `docs/` | One doc per build step, the threat model, and the pilot letter and consent form. |

## Run it

Backend (from `backend/`):
```
python -m venv .venv
.venv\Scripts\Activate.ps1          # macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
pytest
uvicorn app.main:app --reload --port 8000
```

Frontend (from the repo root):
```
npm install
npm run lint
npm run test
npm run build
npm run dev
```
The frontend shows an offline demo team until `VITE_API_BASE_URL` points at the backend.
To run both together with login, see `docs/STEP6A.md`. To deploy the public demo, see `docs/STEP6C.md`; to keep accounts in Supabase, see `docs/STEP6D.md`.

## Evaluation commands (from `backend/`)
```
python -m app.matching.evaluate --profile hard --students 120 --projects 30 --seeds 10
python -m app.risk.evaluate
python -m app.roles.evaluate --extractor keyword
python -m app.finetune.evaluate --embeddings hash
```

## Safety rules
- No ERP password is collected, stored, logged or forwarded. Identity is verified through a replaceable `StudentVerifier`.
- Roll numbers are stored only as salted hashes. Secrets live in environment variables, never in git.
- Row-level security, consent, and delete-my-data are part of the design (`docs/THREAT_MODEL.md`).
