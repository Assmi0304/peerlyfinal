import pytest

pytest.importorskip("fastapi")
pytest.importorskip("httpx")

from fastapi.testclient import TestClient  # noqa: E402

from app.config import Settings  # noqa: E402
from app.main import create_app  # noqa: E402


def test_health_endpoint():
    client = TestClient(create_app(Settings.from_env({})))
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"
