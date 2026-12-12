# Step 1: setup and checks

## Added in this step
- `backend/` FastAPI skeleton: `/health`, CORS from `ALLOWED_ORIGINS`, one place for score weights, pytest, Dockerfile.
- `supabase/migrations/0001_init.sql` pgvector extension, `students` and `project_ideas` tables, RLS switched on (policies come in the security step).
- `docs/pilot/approval-letter.md` and `docs/pilot/consent-form.md` drafts to fill in.

## Do now
1. Frontend: `npm install`, `npm run lint`, `npm run test`, `npm run build`, `npm run dev`. Check that `/pilot` opens.
2. Backend: `cd backend`, create a venv, `pip install -r requirements-dev.txt`, `pytest`, then `uvicorn app.main:app --reload --port 8000` and open `/health`.
3. Create a Supabase project, enable pgvector, and run `supabase/migrations/0001_init.sql` in the SQL editor.
4. Fill in and send the approval letter (have Dr. Laxmikant review it first).
5. Settle the open decisions: deadline, embedding model (the schema assumes 384 dimensions), Qwen2.5 size, PearScore meaning.

## How the frontend will connect later
The frontend already switches from mock data to a REST backend when `VITE_API_BASE_URL` is set (see `src/lib/api/config.ts`). Leave it unset for now; set it to `http://localhost:8000` when Step 2 endpoints exist.

## Not verified here
The frontend checks above and the FastAPI app itself were not run in the build environment (no package installs). Only the pure-Python tests (config and health) were run and passed; `test_api.py` is skipped until FastAPI and httpx are installed.
