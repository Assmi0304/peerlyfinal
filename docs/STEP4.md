# Step 4: risk model, fine-tuning, role extraction

Three parts. Parts 1 and 3 run on your laptop. Part 2 (training) runs on free Google Colab.

## What is new

| Part | Code | What it does |
|---|---|---|
| 1. Risk model | `backend/app/risk/` | Predicts if a team's project will stall. `/match` now returns a `risk` block (score, level, reasons). |
| 2. Fine-tuning | `backend/app/finetune/` | Teaches the embedding model to put a role description near students who really fit it. |
| 3. Role extraction | `backend/app/roles/` | Qwen2.5 (through Ollama) reads a project idea and picks the roles. 104 hand-labelled ideas measure how good it is. |

## Be honest about the data (say this in the viva)

- The risk outcomes are **synthetic**. No public dataset says "did this student team's project continue?". The model proves the pipeline works and beats a hand-written rule. It does **not** prove real teams behave this way. Real pilot outcomes can be loaded later with `--csv`.
- The fine-tuning test uses students and wordings **never seen in training**. Student skill wording is different from role wording on purpose, so matching words is not enough.
- The 104 role labels are **my first draft**. Read `backend/app/roles/labelled_ideas.py` and fix any label you disagree with before you report accuracy.

## Run on your laptop (from `backend/`)

```
.venv\Scripts\activate
pip install -r requirements-dev.txt
pytest

python -m app.risk.evaluate                  # Part 1 table (5 seeds)
python -m app.roles.evaluate --extractor keyword      # Part 3 baseline
```

### Qwen2.5 with Ollama (8 GB RAM laptop)
1. Install Ollama from ollama.com, then `ollama pull qwen2.5:1.5b`.
2. Close Chrome and other big apps.
3. Try 10 ideas first: `python -m app.roles.evaluate --extractor ollama --limit 10`
4. Then all: `python -m app.roles.evaluate --extractor ollama`
5. If the laptop freezes: `ollama pull qwen2.5:0.5b`, then set `PEERLY_QWEN_MODEL=qwen2.5:0.5b` (PowerShell: `$env:PEERLY_QWEN_MODEL="qwen2.5:0.5b"`).

Results append to `backend/results/roles.md`.

## Fine-tuning on Colab (free GPU)

1. Open colab.research.google.com, **Runtime > Change runtime type > T4 GPU**.
2. Run these cells:
```
!git clone https://github.com/Assmi0304/peerlyfinal
%cd peerlyfinal/backend
!git checkout step4-risk-finetune
!pip install -r requirements-finetune.txt
!python -m app.finetune.train --out tuned-model
```
3. It prints **BEFORE** and **AFTER** top-1 and precision@5. Copy those numbers for the paper.
4. Download the folder: `!zip -r tuned-model.zip tuned-model` then download the zip from the Files panel.
5. On your laptop, unzip it into `backend/tuned-model/`, run `pip install sentence-transformers`, then:
```
$env:PEERLY_TUNED_MODEL="tuned-model"
python -m app.finetune.evaluate --embeddings tuned
python -m app.finetune.evaluate --embeddings fastembed     # the BEFORE number, locally
```
Use `PEERLY_EMBEDDINGS=tuned` to make the API use the tuned model.

If `train` fails, send me the first error line. I could not run it where I built it (no access to Hugging Face), so this script is **untested against the real model**.

## Numbers I measured (my workspace)

- Risk model, synthetic, mean of 5 seeds: F1 0.776 vs 0.700 for the hand-written rule, AUC 0.874, precision 0.83, recall 0.73.
- Role extraction, keyword baseline: F1 0.67, exact match 0.08. Qwen has to beat this.
- Embeddings, word-hashing baseline: top-1 0.13, precision@5 0.19. The real model and the tuned model are for you to measure.

## Send back

1. `pytest` output.
2. Output of `python -m app.risk.evaluate`.
3. Qwen result line(s) from `results/roles.md`.
4. The BEFORE/AFTER lines from Colab.
