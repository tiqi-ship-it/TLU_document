"""Kiểm tra câu hỏi của 8 bài A1: đủ số câu, đúng định dạng, không lặp."""

from __future__ import annotations

import pytest

from app.content.grammar_a1_lessons import A1_CORE_LESSONS, LEVEL_SIZES, parse_questions


@pytest.mark.parametrize("lesson", A1_CORE_LESSONS, ids=lambda ls: ls["id"])
def test_a1_lesson_questions(lesson: dict) -> None:
    assert lesson["tables"] and lesson["formulas"] and lesson["examples"] and lesson["common_mistakes"]
    if "exercises" not in lesson:
        pytest.skip("chưa có tệp câu hỏi")

    assert {k: len(v) for k, v in lesson["exercises"].items()} == LEVEL_SIZES
    seen = set()
    for level, questions in lesson["exercises"].items():
        for q in questions:
            where = f"{level}: {q}"
            key = (q["prompt"], q["sentence"].lower(), tuple(sorted(q.get("options", []))))
            assert key not in seen, f"Câu lặp - {where}"
            seen.add(key)
            assert q["explanation_vi"], where
            if q["type"] == "choice":
                assert len(set(q["options"])) == 4, where
            else:
                blanks = q["sentence"].count("___")
                assert blanks >= 1 and q["answers"], where
                assert blanks == 1 or all(len(a.split()) == blanks for a in q["answers"]), where


def test_parse_questions_rejects_malformed_line() -> None:
    with pytest.raises(ValueError, match="Dòng 2"):
        parse_questions("[easy]\nC|thiếu phần|a")
