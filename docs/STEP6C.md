# Step 6c: public demo on Render, plus load test

## What is new in the code
- **Demo code on screen.** With `PEERLY_DEMO_SHOW_CODE=true` the server returns the login code in the reply and the login page shows it in a marked "Simulation only" box. Only for the fictional students. Without the flag, a production server refuses to start the login (no console sender in production), so a real pilot cannot leak codes by accident. Tests cover: shown once, nothing for non-students, off by default, refuses to start without the flag.
- **Real client address behind Render.** Behind a proxy every request looks like it comes from the proxy, so "10 codes per address" would lock everyone out together. `PEERLY_TRUST_PROXY=true` reads the address the proxy appended (the last entry; earlier entries can be forged and are ignored). Tests cover both.
- **Load test knob.** `PEERLY_IP_LIMIT_SCALE=10` raises the per-address limits 10 times, only so one laptop can act as 50 students. Remove it after the test.
- `Dockerfile` now follows Render's `PORT` and has a health check. `render.yaml` describes both sites. `backend/scripts/loadtest.py` is the test.

## Deployment picture
```
 Student browser
      |  HTTPS
      v
 Render static site  (peerly-web, React build)
      |  HTTPS + Bearer token (VITE_API_BASE_URL)
      v
 Render Docker service (peerly-api, FastAPI)  -- /health
      |  in memory for now (6d: Supabase Postgres + RLS)
      v
 Fictional students (sim0001..sim0100)
```

## Your steps on Render (about 15 minutes)
1. Push is already on GitHub. In Render: **New > Blueprint**, pick `Assmi0304/peerlyfinal`, branch `main` (after you merge this PR). Render reads `render.yaml` and creates two services. It generates the two secrets itself. You never type or share them.
2. Wait for `peerly-api` to be live. Copy its address (like `https://peerly-api-xxxx.onrender.com`). Open `/health` on it: it should say `"status":"ok"` and `"demo_show_code":true`.
3. On `peerly-web` > Environment, set `VITE_API_BASE_URL` to the API address (no slash at the end). Then **Manual Deploy**. Copy the site address.
4. On `peerly-api` > Environment, set `ALLOWED_ORIGINS` to the site address. Also add `PEERLY_TRUST_PROXY` = `true`. Save (it redeploys).
5. Open the site, log in as `sim0001@students.peerly-sim.example`, the code shows in the box. Try Team Builder.
6. Send me the two addresses and I can run the load test and fill in `docs/STEP6.md`.

## Load test (after step 5)
```
cd backend
.venv\Scripts\Activate.ps1
pip install httpx
python scripts/loadtest.py --url https://YOUR-API.onrender.com --students 50
```
It needs one change on Render first: add `PEERLY_IP_LIMIT_SCALE` = `10`, run the test, then **delete** that variable.

## Numbers measured here (my workspace, local, hash embeddings, 40 students, 10 at a time)
| Call | median s | 95th pct s |
|---|---|---|
| request-code | 0.042 | 0.087 |
| verify-code | 0.025 | 0.092 |
| roles | 0.027 | 0.072 |
| match | 0.947 | 1.342 |
| logout | 0.019 | 0.055 |
0 errors. These are NOT Render numbers; the free Render server is smaller and slower. The Render run replaces this table.

## Honest risks
- Free Render sleeps when idle; the first request takes about a minute. Open `/health` first before a demo.
- Free servers have 512 MB RAM. We use the small hash embeddings there (the real model would not fit). Say so in the paper.
- Accounts and logged-out tokens are in memory until 6d, so a restart logs everyone out.
- Showing the code on screen is safe only because the students are fictional. A real pilot needs a real email sender and `PEERLY_DEMO_SHOW_CODE` off.
