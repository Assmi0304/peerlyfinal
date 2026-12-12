"""Plain data classes. No web or database code, so they are easy to test and explain."""

from __future__ import annotations

from dataclasses import dataclass, field

# 21 weekly time slots: 7 days x 3 blocks (morning, afternoon, evening).
N_SLOTS = 21


@dataclass(frozen=True)
class Student:
    id: str
    skills: dict[str, float]          # skill name -> level in [0, 1]
    availability: frozenset[int]      # free slots, each in range(N_SLOTS)
    style: tuple[float, ...]          # work-style traits, each in [0, 1]
    evidence: dict[str, float]        # skill -> evidence strength in [0, 1] (e.g. from GitHub); {} if none
    embedding: tuple[float, ...]      # meaning vector (stand-in now, real model later)
    friend_group: str = ""            # used only to build the friend-formed baseline


@dataclass(frozen=True)
class Role:
    name: str
    needs: dict[str, float]           # required skill -> minimum level wanted, in (0, 1]
    embedding: tuple[float, ...]


@dataclass(frozen=True)
class Project:
    id: str
    idea: str
    roles: tuple[Role, ...]


# A team maps role name -> student.
Team = dict[str, Student]
