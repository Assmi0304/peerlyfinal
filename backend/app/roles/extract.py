"""Idea -> roles. Two extractors with the same interface: a keyword baseline and Qwen2.5.

Qwen2.5 runs on your own machine through Ollama, so no student data and no API key leave it.
The model size is a setting: PEERLY_QWEN_MODEL (default qwen2.5:1.5b; try qwen2.5:0.5b if
your laptop is short of memory). Output is always cleaned: only known role names survive.
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from typing import Protocol

from ..matching.synthetic import ROLES

ROLE_NAMES: tuple[str, ...] = tuple(ROLES)
MAX_ROLES = 6  # same limit as the /match API


class Extractor(Protocol):
    name: str

    def extract(self, idea: str) -> list[str]: ...


def clean_roles(names: list[str]) -> list[str]:
    """Keep known roles only (case-insensitive), no repeats, at most MAX_ROLES, in first-seen order."""
    lookup = {r.lower(): r for r in ROLE_NAMES}
    out: list[str] = []
    for n in names:
        role = lookup.get(str(n).strip().lower())
        if role and role not in out:
            out.append(role)
    return out[:MAX_ROLES]


def parse_model_output(text: str) -> list[str]:
    """Read the model's answer. Prefers JSON {"roles": [...]}; falls back to spotting role names."""
    try:
        data = json.loads(text)
        if isinstance(data, dict) and isinstance(data.get("roles"), list):
            return clean_roles(data["roles"])
        if isinstance(data, list):
            return clean_roles(data)
    except (json.JSONDecodeError, TypeError):
        pass
    lowered = text.lower()
    found = sorted(
        (lowered.find(r.lower()), r) for r in ROLE_NAMES if r.lower() in lowered
    )
    return clean_roles([r for _, r in found])


def build_prompt(idea: str) -> str:
    roles = ", ".join(ROLE_NAMES)
    return (
        "You help a college student form a project team.\n"
        f"Allowed roles: {roles}.\n"
        "Read the project idea and choose the 2 to 5 roles it really needs, using only the allowed "
        'names. Answer with JSON only, like {"roles": ["Role one", "Role two"]}.\n\n'
        'Idea: A website that lets students book lab slots and sends reminders\n'
        '{"roles": ["Frontend", "Backend", "Designer"]}\n\n'
        'Idea: A robot car that follows a line and reports its speed to a phone\n'
        '{"roles": ["Embedded dev", "Mobile dev", "Backend"]}\n\n'
        f"Idea: {idea}\n"
    )


class OllamaExtractor:
    def __init__(self, model: str | None = None, host: str | None = None, timeout: float = 120.0) -> None:
        self.model = model or os.environ.get("PEERLY_QWEN_MODEL", "qwen2.5:1.5b")
        self.host = (host or os.environ.get("OLLAMA_HOST", "http://localhost:11434")).rstrip("/")
        self.timeout = timeout
        self.name = f"ollama:{self.model}"

    def extract(self, idea: str) -> list[str]:
        body = json.dumps({
            "model": self.model, "prompt": build_prompt(idea), "stream": False,
            "format": "json", "options": {"temperature": 0},
        }).encode()
        req = urllib.request.Request(
            f"{self.host}/api/generate", data=body, headers={"Content-Type": "application/json"}
        )
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                answer = json.loads(resp.read().decode())["response"]
        except (urllib.error.URLError, TimeoutError, KeyError, json.JSONDecodeError) as exc:
            raise RuntimeError(
                f"Could not get an answer from Ollama at {self.host}. Is it running, and did you run "
                f"'ollama pull {self.model}'?"
            ) from exc
        return parse_model_output(answer)


# Plain keyword rules: the simple thing Qwen has to beat.
KEYWORDS: dict[str, tuple[str, ...]] = {
    "Frontend": ("website", "web ", "site", "dashboard", "portal", "platform", "page"),
    "Backend": ("website", "app", "platform", "system", "portal", "tracker", "booking", "database", "portal"),
    "ML engineer": ("predict", "detect", "recogni", "recommend", "classif", "machine learning"),
    "NLP engineer": ("chatbot", "text", "language", "voice", "speech", "translat", "summar", "sentiment", "assistant"),
    "Data analyst": ("analytic", "dashboard", "statistic", "chart", "graph", "trend", "report"),
    "Designer": ("design", "interface", "clean", "friendly", "easy to use", "style"),
    "DevOps": ("deploy", "pipeline", "monitor", "cloud", "server", "container", "scale"),
    "Mobile dev": ("phone", "mobile", "android", "ios", "app "),
    "Embedded dev": ("sensor", "arduino", "robot", "iot", "rfid", "wearable", "smart ", "circuit", "drone"),
    "Project lead": ("team", "coordinat", "volunteer", "mentor", "community"),
}


class KeywordExtractor:
    name = "keyword rules"

    def extract(self, idea: str) -> list[str]:
        text = idea.lower() + " "
        hits = [(sum(k in text for k in kws), role) for role, kws in KEYWORDS.items()]
        ranked = [r for n, r in sorted(hits, key=lambda h: -h[0]) if n > 0][:4]
        if len(ranked) < 2:  # always return at least two roles
            ranked = list(dict.fromkeys(ranked + ["Frontend", "Backend"]))[:2]
        return clean_roles(ranked)


def get_extractor(name: str) -> Extractor:
    if name == "keyword":
        return KeywordExtractor()
    if name == "ollama":
        return OllamaExtractor()
    raise ValueError(f"unknown extractor {name!r} (use keyword or ollama)")


