# Step 2 (part 1): matching core

Added in `backend/app/matching/`:
- `models.py` Student, Role, Project (plain data, no web code).
- `score.py` THE score formula. Peerly and every baseline are judged by this one file.
- `synthetic.py` synthetic students (friend groups, 60% with GitHub evidence) and project ideas; profile "easy" or "hard" (hard = busier schedules, weaker strong skills, used for the evaluation). Embeddings are a stand-in until the real model is added.
- `baselines.py` random, friend-formed, skill-only, greedy.
- `optimiser.py` CP-SAT optimiser plus a brute-force reference used as the answer key in tests.
- `tests/test_matching.py` tests for the formula, data, baselines and optimiser.

Not yet done: embeddings in pgvector, the FastAPI endpoint, the evaluation harness (Step 3).

## Update: fair baseline and multi-seed evaluation
- `baselines.greedy_rule_aware_team`: the strongest fair greedy (knows the schedule rule and the pair terms).
- `evaluate.py` now averages over `--seeds` seeds (default 10) and prints mean ± std.
  Run: `python -m app.matching.evaluate --profile hard --students 120 --projects 30 --seeds 10` (about 3 minutes).
