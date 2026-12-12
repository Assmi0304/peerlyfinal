from app.config import Settings
from app.health import build_health


def test_health_report_shape():
    report = build_health(Settings.from_env({}))
    assert report["status"] == "ok"
    assert report["service"] == "peerly-matching"
    assert "weights" in report
