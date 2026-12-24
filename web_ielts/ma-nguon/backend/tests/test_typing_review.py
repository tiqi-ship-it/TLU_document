"""Typed-answer review: grading of Vietnamese meanings against the real dictionary."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.services.typing_service import grade, normalize_answer, split_glosses


def _check(client: TestClient, word: str, answer: str, pos: str | None = None, meaning: str = "") -> dict:
    resp = client.post(
        "/api/v1/learning/typing/check",
        json={"word": word, "pos": pos, "meaning": meaning, "answer": answer},
    )
    assert resp.status_code == 200, resp.text
    return resp.json()


@pytest.mark.parametrize("answer", ["cố ý", "Một cách cố ý", " CỐ Ý. ", "thận trọng", "cố ý, chủ tâm"])
def test_deliberately_adverb_accepts_valid_wordings(client: TestClient, answer: str) -> None:
    # The dictionary only says "xem deliberate" for this word.
    data = _check(client, "Deliberately", answer, "adverb", "xem deliberate")
    assert data["verdict"] == "correct", data
    assert "xem" not in data["meaning_vi"]


@pytest.mark.parametrize(
    ("word", "pos", "answer", "verdict"),
    [
        ("run", "noun", "chạy", "correct"),
        ("nurse", "noun", "y tá", "correct"),
        ("nurse", "noun", "bảo mẫu", "correct"),
        ("give up", "phrasal_verb", "từ bỏ", "correct"),
        ("sustainable", "adjective", "có thể chịu đựng", "correct"),
        ("resilient", "adjective", "chán nản", "wrong"),
        ("resilient", "adjective", "nản lòng", "wrong"),
        ("environment", "noun", "con mèo", "wrong"),
        ("break", "noun", "truyền đạt", "wrong"),
        ("environment", "noun", "moi truong", "close"),
        ("environment", "noun", "môi trường, con mèo", "close"),
    ],
)
def test_dictionary_grading(client: TestClient, word: str, pos: str, answer: str, verdict: str) -> None:
    assert _check(client, word, answer, pos)["verdict"] == verdict


def test_card_meaning_written_by_the_user_is_accepted(client: TestClient) -> None:
    data = _check(client, "sustainable", "bền vững", "adjective", "bền vững, lâu dài")
    assert data["verdict"] == "correct"
    assert data["meaning_vi"] == "bền vững, lâu dài"
    assert _check(client, "zzqx", "thử nghiệm", None, "thử nghiệm")["verdict"] == "correct"


def test_prepare_resolves_pos_and_flags_cards_without_vietnamese(client: TestClient) -> None:
    resp = client.post(
        "/api/v1/learning/typing/prepare",
        json={
            "items": [
                {"word": "deliberately", "pos": "phrase", "meaning": "xem deliberate"},
                {"word": "zzqx", "meaning": "an English gloss", "definition_en": "an English gloss"},
            ]
        },
    )
    first, second = resp.json()["items"]
    assert first["pos"] == "adverb" and first["answerable"] and "xem" not in first["meaning_vi"]
    assert second["answerable"] is False


def test_normalisation_and_splitting() -> None:
    assert normalize_answer("Hoà bình") == normalize_answer("hòa bình")
    assert normalize_answer("kĩ thuật") == normalize_answer("kỹ thuật")
    assert normalize_answer("bán") != normalize_answer("bạn")
    assert split_glosses("từ bỏ; bỏ rơi (ai), ruồng bỏ") == ["từ bỏ", "bỏ rơi", "ruồng bỏ"]
    assert grade("...", ["cố ý"])["verdict"] == "wrong"
    assert grade("lớn", ["người lớn"])["verdict"] != "correct"
