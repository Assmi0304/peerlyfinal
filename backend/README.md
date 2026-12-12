# Peerly matching service

FastAPI service that will hold the embeddings, the CP-SAT team optimiser and the
risk model. Step 1 contains only the skeleton and a health endpoint.

## Run

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
pytest
uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000/health and http://localhost:8000/docs.

## Layout

- `app/config.py` settings and the single place for the score weights
- `app/health.py` health report
- `app/main.py` FastAPI app, CORS limited to `ALLOWED_ORIGINS`
- `tests/` pytest (`test_api.py` is skipped if FastAPI/httpx are not installed)
