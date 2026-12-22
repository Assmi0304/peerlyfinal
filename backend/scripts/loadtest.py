"""Small load test: N simulated students log in and ask for a team at the same time.

Usage:  python scripts/loadtest.py --url https://YOUR-BACKEND.onrender.com --students 50

Needs the server to run with PEERLY_DEMO_SHOW_CODE=true (so the code comes back in the reply).
It uses only the fictional students sim0001..sim0100. It never prints codes or tokens.
Reports: errors, and median / 95th percentile time for each call. Numbers are for the paper
(docs/STEP6.md), so say what machine and server size they came from.
"""

from __future__ import annotations

import argparse
import statistics
import time
from concurrent.futures import ThreadPoolExecutor

import httpx

IDEAS = [
    ("A study planner web app that builds a weekly schedule", ["Frontend", "Backend", "Designer"]),
    ("A chatbot that summarises lecture notes", ["NLP engineer", "Backend", "Frontend"]),
    ("A campus lost-and-found mobile app", ["Mobile dev", "Backend", "Designer"]),
]


def one_student(n: int, url: str) -> dict:
    email = f"sim{n:04d}@students.peerly-sim.example"
    times: dict[str, float] = {}
    errors: list[str] = []
    with httpx.Client(base_url=url, timeout=120) as c:
        def call(name: str, method: str, path: str, **kw):
            t = time.perf_counter()
            try:
                r = c.request(method, path, **kw)
            except httpx.HTTPError as exc:
                errors.append(f"{name}: {type(exc).__name__}")
                return None
            times[name] = time.perf_counter() - t
            if r.status_code >= 400:
                errors.append(f"{name}: HTTP {r.status_code}")
                return None
            return r.json()

        reply = call("request-code", "POST", "/auth/request-code", json={"email": email})
        code = (reply or {}).get("demo_code")
        if not code:
            errors.append("no demo_code (is PEERLY_DEMO_SHOW_CODE=true?)")
            return {"times": times, "errors": errors}
        tok = call("verify-code", "POST", "/auth/verify-code", json={"email": email, "code": code, "consent": True})
        if not tok:
            return {"times": times, "errors": errors}
        auth = {"Authorization": f"Bearer {tok['access_token']}"}
        idea, roles = IDEAS[n % len(IDEAS)]
        call("roles", "POST", "/roles", headers=auth, json={"idea": idea})
        call("match", "POST", "/match", headers=auth, json={"idea": idea, "roles": roles})
        call("logout", "POST", "/auth/logout", headers=auth)
    return {"times": times, "errors": errors}


def pct(values: list[float], p: float) -> float:
    values = sorted(values)
    return values[min(len(values) - 1, int(round(p * (len(values) - 1))))]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", required=True)
    ap.add_argument("--students", type=int, default=50)
    ap.add_argument("--workers", type=int, default=10, help="how many students act at the same moment")
    a = ap.parse_args()
    url = a.url.rstrip("/")
    if a.students > 100:
        raise SystemExit("only sim0001..sim0100 exist")

    httpx.get(f"{url}/health", timeout=120)   # wake a sleeping free server first (not timed)
    start = time.perf_counter()
    with ThreadPoolExecutor(max_workers=a.workers) as pool:
        results = list(pool.map(lambda n: one_student(n, url), range(1, a.students + 1)))
    total = time.perf_counter() - start

    errors = [e for r in results for e in r["errors"]]
    print(f"\n{a.students} students, {a.workers} at a time, {total:.1f}s in total, {len(errors)} errors")
    print("\n| Call | n | median s | 95th pct s |\n|---|---|---|---|")
    for name in ("request-code", "verify-code", "roles", "match", "logout"):
        v = [r["times"][name] for r in results if name in r["times"]]
        if v:
            print(f"| {name} | {len(v)} | {statistics.median(v):.3f} | {pct(v, 0.95):.3f} |")
    if errors:
        print("\nErrors:", *sorted(set(errors)), sep="\n- ")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
