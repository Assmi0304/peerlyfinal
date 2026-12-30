"""A tiny stand-in for Supabase's REST interface, so the database code can be tested without the
internet. It copies the behaviours Peerly relies on: eq/lt filters, unique keys (409), upsert via
on_conflict, and Prefer: return=representation. It is NOT the real thing; a real-project check is
listed in docs/STEP6D.md."""

from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone

import httpx

UNIQUE = {"students": ["roll_hash"], "otp_codes": ["email_hash"], "revoked_tokens": ["jti"],
          "teams": [], "team_members": ["team_id", "student_handle"], "team_roles": [], "tasks": []}
PK = {"students": "id", "otp_codes": "email_hash", "revoked_tokens": "jti"}
HAS_ID = ("students", "teams", "team_roles", "tasks")
CHILDREN = ("team_members", "team_roles", "tasks")


def _val(x):
    return x


class FakeSupabase:
    def __init__(self) -> None:
        self.tables: dict[str, list[dict]] = {
            "students": [], "otp_codes": [], "revoked_tokens": [],
            "teams": [], "team_members": [], "team_roles": [], "tasks": [],
        }
        self.seen_keys: set[str] = set()
        self.fail_with: int | None = None
        self.transport = httpx.MockTransport(self._handle)

    def _matches(self, row: dict, params: dict) -> bool:
        for col, cond in params.items():
            if col in ("select", "limit", "on_conflict", "order"):
                continue
            op, _, v = cond.partition(".")
            cur = row.get(col)
            if op == "eq" and str(cur) != v:
                return False
            if op == "in" and str(cur) not in v.strip("()").split(","):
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
            if params.get("order", "").endswith(".desc"):
                out = list(reversed(out))
            if "limit" in params:
                out = out[: int(params["limit"])]
            return httpx.Response(200, json=out)
        if req.method == "POST":
            body = json.loads(req.content)
            made = []
            for item in (body if isinstance(body, list) else [body]):
                existing = next((r for r in rows if UNIQUE[table] and all(r.get(k) == item.get(k) for k in UNIQUE[table])), None)
                if existing is not None:
                    if "merge-duplicates" in prefer:
                        existing.update(item)
                        made.append(existing)
                        continue
                    return httpx.Response(409, json={"message": "duplicate key"})
                row = dict(item)
                now = datetime.now(timezone.utc).isoformat()
                if table in HAS_ID:
                    row["id"] = str(uuid.uuid4())
                if table == "students":
                    row["consented_at"] = row.get("consented_at") or now
                if table in ("teams", "team_roles", "tasks"):
                    row.setdefault("created_at", now)
                if table == "team_members":
                    row.setdefault("joined_at", now)
                if table == "tasks":
                    row.setdefault("status", "todo")
                    row.setdefault("done_at", None)
                    row.setdefault("assignee_handle", None)
                    row.setdefault("created_by_handle", None)
                if table == "team_roles":
                    row.setdefault("assignee_handle", None)
                rows.append(row)
                made.append(row)
            return httpx.Response(201, json=made)
        if req.method == "PATCH":
            hit = [r for r in rows if self._matches(r, params)]
            for r in hit:
                r.update(json.loads(req.content))
            return httpx.Response(200, json=hit)
        if req.method == "DELETE":
            hit = [r for r in rows if self._matches(r, params)]
            self.tables[table] = [r for r in rows if r not in hit]
            if table == "teams":                     # like "on delete cascade"
                gone = {r["id"] for r in hit}
                for child in CHILDREN:
                    self.tables[child] = [r for r in self.tables[child] if r["team_id"] not in gone]
            return httpx.Response(200, json=hit)
        return httpx.Response(405)
