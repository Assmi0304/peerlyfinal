"""Where teams live: members, hand-made team roles, and the task board.

People are identified by a "handle" (in the simulation: sim0001 ... sim0100). It is the same
handle the matching cohort uses, so a student who was matched but has not logged in yet can
still be in a team. In a real pilot the handle would be a college-supplied pseudonym.

In-memory here (restart forgets); supabase_store.py keeps the same data in Postgres.
"""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Protocol

STATUSES = ("todo", "doing", "done")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


class TeamRepository(Protocol):
    def create_team(self, owner: str, idea: str, members: list[tuple[str, str]]) -> dict: ...
    def get_team(self, team_id: str) -> dict | None: ...
    def teams_for(self, handle: str) -> list[dict]: ...
    def add_role(self, team_id: str, name: str, assignee: str | None) -> dict: ...
    def update_role(self, team_id: str, role_id: str, assignee: str | None) -> dict | None: ...
    def delete_role(self, team_id: str, role_id: str) -> bool: ...
    def add_task(self, team_id: str, title: str, assignee: str | None, created_by: str) -> dict: ...
    def update_task(self, team_id: str, task_id: str, changes: dict) -> dict | None: ...
    def delete_task(self, team_id: str, task_id: str) -> bool: ...
    def leave(self, team_id: str, handle: str) -> bool: ...
    def remove_student(self, handle: str) -> None: ...


class InMemoryTeamRepository:
    def __init__(self) -> None:
        self._teams: dict[str, dict] = {}

    # -- teams ---------------------------------------------------------------------------------
    def create_team(self, owner: str, idea: str, members: list[tuple[str, str]]) -> dict:
        team = {
            "id": str(uuid.uuid4()), "owner": owner, "idea": idea, "created_at": now_iso(),
            "members": [{"handle": h, "role": r} for h, r in members],
            "roles": [], "tasks": [],
        }
        self._teams[team["id"]] = team
        return self._copy(team)

    def get_team(self, team_id: str) -> dict | None:
        t = self._teams.get(team_id)
        return self._copy(t) if t else None

    def teams_for(self, handle: str) -> list[dict]:
        found = [t for t in self._teams.values() if any(m["handle"] == handle for m in t["members"])]
        return [self._copy(t) for t in sorted(found, key=lambda t: t["created_at"], reverse=True)]

    # -- hand-made team roles ------------------------------------------------------------------
    def add_role(self, team_id: str, name: str, assignee: str | None) -> dict:
        role = {"id": str(uuid.uuid4()), "name": name, "assignee": assignee}
        self._teams[team_id]["roles"].append(role)
        return dict(role)

    def update_role(self, team_id: str, role_id: str, assignee: str | None) -> dict | None:
        role = next((r for r in self._teams[team_id]["roles"] if r["id"] == role_id), None)
        if role is None:
            return None
        role["assignee"] = assignee
        return dict(role)

    def delete_role(self, team_id: str, role_id: str) -> bool:
        roles = self._teams[team_id]["roles"]
        kept = [r for r in roles if r["id"] != role_id]
        self._teams[team_id]["roles"] = kept
        return len(kept) != len(roles)

    # -- task board ----------------------------------------------------------------------------
    def add_task(self, team_id: str, title: str, assignee: str | None, created_by: str) -> dict:
        task = {"id": str(uuid.uuid4()), "title": title, "status": "todo", "assignee": assignee,
                "created_by": created_by, "created_at": now_iso(), "done_at": None}
        self._teams[team_id]["tasks"].append(task)
        return dict(task)

    def update_task(self, team_id: str, task_id: str, changes: dict) -> dict | None:
        task = next((t for t in self._teams[team_id]["tasks"] if t["id"] == task_id), None)
        if task is None:
            return None
        task.update(changes)
        if "status" in changes:
            task["done_at"] = now_iso() if changes["status"] == "done" else None
        return dict(task)

    def delete_task(self, team_id: str, task_id: str) -> bool:
        tasks = self._teams[team_id]["tasks"]
        kept = [t for t in tasks if t["id"] != task_id]
        self._teams[team_id]["tasks"] = kept
        return len(kept) != len(tasks)

    # -- leaving and delete-my-data -----------------------------------------------------------
    def leave(self, team_id: str, handle: str) -> bool:
        t = self._teams.get(team_id)
        if t is None or not any(m["handle"] == handle for m in t["members"]):
            return False
        self._forget(t, handle)
        return True

    def remove_student(self, handle: str) -> None:
        for t in list(self._teams.values()):
            if any(m["handle"] == handle for m in t["members"]):
                self._forget(t, handle)

    def _forget(self, t: dict, handle: str) -> None:
        t["members"] = [m for m in t["members"] if m["handle"] != handle]
        for r in t["roles"]:
            if r["assignee"] == handle:
                r["assignee"] = None
        for task in t["tasks"]:
            if task["assignee"] == handle:
                task["assignee"] = None
            if task["created_by"] == handle:
                task["created_by"] = None
        if t["owner"] == handle and t["members"]:
            t["owner"] = t["members"][0]["handle"]    # the team keeps an owner
        if not t["members"]:
            self._teams.pop(t["id"], None)             # nobody left: the team is gone

    @staticmethod
    def _copy(t: dict) -> dict:
        return {**t, "members": [dict(m) for m in t["members"]], "roles": [dict(r) for r in t["roles"]],
                "tasks": [dict(x) for x in t["tasks"]]}
