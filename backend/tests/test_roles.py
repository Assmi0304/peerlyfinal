import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest

from app.matching.synthetic import ROLES
from app.roles import extract
from app.roles.evaluate import run, score_predictions
from app.roles.labelled_ideas import LABELLED


def test_labelled_data_is_sound():
    assert len(LABELLED) >= 100
    ideas = [i for i, _ in LABELLED]
    assert len(set(ideas)) == len(ideas)
    for _, roles in LABELLED:
        assert 2 <= len(roles) <= extract.MAX_ROLES
        assert roles <= set(ROLES)


def test_clean_roles_keeps_known_only_and_dedupes():
    out = extract.clean_roles(["frontend", "Backend", "BACKEND", "Wizard", " designer "])
    assert out == ["Frontend", "Backend", "Designer"]


def test_clean_roles_caps_at_six():
    assert len(extract.clean_roles(list(ROLES))) == extract.MAX_ROLES


def test_parse_json_object_json_list_and_plain_text():
    assert extract.parse_model_output('{"roles": ["Backend", "Designer"]}') == ["Backend", "Designer"]
    assert extract.parse_model_output('["Frontend", "Backend"]') == ["Frontend", "Backend"]
    assert extract.parse_model_output("You need a designer and a Backend developer.") == ["Designer", "Backend"]
    assert extract.parse_model_output("nonsense") == []


def test_prompt_lists_every_role_and_the_idea():
    p = extract.build_prompt("A cool idea")
    assert "A cool idea" in p and all(r in p for r in ROLES)


def test_keyword_extractor_returns_valid_roles():
    ex = extract.KeywordExtractor()
    roles = ex.extract("Chatbot that answers questions in text")
    assert "NLP engineer" in roles
    assert 2 <= len(ex.extract("zzz")) <= extract.MAX_ROLES


def test_score_predictions_hand_checked():
    pairs = [
        (frozenset({"A", "B"}), {"A", "B"}),   # perfect
        (frozenset({"A", "B"}), {"A", "C"}),   # one right, one wrong, one missed
    ]
    m = score_predictions(pairs)
    assert m["exact_match"] == 0.5
    assert m["precision"] == pytest.approx(3 / 4) and m["recall"] == pytest.approx(3 / 4)
    assert m["jaccard"] == pytest.approx((1 + 1 / 3) / 2)


class _Fake(BaseHTTPRequestHandler):
    seen: dict = {}

    def do_POST(self):
        length = int(self.headers["Content-Length"])
        _Fake.seen = json.loads(self.rfile.read(length))
        reply = json.dumps({"response": '{"roles": ["Mobile dev", "Backend", "Ghost"]}'}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(reply)

    def log_message(self, *args):
        pass


def test_ollama_extractor_talks_to_the_api_and_cleans_the_answer():
    server = HTTPServer(("127.0.0.1", 0), _Fake)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        ex = extract.OllamaExtractor(model="qwen2.5:0.5b", host=f"http://127.0.0.1:{server.server_port}")
        assert ex.extract("A phone app") == ["Mobile dev", "Backend"]
        assert _Fake.seen["model"] == "qwen2.5:0.5b"
        assert _Fake.seen["options"]["temperature"] == 0 and _Fake.seen["stream"] is False
        assert run(ex, LABELLED[:2])["f1"] >= 0.0
    finally:
        server.shutdown()


def test_ollama_down_gives_a_friendly_error():
    ex = extract.OllamaExtractor(host="http://127.0.0.1:1", timeout=1)
    with pytest.raises(RuntimeError, match="ollama pull"):
        ex.extract("x")


def test_model_size_comes_from_the_environment(monkeypatch):
    monkeypatch.setenv("PEERLY_QWEN_MODEL", "qwen2.5:0.5b")
    assert extract.OllamaExtractor().model == "qwen2.5:0.5b"
