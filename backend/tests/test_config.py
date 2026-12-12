import pytest

from app.config import DEFAULT_WEIGHTS, Settings, validate_weights


def test_default_weights_sum_to_one():
    assert validate_weights(dict(DEFAULT_WEIGHTS)) == DEFAULT_WEIGHTS
    assert sum(DEFAULT_WEIGHTS.values()) == pytest.approx(1.0)


def test_bad_weights_are_rejected():
    with pytest.raises(ValueError):
        validate_weights({"a": 0.5, "b": 0.6})
    with pytest.raises(ValueError):
        validate_weights({"a": -0.1, "b": 1.1})


def test_settings_from_env_parses_origins():
    s = Settings.from_env({"ALLOWED_ORIGINS": "http://a.com, http://b.com", "APP_ENV": "test"})
    assert s.allowed_origins == ["http://a.com", "http://b.com"]
    assert s.app_env == "test"


def test_settings_defaults():
    s = Settings.from_env({})
    assert s.allowed_origins == ["http://localhost:3000"]
    assert s.app_env == "development"
