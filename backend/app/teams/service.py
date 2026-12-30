"""Rules and the room view for teams. No web-framework imports, so it is easy to test."""

from __future__ import annotations

from ..matching import score, service as matching, synthetic
from ..matching.models import Project, Student
from .store import STATUSES

MAX_TASKS = 100
MAX_ROLES = 12
MIN_MEMBERS, MAX_MEMBERS = 2, 7
OWNER_ROLE = "Team owner"      # shown for an owner who was not one of the matched people


class RuleError(Exception):
    """A request that breaks a team rule. `public` is safe to show."""

    def __init__(self, public: str) -> None:
        super().__init__(public)
        self.public = public


def cohort_by_handle() -> dict[str, Student]:
    return {s.id: s for s in matching.demo_cohort()}


def validate_members(members: list[dict]) -> list[tuple[str, str]]:
    cohort = cohort_by_handle()
    out, seen = [], set()
    for m in members:
        handle, role = m["student_id"], m["role"]
        if handle not in cohort or role not in synthetic.ROLES or handle in seen:
            raise RuleError("That team is not valid.")
        seen.add(handle)
        out.append((handle, role))
    if not MIN_MEMBERS <= len(out) <= MAX_MEMBERS - 1:
        raise RuleError("That team is not valid.")
    return out


def members_with_owner(owner: str, matched: list[tuple[str, str]]) -> list[tuple[str, str]]:
    """The student who asked for the team is in it. If matching did not pick them, they join as the owner."""
    if any(h == owner for h, _ in matched):
        return matched
    return [(owner, OWNER_ROLE), *matched]


def member_handles(team: dict) -> set[str]:
    return {m["handle"] for m in team["members"]}


def _style_summary(students: list[Student]) -> list[dict]:
    out = []
    for i, trait in enumerate(synthetic.STYLE_TRAITS):
        vals = [s.style[i] for s in students]
        spread = max(vals) - min(vals)
        out.append({"trait": trait, "mean": round(sum(vals) / len(vals), 3), "spread": round(spread, 3),
                    "note": "similar" if spread <= 0.35 else "mixed" if spread <= 0.65 else "very different"})
    return out


def room_view(team: dict, viewer: str) -> dict:
    cohort = cohort_by_handle()
    members = []
    for m in team["members"]:
        st = cohort.get(m["handle"])
        top = sorted(st.skills.items(), key=lambda kv: kv[1], reverse=True)[:3] if st else []
        members.append({
            "handle": m["handle"], "role": m["role"], "is_owner": m["handle"] == team["owner"],
            "style": {t: st.style[i] for i, t in enumerate(synthetic.STYLE_TRAITS)} if st else {},
            "top_skills": [k for k, v in top if v >= 0.5],
            "free_slots": len(st.availability) if st else 0,
        })
    people = [cohort[m["handle"]] for m in team["members"] if m["handle"] in cohort]

    # Health and chemistry use the people who were matched to a role (the owner joins as an extra).
    matched = {m["role"]: cohort[m["handle"]] for m in team["members"]
               if m["role"] in synthetic.ROLES and m["handle"] in cohort}
    risk = None
    if len(matched) >= 2:
        project = Project("room", team["idea"], tuple(synthetic.make_role(r, matching._embedder()) for r in matched))
        risk = matching.risk_report(matched, project)
    by_role = {m["role"]: cohort[m["handle"]] for m in team["members"] if m["handle"] in cohort}
    return {
        "id": team["id"], "idea": team["idea"], "created_at": team["created_at"], "owner": team["owner"],
        "you": viewer, "members": members, "roles": team["roles"], "tasks": team["tasks"],
        "style_summary": _style_summary(people) if people else [],
        "health": risk, "chemistry": matching.chemistry(by_role) if len(by_role) >= 2 else [],
    }


def summary(team: dict) -> dict:
    return {"id": team["id"], "idea": team["idea"], "created_at": team["created_at"],
            "members": len(team["members"]), "open_tasks": sum(1 for t in team["tasks"] if t["status"] != "done")}


def check_status(status: str) -> str:
    if status not in STATUSES:
        raise RuleError("Unknown status.")
    return status


def check_assignee(team: dict, assignee: str | None) -> str | None:
    if assignee is not None and assignee not in member_handles(team):
        raise RuleError("That person is not in this team.")
    return assignee
