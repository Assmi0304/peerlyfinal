# Step 6a: login page and the real Team Builder

What changed, in simple words.

## What you can do now
- Open the site, click **Log in**, type a demo email (`sim0001` to `sim0100` at `students.peerly-sim.example`).
- The server makes a 6-digit code. In this simulation it prints in the server terminal (never in the browser).
- Type the code, tick the consent box (first time), and you are in.
- **Team Builder** now calls the real `/roles` (suggest roles) and `/match` (find team), and shows the **risk** (low / medium / high) with reasons.
- **Account** page shows branch and year, **Log out**, and **Delete my data** (asks twice).
- If no server address is set (`VITE_API_BASE_URL` empty), the site runs as the old **offline demo**: no login, example students.

## Security choices
- The login token is kept **in memory only** (a JavaScript variable). Not in localStorage or sessionStorage, so injected scripts cannot read it from storage. Cost: a page refresh means log in again. A test checks storage stays free of the token.
- No ERP password is asked anywhere. The login page says so in a marked simulation box.
- A 401 from the server clears the session and sends you back to the login page.
- Server answers for unknown emails are identical to known ones (no enumeration), as in Step 5.
- Dev CORS default is now `http://localhost:5173` (the Vite port); production sets `ALLOWED_ORIGINS`.

## Backend additions
- `POST /roles` (login needed): returns roles for an idea from the keyword rules, or Qwen if `PEERLY_ROLE_EXTRACTOR=ollama`; falls back to keywords and says which one was used (`source`).
- CORS now allows `DELETE`.

## How to run it on your laptop
```
cd backend
.venv\Scripts\Activate.ps1
$env:APP_ENV="development"
$env:PEERLY_JWT_SECRET="any-long-text-of-32-or-more-characters"
$env:PEERLY_ROLL_SALT="another-long-text-of-32-or-more-characters"
python -m uvicorn app.main:create_app --factory --port 8000
```
In a second terminal, in the repo root:
```
$env:VITE_API_BASE_URL="http://localhost:8000"
npm run dev
```
Open http://localhost:5173, log in, and read the code from the first terminal.

## Checks
- Backend: 97 tests pass (1 skipped: needs the real embedding model).
- Frontend: 13 tests pass (5 new: redirect to login, login + token header + risk shown, wrong code, 401 handling, delete account), lint and build clean.
- API run against a real server: CORS preflight, request code, verify, `/roles`, `/match` with risk, `/roles` without token = 401, and the code never appears in the server's normal log.

## Known limits
- Browser click-through was tested with a simulated browser (jsdom), not a real one. Please try it once on your laptop.
- Accounts and codes are still in memory (moved to Supabase in 6d).
