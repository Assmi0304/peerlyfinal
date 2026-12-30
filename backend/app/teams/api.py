"""Team endpoints. Every one needs a login, and a team is visible ONLY to its members: anyone else
gets the same "not found" as for a team that does not exist (so ids cannot be probed)."""

from __future__ import annotations

from typing import Callable, Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from ..auth.repository import StudentRecord
from . import service as rules
from .options import OptionTokenError, read_option
from .store import TeamRepository

NOT_FOUND = "Team not found."


class CreateTeam(BaseModel):
    option_token: str = Field(min_length=10, max_length=4000)


class NewRole(BaseModel):
    name: str = Field(min_length=1, max_length=40)
    assignee: str | None = Field(default=None, max_length=20)


class RoleChange(BaseModel):
    assignee: str | None = Field(default=None, max_length=20)


class NewTask(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    assignee: str | None = Field(default=None, max_length=20)


class TaskChange(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=120)
    status: Literal["todo", "doing", "done"] | None = None
    assignee: str | None = Field(default=None, max_length=20)
    clear_assignee: bool = False


def build_router(
    repo: TeamRepository,
    secret: str,
    current_student: Callable[..., StudentRecord],
    handle_for: Callable[[StudentRecord], str | None],
) -> APIRouter:
    router = APIRouter(prefix="/teams", tags=["teams"])

    def me(student: StudentRecord = Depends(current_student)) -> str:
        handle = handle_for(student)
        if handle is None:     # a login that is not part of the cohort cannot be in teams
            raise HTTPException(status_code=403, detail="Teams are not available for this account.")
        return handle

    def member_team(team_id: str, handle: str) -> dict:
        team = repo.get_team(team_id)
        if team is None or handle not in rules.member_handles(team):
            raise HTTPException(status_code=404, detail=NOT_FOUND)
        return team

    def broken(exc: rules.RuleError) -> HTTPException:
        return HTTPException(status_code=422, detail=exc.public)

    @router.post("")
    def create(req: CreateTeam, handle: str = Depends(me)) -> dict:
        try:
            option = read_option(secret, req.option_token)
        except OptionTokenError:
            raise HTTPException(status_code=422, detail="That team offer has expired. Find your team again.") from None
        if option["sub"] != handle:                       # an offer is for the student it was made for
            raise HTTPException(status_code=422, detail="That team offer is not yours.")
        try:
            matched = rules.validate_members(option["members"])
        except rules.RuleError as exc:
            raise broken(exc) from None
        team = repo.create_team(handle, str(option["idea"])[:500], rules.members_with_owner(handle, matched))
        return rules.room_view(team, handle)

    @router.get("")
    def mine(handle: str = Depends(me)) -> dict:
        return {"teams": [rules.summary(t) for t in repo.teams_for(handle)]}

    @router.get("/{team_id}")
    def room(team_id: str, handle: str = Depends(me)) -> dict:
        return rules.room_view(member_team(team_id, handle), handle)

    @router.delete("/{team_id}/members/me")
    def leave(team_id: str, handle: str = Depends(me)) -> dict:
        member_team(team_id, handle)
        repo.leave(team_id, handle)
        return {"status": "you left the team"}

    # -- hand-made team roles ------------------------------------------------------------------
    @router.post("/{team_id}/roles")
    def add_role(team_id: str, req: NewRole, handle: str = Depends(me)) -> dict:
        team = member_team(team_id, handle)
        try:
            assignee = rules.check_assignee(team, req.assignee)
            if len(team["roles"]) >= rules.MAX_ROLES:
                raise rules.RuleError("This team already has the most roles allowed.")
        except rules.RuleError as exc:
            raise broken(exc) from None
        repo.add_role(team_id, req.name.strip(), assignee)
        return rules.room_view(repo.get_team(team_id), handle)

    @router.patch("/{team_id}/roles/{role_id}")
    def change_role(team_id: str, role_id: str, req: RoleChange, handle: str = Depends(me)) -> dict:
        team = member_team(team_id, handle)
        try:
            assignee = rules.check_assignee(team, req.assignee)
        except rules.RuleError as exc:
            raise broken(exc) from None
        if repo.update_role(team_id, role_id, assignee) is None:
            raise HTTPException(status_code=404, detail="Role not found.")
        return rules.room_view(repo.get_team(team_id), handle)

    @router.delete("/{team_id}/roles/{role_id}")
    def remove_role(team_id: str, role_id: str, handle: str = Depends(me)) -> dict:
        member_team(team_id, handle)
        if not repo.delete_role(team_id, role_id):
            raise HTTPException(status_code=404, detail="Role not found.")
        return rules.room_view(repo.get_team(team_id), handle)

    # -- task board ----------------------------------------------------------------------------
    @router.post("/{team_id}/tasks")
    def add_task(team_id: str, req: NewTask, handle: str = Depends(me)) -> dict:
        team = member_team(team_id, handle)
        try:
            assignee = rules.check_assignee(team, req.assignee)
            if len(team["tasks"]) >= rules.MAX_TASKS:
                raise rules.RuleError("This team already has the most tasks allowed.")
        except rules.RuleError as exc:
            raise broken(exc) from None
        repo.add_task(team_id, req.title.strip(), assignee, handle)
        return rules.room_view(repo.get_team(team_id), handle)

    @router.patch("/{team_id}/tasks/{task_id}")
    def change_task(team_id: str, task_id: str, req: TaskChange, handle: str = Depends(me)) -> dict:
        team = member_team(team_id, handle)
        changes: dict = {}
        try:
            if req.title is not None:
                changes["title"] = req.title.strip()
            if req.status is not None:
                changes["status"] = rules.check_status(req.status)
            if req.clear_assignee:
                changes["assignee"] = None
            elif req.assignee is not None:
                changes["assignee"] = rules.check_assignee(team, req.assignee)
        except rules.RuleError as exc:
            raise broken(exc) from None
        if repo.update_task(team_id, task_id, changes) is None:
            raise HTTPException(status_code=404, detail="Task not found.")
        return rules.room_view(repo.get_team(team_id), handle)

    @router.delete("/{team_id}/tasks/{task_id}")
    def remove_task(team_id: str, task_id: str, handle: str = Depends(me)) -> dict:
        member_team(team_id, handle)
        if not repo.delete_task(team_id, task_id):
            raise HTTPException(status_code=404, detail="Task not found.")
        return rules.room_view(repo.get_team(team_id), handle)

    return router
