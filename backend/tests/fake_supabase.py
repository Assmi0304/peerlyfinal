"""A tiny stand-in for Supabase's REST interface, so the database code can be tested without the
internet. It copies the behaviours Peerly relies on: eq/lt filters, unique keys (409), upsert via
on_conflict, and Prefer: return=representation. It is NOT the real thing; a real-project check is
listed in docs/STEP6D.md."""

from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone

import httpx

UNIQUE = {"students": ["roll_hash"], "otp_codes": ["email_hash"], "revoked_tokens": ["jti"]}
PK = {"students": "id", "otp_codes": "email_hash", "revoked_tokens": "jti"}


def _val(x):
    return x


class FakeSupabase:
    def __init__(self) -> None:
        self.tables: dict[str, list[dict]] = {"students": [], "otp_codes": [], "revoked_tokens": []}
        self.seen_keys: set[str] = set()
        self.fail_with: int | None = None
        self.transport = httpx.MockTransport(self._handle)

    def _matches(self, row: dict, params: dict) -> bool:
        for col, cond in params.items():
            if col in ("select", "limit", "on_conflict"):
                continue
            op, _, v = cond.partition(".")
            cur = row.get(col)
            if op == "eq" and str(cur) != v:
                return False
            if op == "lt":
                a = datetime.fromisoformat(str(cur).replace("Z", "+00:00"))
                b = datetime.fromisoformat(v.replace("Z", "+00:00"))
                if not a < b:
                    return False
        return True

    def _handle(self, req: httpx.Request) -> httpx.Response:
        self.seen_keys.add(req.headers.get("apikey", ""))
        if self.fail_with:
            return httpx.Response(self.fail_with, json={"message": "secret details"})
        table = req.url.path.rsplit("/", 1)[-1]
        rows = self.tables[table]
        params = dict(req.url.params)
        prefer = req.headers.get("prefer", "")
        if req.method == "GET":
            out = [r for r in rows if self._matches(r, params)]
            if "limit" in params:
                out = out[: int(params["limit"])]
            return httpx.Response(200, json=out)
        if req.method == "POST":
            body = json.loads(req.content)
            existing = next((r for r in rows if all(r.get(k) == body.get(k) for k in UNIQUE[table])), None)
            if existing is not None:
                if "merge-duplicates" in prefer:
                    existing.update(body)
                    return httpx.Response(201, json=[existing])
                return httpx.Response(409, json={"message": "duplicate key"})
            row = dict(body)
            if table == "students":
                row["id"] = str(uuid.uuid4())
                row["consented_at"] = row.get("consented_at") or datetime.now(timezone.utc).isoformat()
            rows.append(row)
            return httpx.Response(201, json=[row])
        if req.method == "PATCH":
            hit = [r for r in rows if self._matches(r, params)]
            for r in hit:
                r.update(json.loads(req.content))
            return httpx.Response(200, json=hit)
        if req.method == "DELETE":
            hit = [r for r in rows if self._matches(r, params)]
            self.tables[table] = [r for r in rows if r not in hit]
            return httpx.Response(200, json=hit)
        return httpx.Response(405)
