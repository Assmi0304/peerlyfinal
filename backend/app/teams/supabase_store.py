"""Teams in Supabase (Postgres), same behaviour as InMemoryTeamRepository.
Tables: teams, team_members, team_roles, tasks (see supabase/migrations/0004_teams.sql)."""

from __future__ import annotations

from ..auth.supabase_store import SupabaseRest
from .store import now_iso


def _in(values: list[str]) -> str:
    return "in.(" + ",".join(values) + ")"


class SupabaseTeamRepository:
    def __init__(self, db: SupabaseRest) -> None:
        self._db = db

    # -- reading -------------------------------------------------------------------------------
    def _assemble(self, row: dict) -> dict:
        tid = row["id"]
        members = self._db.request("GET", "team_members", params={"team_id": f"eq.{tid}", "select": "*", "order": "joined_at.asc"})
        roles = self._db.request("GET", "team_roles", params={"team_id": f"eq.{tid}", "select": "*", "order": "created_at.asc"})
        tasks = self._db.request("GET", "tasks", params={"team_id": f"eq.{tid}", "select": "*", "order": "created_at.asc"})
        return {
            "id": tid, "owner": row["owner_handle"], "idea": row["idea"], "created_at": row["created_at"],
            "members": [{"handle": m["student_handle"], "role": m["role"]} for m in members],
            "roles": [{"id": r["id"], "name": r["name"], "assignee": r["assignee_handle"]} for r in roles],
            "tasks": [{"id": t["id"], "title": t["title"], "status": t["status"], "assignee": t["assignee_handle"],
                       "created_by": t["created_by_handle"], "created_at": t["created_at"], "done_at": t["done_at"]}
                      for t in tasks],
        }

    def get_team(self, team_id: str) -> dict | None:
        rows = self._db.request("GET", "teams", params={"id": f"eq.{team_id}", "select": "*", "limit": "1"})
        return self._assemble(rows[0]) if rows else None

    def teams_for(self, handle: str) -> list[dict]:
        links = self._db.request("GET", "team_members", params={"student_handle": f"eq.{handle}", "select": "team_id"})
        if not links:
            return []
        ids = [l["team_id"] for l in links]
        rows = self._db.request("GET", "teams", params={"id": _in(ids), "select": "*", "order": "created_at.desc"})
        return [self._assemble(r) for r in rows]

    # -- writing -------------------------------------------------------------------------------
    def create_team(self, owner: str, idea: str, members: list[tuple[str, str]]) -> dict:
        row = self._db.request("POST", "teams", json={"owner_handle": owner, "idea": idea})[0]
        self._db.request("POST", "team_members", json=[
            {"team_id": row["id"], "student_handle": h, "role": r} for h, r in members])
        return self._assemble(row)

    def add_role(self, team_id: str, name: str, assignee: str | None) -> dict:
        r = self._db.request("POST", "team_roles", json={"team_id": team_id, "name": name, "assignee_handle": assignee})[0]
        return {"id": r["id"], "name": r["name"], "assignee": r["assignee_handle"]}

    def update_role(self, team_id: str, role_id: str, assignee: str | None) -> dict | None:
        rows = self._db.request("PATCH", "team_roles", params={"id": f"eq.{role_id}", "team_id": f"eq.{team_id}"},
                                json={"assignee_handle": assignee})
        return {"id": rows[0]["id"], "name": rows[0]["name"], "assignee": rows[0]["assignee_handle"]} if rows else None

    def delete_role(self, team_id: str, role_id: str) -> bool:
        return bool(self._db.request("DELETE", "team_roles", params={"id": f"eq.{role_id}", "team_id": f"eq.{team_id}"}))

    def add_task(self, team_id: str, title: str, assignee: str | None, created_by: str) -> dict:
        t = self._db.request("POST", "tasks", json={
            "team_id": team_id, "title": title, "assignee_handle": assignee, "created_by_handle": created_by})[0]
        return {"id": t["id"], "title": t["title"], "status": t["status"]}

    def update_task(self, team_id: str, task_id: str, changes: dict) -> dict | None:
        body: dict = {}
        if "title" in changes:
            body["title"] = changes["title"]
        if "assignee" in changes:
            body["assignee_handle"] = changes["assignee"]
        if "status" in changes:
            body["status"] = changes["status"]
            body["done_at"] = now_iso() if changes["status"] == "done" else None
        if not body:
            rows = self._db.request("GET", "tasks", params={"id": f"eq.{task_id}", "team_id": f"eq.{team_id}", "select": "*"})
        else:
            rows = self._db.request("PATCH", "tasks", params={"id": f"eq.{task_id}", "team_id": f"eq.{team_id}"}, json=body)
        return rows[0] if rows else None

    def delete_task(self, team_id: str, task_id: str) -> bool:
        return bool(self._db.request("DELETE", "tasks", params={"id": f"eq.{task_id}", "team_id": f"eq.{team_id}"}))

    # -- leaving and delete-my-data -----------------------------------------------------------
    def leave(self, team_id: str, handle: str) -> bool:
        gone = self._db.request("DELETE", "team_members", params={"team_id": f"eq.{team_id}", "student_handle": f"eq.{handle}"})
        if gone:
            self._tidy(team_id, handle)
        return bool(gone)

    def remove_student(self, handle: str) -> None:
        links = self._db.request("DELETE", "team_members", params={"student_handle": f"eq.{handle}"})
        for team_id in {l["team_id"] for l in links}:
            self._tidy(team_id, handle)

    def _tidy(self, team_id: str, handle: str) -> None:
        """After someone leaves: clear their assignments, pick a new owner, drop an empty team."""
        for table, col in (("team_roles", "assignee_handle"), ("tasks", "assignee_handle"), ("tasks", "created_by_handle")):
            self._db.request("PATCH", table, params={"team_id": f"eq.{team_id}", col: f"eq.{handle}"}, json={col: None})
        left = self._db.request("GET", "team_members", params={"team_id": f"eq.{team_id}", "select": "student_handle", "order": "joined_at.asc"})
        if not left:
            self._db.request("DELETE", "teams", params={"id": f"eq.{team_id}"})
            return
        self._db.request("PATCH", "teams", params={"id": f"eq.{team_id}", "owner_handle": f"eq.{handle}"},
                         json={"owner_handle": left[0]["student_handle"]})
