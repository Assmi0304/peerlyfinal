# Step 6b: pilot page and results page

## What is new
- `/pilot`: how the simulated pilot works in 5 steps, what is kept and what is never done, and sample fictional emails. A "Simulation" note says a real pilot needs PSIT approval and that Peerly does not copy the ERP.
- `/results`: three tables with the evidence (Peerly vs baselines, stall-risk model, role finder and embeddings). Every table is labelled **synthetic**.
- "Pilot" and "Results" links in the top menu. No faculty login (decision from the plan).

## Where the numbers come from
`src/lib/results.ts` holds them. They were copied from these runs (all synthetic data):
```
cd backend
python -m app.matching.evaluate        # Table 1
python -m app.risk.evaluate            # Table 2
python -m app.roles.evaluate           # Table 3 (keyword)
python -m app.finetune.evaluate        # embeddings (hash)
```
If you re-run and a number changes, edit `results.ts`.

## Honest gaps (shown on the page too)
- Qwen role-finder numbers and the real/fine-tuned embedding numbers are **not yet measured**; the page only shows what was really measured.
- Nothing here is about real students.

## Checks
Frontend: 16 tests pass (3 new), lint and build clean.

## Branch note
This branch is built on top of `step6a-frontend-api`. Merge the 6a PR first, then this one.
