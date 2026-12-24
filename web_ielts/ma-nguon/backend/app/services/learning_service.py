"""Platform Learning Service for LexiLibre 5-Module English Learning Platform.

PERMANENT UNLIMITED POLICY INVARIANT:
- Zero quotas, zero credits, zero paywalls, zero login walls on any roadmap,
  CEFR vocabulary lesson, topic pack, IPA chart, study resource, or bulk enrich.
- All dictionary vocabulary cards, topic words, IPA example words, resource
  highlights, and bulk deck enrichment are hydrated live from local dictionary.db.
- Optional user progress (XP tree, streaks, lesson completions) and SM-2 flashcard
  decks persist in app_state.db when authenticated and gracefully support guest mode.
"""

from __future__ import annotations

import json
import logging
import math
import re
import sqlite3
from collections import defaultdict
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from app.db.connections import app_db, dict_db
from app.providers.base import canonical_pos, normalize_headword
from app.services.dictionary_service import _generate_english_lemmas
from app.services.typing_service import TypingService

logger = logging.getLogger(__name__)

CEFR_ORDER: tuple[str, ...] = ("A1", "A2", "B1", "B2", "C1", "C2")

CEFR_TITLES: dict[str, dict[str, str]] = {
    "A1": {
        "title": "A1 — Khởi đầu (Beginner)",
        "short": "Cơ bản",
        "description": "Từ vựng thiết yếu cho giao tiếp hằng ngày, gia đình, học tập và sinh hoạt cơ bản.",
    },
    "A2": {
        "title": "A2 — Sơ cấp (Elementary)",
        "short": "Sơ cấp",
        "description": "Mở rộng vốn từ miêu tả công việc, du lịch, mua sắm, sở thích và trải nghiệm cá nhân.",
    },
    "B1": {
        "title": "B1 — Trung cấp (Intermediate)",
        "short": "Trung cấp",
        "description": "Vốn từ độc lập giúp diễn đạt quan điểm, kế hoạch, sự kiện và đọc hiểu báo chí phổ thông.",
    },
    "B2": {
        "title": "B2 — Trung cao cấp (Upper-Intermediate)",
        "short": "Trung cao cấp",
        "description": "Từ vựng học thuật & công sở, lập luận rõ ràng, diễn đạt sắc thái và thảo luận chuyên sâu.",
    },
    "C1": {
        "title": "C1 — Cao cấp (Advanced)",
        "short": "Cao cấp",
        "description": "Từ vựng học thuật nâng cao, IELTS/Academic writing, diễn đạt tinh tế và linh hoạt.",
    },
    "C2": {
        "title": "C2 — Thành thạo (Proficiency)",
        "short": "Thành thạo",
        "description": "Vốn từ chuyên sâu, sắc thái ngôn ngữ bản xứ, văn phong học thuật và nghị luận bậc cao.",
    },
}

XP_STAGES: tuple[dict[str, Any], ...] = (
    {"stage": 1, "name": "Hạt giống", "min_xp": 0, "next_xp": 100, "icon": "seed"},
    {"stage": 2, "name": "Nảy mầm", "min_xp": 100, "next_xp": 250, "icon": "sprout"},
    {"stage": 3, "name": "Phát triển thân", "min_xp": 250, "next_xp": 500, "icon": "stem"},
    {"stage": 4, "name": "Phân cành", "min_xp": 500, "next_xp": 900, "icon": "branch"},
    {"stage": 5, "name": "Ra lá", "min_xp": 900, "next_xp": 1500, "icon": "leaf"},
    {"stage": 6, "name": "Kết trái", "min_xp": 1500, "next_xp": None, "icon": "fruit"},
)

XP_EVENT_AWARDS: dict[str, int] = {
    "lookup": 5,
    "flashcard_review": 15,
    "lesson_complete": 30,
    "quiz_complete": 30,
    "dictation_complete": 20,
}

WEEKDAY_LABELS: tuple[str, ...] = ("T2", "T3", "T4", "T5", "T6", "T7", "CN")

_STRESS_SPACE_RE = re.compile(r"([ˈˌ])\s+")
_FTS_CLEAN_RE = re.compile(r"[^\w\s]", re.UNICODE)


def _compute_stage(total_xp: int) -> dict[str, Any]:
    xp = max(0, int(total_xp))
    active = XP_STAGES[0]
    for st in XP_STAGES:
        if xp >= st["min_xp"]:
            active = st
    return active


def _clean_ipa(raw: str | None) -> str | None:
    if not raw:
        return None
    cleaned = _STRESS_SPACE_RE.sub(r"\1", raw.strip())
    return cleaned or None


def _short_text(raw: str | None, max_len: int = 180) -> str | None:
    if not raw:
        return None
    text = " ".join(raw.strip().split())
    if len(text) <= max_len:
        return text
    return text[: max_len - 1].rstrip(" ,;:-") + "…"


# ===========================================================================
# 1. ORIGINAL CEFR GRAMMAR ROADMAP (6 LEVELS x 6 LESSONS = 36 LESSONS)
# ===========================================================================

GRAMMAR_LEVELS_DATA: list[dict[str, Any]] = [
    {
        "level": "A1",
        "title": "Nền tảng (Beginner)",
        "subtitle": "Cấu trúc câu cơ bản, thì hiện tại & giao tiếp hằng ngày",
        "description": "Xây dựng khung ngữ pháp vững chắc từ câu khẳng định, phủ định, câu hỏi với 'to be', thì Hiện tại đơn, Hiện tại tiếp diễn, mạo từ và giới từ cốt lõi.",
        "placement_quiz": [
            {
                "id": "pq-a1-1",
                "question": "My sister ___ a university student in Hanoi.",
                "options": ["am", "is", "are", "be"],
                "answer_index": 1,
                "explanation_vi": "Chủ ngữ số ít 'My sister' đi với động từ to be 'is'.",
            },
            {
                "id": "pq-a1-2",
                "question": "She ___ coffee every morning before work.",
                "options": ["drink", "drinks", "drinking", "is drink"],
                "answer_index": 1,
                "explanation_vi": "Thói quen lặp lại hằng ngày dùng Hiện tại đơn; ngôi thứ ba số ít 'She' thêm '-s' thành 'drinks'.",
            },
            {
                "id": "pq-a1-3",
                "question": "I need ___ umbrella because it is raining.",
                "options": ["a", "an", "the", "some"],
                "answer_index": 1,
                "explanation_vi": "'umbrella' bắt đầu bằng âm nguyên âm /ʌ/, vì vậy dùng mạo từ 'an'.",
            },
            {
                "id": "pq-a1-4",
                "question": "Listen! The children ___ in the garden right now.",
                "options": ["play", "plays", "are playing", "played"],
                "answer_index": 2,
                "explanation_vi": "Dấu hiệu 'Listen!' và 'right now' chỉ hành động đang diễn ra -> Hiện tại tiếp diễn 'are playing'.",
            },
            {
                "id": "pq-a1-5",
                "question": "Our English class starts ___ 8:30 AM ___ Monday.",
                "options": ["in / on", "at / on", "on / at", "at / in"],
                "answer_index": 1,
                "explanation_vi": "Dùng 'at' trước giờ cụ thể (at 8:30 AM) và 'on' trước thứ trong tuần (on Monday).",
            },
        ],
        "lessons": [
            {
                "id": "a1-01-present-simple",
                "order": 1,
                "level": "A1",
                "category": "Thì động từ",
                "title": "Động từ 'To Be' & Hiện tại đơn (Present Simple)",
                "summary": "Diễn tả sự thật hiển nhiên, nghề nghiệp, lịch trình cố định và thói quen hằng ngày.",
                "explanation_vi": (
                    "Thì Hiện tại đơn là nền tảng quan trọng nhất trong tiếng Anh. "
                    "Với động từ 'to be', chia theo chủ ngữ: I am, You/We/They are, He/She/It is. "
                    "Với động từ thường, giữ nguyên mẫu cho I/You/We/They và thêm -s/-es cho He/She/It. "
                    "Khi chuyển sang phủ định hoặc câu hỏi với động từ thường, mượn trợ động từ do/does và đưa động từ chính về nguyên mẫu."
                ),
                "formulas": [
                    "To be: S + am / is / are + N / Adj",
                    "Động từ thường (+): S + V(s/es) + O",
                    "Động từ thường (-): S + do / does + not + V-inf",
                    "Câu hỏi (?): Do / Does + S + V-inf?",
                ],
                "examples": [
                    {"en": "Water boils at 100 degrees Celsius.", "vi": "Nước sôi ở 100 độ C."},
                    {"en": "He teaches English at a local school.", "vi": "Anh ấy dạy tiếng Anh tại một trường địa phương."},
                    {"en": "They do not work on Sundays.", "vi": "Họ không làm việc vào các ngày Chủ nhật."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "She don't like spicy food.",
                        "right": "She doesn't like spicy food.",
                        "note_vi": "Ngôi thứ ba số ít (She/He/It) phải dùng trợ động từ 'does/doesn't', không dùng 'don't'.",
                    },
                    {
                        "wrong": "Does he lives in Da Nang?",
                        "right": "Does he live in Da Nang?",
                        "note_vi": "Sau 'Does', động từ chính luôn quay về dạng nguyên mẫu không thêm -s.",
                    },
                ],
                "quiz": [
                    {
                        "question": "My father ___ to the office by motorbike every day.",
                        "options": ["go", "goes", "going", "is go"],
                        "answer_index": 1,
                        "explanation_vi": "'My father' là ngôi thứ 3 số ít; động từ kết thúc bằng '-o' thêm '-es' -> 'goes'.",
                    },
                    {
                        "question": "___ your friends enjoy learning languages?",
                        "options": ["Does", "Are", "Do", "Is"],
                        "answer_index": 2,
                        "explanation_vi": "Chủ ngữ số nhiều 'your friends' + động từ thường 'enjoy' -> dùng trợ động từ 'Do'.",
                    },
                    {
                        "question": "This dictionary ___ very useful for beginners.",
                        "options": ["are", "am", "be", "is"],
                        "answer_index": 3,
                        "explanation_vi": "Trước tính từ 'useful' dùng động từ 'to be'; chủ ngữ số ít 'This dictionary' -> 'is'.",
                    },
                ],
            },
            {
                "id": "a1-02-nouns-articles",
                "order": 2,
                "level": "A1",
                "category": "Danh từ & Mạo từ",
                "title": "Danh từ đếm được, không đếm được & Mạo từ (a / an / the)",
                "summary": "Phân biệt danh từ số ít/số nhiều, danh từ không đếm được và cách chọn a, an, the chuẩn xác.",
                "explanation_vi": (
                    "Danh từ đếm được có dạng số ít và số nhiều (a book -> two books, a child -> children). "
                    "Danh từ không đếm được (water, information, advice, music) không đi với a/an và không thêm -s. "
                    "Dùng 'a' trước âm phụ âm (a university /juː/), dùng 'an' trước âm nguyên âm (an hour /aʊ/), "
                    "và dùng 'the' khi cả người nói lẫn người nghe đều biết rõ đối tượng cụ thể."
                ),
                "formulas": [
                    "a + danh từ đếm được số ít bắt đầu bằng ÂM phụ âm",
                    "an + danh từ đếm được số ít bắt đầu bằng ÂM nguyên âm (a, e, i, o, u)",
                    "the + danh từ đã xác định / duy nhất (the sun, the book I bought)",
                ],
                "examples": [
                    {"en": "She waited for an hour at the station.", "vi": "Cô ấy đã đợi một tiếng đồng hồ tại nhà ga."},
                    {"en": "Can you give me some advice about this job?", "vi": "Bạn có thể cho tôi vài lời khuyên về công việc này không?"},
                    {"en": "He is studying at a university in Ho Chi Minh City.", "vi": "Anh ấy đang học tại một trường đại học ở TP.HCM."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "I need an information about the schedule.",
                        "right": "I need some information about the schedule.",
                        "note_vi": "'information' là danh từ không đếm được, không dùng 'a/an' hay 'informations'.",
                    },
                    {
                        "wrong": "It is an useful tool.",
                        "right": "It is a useful tool.",
                        "note_vi": "'useful' đọc là /ˈjuːsfəl/ (bắt đầu bằng bán nguyên âm /j/), nên phải dùng 'a'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "He is ___ honest person whom everyone trusts.",
                        "options": ["a", "an", "the", "no article"],
                        "answer_index": 1,
                        "explanation_vi": "Chữ 'h' trong 'honest' là âm câm (/ˈɒnɪst/), bắt đầu bằng âm nguyên âm nên dùng 'an'.",
                    },
                    {
                        "question": "Please close ___ door behind you.",
                        "options": ["a", "an", "the", "any"],
                        "answer_index": 2,
                        "explanation_vi": "Cánh cửa ở ngay phía sau người nghe đã xác định rõ -> dùng 'the'.",
                    },
                    {
                        "question": "Which sentence is grammatically correct?",
                        "options": [
                            "She gave me two advices.",
                            "She gave me an advice.",
                            "She gave me some useful advice.",
                            "She gave me many advice.",
                        ],
                        "answer_index": 2,
                        "explanation_vi": "'advice' không đếm được nên đi với 'some', không thêm -s và không đi với 'an/many'.",
                    },
                ],
            },
            {
                "id": "a1-03-pronouns-possessives",
                "order": 3,
                "level": "A1",
                "category": "Đại từ & Sở hữu",
                "title": "Đại từ nhân xưng, Tính từ sở hữu & Sở hữu cách ('s)",
                "summary": "Tránh nhầm lẫn giữa chủ ngữ (I/he/they), tân ngữ (me/him/them), tính từ sở hữu (my/his) và đại từ sở hữu (mine/his).",
                "explanation_vi": (
                    "Đại từ chủ ngữ đứng trước động từ (I, you, we, they, he, she, it). "
                    "Đại từ tân ngữ đứng sau động từ hoặc giới từ (me, you, us, them, him, her, it). "
                    "Tính từ sở hữu luôn đi kèm danh từ phía sau (my book, their house), còn đại từ sở hữu đứng độc lập (mine, theirs). "
                    "Với sở hữu cách, thêm 's sau danh từ số ít (Lan's laptop) và thêm dấu nháy ' sau danh từ số nhiều tận cùng bằng -s (the students' books)."
                ),
                "formulas": [
                    "Chủ ngữ + V + Tân ngữ (She calls him every evening.)",
                    "Tính từ sở hữu + Danh từ (my / your / his / her / its / our / their + N)",
                    "Danh từ số ít + 's + N | Danh từ số nhiều (-s) + ' + N",
                ],
                "examples": [
                    {"en": "This notebook is mine, and that one is hers.", "vi": "Cuốn sổ này là của tôi, còn cuốn kia là của cô ấy."},
                    {"en": "Could you send us the meeting notes?", "vi": "Bạn có thể gửi cho chúng tôi ghi chú cuộc họp không?"},
                    {"en": "The teachers' lounge is on the second floor.", "vi": "Phòng nghỉ của các giáo viên nằm ở tầng hai."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "This is me friend from Hanoi.",
                        "right": "This is my friend from Hanoi.",
                        "note_vi": "Trước danh từ 'friend' cần tính từ sở hữu 'my', không dùng tân ngữ 'me'.",
                    },
                    {
                        "wrong": "The cat licked it's paw.",
                        "right": "The cat licked its paw.",
                        "note_vi": "'its' (không có dấu nháy) là tính từ sở hữu; 'it's' là viết tắt của 'it is' hoặc 'it has'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "My brother and ___ are studying English together.",
                        "options": ["me", "I", "my", "mine"],
                        "answer_index": 1,
                        "explanation_vi": "Đóng vai trò chủ ngữ của câu -> dùng đại từ chủ ngữ 'I'.",
                    },
                    {
                        "question": "That blue backpack isn't yours; it's ___.",
                        "options": ["my", "me", "mine", "I"],
                        "answer_index": 2,
                        "explanation_vi": "Đứng độc lập không có danh từ theo sau -> dùng đại từ sở hữu 'mine'.",
                    },
                    {
                        "question": "We visited my ___ house during the Lunar New Year.",
                        "options": ["grandparents", "grandparent's", "grandparents'", "grandparents's"],
                        "answer_index": 2,
                        "explanation_vi": "Ông bà (grandparents) là danh từ số nhiều tận cùng bằng -s -> thêm dấu nháy đơn ở cuối: grandparents'.",
                    },
                ],
            },
            {
                "id": "a1-04-present-continuous",
                "order": 4,
                "level": "A1",
                "category": "Thì động từ",
                "title": "Thì Hiện tại tiếp diễn (Present Continuous)",
                "summary": "Miêu tả hành động đang diễn ra tại thời điểm nói, sự việc tạm thời và kế hoạch đã sắp xếp gần.",
                "explanation_vi": (
                    "Thì Hiện tại tiếp diễn có cấu trúc am/is/are + V-ing. "
                    "Dùng cho hành động đang xảy ra ngay lúc nói (now, at the moment), xu hướng tạm thời quanh hiện tại (this week, these days), "
                    "hoặc lịch hẹn cá nhân đã ấn định trong tương lai gần. "
                    "Lưu ý: các động từ chỉ trạng thái (stative verbs) như know, believe, want, like, understand thường không chia tiếp diễn."
                ),
                "formulas": [
                    "(+) S + am / is / are + V-ing",
                    "(-) S + am / is / are + not + V-ing",
                    "(?) Am / Is / Are + S + V-ing?",
                ],
                "examples": [
                    {"en": "I am reviewing new flashcards right now.", "vi": "Ngay lúc này tôi đang ôn tập các thẻ từ vựng mới."},
                    {"en": "She is staying with her aunt this month.", "vi": "Tháng này cô ấy đang ở tạm nhà dì của mình."},
                    {"en": "We are meeting our tutor tomorrow afternoon.", "vi": "Chiều mai chúng tôi sẽ gặp gia sư (đã hẹn trước)."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "I am knowing the answer to this question.",
                        "right": "I know the answer to this question.",
                        "note_vi": "'know' là động từ trạng thái (stative verb), dùng Hiện tại đơn thay vì Hiện tại tiếp diễn.",
                    },
                    {
                        "wrong": "He working on his report now.",
                        "right": "He is working on his report now.",
                        "note_vi": "Không được bỏ quên trợ động từ 'am/is/are' trước V-ing.",
                    },
                ],
                "quiz": [
                    {
                        "question": "Please be quiet. The baby ___.",
                        "options": ["sleeps", "is sleeping", "sleeping", "are sleeping"],
                        "answer_index": 1,
                        "explanation_vi": "Hành động đang diễn ra ngay lúc nói với chủ ngữ số ít 'The baby' -> 'is sleeping'.",
                    },
                    {
                        "question": "Which verb is normally NOT used in the Present Continuous?",
                        "options": ["study", "write", "understand", "travel"],
                        "answer_index": 2,
                        "explanation_vi": "'understand' là động từ chỉ trạng thái nhận thức (stative verb), thường dùng thì đơn.",
                    },
                    {
                        "question": "What ___ you ___ this weekend?",
                        "options": ["do / doing", "are / doing", "is / doing", "are / do"],
                        "answer_index": 1,
                        "explanation_vi": "Câu hỏi kế hoạch sắp tới với chủ ngữ 'you' -> 'are you doing'.",
                    },
                ],
            },
            {
                "id": "a1-05-prepositions-time-place",
                "order": 5,
                "level": "A1",
                "category": "Giới từ",
                "title": "Giới từ chỉ thời gian & nơi chốn (in / on / at)",
                "summary": "Nắm quy tắc kim tự tháp ngược in -> on -> at từ khái quát đến cụ thể cho cả thời gian lẫn vị trí.",
                "explanation_vi": (
                    "Quy tắc dễ nhớ nhất cho in / on / at là từ RỘNG đến HẸP: "
                    "'in' dùng cho khoảng thời gian lớn (năm, tháng, mùa, buổi: in 2026, in May, in the morning) và không gian bao quanh (in Vietnam, in a room). "
                    "'on' dùng cho ngày cụ thể, thứ trong tuần (on Friday, on June 1st) và bề mặt (on the table, on the wall). "
                    "'at' dùng cho mốc giờ chính xác (at 7:00, at noon, at night) và điểm vị trí cụ thể (at the bus stop, at home)."
                ),
                "formulas": [
                    "IN: năm, tháng, mùa, buổi (trừ at night) | quốc gia, thành phố, bên trong vật",
                    "ON: thứ, ngày tháng cụ thể | bề mặt, tầng lầu, phương tiện lớn (on a bus)",
                    "AT: giờ chính xác, dịp lễ ngắn | địa điểm cụ thể (at school, at the door)",
                ],
                "examples": [
                    {"en": "My birthday is on October 15th.", "vi": "Sinh nhật tôi vào ngày 15 tháng 10."},
                    {"en": "I usually review vocabulary in the morning and at night.", "vi": "Tôi thường ôn từ vựng vào buổi sáng và ban đêm."},
                    {"en": "Let's meet at the entrance of the library.", "vi": "Hãy gặp nhau ở cổng vào thư viện nhé."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "I will see you in Monday morning.",
                        "right": "I will see you on Monday morning.",
                        "note_vi": "Dù có 'morning', nhưng gắn với thứ 'Monday' nên phải dùng 'on'.",
                    },
                    {
                        "wrong": "She arrived to the airport at 6 PM.",
                        "right": "She arrived at the airport at 6 PM.",
                        "note_vi": "Động từ 'arrive' đi với 'at' (địa điểm nhỏ) hoặc 'in' (thành phố/quốc gia), không dùng 'arrive to'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "We moved to this city ___ 2022.",
                        "options": ["at", "on", "in", "by"],
                        "answer_index": 2,
                        "explanation_vi": "Trước năm dùng giới từ 'in' (in 2022).",
                    },
                    {
                        "question": "There is a notebook ___ the desk.",
                        "options": ["at", "on", "in", "into"],
                        "answer_index": 1,
                        "explanation_vi": "Vật nằm trên bề mặt bàn -> dùng 'on the desk'.",
                    },
                    {
                        "question": "I prefer studying ___ night when the house is quiet.",
                        "options": ["in", "on", "at", "during"],
                        "answer_index": 2,
                        "explanation_vi": "Cụm cố định chỉ thời điểm ban đêm là 'at night'.",
                    },
                ],
            },
            {
                "id": "a1-06-can-there-is-questions",
                "order": 6,
                "level": "A1",
                "category": "Cấu trúc câu cơ bản",
                "title": "Động từ 'Can', 'There is/are' & Câu hỏi Wh-",
                "summary": "Diễn đạt khả năng, sự tồn tại của sự vật và đặt câu hỏi lấy thông tin với What, Where, When, Why, How.",
                "explanation_vi": (
                    "'Can' diễn tả khả năng hoặc sự cho phép; động từ sau 'can/cannot (can't)' luôn ở dạng nguyên mẫu không 'to' và không thêm -s. "
                    "'There is' dùng trước danh từ số ít hoặc không đếm được; 'There are' dùng trước danh từ số nhiều. "
                    "Câu hỏi Wh- tuân theo trật tự: Từ hỏi (Wh-) + trợ động từ (am/is/are/do/does/can) + Chủ ngữ + Động từ."
                ),
                "formulas": [
                    "Khả năng: S + can / can't + V-inf | Can + S + V-inf?",
                    "Sự tồn tại: There is + N(số ít/không đếm được) | There are + N(số nhiều)",
                    "Câu hỏi Wh-: Wh-word + Aux + S + V?",
                ],
                "examples": [
                    {"en": "There are forty-four IPA sounds in English.", "vi": "Có bốn mươi bốn âm IPA trong tiếng Anh."},
                    {"en": "She can speak Vietnamese and English fluently.", "vi": "Cô ấy có thể nói trôi chảy tiếng Việt và tiếng Anh."},
                    {"en": "How often do you practice pronunciation?", "vi": "Bạn luyện phát âm thường xuyên như thế nào?"},
                ],
                "common_mistakes": [
                    {
                        "wrong": "He cans play the guitar very well.",
                        "right": "He can play the guitar very well.",
                        "note_vi": "Động từ khuyết thiếu 'can' không bao giờ thêm -s ở ngôi thứ 3 số ít.",
                    },
                    {
                        "wrong": "Where you live?",
                        "right": "Where do you live?",
                        "note_vi": "Câu hỏi với động từ thường luôn cần trợ động từ 'do/does' trước chủ ngữ.",
                    },
                ],
                "quiz": [
                    {
                        "question": "___ a lot of free resources on this platform.",
                        "options": ["There is", "There are", "It has", "Have"],
                        "answer_index": 1,
                        "explanation_vi": "'resources' là danh từ đếm được số nhiều -> dùng 'There are'.",
                    },
                    {
                        "question": "___ you help me pronounce this word?",
                        "options": ["Can", "Do can", "Are", "Does"],
                        "answer_index": 0,
                        "explanation_vi": "Đưa 'Can' lên đầu câu để đặt câu hỏi đề nghị/khả năng.",
                    },
                    {
                        "question": "___ does the library open on Saturdays?",
                        "options": ["What time", "Who", "Which", "How many"],
                        "answer_index": 0,
                        "explanation_vi": "Hỏi giờ mở cửa dùng 'What time' hoặc 'When'.",
                    },
                ],
            },
        ],
    },
    {
        "level": "A2",
        "title": "Sơ cấp (Elementary)",
        "subtitle": "Quá khứ, tương lai, so sánh & Hiện tại hoàn thành cơ bản",
        "description": "Mở rộng khả năng kể lại sự kiện quá khứ, lên kế hoạch tương lai, so sánh đối tượng và diễn đạt lời khuyên, nghĩa vụ trong đời sống.",
        "placement_quiz": [
            {
                "id": "pq-a2-1",
                "question": "We ___ to Ha Long Bay last summer.",
                "options": ["go", "went", "gone", "have go"],
                "answer_index": 1,
                "explanation_vi": "Mốc thời gian đã kết thúc 'last summer' -> dùng Quá khứ đơn 'went'.",
            },
            {
                "id": "pq-a2-2",
                "question": "I was cooking dinner when the phone ___.",
                "options": ["ring", "was ringing", "rang", "rings"],
                "answer_index": 2,
                "explanation_vi": "Hành động ngắn xen vào (điện thoại reo) chia Quá khứ đơn 'rang'.",
            },
            {
                "id": "pq-a2-3",
                "question": "This lesson is much ___ than the previous one.",
                "options": ["clear", "clearer", "more clearer", "clearest"],
                "answer_index": 1,
                "explanation_vi": "So sánh hơn với tính từ ngắn 1 âm tiết 'clear' -> 'clearer' (không dùng 'more clearer').",
            },
            {
                "id": "pq-a2-4",
                "question": "Have you ___ visited a science museum?",
                "options": ["yet", "ever", "yesterday", "ago"],
                "answer_index": 1,
                "explanation_vi": "Hỏi về trải nghiệm trong đời ở Hiện tại hoàn thành dùng 'ever'.",
            },
            {
                "id": "pq-a2-5",
                "question": "You ___ wear a helmet when riding a motorbike; it's the law.",
                "options": ["might", "must", "couldn't", "would"],
                "answer_index": 1,
                "explanation_vi": "Quy định bắt buộc theo luật dùng 'must' hoặc 'have to'.",
            },
        ],
        "lessons": [
            {
                "id": "a2-01-past-simple",
                "order": 1,
                "level": "A2",
                "category": "Thì động từ",
                "title": "Thì Quá khứ đơn (Past Simple) & Động từ bất quy tắc",
                "summary": "Kể lại sự việc đã xảy ra và chấm dứt hoàn toàn tại một thời điểm xác định trong quá khứ.",
                "explanation_vi": (
                    "Thì Quá khứ đơn diễn tả hành động đã hoàn tất trong quá khứ, thường đi kèm mốc thời gian như yesterday, last week, two days ago, in 2020. "
                    "Động từ có quy tắc thêm -ed (worked, studied), còn động từ bất quy tắc dùng cột 2 (go -> went, buy -> bought, write -> wrote). "
                    "Trong câu phủ định và câu hỏi, dùng trợ động từ 'did' và trả động từ chính về nguyên mẫu."
                ),
                "formulas": [
                    "To be: S + was / were + ...",
                    "(+) S + V2 / V-ed + O",
                    "(-) S + did not (didn't) + V-inf",
                    "(?) Did + S + V-inf?",
                ],
                "examples": [
                    {"en": "She finished thirty flashcards yesterday evening.", "vi": "Tối qua cô ấy đã hoàn thành ba mươi thẻ từ vựng."},
                    {"en": "Did you buy that grammar handbook last week?", "vi": "Tuần trước bạn có mua cuốn cẩm nang ngữ pháp đó không?"},
                    {"en": "They weren't at home when I knocked.", "vi": "Họ không có ở nhà khi tôi gõ cửa."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "I didn't went to the seminar yesterday.",
                        "right": "I didn't go to the seminar yesterday.",
                        "note_vi": "Sau 'didn't', động từ luôn ở dạng nguyên mẫu 'go', không chia V2.",
                    },
                    {
                        "wrong": "Did she was tired after the exam?",
                        "right": "Was she tired after the exam?",
                        "note_vi": "Với 'was/were', đảo trực tiếp lên đầu câu, không mượn 'Did'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "He ___ his keys on the train two days ago.",
                        "options": ["lose", "losed", "lost", "has lost"],
                        "answer_index": 2,
                        "explanation_vi": "'two days ago' là mốc quá khứ xác định; quá khứ bất quy tắc của 'lose' là 'lost'.",
                    },
                    {
                        "question": "Why ___ you leave the meeting early?",
                        "options": ["did", "were", "do", "was"],
                        "answer_index": 0,
                        "explanation_vi": "Động từ thường 'leave' ở quá khứ cần trợ động từ 'did'.",
                    },
                    {
                        "question": "My grandparents ___ teachers in the 1990s.",
                        "options": ["was", "were", "did", "are"],
                        "answer_index": 1,
                        "explanation_vi": "Chủ ngữ số nhiều 'My grandparents' + danh từ nghề nghiệp trong quá khứ -> 'were'.",
                    },
                ],
            },
            {
                "id": "a2-02-past-continuous",
                "order": 2,
                "level": "A2",
                "category": "Thì động từ",
                "title": "Thì Quá khứ tiếp diễn (Past Continuous) với When / While",
                "summary": "Diễn tả hành động đang diễn ra tại một thời điểm cụ thể trong quá khứ hoặc làm nền cho hành động khác xen vào.",
                "explanation_vi": (
                    "Quá khứ tiếp diễn (was/were + V-ing) mô tả bối cảnh đang tiếp diễn tại một mốc giờ trong quá khứ (at 8 PM yesterday). "
                    "Khi kết hợp hai hành động: hành động đang kéo dài chia Quá khứ tiếp diễn (thường sau 'while'), "
                    "còn hành động bất ngờ xen vào chia Quá khứ đơn (thường sau 'when'). "
                    "Nếu hai hành động song song cùng diễn ra lâu trong quá khứ, cả hai đều dùng Quá khứ tiếp diễn."
                ),
                "formulas": [
                    "S + was / were + V-ing",
                    "While + S + was/were + V-ing, S + V2/ed",
                    "S + was/were + V-ing + when + S + V2/ed",
                ],
                "examples": [
                    {"en": "I was reading an article when the lights went out.", "vi": "Tôi đang đọc một bài báo thì đèn tắt."},
                    {"en": "While Linh was taking notes, Nam was recording the lecture.", "vi": "Trong lúc Linh ghi chép thì Nam đang ghi âm bài giảng."},
                    {"en": "At 9 PM last night, they were practicing speaking.", "vi": "Lúc 9 giờ tối qua, họ đang luyện nói."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "While I walked to school, I saw an old friend.",
                        "right": "While I was walking to school, I saw an old friend.",
                        "note_vi": "Hành động đang làm nền (đi bộ đến trường) cần chia Quá khứ tiếp diễn 'was walking'.",
                    },
                    {
                        "wrong": "They was discussing the project at noon.",
                        "right": "They were discussing the project at noon.",
                        "note_vi": "Chủ ngữ 'They/We/You' đi với 'were', không đi với 'was'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "At 7:30 last night, I ___ dinner with my family.",
                        "options": ["had", "was having", "have", "were having"],
                        "answer_index": 1,
                        "explanation_vi": "Mốc giờ cụ thể trong quá khứ 'At 7:30 last night' -> Quá khứ tiếp diễn 'was having'.",
                    },
                    {
                        "question": "She dropped her phone while she ___ for the bus.",
                        "options": ["ran", "runs", "was running", "is running"],
                        "answer_index": 2,
                        "explanation_vi": "Hành động đang diễn ra sau 'while' chia Quá khứ tiếp diễn 'was running'.",
                    },
                    {
                        "question": "What ___ you ___ when I called you?",
                        "options": ["did / doing", "were / doing", "was / doing", "are / doing"],
                        "answer_index": 1,
                        "explanation_vi": "Câu hỏi với 'you' ở Quá khứ tiếp diễn -> 'were you doing'.",
                    },
                ],
            },
            {
                "id": "a2-03-future-will-going-to",
                "order": 3,
                "level": "A2",
                "category": "Thì động từ",
                "title": "Tương lai đơn (Will) & Tương lai gần (Be going to)",
                "summary": "Phân biệt rõ quyết định tức thì, lời hứa (will) với kế hoạch đã dự định trước và dự đoán có bằng chứng (be going to).",
                "explanation_vi": (
                    "Dùng 'will + V-inf' cho quyết định nảy ra ngay lúc nói, lời hứa, đề nghị giúp đỡ, hoặc dự đoán theo cảm tính (I think it will rain). "
                    "Dùng 'am/is/are going to + V-inf' cho kế hoạch, ý định đã có từ trước lúc nói, "
                    "hoặc dự đoán dựa trên dấu hiệu rõ ràng ngay trước mắt (Look at those dark clouds! It's going to rain!)."
                ),
                "formulas": [
                    "Will: S + will / won't + V-inf (quyết định tức thì, lời hứa, dự đoán cảm tính)",
                    "Be going to: S + am/is/are + going to + V-inf (kế hoạch sẵn có, bằng chứng hiện tại)",
                ],
                "examples": [
                    {"en": "Don't worry, I'll send you the vocabulary list right now.", "vi": "Đừng lo, tôi sẽ gửi danh sách từ vựng cho bạn ngay bây giờ."},
                    {"en": "We are going to take the IELTS test next spring.", "vi": "Chúng tôi dự định thi IELTS vào mùa xuân tới."},
                    {"en": "Look at the traffic! We're going to be late.", "vi": "Nhìn dòng xe cộ kìa! Chúng ta sắp trễ mất rồi."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "She will to call you tomorrow.",
                        "right": "She will call you tomorrow.",
                        "note_vi": "Sau 'will' là động từ nguyên mẫu không 'to'.",
                    },
                    {
                        "wrong": "Look at those black clouds! It will raining.",
                        "right": "Look at those black clouds! It is going to rain.",
                        "note_vi": "Dự đoán có dấu hiệu rõ ràng trước mắt ưu tiên 'is going to + V-inf'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "Oh, the bag looks heavy! I ___ carry it for you.",
                        "options": ["am going to", "will", "going to", "am carry"],
                        "answer_index": 1,
                        "explanation_vi": "Lời đề nghị giúp đỡ tức thì ngay lúc nói -> dùng 'will'.",
                    },
                    {
                        "question": "Look at how fast he's driving! He ___ crash!",
                        "options": ["is going to", "will to", "goes to", "crashes"],
                        "answer_index": 0,
                        "explanation_vi": "Dự đoán dựa trên bằng chứng trực quan ngay trước mắt -> 'is going to'.",
                    },
                    {
                        "question": "I have already saved enough money. I ___ buy a new laptop next month.",
                        "options": ["am going to", "will be", "going to", "buy"],
                        "answer_index": 0,
                        "explanation_vi": "Kế hoạch đã chuẩn bị từ trước (đã tiết kiệm tiền) -> 'am going to'.",
                    },
                ],
            },
            {
                "id": "a2-04-comparatives-superlatives",
                "order": 4,
                "level": "A2",
                "category": "Tính từ & Trạng từ",
                "title": "So sánh hơn, So sánh nhất & So sánh bằng (as...as)",
                "summary": "Biến đổi đúng tính từ ngắn, tính từ dài và các dạng bất quy tắc (good -> better -> the best).",
                "explanation_vi": (
                    "Tính từ ngắn (1 âm tiết hoặc 2 âm tiết tận cùng -y như easy, happy) thêm -er (so sánh hơn) và the ...-est (so sánh nhất). "
                    "Tính từ dài (từ 2 âm tiết trở lên như useful, expensive) dùng more ... than và the most .... "
                    "Một số tính từ bất quy tắc cần nhớ kỹ: good -> better -> the best; bad -> worse -> the worst; far -> farther/further -> the farthest/furthest. "
                    "So sánh bằng dùng: as + adj/adv + as (phủ định: not as/so + adj + as)."
                ),
                "formulas": [
                    "So sánh hơn: Adj-er / more + Adj + than",
                    "So sánh nhất: the + Adj-est / the most + Adj (+ in/of ...)",
                    "So sánh bằng: (not) as + Adj / Adv + as",
                ],
                "examples": [
                    {"en": "Spaced repetition is more effective than cramming.", "vi": "Lặp lại ngắt quãng hiệu quả hơn việc học nhồi nhét."},
                    {"en": "This is the clearest explanation in the whole book.", "vi": "Đây là lời giải thích rõ ràng nhất trong cả cuốn sách."},
                    {"en": "Pronunciation is just as important as grammar.", "vi": "Phát âm quan trọng không kém gì ngữ pháp."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "English is more easier than I thought.",
                        "right": "English is much easier than I thought.",
                        "note_vi": "Không dùng đồng thời 'more' và đuôi '-er'. Để nhấn mạnh mức độ, dùng 'much' hoặc 'a lot'.",
                    },
                    {
                        "wrong": "She is the most tall student in the class.",
                        "right": "She is the tallest student in the class.",
                        "note_vi": "'tall' là tính từ 1 âm tiết nên phải dùng 'the tallest'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "Today's weather is ___ than yesterday's.",
                        "options": ["badder", "more bad", "worse", "worst"],
                        "answer_index": 2,
                        "explanation_vi": "So sánh hơn bất quy tắc của 'bad' là 'worse'.",
                    },
                    {
                        "question": "Mount Fansipan is ___ peak in Indochina.",
                        "options": ["higher", "the highest", "most high", "the most high"],
                        "answer_index": 1,
                        "explanation_vi": "So sánh nhất của tính từ 1 âm tiết 'high' là 'the highest'.",
                    },
                    {
                        "question": "This exercise isn't ___ difficult ___ the previous one.",
                        "options": ["more / as", "as / than", "as / as", "so / than"],
                        "answer_index": 2,
                        "explanation_vi": "Cấu trúc so sánh không bằng: 'not as + adj + as'.",
                    },
                ],
            },
            {
                "id": "a2-05-present-perfect-intro",
                "order": 5,
                "level": "A2",
                "category": "Thì động từ",
                "title": "Thì Hiện tại hoàn thành (Present Perfect cơ bản)",
                "summary": "Nói về trải nghiệm trong đời, hành động vừa mới xong và sự việc kéo dài từ quá khứ tới hiện tại.",
                "explanation_vi": (
                    "Hiện tại hoàn thành có cấu trúc have/has + V3/ed (quá khứ phân từ). "
                    "Dùng để nói về trải nghiệm không rõ thời điểm (ever, never), hành động vừa xảy ra (just, already, yet), "
                    "hoặc trạng thái bắt đầu trong quá khứ và còn tiếp tục tới nay với 'for + khoảng thời gian' và 'since + mốc thời gian'."
                ),
                "formulas": [
                    "(+) S + have / has + V3/ed",
                    "(-) S + haven't / hasn't + V3/ed (+ yet)",
                    "for + khoảng thời gian (for 3 years) | since + mốc thời gian (since 2023)",
                ],
                "examples": [
                    {"en": "I have learned over 500 new words since January.", "vi": "Tôi đã học hơn 500 từ mới kể từ tháng Giêng."},
                    {"en": "She has just completed her first A2 quiz.", "vi": "Cô ấy vừa hoàn thành bài kiểm tra A2 đầu tiên."},
                    {"en": "Have you finished your homework yet?", "vi": "Bạn đã làm xong bài tập về nhà chưa?"},
                ],
                "common_mistakes": [
                    {
                        "wrong": "I have lived in Hanoi since five years.",
                        "right": "I have lived in Hanoi for five years.",
                        "note_vi": "'five years' là khoảng thời gian -> dùng 'for'; 'since' chỉ đi với mốc thời gian cụ thể.",
                    },
                    {
                        "wrong": "She has went to the library.",
                        "right": "She has gone to the library.",
                        "note_vi": "Sau 'have/has' phải dùng cột 3 (V3 = gone), không dùng cột 2 (V2 = went).",
                    },
                ],
                "quiz": [
                    {
                        "question": "We have known each other ___ high school.",
                        "options": ["for", "since", "during", "from"],
                        "answer_index": 1,
                        "explanation_vi": "'high school' là mốc bắt đầu trong quá khứ -> dùng 'since'.",
                    },
                    {
                        "question": "He hasn't replied to my email ___.",
                        "options": ["already", "just", "yet", "ever"],
                        "answer_index": 2,
                        "explanation_vi": "'yet' đặt ở cuối câu phủ định và câu hỏi ở Hiện tại hoàn thành.",
                    },
                    {
                        "question": "Have you ever ___ a novel in English?",
                        "options": ["read", "reading", "reads", "to read"],
                        "answer_index": 0,
                        "explanation_vi": "Cột 3 của 'read' vẫn viết là 'read' (đọc là /red/).",
                    },
                ],
            },
            {
                "id": "a2-06-modals-obligation",
                "order": 6,
                "level": "A2",
                "category": "Khuyết thiếu & Lượng từ",
                "title": "Must, Have to, Should & Lượng từ (some / any / much / many)",
                "summary": "Diễn đạt lời khuyên, nghĩa vụ, sự cấm đoán và chọn lượng từ chuẩn cho danh từ đếm được/không đếm được.",
                "explanation_vi": (
                    "'Should / shouldn't' dùng để đưa ra lời khuyên. 'Must' và 'have to' đều diễn tả nghĩa vụ, "
                    "nhưng dạng phủ định khác hoàn toàn: 'mustn't' nghĩa là CẤM không được làm, còn 'don't have to' nghĩa là KHÔNG CẦN THIẾT phải làm. "
                    "Về lượng từ: 'many / a few' đi với danh từ đếm được số nhiều; 'much / a little' đi với danh từ không đếm được; "
                    "'some' dùng trong câu khẳng định & lời mời, 'any' dùng trong câu phủ định & câu hỏi."
                ),
                "formulas": [
                    "Lời khuyên: S + should / shouldn't + V-inf",
                    "Cấm đoán: S + mustn't + V-inf ≠ Không bắt buộc: S + don't/doesn't have to + V-inf",
                    "Đếm được số nhiều: many, a few | Không đếm được: much, a little | Cả hai: a lot of, some, any",
                ],
                "examples": [
                    {"en": "You don't have to pay anything; all lessons are free.", "vi": "Bạn không cần phải trả phí gì cả; mọi bài học đều miễn phí."},
                    {"en": "Candidates mustn't bring mobile phones into the exam room.", "vi": "Thí sinh không được phép mang điện thoại vào phòng thi."},
                    {"en": "How much time do you spend reading each day?", "vi": "Bạn dành bao nhiêu thời gian đọc sách mỗi ngày?"},
                ],
                "common_mistakes": [
                    {
                        "wrong": "Tomorrow is Sunday, so I mustn't wake up early.",
                        "right": "Tomorrow is Sunday, so I don't have to wake up early.",
                        "note_vi": "Không bắt buộc dậy sớm là 'don't have to', còn 'mustn't' mang nghĩa bị cấm.",
                    },
                    {
                        "wrong": "How many money do we need?",
                        "right": "How much money do we need?",
                        "note_vi": "'money' là danh từ không đếm được -> phải dùng 'How much'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "You ___ study every single day for hours, just 15 minutes consistently helps a lot.",
                        "options": ["mustn't", "don't have to", "shouldn't to", "can't"],
                        "answer_index": 1,
                        "explanation_vi": "Mang nghĩa 'không nhất thiết phải' -> dùng 'don't have to'.",
                    },
                    {
                        "question": "There isn't ___ sugar left in the jar.",
                        "options": ["many", "a few", "much", "some"],
                        "answer_index": 2,
                        "explanation_vi": "'sugar' không đếm được trong câu phủ định -> dùng 'much' (hoặc 'any').",
                    },
                    {
                        "question": "Would you like ___ tea while we review?",
                        "options": ["any", "many", "some", "a few"],
                        "answer_index": 2,
                        "explanation_vi": "Trong câu lời mời lịch sự 'Would you like...?', ta dùng 'some'.",
                    },
                ],
            },
        ],
    },
    {
        "level": "B1",
        "title": "Trung cấp (Intermediate)",
        "subtitle": "Câu điều kiện, câu bị động, mệnh đề quan hệ & câu tường thuật",
        "description": "Chuyển từ câu đơn sang câu ghép và câu phức tự nhiên: phân biệt tinh tế các thì hoàn thành, sử dụng bị động, câu điều kiện và danh động từ/động từ nguyên mẫu.",
        "placement_quiz": [
            {
                "id": "pq-b1-1",
                "question": "I ___ for two hours, and I still have three chapters left.",
                "options": ["studied", "have been studying", "am study", "was study"],
                "answer_index": 1,
                "explanation_vi": "Nhấn mạnh quá trình kéo dài liên tục từ quá khứ tới hiện tại -> Hiện tại hoàn thành tiếp diễn.",
            },
            {
                "id": "pq-b1-2",
                "question": "If I ___ more free time, I would learn a third language.",
                "options": ["have", "had", "will have", "would have"],
                "answer_index": 1,
                "explanation_vi": "Câu điều kiện loại 2 (giả định trái hiện tại): If + S + V2/ed, S + would + V-inf.",
            },
            {
                "id": "pq-b1-3",
                "question": "This bridge ___ in 1902 and is still used today.",
                "options": ["built", "was building", "was built", "has built"],
                "answer_index": 2,
                "explanation_vi": "Bị động quá khứ đơn (có mốc 'in 1902'): was/were + V3/ed -> 'was built'.",
            },
            {
                "id": "pq-b1-4",
                "question": "The author ___ book won the award is giving a talk tonight.",
                "options": ["who", "which", "whose", "whom"],
                "answer_index": 2,
                "explanation_vi": "Chỉ quan hệ sở hữu ('cuốn sách của tác giả đó') -> đại từ quan hệ 'whose'.",
            },
            {
                "id": "pq-b1-5",
                "question": "She suggested ___ a study group before the final exam.",
                "options": ["to form", "forming", "form", "formed"],
                "answer_index": 1,
                "explanation_vi": "Động từ 'suggest' luôn đi với V-ing (suggest + V-ing).",
            },
        ],
        "lessons": [
            {
                "id": "b1-01-present-perfect-vs-past",
                "order": 1,
                "level": "B1",
                "category": "Thì động từ",
                "title": "Hiện tại hoàn thành, HTHT Tiếp diễn & Quá khứ đơn",
                "summary": "Phân biệt chuẩn xác giữa kết quả (HTHT), quá trình liên tục (HTHT Tiếp diễn) và mốc thời gian đã khép lại (Quá khứ đơn).",
                "explanation_vi": (
                    "Dùng Quá khứ đơn khi có mốc thời gian đã kết thúc (yesterday, last year, in 2019, when I was a child). "
                    "Dùng Hiện tại hoàn thành (have/has + V3) để nhấn mạnh KẾT QUẢ hoặc số lần đạt được tính đến nay (I have read 3 books). "
                    "Dùng Hiện tại hoàn thành tiếp diễn (have/has + been + V-ing) để nhấn mạnh THỜI LƯỢNG và tính liên tục của hành động (I have been reading for 2 hours)."
                ),
                "formulas": [
                    "Quá khứ đơn: S + V2/ed (+ mốc thời gian đã kết thúc)",
                    "HTHT (kết quả/số lượng): S + have/has + V3/ed",
                    "HTHT Tiếp diễn (quá trình/thời lượng): S + have/has + been + V-ing",
                ],
                "examples": [
                    {"en": "I started learning English in 2018.", "vi": "Tôi bắt đầu học tiếng Anh vào năm 2018."},
                    {"en": "She has written five essays this semester.", "vi": "Học kỳ này cô ấy đã viết năm bài luận (nhấn kết quả)."},
                    {"en": "They have been practicing pronunciation all morning.", "vi": "Họ đã luyện phát âm suốt cả buổi sáng nay (nhấn quá trình)."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "I have graduated from university in 2021.",
                        "right": "I graduated from university in 2021.",
                        "note_vi": "Có mốc thời gian xác định trong quá khứ ('in 2021') thì không dùng Hiện tại hoàn thành.",
                    },
                    {
                        "wrong": "I have been knowing her since college.",
                        "right": "I have known her since college.",
                        "note_vi": "'know' là động từ trạng thái -> dùng Hiện tại hoàn thành đơn thay vì tiếp diễn.",
                    },
                ],
                "quiz": [
                    {
                        "question": "My hands are covered in paint because I ___ the bedroom.",
                        "options": ["painted", "have been painting", "paint", "was painted"],
                        "answer_index": 1,
                        "explanation_vi": "Hành động vừa kéo dài và để lại dấu hiệu rõ ở hiện tại -> 'have been painting'.",
                    },
                    {
                        "question": "How many cups of coffee ___ you ___ today?",
                        "options": ["have / been drinking", "did / drink", "have / drunk", "are / drinking"],
                        "answer_index": 2,
                        "explanation_vi": "Hỏi số lượng/kết quả trong khoảng thời gian chưa kết thúc ('today') -> 'have you drunk'.",
                    },
                    {
                        "question": "Shakespeare ___ over thirty plays during his lifetime.",
                        "options": ["has written", "wrote", "has been writing", "writes"],
                        "answer_index": 1,
                        "explanation_vi": "Nhân vật đã mất và sự việc hoàn toàn chấm dứt trong quá khứ -> Quá khứ đơn 'wrote'.",
                    },
                ],
            },
            {
                "id": "b1-02-conditionals-0-1-2",
                "order": 2,
                "level": "B1",
                "category": "Câu điều kiện",
                "title": "Câu điều kiện loại 0, 1 và 2 (Zero, First & Second Conditionals)",
                "summary": "Diễn đạt quy luật tự nhiên (loại 0), khả năng có thật ở tương lai (loại 1) và giả định trái hiện tại (loại 2).",
                "explanation_vi": (
                    "Loại 0 dùng cho sự thật hiển nhiên, quy luật khoa học: cả hai vế đều chia Hiện tại đơn. "
                    "Loại 1 dùng cho tình huống có thể xảy ra ở hiện tại/tương lai: If + Hiện tại đơn, S + will/can/may + V-inf. "
                    "Loại 2 dùng cho giả định không có thật hoặc khó xảy ra ở hiện tại: If + Quá khứ đơn (dùng 'were' cho mọi ngôi trong văn phong chuẩn), S + would/could + V-inf."
                ),
                "formulas": [
                    "Loại 0 (sự thật): If + S + V(s/es), S + V(s/es)",
                    "Loại 1 (có thật): If + S + V(s/es), S + will / can / may + V-inf",
                    "Loại 2 (giả định hiện tại): If + S + V2/ed (were), S + would / could + V-inf",
                ],
                "examples": [
                    {"en": "If you heat ice, it melts.", "vi": "Nếu bạn đun nóng đá, nó sẽ tan chảy."},
                    {"en": "If you review ten words daily, you will notice rapid progress.", "vi": "Nếu bạn ôn mười từ mỗi ngày, bạn sẽ thấy tiến bộ nhanh chóng."},
                    {"en": "If I were you, I would read the examples aloud.", "vi": "Nếu tôi là bạn, tôi sẽ đọc to các câu ví dụ."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "If it will rain tomorrow, we will cancel the picnic.",
                        "right": "If it rains tomorrow, we will cancel the picnic.",
                        "note_vi": "Mệnh đề 'If' loại 1 chia Hiện tại đơn, không dùng 'will' ngay sau 'If'.",
                    },
                    {
                        "wrong": "If she would have a car, she would drive to work.",
                        "right": "If she had a car, she would drive to work.",
                        "note_vi": "Mệnh đề 'If' loại 2 chia Quá khứ đơn ('had'), chỉ dùng 'would' ở mệnh đề chính.",
                    },
                ],
                "quiz": [
                    {
                        "question": "Unless you ___ now, you will miss the last train.",
                        "options": ["leave", "will leave", "left", "don't leave"],
                        "answer_index": 0,
                        "explanation_vi": "'Unless' = 'If ... not' đi với động từ khẳng định ở Hiện tại đơn -> 'leave'.",
                    },
                    {
                        "question": "What would you do if you ___ a scholarship abroad?",
                        "options": ["win", "won", "will win", "have won"],
                        "answer_index": 1,
                        "explanation_vi": "Mệnh đề chính dùng 'would do' (loại 2) -> mệnh đề 'if' dùng Quá khứ đơn 'won'.",
                    },
                    {
                        "question": "If plants don't get enough sunlight, they ___.",
                        "options": ["die", "would die", "died", "are dying"],
                        "answer_index": 0,
                        "explanation_vi": "Quy luật sinh học luôn đúng -> Câu điều kiện loại 0 (Hiện tại đơn 'die').",
                    },
                ],
            },
            {
                "id": "b1-03-passive-voice",
                "order": 3,
                "level": "B1",
                "category": "Câu bị động",
                "title": "Câu bị động (Passive Voice) ở các thì thông dụng",
                "summary": "Nhấn mạnh đối tượng chịu tác động hoặc kết quả hành động trong văn phong báo chí, khoa học và học thuật.",
                "explanation_vi": (
                    "Cấu trúc cốt lõi của mọi dạng bị động là: be (chia theo thì) + V3/ed (quá khứ phân từ). "
                    "Tân ngữ của câu chủ động trở thành chủ ngữ của câu bị động. "
                    "Chỉ thêm 'by + tác nhân' khi tác nhân mang thông tin quan trọng; bỏ 'by people / by someone' để câu gọn và tự nhiên."
                ),
                "formulas": [
                    "Hiện tại đơn: S + am / is / are + V3/ed",
                    "Quá khứ đơn: S + was / were + V3/ed",
                    "Hiện tại hoàn thành: S + have / has + been + V3/ed",
                    "Động từ khuyết thiếu: S + modal (can/must/should/will) + be + V3/ed",
                ],
                "examples": [
                    {"en": "Open-source dictionaries are updated regularly by contributors.", "vi": "Các từ điển mã nguồn mở được cập nhật thường xuyên bởi cộng đồng đóng góp."},
                    {"en": "All test papers have already been graded.", "vi": "Tất cả bài kiểm tra đã được chấm điểm xong."},
                    {"en": "This form must be submitted before Friday.", "vi": "Biểu mẫu này phải được nộp trước thứ Sáu."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "The accident was happened last night.",
                        "right": "The accident happened last night.",
                        "note_vi": "Nội động từ như 'happen, occur, arrive, sleep' không có tân ngữ nên không bao giờ chia bị động.",
                    },
                    {
                        "wrong": "The report must complete by noon.",
                        "right": "The report must be completed by noon.",
                        "note_vi": "Chủ ngữ 'The report' là vật chịu tác động -> cần bị động với khuyết thiếu 'must be completed'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "English ___ as an official language in over 50 countries.",
                        "options": ["speaks", "is spoken", "is speaking", "spoke"],
                        "answer_index": 1,
                        "explanation_vi": "Tiếng Anh được nói (bị động Hiện tại đơn) -> 'is spoken'.",
                    },
                    {
                        "question": "The new library ___ right now, so it is closed to visitors.",
                        "options": ["is renovating", "renovates", "is being renovated", "was renovated"],
                        "answer_index": 2,
                        "explanation_vi": "Bị động Hiện tại tiếp diễn ('right now'): is/are + being + V3/ed -> 'is being renovated'.",
                    },
                    {
                        "question": "These vocabulary cards can ___ offline anytime.",
                        "options": ["review", "be reviewed", "reviewed", "being reviewed"],
                        "answer_index": 1,
                        "explanation_vi": "Bị động sau 'can': can + be + V3/ed -> 'be reviewed'.",
                    },
                ],
            },
            {
                "id": "b1-04-relative-clauses",
                "order": 4,
                "level": "B1",
                "category": "Mệnh đề & Câu phức",
                "title": "Mệnh đề quan hệ xác định & không xác định",
                "summary": "Kết nối câu mạch lạc bằng who, whom, which, that, whose, where, when và nắm quy tắc dấu phẩy.",
                "explanation_vi": (
                    "Mệnh đề quan hệ xác định (Defining) cung cấp thông tin thiết yếu để nhận diện danh từ, không dùng dấu phẩy và có thể dùng 'that' thay cho who/which. "
                    "Mệnh đề quan hệ không xác định (Non-defining) chỉ bổ sung thông tin phụ cho danh từ đã rõ (tên riêng, my father, this city), "
                    "BẮT BUỘC ngăn cách bằng dấu phẩy và KHÔNG BAO GIỜ dùng 'that' sau dấu phẩy."
                ),
                "formulas": [
                    "Người: who / that (chủ ngữ), whom / who / that (tân ngữ) | Vật: which / that",
                    "Sở hữu: whose + N | Nơi chốn: where (= in/at which) | Thời gian: when (= on/in which)",
                    "Không xác định: Danh từ riêng, who/which ..., + V (CẤM dùng 'that' sau dấu phẩy)",
                ],
                "examples": [
                    {"en": "The dictionary that I use every day works offline.", "vi": "Cuốn từ điển mà tôi dùng mỗi ngày hoạt động ngoại tuyến."},
                    {"en": "Hanoi, which is the capital of Vietnam, has a rich history.", "vi": "Hà Nội, thủ đô của Việt Nam, có bề dày lịch sử phong phú."},
                    {"en": "This is the cafe where we first practiced English.", "vi": "Đây là quán cà phê nơi chúng tôi lần đầu luyện tiếng Anh."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "My teacher, that lives in Hue, speaks four languages.",
                        "right": "My teacher, who lives in Hue, speaks four languages.",
                        "note_vi": "Không dùng 'that' trong mệnh đề quan hệ không xác định có dấu phẩy.",
                    },
                    {
                        "wrong": "The city where I visited last year was unforgettable.",
                        "right": "The city which/that I visited last year was unforgettable.",
                        "note_vi": "'visit' cần tân ngữ trực tiếp (visit a city), không có giới từ 'in', nên dùng 'which/that' chứ không dùng 'where'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "Da Lat, ___ is famous for its cool climate, attracts many tourists.",
                        "options": ["that", "which", "where", "who"],
                        "answer_index": 1,
                        "explanation_vi": "Sau dấu phẩy (mệnh đề không xác định) chỉ sự vật làm chủ ngữ -> bắt buộc dùng 'which'.",
                    },
                    {
                        "question": "That's the student ___ essay was published in the school journal.",
                        "options": ["who", "whom", "whose", "which"],
                        "answer_index": 2,
                        "explanation_vi": "Chỉ sự sở hữu 'whose essay' (bài luận của sinh viên đó).",
                    },
                    {
                        "question": "The hotel ___ we stayed during the conference was very quiet.",
                        "options": ["which", "where", "who", "what"],
                        "answer_index": 1,
                        "explanation_vi": "'stayed' không có giới từ 'at/in' đi kèm nên cần trạng từ quan hệ 'where' (= at which).",
                    },
                ],
            },
            {
                "id": "b1-05-reported-speech",
                "order": 5,
                "level": "B1",
                "category": "Câu tường thuật",
                "title": "Câu tường thuật (Reported Speech)",
                "summary": "Thuật lại lời nói, câu hỏi và yêu cầu của người khác bằng quy tắc lùi thì và đổi đại từ, trạng từ.",
                "explanation_vi": (
                    "Khi động từ tường thuật ở quá khứ (said, told, asked), ta thường lùi thì động từ một bậc: "
                    "Hiện tại đơn -> Quá khứ đơn; Hiện tại tiếp diễn -> Quá khứ tiếp diễn; Quá khứ đơn / HTHT -> Quá khứ hoàn thành; will -> would; can -> could. "
                    "Đồng thời đổi đại từ nhân xưng và trạng từ thời gian (now -> then, today -> that day, tomorrow -> the next day). "
                    "Với câu hỏi tường thuật, giữ trật tự câu trần thuật (S + V), không đảo trợ động từ lên trước chủ ngữ."
                ),
                "formulas": [
                    "Trần thuật: S + said (that) / told + O + (that) + S + V (lùi thì)",
                    "Câu hỏi Yes/No: S + asked (+ O) + if / whether + S + V",
                    "Câu hỏi Wh-: S + asked (+ O) + Wh-word + S + V",
                    "Mệnh lệnh/Yêu cầu: S + told / asked + O + (not) to + V-inf",
                ],
                "examples": [
                    {"en": "She said that she was preparing for the B2 exam.", "vi": "Cô ấy nói rằng cô ấy đang chuẩn bị cho kỳ thi B2."},
                    {"en": "He asked me if I had finished the vocabulary deck.", "vi": "Anh ấy hỏi tôi liệu tôi đã hoàn thành bộ thẻ từ vựng chưa."},
                    {"en": "The coach advised us to listen to native audio daily.", "vi": "Huấn luyện viên khuyên chúng tôi nghe âm thanh bản xứ hằng ngày."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "She asked me where did I live.",
                        "right": "She asked me where I lived.",
                        "note_vi": "Câu hỏi tường thuật dùng trật tự chủ ngữ + động từ ('where I lived'), không dùng trợ động từ 'did'.",
                    },
                    {
                        "wrong": "He said me that he was busy.",
                        "right": "He told me that he was busy.",
                        "note_vi": "'tell' đi trực tiếp với tân ngữ (told me); 'say' dùng 'said to me' hoặc 'said that'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "\"I will call you tomorrow,\" Mai said. -> Mai said she ___ me the next day.",
                        "options": ["will call", "would call", "called", "calls"],
                        "answer_index": 1,
                        "explanation_vi": "Lùi thì từ 'will' sang 'would' -> 'would call'.",
                    },
                    {
                        "question": "The librarian asked us ___ quietly in the reading hall.",
                        "options": ["speaking", "speak", "to speak", "spoke"],
                        "answer_index": 2,
                        "explanation_vi": "Cấu trúc yêu cầu tường thuật: ask + O + to-V -> 'to speak'.",
                    },
                    {
                        "question": "He wanted to know ___ the dictionary worked offline.",
                        "options": ["that", "whether", "what", "did"],
                        "answer_index": 1,
                        "explanation_vi": "Tường thuật câu hỏi Yes/No dùng 'if' hoặc 'whether'.",
                    },
                ],
            },
            {
                "id": "b1-06-gerunds-infinitives",
                "order": 6,
                "level": "B1",
                "category": "Cấu trúc động từ",
                "title": "Danh động từ (V-ing) & Động từ nguyên mẫu (To-V)",
                "summary": "Ghi nhớ nhóm động từ đi với V-ing, nhóm đi với To-V và các động từ đổi nghĩa như remember, stop, try.",
                "explanation_vi": (
                    "Một số động từ luôn theo sau bởi V-ing: enjoy, avoid, finish, suggest, mind, practice, keep, consider (và mọi giới từ + V-ing). "
                    "Một số động từ luôn theo sau bởi To-V: decide, hope, plan, promise, refuse, manage, afford, agree, expect. "
                    "Nhóm đặc biệt đổi nghĩa: 'stop V-ing' (dừng hẳn việc đang làm) ≠ 'stop to V' (dừng lại để làm việc khác); "
                    "'remember V-ing' (nhớ việc đã làm trong quá khứ) ≠ 'remember to V' (nhớ phải làm việc sắp tới)."
                ),
                "formulas": [
                    "V-ing: enjoy / avoid / suggest / finish / mind / practice + V-ing | Giới từ + V-ing",
                    "To-V: decide / plan / hope / manage / afford / promise + to-V | Adj + to-V",
                    "Đổi nghĩa: remember / forget / stop / try + V-ing ≠ + to-V",
                ],
                "examples": [
                    {"en": "She avoids translating word-for-word when reading.", "vi": "Cô ấy tránh dịch từng chữ khi đọc hiểu."},
                    {"en": "Remember to review your due cards before sleeping.", "vi": "Hãy nhớ ôn các thẻ đến hạn trước khi đi ngủ."},
                    {"en": "He stopped scrolling social media to focus on his thesis.", "vi": "Anh ấy ngừng lướt mạng xã hội để tập trung vào luận văn."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "I look forward to hear from you soon.",
                        "right": "I look forward to hearing from you soon.",
                        "note_vi": "'to' trong 'look forward to' là giới từ -> phải đi với danh động từ V-ing ('hearing').",
                    },
                    {
                        "wrong": "He decided quitting his old habit.",
                        "right": "He decided to quit his old habit.",
                        "note_vi": "Động từ 'decide' luôn đi với 'to-V'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "I'm interested in ___ how British and American accents differ.",
                        "options": ["learn", "to learn", "learning", "learned"],
                        "answer_index": 2,
                        "explanation_vi": "Sau giới từ 'in' luôn dùng V-ing -> 'learning'.",
                    },
                    {
                        "question": "She managed ___ all 24 lessons in one month.",
                        "options": ["completing", "to complete", "complete", "completed"],
                        "answer_index": 1,
                        "explanation_vi": "Cấu trúc 'manage + to-V' (xoay xở làm được việc gì).",
                    },
                    {
                        "question": "I clearly remember ___ him at the conference last year.",
                        "options": ["to meet", "meet", "meeting", "met"],
                        "answer_index": 2,
                        "explanation_vi": "Nhớ lại một kỷ niệm đã xảy ra trong quá khứ -> 'remember + V-ing'.",
                    },
                ],
            },
        ],
    },
    {
        "level": "B2",
        "title": "Trung cao cấp (Upper-Intermediate)",
        "subtitle": "Quá khứ hoàn thành, điều kiện loại 3/hỗn hợp, phân từ & phỏng đoán",
        "description": "Làm chủ các cấu trúc nâng điểm mạnh mẽ cho IELTS/TOEIC và công việc chuyên nghiệp: suy luận quá khứ, rút gọn mệnh đề, thể nhờ vả và thì tương lai hoàn thành.",
        "placement_quiz": [
            {
                "id": "pq-b2-1",
                "question": "By the time we arrived at the hall, the keynote speech ___.",
                "options": ["already started", "had already started", "has already started", "was starting"],
                "answer_index": 1,
                "explanation_vi": "Hành động xảy ra trước một mốc quá khứ khác ('By the time we arrived') -> Quá khứ hoàn thành.",
            },
            {
                "id": "pq-b2-2",
                "question": "If she had taken the earlier flight, she ___ here with us right now.",
                "options": ["would have been", "would be", "will be", "was"],
                "answer_index": 1,
                "explanation_vi": "Câu điều kiện hỗn hợp (giả định quá khứ -> kết quả hiện tại 'right now'): would + V-inf.",
            },
            {
                "id": "pq-b2-3",
                "question": "The streets are completely wet. It ___ heavily during the night.",
                "options": ["must rain", "can't have rained", "must have rained", "should have rained"],
                "answer_index": 2,
                "explanation_vi": "Suy luận chắc chắn về sự việc đã xảy ra trong quá khứ: must have + V3.",
            },
            {
                "id": "pq-b2-4",
                "question": "___ by the sudden noise, the birds flew away immediately.",
                "options": ["Startling", "Startled", "To startle", "Having startle"],
                "answer_index": 1,
                "explanation_vi": "Rút gọn mệnh đề trạng ngữ mang nghĩa bị động (bị giật mình) -> quá khứ phân từ 'Startled'.",
            },
            {
                "id": "pq-b2-5",
                "question": "By next December, she ___ at this research institute for ten years.",
                "options": ["will work", "will have worked", "has worked", "is working"],
                "answer_index": 1,
                "explanation_vi": "'By + mốc tương lai' diễn tả hành động hoàn tất trước thời điểm đó -> Tương lai hoàn thành.",
            },
        ],
        "lessons": [
            {
                "id": "b2-01-past-perfect-narrative",
                "order": 1,
                "level": "B2",
                "category": "Thì động từ",
                "title": "Quá khứ hoàn thành (Past Perfect) & Thì kể chuyện nâng cao",
                "summary": "Sắp xếp chính xác trình tự các sự kiện trong quá khứ với Past Perfect và Past Perfect Continuous.",
                "explanation_vi": (
                    "Khi có hai sự kiện cùng xảy ra trong quá khứ, sự kiện xảy ra TRƯỚC chia Quá khứ hoàn thành (had + V3/ed), "
                    "còn sự kiện xảy ra SAU chia Quá khứ đơn. Nếu muốn nhấn mạnh quá trình kéo dài liên tục trước mốc quá khứ đó, "
                    "dùng Quá khứ hoàn thành tiếp diễn (had + been + V-ing). Thường đi với by the time, before, after, until, already."
                ),
                "formulas": [
                    "Quá khứ hoàn thành: S + had + V3/ed",
                    "Quá khứ hoàn thành tiếp diễn: S + had + been + V-ing",
                    "By the time + S + V2/ed, S + had + V3/ed",
                ],
                "examples": [
                    {"en": "She realized she had left her notes on the train.", "vi": "Cô ấy nhận ra mình đã để quên ghi chú trên tàu."},
                    {"en": "They had been negotiating for hours before they reached an agreement.", "vi": "Họ đã đàm phán hàng giờ liền trước khi đạt được thỏa thuận."},
                    {"en": "By the time the workshop began, every seat had been taken.", "vi": "Vào lúc hội thảo bắt đầu, mọi chỗ ngồi đều đã kín."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "After I finished my report, I had gone to bed.",
                        "right": "After I had finished my report, I went to bed.",
                        "note_vi": "Việc hoàn thành báo cáo xảy ra trước nên mới chia Quá khứ hoàn thành, việc đi ngủ xảy ra sau chia Quá khứ đơn.",
                    },
                    {
                        "wrong": "Yesterday I had visited my grandmother.",
                        "right": "Yesterday I visited my grandmother.",
                        "note_vi": "Chỉ có một sự kiện đơn lẻ trong quá khứ thì dùng Quá khứ đơn, không lạm dụng 'had + V3'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "Before moving to London, he ___ never ___ snow.",
                        "options": ["has / seen", "had / seen", "did / see", "was / seeing"],
                        "answer_index": 1,
                        "explanation_vi": "Kinh nghiệm xảy ra trước mốc quá khứ 'moving to London' -> 'had never seen'.",
                    },
                    {
                        "question": "Her eyes were red because she ___ for over three hours.",
                        "options": ["had been reading", "has been reading", "reads", "was read"],
                        "answer_index": 0,
                        "explanation_vi": "Hành động kéo dài trước một trạng thái trong quá khứ ('were red') -> 'had been reading'.",
                    },
                    {
                        "question": "By the time the rescue team arrived, the floodwaters ___.",
                        "options": ["recede", "have receded", "had receded", "are receding"],
                        "answer_index": 2,
                        "explanation_vi": "'By the time + V2' kết hợp với Quá khứ hoàn thành 'had receded'.",
                    },
                ],
            },
            {
                "id": "b2-02-third-mixed-conditionals",
                "order": 2,
                "level": "B2",
                "category": "Câu điều kiện",
                "title": "Điều kiện loại 3, Hỗn hợp & Cấu trúc Wish / If only",
                "summary": "Diễn đạt sự tiếc nuối về quá khứ, kết nối nguyên nhân quá khứ với kết quả hiện tại và ước muốn không có thật.",
                "explanation_vi": (
                    "Điều kiện loại 3 giả định điều trái ngược hoàn toàn với quá khứ: If + S + had + V3, S + would/could + have + V3. "
                    "Điều kiện hỗn hợp (Mixed 3-2) nối nguyên nhân giả định trong quá khứ (If + had + V3) với kết quả ở hiện tại (would + V-inf + now/today). "
                    "Cấu trúc 'Wish / If only': ước trái hiện tại dùng V2/were; ước trái quá khứ (tiếc nuối) dùng had + V3."
                ),
                "formulas": [
                    "Loại 3: If + S + had + V3/ed, S + would/could + have + V3/ed",
                    "Hỗn hợp (3-2): If + S + had + V3/ed, S + would + V-inf (+ now/today)",
                    "Wish / If only + S + V2/were (hiện tại) | + S + had + V3/ed (quá khứ)",
                ],
                "examples": [
                    {"en": "If we had backed up the files, we wouldn't have lost the data.", "vi": "Nếu chúng tôi đã sao lưu tệp thì đã không bị mất dữ liệu."},
                    {"en": "If I had studied medicine, I would be a doctor today.", "vi": "Nếu trước kia tôi học ngành y thì hôm nay tôi đã là bác sĩ rồi."},
                    {"en": "I wish I had practiced listening earlier.", "vi": "Giá mà trước đây tôi luyện nghe sớm hơn."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "If I would have known, I would have helped you.",
                        "right": "If I had known, I would have helped you.",
                        "note_vi": "Mệnh đề 'If' loại 3 dùng 'had + V3', không dùng 'would have' trong vế 'If'.",
                    },
                    {
                        "wrong": "I wish I didn't miss the lecture yesterday.",
                        "right": "I wish I hadn't missed the lecture yesterday.",
                        "note_vi": "Ước trái với một sự việc ĐÃ xảy ra ('yesterday') phải dùng Quá khứ hoàn thành 'hadn't missed'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "If they ___ the traffic warning, they wouldn't have been stuck.",
                        "options": ["heard", "had heard", "would hear", "have heard"],
                        "answer_index": 1,
                        "explanation_vi": "Điều kiện loại 3 -> mệnh đề 'If' chia Quá khứ hoàn thành 'had heard'.",
                    },
                    {
                        "question": "If I hadn't spent all my savings, I ___ afford that course now.",
                        "options": ["could have", "could", "can", "will"],
                        "answer_index": 1,
                        "explanation_vi": "Hỗn hợp quá khứ -> kết quả hiện tại ('now') -> dùng 'could + V-inf'.",
                    },
                    {
                        "question": "If only I ___ how to speak Japanese fluently!",
                        "options": ["know", "knew", "will know", "have known"],
                        "answer_index": 1,
                        "explanation_vi": "Ước muốn trái với thực tế hiện tại -> dùng Quá khứ đơn giả định 'knew'.",
                    },
                ],
            },
            {
                "id": "b2-03-modals-deduction",
                "order": 3,
                "level": "B2",
                "category": "Động từ khuyết thiếu",
                "title": "Động từ khuyết thiếu phỏng đoán (must / might / can't have)",
                "summary": "Suy luận logic với các mức độ chắc chắn khác nhau cho cả hiện tại và quá khứ, đồng thời phân biệt should have.",
                "explanation_vi": (
                    "Để suy luận logic: 'must' (chắc chắn 95% là đúng), 'might / may / could' (có khả năng 50%), 'can't / couldn't' (chắc chắn KHÔNG thể). "
                    "Với hiện tại dùng Modal + V-inf (hoặc be + V-ing). Với quá khứ dùng Modal + have + V3/ed. "
                    "Ngoài ra, 'should have + V3' diễn tả điều lẽ ra nên làm trong quá khứ nhưng đã không làm (hối tiếc/phê bình)."
                ),
                "formulas": [
                    "Phỏng đoán hiện tại: S + must / might / could / can't + V-inf (hoặc be V-ing)",
                    "Phỏng đoán quá khứ: S + must / might / could / can't + have + V3/ed",
                    "Tiếc nuối/trách móc: S + should (not) + have + V3/ed",
                ],
                "examples": [
                    {"en": "She has been studying all week; she must be exhausted.", "vi": "Cô ấy học suốt cả tuần rồi; chắc hẳn cô ấy kiệt sức lắm."},
                    {"en": "He can't have stolen the document — he was abroad that day.", "vi": "Anh ta không thể nào đã lấy tài liệu đó — hôm ấy anh ta ở nước ngoài."},
                    {"en": "You should have checked the spelling before submitting.", "vi": "Lẽ ra bạn nên kiểm tra chính tả trước khi nộp."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "That mustn't be Linh; she is in Da Nang today.",
                        "right": "That can't be Linh; she is in Da Nang today.",
                        "note_vi": "Suy luận phủ định chắc chắn luôn dùng 'can't', KHÔNG dùng 'mustn't' (vì mustn't mang nghĩa cấm đoán).",
                    },
                    {
                        "wrong": "He must forgot our appointment.",
                        "right": "He must have forgotten our appointment.",
                        "note_vi": "Phỏng đoán về hành động trong quá khứ bắt buộc có 'have + V3'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "Nobody answered the door. They ___ out for dinner.",
                        "options": ["must go", "must have gone", "can't go", "should go"],
                        "answer_index": 1,
                        "explanation_vi": "Suy luận hợp lý về hành động đã diễn ra trong quá khứ -> 'must have gone'.",
                    },
                    {
                        "question": "You ___ left your keys at the cafe; let's call and ask.",
                        "options": ["might have", "mustn't have", "can't", "would"],
                        "answer_index": 0,
                        "explanation_vi": "Khả năng chưa chắc chắn (50/50) trong quá khứ -> 'might have'.",
                    },
                    {
                        "question": "I failed the listening section. I ___ more audio exercises.",
                        "options": ["must practice", "should have practiced", "can't have practiced", "might practice"],
                        "answer_index": 1,
                        "explanation_vi": "Sự tiếc nuối về việc lẽ ra nên làm -> 'should have practiced'.",
                    },
                ],
            },
            {
                "id": "b2-04-participle-clauses",
                "order": 4,
                "level": "B2",
                "category": "Mệnh đề & Câu phức",
                "title": "Rút gọn mệnh đề quan hệ & Mệnh đề phân từ (V-ing / V3-ed)",
                "summary": "Viết câu học thuật súc tích, tránh lặp từ bằng hiện tại phân từ (chủ động), quá khứ phân từ (bị động) và phân từ hoàn thành.",
                "explanation_vi": (
                    "Mệnh đề quan hệ và mệnh đề trạng ngữ cùng chủ ngữ có thể rút gọn thành cụm phân từ: "
                    "Dùng V-ing khi chủ ngữ thực hiện hành động (chủ động). "
                    "Dùng V3/ed khi chủ ngữ chịu tác động (bị động). "
                    "Dùng Having + V3/ed khi hành động ở mệnh đề phân từ hoàn tất TRƯỚC hành động ở mệnh đề chính. "
                    "Quy tắc vàng: chủ ngữ ngầm của cụm phân từ PHẢI trùng khớp với chủ ngữ của mệnh đề chính."
                ),
                "formulas": [
                    "Chủ động: V-ing ..., S + V ... (Walking down the street, I met him.)",
                    "Bị động: V3/ed ..., S + V ... (Built in 1920, the museum remains intact.)",
                    "Hoàn thành trước: Having + V3/ed ..., S + V ...",
                ],
                "examples": [
                    {"en": "Students living near campus often cycle to class.", "vi": "Sinh viên sống gần khuôn viên trường thường đạp xe đi học."},
                    {"en": "Written in plain language, the guide is accessible to all learners.", "vi": "Được viết bằng ngôn ngữ dễ hiểu, cuốn cẩm nang phù hợp với mọi người học."},
                    {"en": "Having reviewed all 44 IPA sounds, she spoke much more confidently.", "vi": "Sau khi ôn xong toàn bộ 44 âm IPA, cô ấy nói tự tin hơn hẳn."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "Walking into the room, the phone suddenly rang.",
                        "right": "Walking into the room, I heard the phone suddenly ring.",
                        "note_vi": "Lỗi Dangling Participle: 'the phone' không thể tự 'walking into the room'; chủ ngữ mệnh đề chính phải là 'I'.",
                    },
                    {
                        "wrong": "The article publishing yesterday went viral.",
                        "right": "The article published yesterday went viral.",
                        "note_vi": "Bài báo ĐƯỢC xuất bản (bị động) -> dùng quá khứ phân từ 'published'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "___ from verified open datasets, this dictionary guarantees data accuracy.",
                        "options": ["Building", "Built", "To build", "Having build"],
                        "answer_index": 1,
                        "explanation_vi": "Chủ ngữ 'this dictionary' mang nghĩa bị động (được xây dựng từ) -> 'Built'.",
                    },
                    {
                        "question": "___ the instructions carefully, he started the experiment.",
                        "options": ["Having read", "Read", "Being read", "To reading"],
                        "answer_index": 0,
                        "explanation_vi": "Hành động đọc hướng dẫn hoàn tất trước khi bắt đầu thí nghiệm (chủ động) -> 'Having read'.",
                    },
                    {
                        "question": "The participants ___ in the survey received a summary report.",
                        "options": ["participated", "participating", "participate", "to participate"],
                        "answer_index": 1,
                        "explanation_vi": "Rút gọn mệnh đề quan hệ chủ động ('who participated / who were participating') -> 'participating'.",
                    },
                ],
            },
            {
                "id": "b2-05-causative-reporting-passive",
                "order": 5,
                "level": "B2",
                "category": "Câu bị động nâng cao",
                "title": "Thể nhờ vả (Have/Get sth done) & Bị động khách quan",
                "summary": "Diễn đạt dịch vụ thuê ngoài và cách trích dẫn quan điểm khách quan thường gặp trong IELTS Writing Task 2.",
                "explanation_vi": (
                    "Thể nhờ vả (Causative): 'have/get + something + V3/ed' nghĩa là thuê/nhờ ai đó làm gì cho mình (hoặc gặp sự cố ngoài ý muốn như had his bike stolen). "
                    "Bị động khách quan (Impersonal Passive) dùng với các động từ think, believe, report, estimate, claim theo 2 cách: "
                    "1) It is + V3 + that + mệnh đề; 2) S + is/are + V3 + to-V (hiện tại/tương lai) hoặc to have + V3 (quá khứ)."
                ),
                "formulas": [
                    "Nhờ vả bị động: S + have / get + O (vật) + V3/ed",
                    "Bị động khách quan 1: It is believed / reported / estimated that + S + V",
                    "Bị động khách quan 2: S + is/are believed / thought + to V / to have V3",
                ],
                "examples": [
                    {"en": "I need to have my laptop repaired before the presentation.", "vi": "Tôi cần mang máy tính xách tay đi sửa trước buổi thuyết trình."},
                    {"en": "It is widely believed that bilingualism enhances cognitive flexibility.", "vi": "Người ta tin rộng rãi rằng song ngữ giúp tăng tính linh hoạt nhận thức."},
                    {"en": "The ancient manuscript is thought to have been written in the 12th century.", "vi": "Bản thảo cổ được cho là đã được viết vào thế kỷ 12."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "I had my hair cutted yesterday.",
                        "right": "I had my hair cut yesterday.",
                        "note_vi": "Quá khứ phân từ của 'cut' vẫn là 'cut' (cut - cut - cut).",
                    },
                    {
                        "wrong": "He is said that he knows six languages.",
                        "right": "He is said to know six languages.",
                        "note_vi": "Khi đưa chủ ngữ người lên đầu, dùng 'to-V', không dùng 'that + mệnh đề'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "We are going to ___ our apartment painted next week.",
                        "options": ["make", "have", "do", "let"],
                        "answer_index": 1,
                        "explanation_vi": "Cấu trúc nhờ vả/thuê dịch vụ: have/get + O + V3 -> 'have our apartment painted'.",
                    },
                    {
                        "question": "The new policy is expected ___ emissions by 20%.",
                        "options": ["reducing", "that it reduces", "to reduce", "reduced"],
                        "answer_index": 2,
                        "explanation_vi": "Bị động khách quan với chủ ngữ cụ thể: is expected + to-V -> 'to reduce'.",
                    },
                    {
                        "question": "The explorer is believed ___ the island in 1640.",
                        "options": ["to reach", "to have reached", "reaching", "that reached"],
                        "answer_index": 1,
                        "explanation_vi": "Sự việc xảy ra trong quá khứ ('in 1640') -> dùng nguyên mẫu hoàn thành 'to have reached'.",
                    },
                ],
            },
            {
                "id": "b2-06-future-perfect-continuous",
                "order": 6,
                "level": "B2",
                "category": "Thì động từ",
                "title": "Tương lai tiếp diễn & Tương lai hoàn thành",
                "summary": "Diễn đạt hành động đang diễn ra tại một thời điểm tương lai và thành tựu hoàn tất trước một hạn chót trong tương lai.",
                "explanation_vi": (
                    "Tương lai tiếp diễn (will + be + V-ing) diễn tả hành động ĐANG diễn ra tại một mốc thời gian cụ thể trong tương lai (At this time tomorrow, I will be flying to Tokyo). "
                    "Tương lai hoàn thành (will + have + V3/ed) diễn tả hành động SẼ HOÀN TẤT TRƯỚC một thời điểm trong tương lai (thường đi với by + mốc thời gian, by the end of...). "
                    "Tương lai hoàn thành tiếp diễn (will + have + been + V-ing) nhấn mạnh độ dài thời gian tính đến mốc tương lai đó."
                ),
                "formulas": [
                    "Tương lai tiếp diễn: S + will + be + V-ing (+ at this time tomorrow)",
                    "Tương lai hoàn thành: S + will + have + V3/ed (+ by + mốc tương lai)",
                    "TLHT Tiếp diễn: S + will + have + been + V-ing (+ for + khoảng thời gian)",
                ],
                "examples": [
                    {"en": "This time next week, we will be presenting our final project.", "vi": "Giờ này tuần sau, chúng tôi sẽ đang thuyết trình dự án cuối khóa."},
                    {"en": "By the end of the year, I will have mastered 1,500 academic words.", "vi": "Đến cuối năm nay, tôi sẽ đã thành thạo 1.500 từ học thuật."},
                    {"en": "By June, she will have been teaching English for fifteen years.", "vi": "Tính đến tháng Sáu, cô ấy sẽ đã giảng dạy tiếng Anh được mười lăm năm."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "By 2030, the city will build three new metro lines.",
                        "right": "By 2030, the city will have built three new metro lines.",
                        "note_vi": "Khi có 'By + mốc tương lai' nhấn mạnh sự hoàn tất trước hạn, dùng Tương lai hoàn thành 'will have built'.",
                    },
                    {
                        "wrong": "At 10 AM tomorrow I will working.",
                        "right": "At 10 AM tomorrow I will be working.",
                        "note_vi": "Không quên động từ 'be' trong cấu trúc 'will be + V-ing'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "Don't call me at 8 PM tonight; I ___ my evening class.",
                        "options": ["will teach", "will be teaching", "have taught", "taught"],
                        "answer_index": 1,
                        "explanation_vi": "Hành động đang diễn ra tại thời điểm xác định trong tương lai ('at 8 PM tonight') -> 'will be teaching'.",
                    },
                    {
                        "question": "By the time you arrive, we ___ dinner.",
                        "options": ["will already finish", "will have already finished", "already finished", "are finishing"],
                        "answer_index": 1,
                        "explanation_vi": "Hoàn tất trước một mốc tương lai ('By the time you arrive') -> 'will have already finished'.",
                    },
                    {
                        "question": "Next month, they ___ in this town for twenty years.",
                        "options": ["will have been living", "are living", "lived", "will live"],
                        "answer_index": 0,
                        "explanation_vi": "Nhấn mạnh khoảng thời gian liên tục kéo dài tới một mốc tương lai -> 'will have been living'.",
                    },
                ],
            },
        ],
    },
    {
        "level": "C1",
        "title": "Cao cấp (Advanced)",
        "subtitle": "Đảo ngữ, câu chẻ nhấn mạnh, thức giả định & ngôn ngữ học thuật",
        "description": "Nâng tầm diễn đạt lên chuẩn IELTS 7.5–8.5 và môi trường học thuật quốc tế: đảo ngữ phủ định, đảo ngữ điều kiện, cleft sentences, subjunctive và hedging.",
        "placement_quiz": [
            {
                "id": "pq-c1-1",
                "question": "Not only ___ fluent in English, but she also writes academic papers effortlessly.",
                "options": ["she is", "is she", "does she", "she does"],
                "answer_index": 1,
                "explanation_vi": "Khi 'Not only' đứng đầu câu, bắt buộc đảo ngữ trợ động từ/to be lên trước chủ ngữ -> 'is she'.",
            },
            {
                "id": "pq-c1-2",
                "question": "It was the consistent daily habit ___ transformed his vocabulary.",
                "options": ["what", "that", "who", "where"],
                "answer_index": 1,
                "explanation_vi": "Câu chẻ nhấn mạnh (It-cleft): It is/was + thành phần nhấn mạnh + that/who + ...",
            },
            {
                "id": "pq-c1-3",
                "question": "The committee recommended that every applicant ___ a research proposal.",
                "options": ["submits", "submitted", "submit", "is submitting"],
                "answer_index": 2,
                "explanation_vi": "Thức giả định (Mandative Subjunctive) sau 'recommend that': S + V nguyên mẫu không 'to' -> 'submit'.",
            },
            {
                "id": "pq-c1-4",
                "question": "___ the team anticipated the surge in traffic, the server wouldn't have crashed.",
                "options": ["If", "Should", "Had", "Were"],
                "answer_index": 2,
                "explanation_vi": "Đảo ngữ điều kiện loại 3 (thay 'If the team had anticipated'): Had + S + V3.",
            },
            {
                "id": "pq-c1-5",
                "question": "The experiment yielded promising results, ___ on a relatively small sample.",
                "options": ["despite", "albeit", "however", "whereas"],
                "answer_index": 1,
                "explanation_vi": "'albeit' (= although it was) đứng trực tiếp trước cụm tính từ/giới từ ('on a relatively small sample') không cần chủ ngữ + động từ.",
            },
        ],
        "lessons": [
            {
                "id": "c1-01-negative-inversion",
                "order": 1,
                "level": "C1",
                "category": "Cấu trúc nhấn mạnh",
                "title": "Đảo ngữ với trạng từ phủ định & giới hạn",
                "summary": "Tạo sức nặng tu từ trong văn viết học thuật và diễn thuyết với Never, Rarely, Seldom, Not only, Little, No sooner... than.",
                "explanation_vi": (
                    "Khi các trạng từ mang nghĩa phủ định hoặc giới hạn đứng ở ĐẦU CÂU để nhấn mạnh, mệnh đề phía sau phải đảo ngữ giống trật tự câu hỏi: "
                    "Trạng từ phủ định + Trợ động từ (do/does/did/have/had/can/is...) + Chủ ngữ + Động từ chính. "
                    "Lưu ý cặp cố định: 'No sooner + had + S + V3 ... than + S + V2' và 'Hardly/Scarcely + had + S + V3 ... when + S + V2'. "
                    "Với 'Only after / Only when / Only by + cụm', phép đảo ngữ xảy ra ở MỆNH ĐỀ CHÍNH phía sau!"
                ),
                "formulas": [
                    "Never / Rarely / Seldom / Little + Aux + S + V",
                    "Not only + Aux + S + V, but S + also + V",
                    "No sooner + had + S + V3 + than + S + V2 | Hardly + had + S + V3 + when + S + V2",
                    "Only after / Only when + [mệnh đề phụ], + Aux + S + V (đảo ở mệnh đề chính!)",
                ],
                "examples": [
                    {"en": "Rarely have I encountered such a comprehensive open dictionary.", "vi": "Hiếm khi tôi gặp một cuốn từ điển mở toàn diện đến vậy."},
                    {"en": "No sooner had the lecture ended than students crowded the podium.", "vi": "Bài giảng vừa kết thúc thì sinh viên lập tức vây quanh bục giảng."},
                    {"en": "Only after practicing daily did her pronunciation improve noticeably.", "vi": "Chỉ sau khi luyện tập mỗi ngày, phát âm của cô ấy mới tiến bộ rõ rệt."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "Only when did he arrive, the meeting started.",
                        "right": "Only when he arrived did the meeting start.",
                        "note_vi": "Sau 'Only when' KHÔNG đảo ngữ ở mệnh đề phụ; phải đảo ngữ ở mệnh đề chính ('did the meeting start').",
                    },
                    {
                        "wrong": "No sooner had she finished when the bell rang.",
                        "right": "No sooner had she finished than the bell rang.",
                        "note_vi": "'No sooner' luôn đi với 'than'; còn 'Hardly/Scarcely' mới đi với 'when'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "Under no circumstances ___ confidential data be shared publicly.",
                        "options": ["should", "it should", "is", "does"],
                        "answer_index": 0,
                        "explanation_vi": "Cụm phủ định 'Under no circumstances' đứng đầu câu -> đảo 'should' trước chủ ngữ.",
                    },
                    {
                        "question": "Little ___ that the decision would reshape the entire industry.",
                        "options": ["they knew", "did they know", "they did know", "knew they"],
                        "answer_index": 1,
                        "explanation_vi": "'Little' đầu câu với động từ thường quá khứ -> mượn trợ động từ 'did': 'did they know'.",
                    },
                    {
                        "question": "Hardly had the train departed ___ it began to pour.",
                        "options": ["than", "when", "then", "while"],
                        "answer_index": 1,
                        "explanation_vi": "Cấu trúc cố định: 'Hardly ... when ...'.",
                    },
                ],
            },
            {
                "id": "c1-02-cleft-sentences",
                "order": 2,
                "level": "C1",
                "category": "Cấu trúc nhấn mạnh",
                "title": "Câu chẻ nhấn mạnh (It-cleft, Wh-cleft & All-cleft)",
                "summary": "Tập trung sự chú ý của người đọc/nghe vào đúng thành phần trọng tâm (chủ thể, nguyên nhân, thời điểm hoặc giải pháp).",
                "explanation_vi": (
                    "Câu chẻ (Cleft sentence) tách một câu đơn thành hai vế để làm nổi bật thông tin cốt lõi: "
                    "1) It-cleft: 'It is/was + [X] + that/who + ...' nhấn mạnh danh từ, trạng ngữ hoặc mệnh đề nguyên nhân. "
                    "2) Wh-cleft (Pseudo-cleft): 'What + S + V + is/was + [X]' nhấn mạnh hành động hoặc điều cần làm. "
                    "3) All-cleft: 'All (that) + S + need/want + is + [X]' nhấn mạnh yếu tố duy nhất cần thiết."
                ),
                "formulas": [
                    "It-cleft: It is / was + [focus] + that / who + [rest of clause]",
                    "Wh-cleft: What + S + V + is / was + (to) V / N / that-clause",
                    "All-cleft: All (that) + S + V + is / was + ...",
                ],
                "examples": [
                    {"en": "It was through active recall that he retained thousands of terms.", "vi": "Chính nhờ phương pháp gợi nhớ chủ động mà anh ấy ghi nhớ hàng nghìn thuật ngữ."},
                    {"en": "What learners truly need is consistent exposure to authentic context.", "vi": "Điều người học thực sự cần là tiếp xúc đều đặn với ngữ cảnh chân thực."},
                    {"en": "All you need to do is review fifteen minutes each morning.", "vi": "Tất cả những gì bạn cần làm là ôn tập mười lăm phút mỗi sáng."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "It was yesterday when I met her.",
                        "right": "It was yesterday that I met her.",
                        "note_vi": "Trong It-cleft nhấn mạnh trạng ngữ thời gian/nơi chốn, luôn dùng 'that', không dùng 'when/where'.",
                    },
                    {
                        "wrong": "What motivates me it is clear progress.",
                        "right": "What motivates me is clear progress.",
                        "note_vi": "Cả cụm 'What motivates me' đã đóng vai trò chủ ngữ -> không chèn thêm 'it' trước 'is'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "It was in 1928 ___ penicillin was discovered.",
                        "options": ["when", "which", "that", "where"],
                        "answer_index": 2,
                        "explanation_vi": "Cấu trúc chuẩn It-cleft dùng 'that' cho cụm thời gian 'in 1928'.",
                    },
                    {
                        "question": "___ impressed the judges most was the clarity of her argument.",
                        "options": ["That", "What", "Which", "It"],
                        "answer_index": 1,
                        "explanation_vi": "Wh-cleft mở đầu bằng 'What' (= the thing that).",
                    },
                    {
                        "question": "All that remains ___ to publish the final findings.",
                        "options": ["are", "is", "were", "be"],
                        "answer_index": 1,
                        "explanation_vi": "'All that remains' mang nghĩa 'điều duy nhất còn lại' -> động từ số ít 'is'.",
                    },
                ],
            },
            {
                "id": "c1-03-subjunctive-formal",
                "order": 3,
                "level": "C1",
                "category": "Văn phong trang trọng",
                "title": "Thức giả định (Mandative Subjunctive)",
                "summary": "Sử dụng dạng động từ nguyên mẫu trang trọng sau động từ/tính từ mang sắc thái đề xuất, yêu cầu và cấp thiết.",
                "explanation_vi": (
                    "Trong tiếng Anh học thuật, văn bản pháp lý và báo cáo trang trọng, thức giả định (Subjunctive) xuất hiện sau các động từ "
                    "(suggest, recommend, insist, demand, propose, request, urge) và tính từ (essential, vital, imperative, crucial, advisable) đi với 'that'. "
                    "Động từ trong mệnh đề 'that' luôn giữ NGUYÊN MẪU KHÔNG 'TO' (không chia -s, không chia quá khứ; phủ định dùng 'not + V-inf'; bị động dùng 'be + V3')."
                ),
                "formulas": [
                    "S + suggest / insist / recommend / demand + that + S + (not) + V-inf",
                    "It is essential / vital / imperative + that + S + (not) + be + V3/Adj",
                ],
                "examples": [
                    {"en": "The board insisted that the policy be reviewed immediately.", "vi": "Hội đồng kiên quyết yêu cầu chính sách phải được rà soát ngay lập tức."},
                    {"en": "It is vital that every student attend the orientation session.", "vi": "Điều tối quan trọng là mọi sinh viên phải tham dự buổi định hướng."},
                    {"en": "She proposed that the data not be altered prior to verification.", "vi": "Cô ấy đề xuất dữ liệu không bị chỉnh sửa trước khi kiểm chứng."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "The doctor recommended that he takes more rest.",
                        "right": "The doctor recommended that he take more rest.",
                        "note_vi": "Trong thức giả định trang trọng, động từ sau 'that he' giữ nguyên mẫu 'take' (hoặc 'should take').",
                    },
                    {
                        "wrong": "It is essential that she doesn't miss the deadline.",
                        "right": "It is essential that she not miss the deadline.",
                        "note_vi": "Phủ định của thức giả định đặt 'not' ngay trước V-inf, không dùng 'don't/doesn't'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "It is imperative that the backup system ___ tested weekly.",
                        "options": ["is", "be", "was", "being"],
                        "answer_index": 1,
                        "explanation_vi": "Bị động ở thức giả định sau 'It is imperative that': be + V3 -> 'be tested'.",
                    },
                    {
                        "question": "The professor suggested that Linh ___ the primary sources directly.",
                        "options": ["consults", "consulted", "consult", "to consult"],
                        "answer_index": 2,
                        "explanation_vi": "Sau 'suggested that + S' dùng nguyên mẫu không 'to' -> 'consult'.",
                    },
                    {
                        "question": "The regulations require that visitors ___ photographs inside the archive.",
                        "options": ["not take", "don't take", "not taking", "didn't take"],
                        "answer_index": 0,
                        "explanation_vi": "Dạng phủ định của thức giả định: 'not + V-inf' -> 'not take'.",
                    },
                ],
            },
            {
                "id": "c1-04-conditional-inversion",
                "order": 4,
                "level": "C1",
                "category": "Câu điều kiện nâng cao",
                "title": "Đảo ngữ điều kiện (Should / Were / Had) & Cụm điều kiện C1",
                "summary": "Thay thế 'If' bằng phép đảo ngữ trang trọng và làm chủ các cấu trúc điều kiện thay thế như Provided that, But for, Were it not for.",
                "explanation_vi": (
                    "Trong văn viết trang trọng, có thể bỏ 'If' và đảo trợ động từ lên đầu mệnh đề điều kiện: "
                    "Loại 1: 'Should + S + V-inf' (Nếu lỡ/trong trường hợp). "
                    "Loại 2: 'Were + S + (to V / Adj / N)' (Nếu bây giờ...). "
                    "Loại 3: 'Had + S + V3/ed' (Nếu trước kia...). "
                    "Ngoài ra, 'But for + N' / 'Were it not for + N' / 'Had it not been for + N' mang nghĩa 'Nếu không nhờ / Nếu không vì...'."
                ),
                "formulas": [
                    "Loại 1: Should + S + V-inf, S + will / can / imperative ...",
                    "Loại 2: Were + S + to V / N / Adj, S + would + V-inf",
                    "Loại 3: Had + S + (not) + V3/ed, S + would have + V3/ed",
                    "Nếu không nhờ: But for + N | Had it not been for + N",
                ],
                "examples": [
                    {"en": "Should you require further assistance, please contact our team.", "vi": "Trong trường hợp bạn cần hỗ trợ thêm, xin vui lòng liên hệ nhóm chúng tôi."},
                    {"en": "Were governments to subsidize solar energy, emissions would drop sharply.", "vi": "Nếu các chính phủ trợ giá năng lượng mặt trời, lượng khí thải sẽ giảm mạnh."},
                    {"en": "Had it not been for her mentorship, I would never have published this study.", "vi": "Nếu không có sự hướng dẫn của cô ấy, tôi đã chẳng bao giờ công bố được nghiên cứu này."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "Hadn't he warned us, we would have failed.",
                        "right": "Had he not warned us, we would have failed.",
                        "note_vi": "Trong đảo ngữ điều kiện phủ định, KHÔNG viết tắt 'Hadn't/Weren't' ở đầu câu; đặt 'not' sau chủ ngữ.",
                    },
                    {
                        "wrong": "But for she helped me, I couldn't finish.",
                        "right": "But for her help, I couldn't have finished.",
                        "note_vi": "'But for' là giới từ -> chỉ đi với danh từ / cụm danh từ (her help), không đi với mệnh đề.",
                    },
                ],
                "quiz": [
                    {
                        "question": "___ you encounter any technical issues, try refreshing the local cache.",
                        "options": ["Were", "Had", "Should", "Would"],
                        "answer_index": 2,
                        "explanation_vi": "Đảo ngữ điều kiện loại 1 (tình huống có thể xảy ra) -> 'Should you encounter'.",
                    },
                    {
                        "question": "___ the funding to be cut, several labs would close immediately.",
                        "options": ["Should", "Had", "Were", "If"],
                        "answer_index": 2,
                        "explanation_vi": "Cấu trúc đảo ngữ điều kiện loại 2: 'Were + S + to V' -> 'Were the funding to be cut'.",
                    },
                    {
                        "question": "___ her quick thinking, the error would have cost millions.",
                        "options": ["Provided that", "But for", "Unless", "As long as"],
                        "answer_index": 1,
                        "explanation_vi": "'But for + cụm danh từ' mang nghĩa 'Nếu không nhờ vào...'.",
                    },
                ],
            },
            {
                "id": "c1-05-ellipsis-substitution",
                "order": 5,
                "level": "C1",
                "category": "Liên kết câu",
                "title": "Tỉnh lược & Thay thế (Ellipsis & Substitution)",
                "summary": "Tránh lặp từ rườm rà trong văn nói và viết tự nhiên bằng do so, one/ones, so/not và tỉnh lược trợ động từ.",
                "explanation_vi": (
                    "Tiếng Anh tự nhiên tránh lặp lại cụm động từ hoặc danh từ đã nêu bằng 2 cơ chế: "
                    "1) Thay thế (Substitution): dùng 'do so / did so / doing so' thay cho cả cụm động từ trước đó; dùng 'one / ones' thay cho danh từ đếm được; "
                    "dùng 'so / not' sau think, hope, believe, suppose (I think so / I hope not). "
                    "2) Tỉnh lược (Ellipsis): lược bỏ phần lặp sau trợ động từ hoặc sau 'to' (She didn't want to leave, even though she had to.)."
                ),
                "formulas": [
                    "Thay cụm động từ: do so / did so / doing so (trang trọng)",
                    "Thay danh từ đếm được: one (số ít) / ones (số nhiều)",
                    "Thay mệnh đề sau think/hope/expect: so (khẳng định) / not (phủ định)",
                ],
                "examples": [
                    {"en": "Many pledged to cut carbon emissions, yet few actually did so.", "vi": "Nhiều bên cam kết cắt giảm khí thải carbon, nhưng rất ít bên thực sự làm vậy."},
                    {"en": "I prefer concise definitions to overly lengthy ones.", "vi": "Tôi thích những định nghĩa súc tích hơn là những định nghĩa quá dài dòng."},
                    {"en": "Will the policy take effect this quarter? — I believe so.", "vi": "Chính sách sẽ có hiệu lực trong quý này chứ? — Tôi tin là vậy."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "I hope it won't rain, I don't hope so.",
                        "right": "I hope not.",
                        "note_vi": "Với 'hope', dạng phủ định thay thế luôn là 'I hope not', không nói 'I don't hope so'.",
                    },
                    {
                        "wrong": "He asked me to attend, and I promised to.",
                        "right": "He asked me to attend, and I promised to. (Đúng!) — nhưng KHÔNG bỏ 'be' ở 'wants to be'.",
                        "note_vi": "Có thể dừng ở 'to' cho động từ thường, nhưng với 'to be' phải giữ lại 'to be' (e.g. 'She isn't fluent yet, but she wants to be.').",
                    },
                ],
                "quiz": [
                    {
                        "question": "Researchers were urged to share raw datasets, and most willingly ___.",
                        "options": ["did so", "made so", "were so", "had so"],
                        "answer_index": 0,
                        "explanation_vi": "'did so' thay thế trang trọng cho cụm động từ quá khứ 'shared raw datasets'.",
                    },
                    {
                        "question": "Is the deadline going to be postponed? — I'm afraid ___.",
                        "options": ["no", "not", "don't", "none"],
                        "answer_index": 1,
                        "explanation_vi": "Sau 'I'm afraid', phủ định thay thế mệnh đề là 'not' ('I'm afraid not').",
                    },
                    {
                        "question": "These audio recordings are much clearer than the earlier ___.",
                        "options": ["one", "ones", "them", "that"],
                        "answer_index": 1,
                        "explanation_vi": "Thay thế cho danh từ đếm được số nhiều 'audio recordings' -> dùng 'ones'.",
                    },
                ],
            },
            {
                "id": "c1-06-discourse-hedging",
                "order": 6,
                "level": "C1",
                "category": "Văn phong học thuật",
                "title": "Liên từ học thuật, Ngôn ngữ giảm nhẹ (Hedging) & Nhượng bộ",
                "summary": "Diễn đạt lập luận khách quan, cân bằng và sắc bén với Hedging (tend to, appear to, arguably) và liên từ C1 (albeit, whereas, notwithstanding).",
                "explanation_vi": (
                    "Trong bài luận học thuật, khẳng định tuyệt đối (always, prove, all people) dễ bị phản bác. "
                    "Kỹ thuật Hedging giúp lập luận thận trọng, chuẩn khoa học bằng động từ (tend to, appear to, suggest), "
                    "động từ khuyết thiếu (may, might, could) và trạng từ (arguably, predominantly, to a certain extent). "
                    "Bên cạnh đó, biết phân biệt liên từ đi với mệnh đề (whereas, while, even though) với giới từ đi với cụm danh từ (despite, in spite of, notwithstanding) và 'albeit + cụm ngắn'."
                ),
                "formulas": [
                    "Hedging: S + tend(s) to / appear(s) to + V | It is arguably the case that ...",
                    "Nhượng bộ mệnh đề: Although / Even though / Whereas + S + V",
                    "Nhượng bộ danh từ: Despite / In spite of / Notwithstanding + N/V-ing",
                    "Nhượng bộ rút gọn: ..., albeit + Adj / Adv / Cụm giới từ",
                ],
                "examples": [
                    {"en": "Remote work tends to boost autonomy, albeit at the risk of isolation.", "vi": "Làm việc từ xa có xu hướng tăng tính tự chủ, dù tiềm ẩn nguy cơ cô lập."},
                    {"en": "Notwithstanding the budget constraints, the laboratory completed the trial.", "vi": "Bất chấp những hạn chế ngân sách, phòng thí nghiệm vẫn hoàn thành thử nghiệm."},
                    {"en": "The findings suggest a correlation rather than direct causation.", "vi": "Các kết quả gợi ý mối tương quan hơn là quan hệ nhân quả trực tiếp."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "Despite he had limited resources, he succeeded.",
                        "right": "Despite having limited resources, he succeeded.",
                        "note_vi": "'Despite' không đi trực tiếp với mệnh đề (S + V); phải dùng V-ing, danh từ, hoặc 'Despite the fact that...'.",
                    },
                    {
                        "wrong": "Technology always improves education for every student.",
                        "right": "Technology can significantly enhance education when implemented thoughtfully.",
                        "note_vi": "Tránh khái quát hóa cực đoan ('always', 'every') trong văn nghị luận học thuật.",
                    },
                ],
                "quiz": [
                    {
                        "question": "___ the initial skepticism, the open-access initiative gained widespread support.",
                        "options": ["Although", "Notwithstanding", "Whereas", "Albeit"],
                        "answer_index": 1,
                        "explanation_vi": "'the initial skepticism' là cụm danh từ -> dùng giới từ nhượng bộ 'Notwithstanding' (= Despite).",
                    },
                    {
                        "question": "Which sentence demonstrates effective academic hedging?",
                        "options": [
                            "Sleep deprivation definitely ruins everyone's memory.",
                            "Chronic sleep deprivation appears to impair memory consolidation.",
                            "All students never remember words when tired.",
                            "Lack of sleep obviously destroys brains.",
                        ],
                        "answer_index": 1,
                        "explanation_vi": "Sử dụng 'appears to' giúp nhận định khách quan, chuẩn mực học thuật.",
                    },
                    {
                        "question": "The software is remarkably fast, ___ somewhat complex to configure.",
                        "options": ["despite", "whereas", "albeit", "however"],
                        "answer_index": 2,
                        "explanation_vi": "'albeit' đứng trước cụm tính từ rút gọn ('somewhat complex to configure').",
                    },
                ],
            },
        ],
    },
    {
        "level": "C2",
        "title": "Thành thạo (Proficiency)",
        "subtitle": "Danh từ hóa, đảo ngữ tu từ, nhượng bộ bậc cao & nhịp điệu học thuật",
        "description": "Tinh chỉnh phong cách viết và nói ở đẳng cấp C2: mật độ thông tin qua Nominalization, Fronting, sắc thái tinh tế của động từ khuyết thiếu, cấu trúc song song và tính mạch lạc tuyệt đối.",
        "placement_quiz": [
            {
                "id": "pq-c2-1",
                "question": "___ as she may try, she cannot reconcile the two conflicting datasets.",
                "options": ["Hard", "Although", "Despite", "However"],
                "answer_index": 0,
                "explanation_vi": "Cấu trúc nhượng bộ C2: Adj/Adv + as/though + S + V -> 'Hard as she may try'.",
            },
            {
                "id": "pq-c2-2",
                "question": "Across the valley ___ an ancient citadel overlooking the river.",
                "options": ["standing", "stands", "does stand", "is stand"],
                "answer_index": 1,
                "explanation_vi": "Đảo ngữ vị trí (Locative Inversion): Cụm giới từ nơi chốn + động từ chính (không mượn 'do/does') + chủ ngữ danh từ.",
            },
            {
                "id": "pq-c2-3",
                "question": "You ___ so much food; half of the guests had already eaten.",
                "options": ["didn't need to cook", "needn't have cooked", "mustn't cook", "needn't cook"],
                "answer_index": 1,
                "explanation_vi": "'needn't have + V3' = đã làm rồi nhưng thực ra không cần thiết (khác với 'didn't need to' = không cần nên không làm).",
            },
            {
                "id": "pq-c2-4",
                "question": "Not only does nominalization increase conciseness, it also facilitates an objective tone. Which noun best nominalizes 'rapidly expand'?",
                "options": ["rapid expansion", "expanding rapidly", "to expand rapid", "rapidly expandness"],
                "answer_index": 0,
                "explanation_vi": "Danh từ hóa biến trạng từ + động từ ('rapidly expand') thành tính từ + danh từ ('rapid expansion').",
            },
            {
                "id": "pq-c2-5",
                "question": "The committee praised the proposal for its rigor, its feasibility, and ___.",
                "options": [
                    "because it was transparent",
                    "it had transparency",
                    "its transparency",
                    "being transparent",
                ],
                "answer_index": 2,
                "explanation_vi": "Cấu trúc song song (Parallelism): 'its rigor, its feasibility, and its transparency'.",
            },
        ],
        "lessons": [
            {
                "id": "c2-01-nominalization-academic",
                "order": 1,
                "level": "C2",
                "category": "Văn phong học thuật",
                "title": "Danh từ hóa (Nominalization) & Tối ưu mật độ thông tin",
                "summary": "Chuyển đổi chuỗi mệnh đề rời rạc thành cụm danh từ cô đọng, khách quan và giàu trọng lượng học thuật.",
                "explanation_vi": (
                    "Nominalization là kỹ thuật chuyển động từ hoặc tính từ thành danh từ (analyze -> analysis, rapidly decline -> a rapid decline, fail to comply -> noncompliance). "
                    "Trong viết học thuật C2, Nominalization giúp đóng gói ý đã nêu thành chủ ngữ cho lập luận kế tiếp, loại bỏ đại từ nhân xưng (we/people), "
                    "và tăng tính khách quan. Tuy nhiên, cần cân bằng để tránh câu văn trở nên nặng nề, khó đọc ('zombie nouns')."
                ),
                "formulas": [
                    "V + Adv -> Adj + N (grow steadily -> steady growth)",
                    "Adj -> N (be reluctant to -> reluctance to)",
                    "Mệnh đề nguyên nhân -> Cụm danh từ làm chủ ngữ (This sharp decline triggered...)",
                ],
                "examples": [
                    {"en": "Because cities expanded rapidly, habitats disappeared. -> Rapid urban expansion led to habitat loss.", "vi": "Sự mở rộng đô thị nhanh chóng đã dẫn đến việc mất môi trường sống."},
                    {"en": "The implementation of open standards accelerated cross-border collaboration.", "vi": "Việc triển khai các chuẩn mở đã đẩy nhanh sự hợp tác xuyên biên giới."},
                    {"en": "Her reluctance to compromise ultimately preserved the study's integrity.", "vi": "Sự kiên quyết không thỏa hiệp của cô ấy rốt cuộc đã bảo toàn tính liêm chính của nghiên cứu."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "We made an investigation of the failure of the implementation of the system.",
                        "right": "We investigated why the system implementation failed.",
                        "note_vi": "Tránh chuỗi 'of ... of ... of' quá dày đặc; chỉ danh từ hóa khi thực sự tăng tính mạch lạc và gọn gàng.",
                    },
                    {
                        "wrong": "The decide of the jury surprised everyone.",
                        "right": "The jury's decision surprised everyone.",
                        "note_vi": "Phải chuyển đúng sang dạng danh từ ('decision'), không dùng nguyên động từ ('decide').",
                    },
                ],
                "quiz": [
                    {
                        "question": "Which revision best nominalizes: 'Because energy consumption rose sharply, costs increased'?",
                        "options": [
                            "The sharp rise in energy consumption drove up costs.",
                            "Rising sharply energy consumption made costs increasing.",
                            "Because of sharply rising, costs were increased.",
                            "Energy consumption was rising sharp so costs rose.",
                        ],
                        "answer_index": 0,
                        "explanation_vi": "'The sharp rise in energy consumption' đóng gói vế nguyên nhân gọn gàng thành chủ ngữ tự nhiên.",
                    },
                    {
                        "question": "Choose the accurate nominalized form of 'persistently refuse':",
                        "options": ["persistent refusal", "persistently refusal", "persisting refuse", "persistence refuse"],
                        "answer_index": 0,
                        "explanation_vi": "Trạng từ -> tính từ ('persistent'), động từ -> danh từ ('refusal').",
                    },
                    {
                        "question": "When should you AVOID nominalization?",
                        "options": [
                            "When writing a formal literature review.",
                            "When stacking multiple 'of' noun phrases obscures who did what.",
                            "When summarizing a previous sentence as a new topic.",
                            "When aiming for an impersonal scientific tone.",
                        ],
                        "answer_index": 1,
                        "explanation_vi": "Lạm dụng danh từ hóa liên tiếp làm câu tối nghĩa và thiếu động lực hành động.",
                    },
                ],
            },
            {
                "id": "c2-02-fronting-stylistic-inversion",
                "order": 2,
                "level": "C2",
                "category": "Tu từ & Nhấn mạnh",
                "title": "Đưa thành phần lên đầu câu (Fronting) & Đảo ngữ vị trí",
                "summary": "Tạo nhịp điệu sinh động và liên kết thông tin mượt mà bằng Fronting, Locative Inversion và So/Such... that inversion.",
                "explanation_vi": (
                    "Đảo ngữ tu từ không chỉ dùng với trạng từ phủ định mà còn gồm: "
                    "1) Đảo ngữ vị trí (Locative Inversion): Cụm trạng ngữ nơi chốn + Nội động từ (stand, lie, sit, come, emerge) + Chủ ngữ danh từ (CHÚ Ý: không đảo khi chủ ngữ là đại từ như he/she/it!). "
                    "2) Đảo ngữ với So/Such: 'So + Adj + be + S + that ...' / 'Such + be + N + that ...'. "
                    "3) Fronting bổ ngữ/tính từ để nối liền với ý câu trước: 'Equally significant is the role of...'."
                ),
                "formulas": [
                    "Vị trí: Cụm giới từ nơi chốn + V (không mượn do/does) + S (danh từ)",
                    "So + Adj + be + S + that ... | Such + be + N + that ...",
                    "Fronting tính từ/phân từ: Particularly noteworthy is + N",
                ],
                "examples": [
                    {"en": "At the heart of the debate lies a fundamental ethical dilemma.", "vi": "Ở trung tâm của cuộc tranh luận là một tình huống tiến thoái lưỡng nan về đạo đức."},
                    {"en": "So compelling was the evidence that the panel revised its guidelines.", "vi": "Bằng chứng thuyết phục đến mức hội đồng đã sửa đổi các hướng dẫn của mình."},
                    {"en": "Attached to this report are the raw benchmark tables.", "vi": "Đính kèm báo cáo này là các bảng số liệu đo kiểm gốc."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "Here comes he!",
                        "right": "Here he comes! (nhưng: Here comes the bus!)",
                        "note_vi": "Khi chủ ngữ là đại từ nhân xưng (he, she, it, they), KHÔNG đảo động từ lên trước chủ ngữ.",
                    },
                    {
                        "wrong": "So fierce the storm was that power failed.",
                        "right": "So fierce was the storm that power failed.",
                        "note_vi": "Khi đưa 'So + Adj' lên đầu câu, bắt buộc đảo động từ 'was' lên trước chủ ngữ 'the storm'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "Beneath the calm surface ___ complex underwater currents.",
                        "options": ["lies", "lie", "do lie", "are lying"],
                        "answer_index": 1,
                        "explanation_vi": "Chủ ngữ thật ở phía sau là số nhiều 'complex underwater currents' -> động từ số nhiều 'lie' (không mượn 'do').",
                    },
                    {
                        "question": "___ was the demand for open tools that downloads doubled overnight.",
                        "options": ["So", "Such", "Very", "Too"],
                        "answer_index": 1,
                        "explanation_vi": "Cấu trúc 'Such + be + N + that ...' (Such was the demand that...).",
                    },
                    {
                        "question": "Which sentence is grammatically CORRECT?",
                        "options": [
                            "Into the auditorium walked they.",
                            "Equally crucial are the long-term maintenance costs.",
                            "So complex the algorithm was that few understood it.",
                            "Behind the desk does sit the chief editor.",
                        ],
                        "answer_index": 1,
                        "explanation_vi": "Fronting bổ ngữ 'Equally crucial' + động từ 'are' chia theo chủ ngữ số nhiều 'costs'.",
                    },
                ],
            },
            {
                "id": "c2-03-complex-concession",
                "order": 3,
                "level": "C2",
                "category": "Mệnh đề nhượng bộ",
                "title": "Mệnh đề nhượng bộ bậc cao (Adj + as/though, Much as, Be that as it may)",
                "summary": "Thể hiện tư duy phản biện sắc sảo, thừa nhận mặt đối lập một cách tinh tế mà không lặp lại 'Although / But'.",
                "explanation_vi": (
                    "Ở trình độ C2, nhượng bộ được thể hiện đa dạng và cô đọng hơn rất nhiều: "
                    "1) 'Adj / Adv / N (không mạo từ) + as / though + S + V': ví dụ 'Brilliantly though she argued, the motion failed.' "
                    "2) 'Much as + S + V': dùng với động từ chỉ cảm xúc/quan điểm (admire, respect, agree). "
                    "3) 'Try as I might / Strange as it may seem / Be that as it may' (Dẫu vậy đi chăng nữa) tạo chuyển ý cực kỳ tự nhiên."
                ),
                "formulas": [
                    "Adj / Adv + as / though + S + V, S + V",
                    "Danh từ (KHÔNG a/an) + as / though + S + be, S + V (Child though he was...)",
                    "Much as + S + admire / respect / appreciate + O, S + V",
                    "Be that as it may, + S + V (Dẫu vậy đi chăng nữa)",
                ],
                "examples": [
                    {"en": "Much as I admire the design, the implementation remains impractical.", "vi": "Dù tôi rất ngưỡng mộ thiết kế đó, việc triển khai vẫn thiếu thực tế."},
                    {"en": "Exhausted though they were, the volunteers finished cataloging every entry.", "vi": "Dù kiệt sức, các tình nguyện viên vẫn hoàn tất việc lập danh mục mọi mục từ."},
                    {"en": "The budget was tight; be that as it may, quality was never compromised.", "vi": "Ngân sách eo hẹp; dẫu vậy đi chăng nữa, chất lượng chưa bao giờ bị đánh đổi."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "A genius though he was, he missed the obvious flaw.",
                        "right": "Genius though he was, he missed the obvious flaw.",
                        "note_vi": "Khi đưa danh từ lên đầu cấu trúc 'N + though/as + S + be', phải LƯỢC BỎ mạo từ 'a/an'.",
                    },
                    {
                        "wrong": "Although exhausting as the climb was, the view was worth it.",
                        "right": "Exhausting as the climb was, the view was worth it.",
                        "note_vi": "Không dùng đồng thời 'Although' cùng với cấu trúc 'Adj + as/though'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "___ as I respect his scholarship, I cannot endorse this conclusion.",
                        "options": ["Many", "Much", "Very", "Although"],
                        "answer_index": 1,
                        "explanation_vi": "Cấu trúc cố định 'Much as + S + V' (= Mặc dù tôi rất...).",
                    },
                    {
                        "question": "___ though it may seem, slower reading often improves retention.",
                        "options": ["Strangely", "Paradoxical", "Despite", "Although"],
                        "answer_index": 1,
                        "explanation_vi": "Động từ nối 'seem' đi với tính từ -> 'Paradoxical though it may seem'.",
                    },
                    {
                        "question": "___ though she was, she led the entire research consortium.",
                        "options": ["A newcomer", "Newcomer", "The newcomer", "Being newcomer"],
                        "answer_index": 1,
                        "explanation_vi": "Bỏ mạo từ 'a/an' khi đưa danh từ lên đầu câu nhượng bộ -> 'Newcomer though she was'.",
                    },
                ],
            },
            {
                "id": "c2-04-advanced-modals-nuance",
                "order": 4,
                "level": "C2",
                "category": "Động từ khuyết thiếu nâng cao",
                "title": "Sắc thái tinh tế của động từ khuyết thiếu (Needn't have, Would, Dare)",
                "summary": "Phân biệt chuẩn xác các sắc thái bản xứ: didn't need to ≠ needn't have, would chỉ sự khăng khăng/thói quen quá khứ, may well và might as well.",
                "explanation_vi": (
                    "1) 'didn't need to V' = không cần thiết nên ĐÃ KHÔNG làm; còn 'needn't have V3' = ĐÃ LÀM rồi nhưng hóa ra không cần. "
                    "2) 'would + V' không chỉ là điều kiện mà còn diễn tả thói quen lặp lại trong quá khứ (chỉ dùng với động từ hành động, không dùng với stative verbs như live/own) hoặc sự từ chối kiên quyết ('The engine wouldn't start'). "
                    "3) 'may/might well + V' = rất có khả năng; 'might as well + V' = đằng nào cũng vậy, làm luôn cho rồi."
                ),
                "formulas": [
                    "didn't need to V (không cần & không làm) ≠ needn't have V3 (đã làm nhưng thừa)",
                    "would + V (thói quen hành động quá khứ) | wouldn't + V (từ chối/bướng bỉnh)",
                    "may/might well + V (rất có khả năng) | might as well + V (chi bằng làm luôn)",
                ],
                "examples": [
                    {"en": "We needn't have printed the handouts; everyone used the digital version.", "vi": "Lẽ ra ta chẳng cần in tài liệu phát tay (nhưng đã lỡ in rồi); ai cũng dùng bản điện tử."},
                    {"en": "Every evening my grandfather would tell us folktales on the porch.", "vi": "Mỗi tối ông nội tôi thường kể chuyện dân gian cho chúng tôi nghe ngoài hiên."},
                    {"en": "Since the rain shows no sign of stopping, we might as well stay and study.", "vi": "Vì trời mưa chưa có dấu hiệu tạnh, chi bằng ta ở lại học luôn."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "When I was young, I would live in a small coastal town.",
                        "right": "When I was young, I used to live in a small coastal town.",
                        "note_vi": "'would' không dùng cho trạng thái quá khứ ('live, have, love'); phải dùng 'used to'.",
                    },
                    {
                        "wrong": "He needn't to worry about the fees.",
                        "right": "He needn't worry about the fees. / He doesn't need to worry.",
                        "note_vi": "Khi dùng như động từ khuyết thiếu ('needn't'), theo sau là V nguyên mẫu không 'to'.",
                    },
                ],
                "quiz": [
                    {
                        "question": "I took an umbrella, which turned out to be pointless because it stayed sunny. I ___ it.",
                        "options": ["didn't need to take", "needn't have taken", "mustn't have taken", "couldn't take"],
                        "answer_index": 1,
                        "explanation_vi": "Đã mang theo ô rồi nhưng hóa ra không cần -> 'needn't have taken'.",
                    },
                    {
                        "question": "The legacy software ___ open the new file format no matter what we tried.",
                        "options": ["used not to", "wouldn't", "needn't", "shouldn't"],
                        "answer_index": 1,
                        "explanation_vi": "'wouldn't' diễn tả vật/người nhất quyết không chịu hoạt động trong quá khứ.",
                    },
                    {
                        "question": "This breakthrough ___ redefine how languages are taught globally.",
                        "options": ["might as well", "may well", "would rather", "had better"],
                        "answer_index": 1,
                        "explanation_vi": "'may well + V' mang nghĩa 'rất có khả năng cao sẽ...'.",
                    },
                ],
            },
            {
                "id": "c2-05-parallelism-rhetoric",
                "order": 5,
                "level": "C2",
                "category": "Tu từ & Nhịp điệu",
                "title": "Cấu trúc song song (Parallelism), Tương phản & Nhịp điệu câu văn",
                "summary": "Viết câu văn cân đối, sang trọng và có sức thuyết phục cao với Parallelism và cặp liên từ tương hỗ (not only... but also, neither... nor, rather than).",
                "explanation_vi": (
                    "Cấu trúc song song đòi hỏi các yếu tố được liệt kê hoặc nối bằng liên từ (and, or, but, than, as well as, either...or, neither...nor, not only...but also) "
                    "phải có CÙNG DẠNG NGỮ PHÁP (cùng danh từ, cùng V-ing, cùng to-V hoặc cùng mệnh đề). "
                    "Kiểm tra vị trí của liên từ tương hỗ: đặt 'not only' ngay trước phần song song với 'but also' để đạt độ chính xác tuyệt đối."
                ),
                "formulas": [
                    "Song song chuỗi: A, B, and C (cùng từ loại / cấu trúc)",
                    "Liên từ tương hỗ: both X and Y | either X or Y | neither X nor Y | not only X but also Y",
                    "So sánh song song: To V ... is better than to V ... | V-ing ... rather than V-ing ...",
                ],
                "examples": [
                    {"en": "Effective learning requires curiosity, discipline, and consistent reflection.", "vi": "Việc học hiệu quả đòi hỏi sự tò mò, tính kỷ luật và sự chiêm nghiệm đều đặn."},
                    {"en": "The platform aims not only to define words accurately but also to contextualize them.", "vi": "Nền tảng không chỉ hướng tới định nghĩa từ chính xác mà còn đặt chúng vào ngữ cảnh."},
                    {"en": "They chose to build local-first tools rather than rely on fragile external quotas.", "vi": "Họ chọn xây dựng công cụ ưu tiên cục bộ thay vì phụ thuộc vào hạn mức bên ngoài dễ gián đoạn."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "The workshop covers reading faster, how to take notes, and vocabulary expansion.",
                        "right": "The workshop covers reading faster, taking effective notes, and expanding vocabulary.",
                        "note_vi": "Cả 3 thành phần liệt kê cần đồng bộ cùng dạng V-ing.",
                    },
                    {
                        "wrong": "She not only spoke to the students but also the parents.",
                        "right": "She spoke not only to the students but also to the parents.",
                        "note_vi": "Đặt 'not only' sau động từ 'spoke' để 2 cụm giới từ 'to the students' và 'to the parents' song song hoàn hảo.",
                    },
                ],
                "quiz": [
                    {
                        "question": "The new curriculum emphasizes critical thinking, collaborative problem-solving, and ___.",
                        "options": [
                            "to communicate clearly",
                            "clear communication",
                            "communicating clear",
                            "how to communicate",
                        ],
                        "answer_index": 1,
                        "explanation_vi": "Song song với hai cụm danh từ trước đó ('critical thinking', 'collaborative problem-solving') -> 'clear communication'.",
                    },
                    {
                        "question": "Neither the dataset ___ the methodology was questioned by the reviewers.",
                        "options": ["or", "nor", "and", "but"],
                        "answer_index": 1,
                        "explanation_vi": "Cặp liên từ tương hỗ chuẩn là 'neither ... nor ...'.",
                    },
                    {
                        "question": "Which sentence maintains strict parallelism?",
                        "options": [
                            "He likes hiking, swimming, and to cycle.",
                            "The app is fast, reliable, and operates offline.",
                            "The tool is designed to index rapidly, query locally, and render cleanly.",
                            "She wants both to finish early and going home.",
                        ],
                        "answer_index": 2,
                        "explanation_vi": "Cả 3 cụm động từ 'index rapidly, query locally, and render cleanly' song song hoàn hảo sau 'to'.",
                    },
                ],
            },
            {
                "id": "c2-06-cohesion-lexical-precision",
                "order": 6,
                "level": "C2",
                "category": "Mạch lạc văn bản",
                "title": "Liên kết mạch văn (Cohesion), Chuỗi tham chiếu & Tránh Dangling Modifiers",
                "summary": "Gắn kết đoạn văn trôi chảy bằng Shell Nouns (this phenomenon, such measures), nguyên tắc Cũ -> Mới và loại bỏ lỗi mơ hồ tham chiếu.",
                "explanation_vi": (
                    "Đoạn văn C2 không phụ thuộc vào quá nhiều từ nối cơ học (Firstly, Moreover) mà dùng liên kết nội tại: "
                    "1) Shell Nouns (Danh từ bao quát): dùng 'This + danh từ tóm tắt' (this trend, this discrepancy, such a shift, this approach) ở đầu câu sau thay vì dùng đại từ 'This' đứng trơ trọi dễ gây mơ hồ. "
                    "2) Nguyên tắc Given-to-New: đặt thông tin đã biết ở đầu câu và thông tin mới quan trọng ở cuối câu. "
                    "3) Kiểm soát chặt chẽ bổ ngữ đầu câu (Modifiers) để chủ ngữ chính luôn khớp logic với cụm bổ ngữ."
                ),
                "formulas": [
                    "Shell Noun: This / These / Such + [phenomenon / shift / disparity / approach] + V",
                    "Given -> New: Câu 1 kết thúc bằng [X] -> Câu 2 mở đầu bằng tham chiếu đến [X]",
                    "Kiểm tra Modifier: [Cụm bổ ngữ đầu câu], [Chủ ngữ thực hiện/chịu tác động trực tiếp] + V",
                ],
                "examples": [
                    {"en": "Urban temperatures have risen steadily. This trend underscores the urgency of green corridors.", "vi": "Nhiệt độ đô thị đã tăng đều đặn. Xu hướng này nhấn mạnh tính cấp thiết của các hành lang xanh."},
                    {"en": "Despite lacking formal training, she mastered acoustic phonetics within a year.", "vi": "Dù thiếu đào tạo chính quy, cô ấy vẫn làm chủ ngữ âm học âm thanh trong vòng một năm."},
                    {"en": "Such methodological rigor distinguishes reproducible science from mere speculation.", "vi": "Sự chặt chẽ về phương pháp như vậy phân biệt khoa học có thể tái lập với suy đoán đơn thuần."},
                ],
                "common_mistakes": [
                    {
                        "wrong": "Emissions rose while funding fell. This worried policymakers.",
                        "right": "Emissions rose while funding fell. This widening gap worried policymakers.",
                        "note_vi": "Đại từ 'This' đứng một mình không rõ chỉ vế nào; thêm Shell Noun ('This widening gap') làm ý sáng rõ ngay lập tức.",
                    },
                    {
                        "wrong": "Having analyzed the corpus, several unexpected patterns emerged.",
                        "right": "Having analyzed the corpus, the researchers identified several unexpected patterns.",
                        "note_vi": "'several unexpected patterns' không thể tự phân tích kho ngữ liệu -> phải đưa 'the researchers' làm chủ ngữ.",
                    },
                ],
                "quiz": [
                    {
                        "question": "Vocabulary retention drops sharply without review. ___ highlights why spaced repetition works.",
                        "options": ["This", "This steep forgetting curve", "It", "Which"],
                        "answer_index": 1,
                        "explanation_vi": "Shell Noun 'This steep forgetting curve' vừa chính xác vừa tạo mạch liên kết học thuật C2.",
                    },
                    {
                        "question": "Identify the sentence FREE of dangling modifiers:",
                        "options": [
                            "Running to catch the train, my notebook fell out of my bag.",
                            "After reviewing the rubric, the essay was rewritten completely.",
                            "Exhausted by the long commute, Minh decided to study on the bus.",
                            "To improve pronunciation, recordings should be listened to daily.",
                        ],
                        "answer_index": 2,
                        "explanation_vi": "'Minh' chính là chủ thể bị 'Exhausted by the long commute' -> hoàn toàn khớp logic.",
                    },
                    {
                        "question": "What does the 'Given-to-New' principle recommend for sentence flow?",
                        "options": [
                            "Start every sentence with a brand-new unrelated idea.",
                            "Anchor the start of a sentence in familiar context and place new emphasis at the end.",
                            "Avoid repeating any concept across consecutive sentences.",
                            "Replace all nouns with 'it' and 'this'.",
                        ],
                        "answer_index": 1,
                        "explanation_vi": "Mở câu bằng thông tin đã biết và kết câu bằng thông tin mới tạo dòng chảy tự nhiên cho người đọc.",
                    },
                ],
            },
        ],
    },
]


# ===========================================================================
# 2. 12 CURATED ACADEMIC & PRACTICAL VOCABULARY TOPICS (36 VERIFIED WORDS EACH)
# ===========================================================================

TOPIC_CATALOG: list[dict[str, Any]] = [
    {
        "slug": "education",
        "name_vi": "Giáo dục & Học thuật",
        "name_en": "Education & Academia",
        "description_vi": "Từ vựng cốt lõi về chương trình học, học bổng, phương pháp giảng dạy và nghiên cứu đại học.",
        "icon": "graduation-cap",
        "accent_color": "#14B8A6",
        "level_range": "B1–C1",
        "words": [
            "curriculum", "scholarship", "literacy", "tuition", "pedagogy", "syllabus",
            "academic", "graduate", "assignment", "lecture", "diploma", "mentor",
            "undergraduate", "dissertation", "enrollment", "assessment", "faculty", "seminar",
            "vocational", "proficiency", "compulsory", "discipline", "intellectual", "comprehension",
            "institution", "qualification", "bachelor", "methodology", "plagiarism", "cognitive",
            "extracurricular", "certificate", "alumni", "illiteracy", "thesis", "campus",
        ],
    },
    {
        "slug": "environment",
        "name_vi": "Môi trường & Khí hậu",
        "name_en": "Environment & Climate",
        "description_vi": "Hệ sinh thái, biến đổi khí hậu, năng lượng tái tạo, bảo tồn thiên nhiên và phát triển bền vững.",
        "icon": "leaf",
        "accent_color": "#10B981",
        "level_range": "B1–C1",
        "words": [
            "ecosystem", "ecology", "sustainable", "emission", "deforestation", "renewable",
            "conservation", "pollution", "climate", "habitat", "recycle", "drought",
            "extinction", "contamination", "atmosphere", "degradation", "fossil", "glacier",
            "greenhouse", "mitigate", "organic", "pesticide", "erosion", "wildlife",
            "ecological", "deplete", "waste", "ozone", "sanctuary", "solar",
            "carbon", "catastrophe", "flood", "preserve", "toxic", "biodegradable",
        ],
    },
    {
        "slug": "technology",
        "name_vi": "Công nghệ & Kỹ thuật số",
        "name_en": "Technology & Digital Era",
        "description_vi": "Thuật toán, tự động hóa, phần mềm, phần cứng, hạ tầng mạng và đổi mới sáng tạo số.",
        "icon": "cpu",
        "accent_color": "#06B6D4",
        "level_range": "B1–C1",
        "words": [
            "algorithm", "automation", "artificial", "security", "innovation", "digital",
            "software", "hardware", "bandwidth", "encryption", "prototype", "virtual",
            "database", "interface", "network", "wireless", "processor", "robotics",
            "semiconductor", "simulation", "application", "electronics", "biometric", "browser",
            "computing", "device", "download", "gadget", "infrastructure", "microchip",
            "obsolete", "platform", "satellite", "server", "storage", "telecommunication",
        ],
    },
    {
        "slug": "health",
        "name_vi": "Sức khỏe & Y tế",
        "name_en": "Health & Medicine",
        "description_vi": "Dinh dưỡng, miễn dịch, chẩn đoán, điều trị, sức khỏe tinh thần và phòng bệnh cộng đồng.",
        "icon": "heart-pulse",
        "accent_color": "#F43F5E",
        "level_range": "B1–C1",
        "words": [
            "nutrition", "immunity", "diagnosis", "symptom", "therapy", "vaccine",
            "chronic", "epidemic", "hygiene", "metabolism", "prescription", "rehabilitation",
            "sedentary", "vitality", "allergy", "antibiotic", "cardiovascular", "contagious",
            "deficiency", "fatigue", "infection", "insomnia", "longevity", "obesity",
            "pandemic", "pharmaceutical", "preventive", "psychological", "recovery", "sanitation",
            "stamina", "surgeon", "treatment", "fitness", "mental", "clinical",
        ],
    },
    {
        "slug": "economy",
        "name_vi": "Kinh tế & Tài chính",
        "name_en": "Economy & Finance",
        "description_vi": "Lạm phát, đầu tư, ngân sách, thương mại quốc tế, thuế khóa và thị trường tài chính.",
        "icon": "trending-up",
        "accent_color": "#F59E0B",
        "level_range": "B2–C1",
        "words": [
            "inflation", "recession", "revenue", "investment", "subsidy", "tariff",
            "budget", "commerce", "commodity", "currency", "deficit", "dividend",
            "entrepreneur", "equity", "expenditure", "export", "fiscal", "gdp",
            "import", "incentive", "interest", "liability", "liquidity", "economics",
            "market", "monetary", "monopoly", "mortgage", "prosperity", "bankruptcy",
            "shareholder", "stimulus", "surplus", "taxation", "trade", "capital",
        ],
    },
    {
        "slug": "science",
        "name_vi": "Khoa học & Nghiên cứu",
        "name_en": "Science & Research",
        "description_vi": "Giả thuyết, thực nghiệm, bằng chứng khoa học, vật lý, sinh học, hóa học và phương pháp phân tích.",
        "icon": "flask-conical",
        "accent_color": "#8B5CF6",
        "level_range": "B1–C2",
        "words": [
            "hypothesis", "experiment", "evidence", "empirical", "molecule", "gravity",
            "analysis", "astronomy", "biology", "catalyst", "chemistry", "data",
            "discovery", "evolution", "formula", "genetics", "laboratory", "microscope",
            "observation", "organism", "particle", "phenomenon", "physics", "quantum",
            "radiation", "research", "specimen", "spectrum", "synthesis", "theory",
            "variable", "velocity", "anatomy", "botany", "geology", "validate",
        ],
    },
    {
        "slug": "culture",
        "name_vi": "Văn hóa & Nghệ thuật",
        "name_en": "Culture & Arts",
        "description_vi": "Di sản, truyền thống, ẩm thực, kiến trúc, văn học, lễ hội và giao thoa văn hóa toàn cầu.",
        "icon": "landmark",
        "accent_color": "#EC4899",
        "level_range": "B1–C1",
        "words": [
            "heritage", "tradition", "ritual", "cuisine", "folklore", "artifact",
            "aesthetic", "architecture", "ceremony", "civilization", "contemporary", "custom",
            "diversity", "emblem", "exhibition", "festival", "gallery", "harmony",
            "identity", "indigenous", "legacy", "literature", "masterpiece", "monument",
            "mosaic", "mythology", "orchestra", "patriotism", "renaissance", "sculpture",
            "symbolism", "theater", "tolerance", "value", "artistic", "ancestry",
        ],
    },
    {
        "slug": "work",
        "name_vi": "Công việc & Sự nghiệp",
        "name_en": "Work & Career",
        "description_vi": "Tuyển dụng, năng suất, lãnh đạo, đàm phán, thăng tiến và kỹ năng làm việc trong môi trường chuyên nghiệp.",
        "icon": "briefcase",
        "accent_color": "#0EA5E9",
        "level_range": "A2–B2",
        "words": [
            "colleague", "promotion", "deadline", "productivity", "internship", "resume",
            "accountability", "apprentice", "burnout", "career", "collaboration", "compensation",
            "competence", "corporate", "delegation", "efficiency", "employee", "employer",
            "freelance", "hierarchy", "initiative", "interview", "leadership", "management",
            "negotiation", "occupation", "overtime", "pension", "profession", "recruitment",
            "redundancy", "resign", "salary", "supervise", "workforce", "employment",
        ],
    },
    {
        "slug": "travel",
        "name_vi": "Du lịch & Khám phá",
        "name_en": "Travel & Exploration",
        "description_vi": "Lịch trình, lưu trú, hàng không, thủ tục xuất nhập cảnh và trải nghiệm khám phá thế giới.",
        "icon": "compass",
        "accent_color": "#2DD4BF",
        "level_range": "A2–B2",
        "words": [
            "itinerary", "destination", "accommodation", "excursion", "passport", "souvenir",
            "adventure", "airline", "backpack", "boarding", "commute", "compass",
            "cruise", "customs", "departure", "embassy", "expedition", "hospitality",
            "immigration", "journey", "landmark", "luggage", "navigation", "nomad",
            "passenger", "pilgrimage", "resort", "scenery", "sightseeing", "terminal",
            "tourism", "transit", "vacation", "visa", "voyage", "wanderlust",
        ],
    },
    {
        "slug": "media",
        "name_vi": "Truyền thông & Báo chí",
        "name_en": "Media & Journalism",
        "description_vi": "Báo chí, phát thanh truyền hình, kiểm duyệt, quảng cáo, độ tin cậy thông tin và truyền thông đại chúng.",
        "icon": "radio",
        "accent_color": "#6366F1",
        "level_range": "B1–C1",
        "words": [
            "broadcast", "journalism", "censorship", "propaganda", "editorial", "headline",
            "advertising", "audience", "bias", "campaign", "celebrity", "channel",
            "circulation", "columnist", "commentary", "correspondent", "credibility", "coverage",
            "documentary", "influence", "interview", "magazine", "mainstream", "misinformation",
            "narrative", "newspaper", "journalist", "radio", "press", "publication",
            "publicity", "television", "reporter", "satire", "sensational", "tabloid",
        ],
    },
    {
        "slug": "society",
        "name_vi": "Xã hội & Cộng đồng",
        "name_en": "Society & Community",
        "description_vi": "Bình đẳng, phúc lợi, đô thị hóa, nhân khẩu học, hội nhập cộng đồng và đạo đức xã hội.",
        "icon": "users",
        "accent_color": "#14B8A6",
        "level_range": "B1–C1",
        "words": [
            "community", "inequality", "welfare", "urbanization", "demographics", "integration",
            "activism", "altruism", "charity", "citizen", "cohesion", "consensus",
            "discrimination", "empathy", "equality", "ethics", "generation", "global",
            "homelessness", "humanitarian", "inclusion", "migration", "minority", "mobility",
            "philanthropy", "population", "poverty", "prejudice", "privilege", "reform",
            "solidarity", "stereotype", "suburb", "unemployment", "volunteer", "civic",
        ],
    },
    {
        "slug": "law",
        "name_vi": "Pháp luật & Chính sách",
        "name_en": "Law & Governance",
        "description_vi": "Hiến pháp, lập pháp, tố tụng, hợp đồng, quyền tài phán và thực thi công lý.",
        "icon": "scale",
        "accent_color": "#F97316",
        "level_range": "B2–C2",
        "words": [
            "legislation", "constitution", "verdict", "jurisdiction", "plaintiff", "defendant",
            "advocate", "amendment", "appeal", "arbitration", "attorney", "bail",
            "compliance", "contract", "conviction", "court", "crime", "custody",
            "decree", "deterrent", "enforce", "evidence", "felony", "fraud",
            "guilty", "illegal", "imprisonment", "innocent", "judge", "jury",
            "justice", "lawsuit", "litigation", "offense", "penalty", "prosecute",
        ],
    },
]

# ===========================================================================
# 3. COMPLETE 44 STANDARD ENGLISH IPA PHONEMES (12 + 8 + 24)
# ===========================================================================

IPA_CHART_SPEC: dict[str, list[dict[str, Any]]] = {
    "monophthongs": [
        {
            "id": "mono-i-long",
            "symbol": "iː",
            "name_vi": "Nguyên âm /iː/ dài",
            "category": "monophthongs",
            "voiced": None,
            "tongue_position_vi": "Lưỡi nâng cao và đẩy sát ra phía trước, gần vòm miệng cứng.",
            "lip_shape_vi": "Môi kéo căng nhẹ sang hai bên như đang mỉm cười.",
            "airflow_tip_vi": "Kéo dài luồng hơi ổn định khoảng gấp rưỡi âm /ɪ/ ngắn (ví dụ: sheep ≠ ship).",
            "common_spellings": ["ee (see)", "ea (read)", "ie (piece)", "e (be)"],
            "example_words": ["see", "sheep", "read", "teacher"],
        },
        {
            "id": "mono-i-short",
            "symbol": "ɪ",
            "name_vi": "Nguyên âm /ɪ/ ngắn",
            "category": "monophthongs",
            "voiced": None,
            "tongue_position_vi": "Lưỡi hơi thấp và lùi hơn so với /iː/, thả lỏng cơ lưỡi.",
            "lip_shape_vi": "Môi mở nhẹ, hoàn toàn thư giãn, không kéo căng.",
            "airflow_tip_vi": "Phát âm ngắn, dứt khoát và hơi ngả về âm 'i-ê' nhẹ kiểu bản xứ.",
            "common_spellings": ["i (sit)", "y (gym)", "ui (build)", "u (busy)"],
            "example_words": ["sit", "ship", "busy", "build"],
        },
        {
            "id": "mono-u-short",
            "symbol": "ʊ",
            "name_vi": "Nguyên âm /ʊ/ ngắn",
            "category": "monophthongs",
            "voiced": None,
            "tongue_position_vi": "Phần sau lưỡi nâng cao vừa phải nhưng thả lỏng hơn /uː/.",
            "lip_shape_vi": "Môi hơi tròn nhẹ, không chu mạnh ra phía trước.",
            "airflow_tip_vi": "Âm ngắn, gọn, nằm giữa 'u' và 'ư' nhẹ (book, good).",
            "common_spellings": ["oo (book)", "u (put)", "ou (could)"],
            "example_words": ["book", "put", "good", "could"],
        },
        {
            "id": "mono-u-long",
            "symbol": "uː",
            "name_vi": "Nguyên âm /uː/ dài",
            "category": "monophthongs",
            "voiced": None,
            "tongue_position_vi": "Phần sau lưỡi nâng cao sát vòm mềm.",
            "lip_shape_vi": "Môi chu tròn nhỏ và căng rõ rệt về phía trước.",
            "airflow_tip_vi": "Kéo dài hơi đều, tránh rút ngắn thành /ʊ/ (food ≠ foot).",
            "common_spellings": ["oo (food)", "ue (blue)", "u (rule)", "ew (new)"],
            "example_words": ["food", "blue", "moon", "school"],
        },
        {
            "id": "mono-e",
            "symbol": "e",
            "name_vi": "Nguyên âm /e/ ngắn",
            "category": "monophthongs",
            "voiced": None,
            "tongue_position_vi": "Lưỡi đặt ở độ cao trung bình phía trước, đầu lưỡi chạm nhẹ răng dưới.",
            "lip_shape_vi": "Môi mở tự nhiên, hơi giãn nhẹ sang hai bên.",
            "airflow_tip_vi": "Phát âm ngắn và rõ, khép miệng hơn âm /æ/ (bed ≠ bad).",
            "common_spellings": ["e (bed)", "ea (head)", "ie (friend)", "ai (said)"],
            "example_words": ["bed", "head", "friend", "said"],
        },
        {
            "id": "mono-schwa",
            "symbol": "ə",
            "name_vi": "Âm Schwa /ə/ (nguyên âm trung tính)",
            "category": "monophthongs",
            "voiced": None,
            "tongue_position_vi": "Lưỡi ở vị trí trung tâm, thả lỏng hoàn toàn.",
            "lip_shape_vi": "Môi mở rất nhẹ, không căng, không tròn.",
            "airflow_tip_vi": "Âm phổ biến nhất tiếng Anh — luôn xuất hiện ở âm tiết KHÔNG nhấn trọng âm, đọc thật nhẹ và lướt như 'ơ' ngắn.",
            "common_spellings": ["a (about)", "er (teacher)", "u (support)", "o (today)"],
            "example_words": ["about", "teacher", "banana", "support"],
        },
        {
            "id": "mono-er-long",
            "symbol": "ɜː",
            "name_vi": "Nguyên âm /ɜː/ dài",
            "category": "monophthongs",
            "voiced": None,
            "tongue_position_vi": "Giữa lưỡi nâng nhẹ ở vị trí trung tâm; Anh-Mỹ cong nhẹ đầu lưỡi (r-colored /ɝ/).",
            "lip_shape_vi": "Môi mở vừa, hơi chu nhẹ ở giữa.",
            "airflow_tip_vi": "Kéo dài âm 'ơ' trầm ấm và rõ nét (luôn rơi vào âm tiết nhấn trọng âm).",
            "common_spellings": ["ir (bird)", "or (work)", "ear (learn)", "ur (turn)"],
            "example_words": ["bird", "work", "learn", "world"],
        },
        {
            "id": "mono-o-long",
            "symbol": "ɔː",
            "name_vi": "Nguyên âm /ɔː/ dài",
            "category": "monophthongs",
            "voiced": None,
            "tongue_position_vi": "Phần sau lưỡi hạ thấp-trung bình và kéo nhẹ về sau.",
            "lip_shape_vi": "Môi tròn gọn và hơi nhô ra phía trước.",
            "airflow_tip_vi": "Kéo dài luồng hơi tròn trịa, âm sâu hơn 'o' tiếng Việt (door, walk).",
            "common_spellings": ["oor (door)", "or (more)", "al (walk)", "ough (thought)"],
            "example_words": ["door", "more", "walk", "thought"],
        },
        {
            "id": "mono-ae",
            "symbol": "æ",
            "name_vi": "Nguyên âm bẹt /æ/",
            "category": "monophthongs",
            "voiced": None,
            "tongue_position_vi": "Lưỡi hạ thấp sát đáy miệng, đầu lưỡi tì nhẹ sau răng cửa dưới.",
            "lip_shape_vi": "Hàm hạ rộng, khóe môi kéo ngang sang hai bên.",
            "airflow_tip_vi": "Pha trộn giữa 'a' và 'e' (hạ hàm kiểu 'a' nhưng phát âm gần 'e') — phân biệt cat ≠ cut và bad ≠ bed.",
            "common_spellings": ["a (cat, apple, happy, family)"],
            "example_words": ["cat", "apple", "happy", "family"],
        },
        {
            "id": "mono-wedge",
            "symbol": "ʌ",
            "name_vi": "Nguyên âm /ʌ/ ngắn",
            "category": "monophthongs",
            "voiced": None,
            "tongue_position_vi": "Giữa lưỡi hạ thấp-trung bình và thả lỏng.",
            "lip_shape_vi": "Môi mở tự nhiên, không tròn, không kéo căng.",
            "airflow_tip_vi": "Đọc ngắn, gọn như âm 'ă' pha 'ơ' nhẹ (cup, love, money).",
            "common_spellings": ["u (cup)", "o (love, money)", "ou (country)"],
            "example_words": ["cup", "love", "money", "country"],
        },
        {
            "id": "mono-a-long",
            "symbol": "ɑː",
            "name_vi": "Nguyên âm /ɑː/ dài",
            "category": "monophthongs",
            "voiced": None,
            "tongue_position_vi": "Phần sau lưỡi hạ rất thấp và kéo lùi về họng.",
            "lip_shape_vi": "Miệng mở rộng theo chiều dọc, môi thả lỏng hoàn toàn.",
            "airflow_tip_vi": "Kéo dài âm 'a' sâu và vang từ cuống họng; Anh-Mỹ thêm âm /r/ khi có chữ 'r' (car).",
            "common_spellings": ["ar (car, market)", "a (father)", "ear (heart)"],
            "example_words": ["car", "father", "heart", "market"],
        },
        {
            "id": "mono-o-short",
            "symbol": "ɒ",
            "name_vi": "Nguyên âm /ɒ/ ngắn (UK)",
            "category": "monophthongs",
            "voiced": None,
            "tongue_position_vi": "Cuống lưỡi hạ thấp và kéo về sau.",
            "lip_shape_vi": "Môi hơi tròn nhẹ và mở rộng hàm dưới.",
            "airflow_tip_vi": "Âm 'o' ngắn dứt khoát trong Anh-Anh (hot, dog); Anh-Mỹ thường mở rộng hơn thành /ɑː/.",
            "common_spellings": ["o (hot, dog, hospital)", "a sau w (watch)"],
            "example_words": ["hot", "dog", "watch", "hospital"],
        },
    ],
    "diphthongs": [
        {
            "id": "diph-ia",
            "symbol": "ɪə",
            "name_vi": "Nguyên âm đôi /ɪə/",
            "category": "diphthongs",
            "voiced": None,
            "tongue_position_vi": "Bắt đầu ở vị trí /ɪ/ phía trước cao rồi lướt mềm về trung tâm /ə/.",
            "lip_shape_vi": "Môi chuyển từ hơi giãn sang thả lỏng trung tính.",
            "airflow_tip_vi": "Nhấn rõ âm đầu /ɪ/, lướt thật nhẹ sang /ə/; Anh-Mỹ thường đọc có đuôi /ɪr/ (here, near).",
            "common_spellings": ["ere (here)", "ear (near, clear)", "ea (idea)"],
            "example_words": ["here", "near", "clear", "idea"],
        },
        {
            "id": "diph-ei",
            "symbol": "eɪ",
            "name_vi": "Nguyên âm đôi /eɪ/",
            "category": "diphthongs",
            "voiced": None,
            "tongue_position_vi": "Bắt đầu từ /e/ rồi nâng dần lưỡi lên vị trí /ɪ/.",
            "lip_shape_vi": "Môi mở vừa rồi kéo gọn nhẹ sang hai bên.",
            "airflow_tip_vi": "Giống 'ây' nhưng gọn và liền mạch, tránh tách rời hai âm tiết (day, make).",
            "common_spellings": ["ay (day)", "a_e (make)", "ai (rain)", "ea (great)"],
            "example_words": ["day", "make", "rain", "great"],
        },
        {
            "id": "diph-ua",
            "symbol": "ʊə",
            "name_vi": "Nguyên âm đôi /ʊə/",
            "category": "diphthongs",
            "voiced": None,
            "tongue_position_vi": "Khởi đầu từ /ʊ/ sau-cao rồi thả lỏng dần về trung tâm /ə/.",
            "lip_shape_vi": "Môi chuyển từ tròn nhẹ sang mở thư giãn.",
            "airflow_tip_vi": "Lướt mượt 'u-ơ' trong một hơi; nhiều giọng hiện đại có xu hướng đơn giản hóa thành /ɔː/ hoặc /ʊr/.",
            "common_spellings": ["our (tour)", "ure (pure, cure, sure)"],
            "example_words": ["tour", "pure", "cure", "sure"],
        },
        {
            "id": "diph-oi",
            "symbol": "ɔɪ",
            "name_vi": "Nguyên âm đôi /ɔɪ/",
            "category": "diphthongs",
            "voiced": None,
            "tongue_position_vi": "Lưỡi đi từ sau-thấp /ɔ/ trượt nhanh lên trước-cao /ɪ/.",
            "lip_shape_vi": "Môi tròn ở đầu âm rồi mở giãn sang ngang ở cuối âm.",
            "airflow_tip_vi": "Nhấn tròn âm /ɔ/ ban đầu rồi khép mượt sang /ɪ/ (boy, voice).",
            "common_spellings": ["oy (boy, enjoy)", "oi (choice, voice)"],
            "example_words": ["boy", "choice", "voice", "enjoy"],
        },
        {
            "id": "diph-ou",
            "symbol": "əʊ",
            "name_vi": "Nguyên âm đôi /əʊ/ (US: /oʊ/)",
            "category": "diphthongs",
            "voiced": None,
            "tongue_position_vi": "Bắt đầu từ giữa miệng /ə/ (Anh-Anh) hoặc /o/ (Anh-Mỹ) rồi nâng cuống lưỡi lên /ʊ/.",
            "lip_shape_vi": "Môi khép dần thành vòng tròn nhỏ ở cuối âm.",
            "airflow_tip_vi": "Đừng đọc cứng như 'ô' tiếng Việt; hãy khép môi tròn nhẹ về /ʊ/ ở đuôi (go, home).",
            "common_spellings": ["o (go)", "o_e (home, phone)", "ow (know)"],
            "example_words": ["go", "home", "know", "phone"],
        },
        {
            "id": "diph-ea",
            "symbol": "eə",
            "name_vi": "Nguyên âm đôi /eə/",
            "category": "diphthongs",
            "voiced": None,
            "tongue_position_vi": "Bắt đầu từ /e/ phía trước rồi trượt nhẹ về giữa /ə/.",
            "lip_shape_vi": "Môi mở vừa và thả lỏng dần, không chu môi.",
            "airflow_tip_vi": "Đọc liền 'e-ơ' mềm mại; Anh-Mỹ kết hợp âm /r/ cuối thành /er/ (care, hair).",
            "common_spellings": ["are (care, share)", "air (hair)", "ear (wear)"],
            "example_words": ["care", "hair", "wear", "share"],
        },
        {
            "id": "diph-ai",
            "symbol": "aɪ",
            "name_vi": "Nguyên âm đôi /aɪ/",
            "category": "diphthongs",
            "voiced": None,
            "tongue_position_vi": "Lưỡi hạ thấp mở rộng ở /a/ rồi trượt cao lên vị trí /ɪ/.",
            "lip_shape_vi": "Miệng mở rộng rồi khép nhẹ theo chuyển động lưỡi.",
            "airflow_tip_vi": "Mở hàm rõ ở đầu âm rồi lướt mượt sang /ɪ/ (time, light).",
            "common_spellings": ["i_e (time, price)", "igh (light)", "i (science)", "y (my)"],
            "example_words": ["time", "light", "price", "science"],
        },
        {
            "id": "diph-au",
            "symbol": "aʊ",
            "name_vi": "Nguyên âm đôi /aʊ/",
            "category": "diphthongs",
            "voiced": None,
            "tongue_position_vi": "Bắt đầu thấp-trước ở /a/ rồi nâng cuống lưỡi lên /ʊ/.",
            "lip_shape_vi": "Miệng mở rộng sau đó chu tròn rõ ở cuối âm.",
            "airflow_tip_vi": "Nhớ khép tròn môi ở cuối âm để phân biệt house /haʊs/ với các âm mở khác.",
            "common_spellings": ["ow (now)", "ou (house, sound, around)"],
            "example_words": ["now", "house", "sound", "around"],
        },
    ],
    "consonants": [
        {
            "id": "cons-p",
            "symbol": "p",
            "name_vi": "Phụ âm tắc vô thanh /p/",
            "category": "consonants",
            "voiced": False,
            "tongue_position_vi": "Lưỡi ở trạng thái tự nhiên, không tham gia cản hơi.",
            "lip_shape_vi": "Mím chặt hai môi rồi bật mở nhanh.",
            "airflow_tip_vi": "Âm VÔ THANH (cổ họng không rung), bật hơi rõ ở đầu âm tiết nhấn trọng âm (pen, paper).",
            "common_spellings": ["p (pen, stop)", "pp (happy)"],
            "example_words": ["pen", "paper", "happy", "stop"],
        },
        {
            "id": "cons-b",
            "symbol": "b",
            "name_vi": "Phụ âm tắc hữu thanh /b/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Lưỡi thả lỏng tự nhiên như khi phát âm /p/.",
            "lip_shape_vi": "Mím hai môi rồi bật mở nhẹ hơn /p/.",
            "airflow_tip_vi": "Âm HỮU THANH — đặt tay lên cổ họng sẽ cảm nhận dây thanh rung rõ (book, baby).",
            "common_spellings": ["b (book, job)", "bb (hobby)"],
            "example_words": ["book", "baby", "table", "job"],
        },
        {
            "id": "cons-t",
            "symbol": "t",
            "name_vi": "Phụ âm tắc lợi vô thanh /t/",
            "category": "consonants",
            "voiced": False,
            "tongue_position_vi": "Đầu lưỡi chặn chắc vào chân nướu răng trên (không chạm vào răng như 't' tiếng Việt).",
            "lip_shape_vi": "Môi mở tự nhiên theo nguyên âm kế tiếp.",
            "airflow_tip_vi": "VÔ THANH, bật hơi mạnh khi đứng đầu âm tiết nhấn (time, tea).",
            "common_spellings": ["t (time, water)", "tt (better)", "ed sau vô thanh (worked)"],
            "example_words": ["time", "tea", "water", "better"],
        },
        {
            "id": "cons-d",
            "symbol": "d",
            "name_vi": "Phụ âm tắc lợi hữu thanh /d/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Đầu lưỡi chạm chân nướu răng trên giống /t/.",
            "lip_shape_vi": "Môi thả lỏng, mở tự nhiên.",
            "airflow_tip_vi": "HỮU THANH, cổ họng rung và ít bật hơi hơn /t/ (day, door).",
            "common_spellings": ["d (day, good)", "dd (add)"],
            "example_words": ["day", "door", "study", "good"],
        },
        {
            "id": "cons-tf",
            "symbol": "tʃ",
            "name_vi": "Phụ âm tắc-xát vô thanh /tʃ/",
            "category": "consonants",
            "voiced": False,
            "tongue_position_vi": "Đầu lưỡi nâng chạm phần sau chân nướu rồi thả ra tạo luồng xát mạnh.",
            "lip_shape_vi": "Môi hơi chu nhẹ về phía trước.",
            "airflow_tip_vi": "VÔ THANH, bật luồng gió mạnh và sắc hơn âm 'ch' tiếng Việt (chair, watch).",
            "common_spellings": ["ch (chair, teacher)", "tch (watch)", "t + ure (nature)"],
            "example_words": ["chair", "teacher", "watch", "nature"],
        },
        {
            "id": "cons-d3",
            "symbol": "dʒ",
            "name_vi": "Phụ âm tắc-xát hữu thanh /dʒ/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Vị trí lưỡi giống hệt /tʃ/ (chạm sau chân nướu rồi thả xát).",
            "lip_shape_vi": "Môi hơi chu tròn nhẹ về phía trước.",
            "airflow_tip_vi": "HỮU THANH — kết hợp rung cổ họng rõ rệt, tránh đọc thành /z/ (job, bridge).",
            "common_spellings": ["j (job)", "g (page, energy)", "dge (bridge)"],
            "example_words": ["job", "page", "energy", "bridge"],
        },
        {
            "id": "cons-k",
            "symbol": "k",
            "name_vi": "Phụ âm tắc ngạc mềm vô thanh /k/",
            "category": "consonants",
            "voiced": False,
            "tongue_position_vi": "Phần cuống lưỡi nâng chạm vòm mềm rồi bật mạnh.",
            "lip_shape_vi": "Môi mở tự nhiên.",
            "airflow_tip_vi": "VÔ THANH, có luồng gió bật rõ ở đầu từ (key, cat) và nhớ bật nhẹ âm cuối (black, music).",
            "common_spellings": ["k (key)", "c (music)", "ck (black)", "ch (school)"],
            "example_words": ["key", "school", "music", "black"],
        },
        {
            "id": "cons-g",
            "symbol": "g",
            "name_vi": "Phụ âm tắc ngạc mềm hữu thanh /g/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Cuống lưỡi chạm vòm mềm giống /k/.",
            "lip_shape_vi": "Môi thả lỏng theo nguyên âm đi kèm.",
            "airflow_tip_vi": "HỮU THANH — rung dây thanh rõ, giữ âm cuối mềm khi kết thúc từ (big).",
            "common_spellings": ["g (go, green, big)", "gg (egg)"],
            "example_words": ["go", "green", "garden", "big"],
        },
        {
            "id": "cons-f",
            "symbol": "f",
            "name_vi": "Phụ âm xát môi-răng vô thanh /f/",
            "category": "consonants",
            "voiced": False,
            "tongue_position_vi": "Lưỡi thả lỏng nằm yên dưới khoang miệng.",
            "lip_shape_vi": "Răng cửa hàm trên đặt nhẹ lên mép trong của môi dưới.",
            "airflow_tip_vi": "VÔ THANH — thổi đều luồng hơi ma sát qua khe răng-môi, không rung cổ họng (fish, phone).",
            "common_spellings": ["f (fish)", "ff (coffee)", "ph (phone)", "gh (enough)"],
            "example_words": ["fish", "coffee", "phone", "enough"],
        },
        {
            "id": "cons-v",
            "symbol": "v",
            "name_vi": "Phụ âm xát môi-răng hữu thanh /v/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Lưỡi thả lỏng hoàn toàn.",
            "lip_shape_vi": "Răng cửa trên chạm nhẹ môi dưới giống hệt /f/.",
            "airflow_tip_vi": "HỮU THANH — đẩy hơi kèm rung cổ họng; đừng bỏ quên âm /v/ ở cuối từ như 'love'.",
            "common_spellings": ["v (very, voice, travel, love)"],
            "example_words": ["very", "voice", "travel", "love"],
        },
        {
            "id": "cons-theta",
            "symbol": "θ",
            "name_vi": "Phụ âm xát răng vô thanh /θ/ ('th' nhẹ)",
            "category": "consonants",
            "voiced": False,
            "tongue_position_vi": "Đầu lưỡi đưa nhẹ ra đặt giữa hai hàm răng trên và dưới.",
            "lip_shape_vi": "Môi mở nhẹ, thả lỏng.",
            "airflow_tip_vi": "VÔ THANH — thổi hơi nhẹ qua khe giữa lưỡi và răng trên; tuyệt đối không đọc thành 'thờ' tiếng Việt (think, health).",
            "common_spellings": ["th (think, thank, health, month)"],
            "example_words": ["think", "thank", "health", "month"],
        },
        {
            "id": "cons-eth",
            "symbol": "ð",
            "name_vi": "Phụ âm xát răng hữu thanh /ð/ ('th' rung)",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Đầu lưỡi đặt giữa hai hàm răng giống hệt /θ/.",
            "lip_shape_vi": "Môi mở tự nhiên, thư giãn.",
            "airflow_tip_vi": "HỮU THANH — rung cổ họng mạnh trong khi đẩy hơi qua đầu lưỡi; tránh đọc thành /d/ hoặc /z/ (this, mother).",
            "common_spellings": ["th (this, mother, weather, breathe)"],
            "example_words": ["this", "mother", "weather", "breathe"],
        },
        {
            "id": "cons-s",
            "symbol": "s",
            "name_vi": "Phụ âm xát lợi vô thanh /s/",
            "category": "consonants",
            "voiced": False,
            "tongue_position_vi": "Đầu lưỡi gần sát chân nướu trên, tạo rãnh hẹp ở giữa để khí thoát ra.",
            "lip_shape_vi": "Môi kéo nhẹ sang hai bên, răng khép gần nhau.",
            "airflow_tip_vi": "VÔ THANH — âm gió mảnh, rõ ràng (sun, science); đặc biệt chú ý phát âm đủ đuôi /s/ cuối từ.",
            "common_spellings": ["s (sun)", "ss (class)", "c trước e/i/y (city)", "sc (science)"],
            "example_words": ["sun", "city", "science", "class"],
        },
        {
            "id": "cons-z",
            "symbol": "z",
            "name_vi": "Phụ âm xát lợi hữu thanh /z/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Vị trí lưỡi giống hệt /s/ gần sát chân nướu trên.",
            "lip_shape_vi": "Môi kéo nhẹ, hàm răng khép gần.",
            "airflow_tip_vi": "HỮU THANH — nghe như tiếng ong vo ve, cổ họng rung mạnh (zoo, easy, music).",
            "common_spellings": ["z (zoo)", "s giữa nguyên âm (music, easy, reason)"],
            "example_words": ["zoo", "music", "easy", "reason"],
        },
        {
            "id": "cons-sh",
            "symbol": "ʃ",
            "name_vi": "Phụ âm xát sau lợi vô thanh /ʃ/",
            "category": "consonants",
            "voiced": False,
            "tongue_position_vi": "Thân lưỡi nâng nhẹ về phía vòm cứng, đầu lưỡi hơi lùi sau chân nướu.",
            "lip_shape_vi": "Môi chu tròn rõ về phía trước như khi ra dấu giữ im lặng ('suỵt').",
            "airflow_tip_vi": "VÔ THANH — luồng hơi dày, trầm và ấm hơn /s/ (she, nation).",
            "common_spellings": ["sh (she)", "s (sugar)", "ti (nation)", "ch (machine)"],
            "example_words": ["she", "sugar", "nation", "machine"],
        },
        {
            "id": "cons-zh",
            "symbol": "ʒ",
            "name_vi": "Phụ âm xát sau lợi hữu thanh /ʒ/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Lưỡi nâng giống hệt /ʃ/ (phía sau chân nướu).",
            "lip_shape_vi": "Môi hơi chu tròn về phía trước.",
            "airflow_tip_vi": "HỮU THANH — rung dây thanh đều và mềm mại, thường đứng giữa từ (vision, measure, pleasure).",
            "common_spellings": ["si (vision, decision)", "s trước ure (measure, pleasure)"],
            "example_words": ["vision", "measure", "pleasure", "decision"],
        },
        {
            "id": "cons-m",
            "symbol": "m",
            "name_vi": "Phụ âm mũi hai môi /m/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Lưỡi thả lỏng nằm yên trong khoang miệng.",
            "lip_shape_vi": "Mím kín nhẹ nhàng hai môi.",
            "airflow_tip_vi": "HỮU THANH — toàn bộ luồng hơi rung vang thoát qua đường mũi (man, home).",
            "common_spellings": ["m (man, music, home)", "mm (summer)"],
            "example_words": ["man", "summer", "music", "home"],
        },
        {
            "id": "cons-n",
            "symbol": "n",
            "name_vi": "Phụ âm mũi chân răng /n/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Đầu lưỡi áp kín vào chân nướu răng trên để chặn khí ra miệng.",
            "lip_shape_vi": "Môi mở tự nhiên.",
            "airflow_tip_vi": "HỮU THANH — hơi thoát êm qua mũi, giữ đầu lưỡi chạm nướu đủ lâu ở âm cuối (clean).",
            "common_spellings": ["n (name, night, clean)", "nn (dinner)"],
            "example_words": ["name", "night", "dinner", "clean"],
        },
        {
            "id": "cons-ng",
            "symbol": "ŋ",
            "name_vi": "Phụ âm mũi ngạc mềm /ŋ/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Cuống lưỡi nâng chạm chặt vòm mềm phía sau (giống vị trí /g/).",
            "lip_shape_vi": "Môi mở nhẹ tự nhiên.",
            "airflow_tip_vi": "HỮU THANH — vang mũi trầm như 'ng' tiếng Việt, không bật âm /g/ dư ở cuối 'sing' hay 'morning'.",
            "common_spellings": ["ng (sing, morning, strong)", "n trước k/g (english)"],
            "example_words": ["sing", "english", "morning", "strong"],
        },
        {
            "id": "cons-h",
            "symbol": "h",
            "name_vi": "Phụ âm xát thanh hầu vô thanh /h/",
            "category": "consonants",
            "voiced": False,
            "tongue_position_vi": "Lưỡi chuẩn bị sẵn theo hình dáng của nguyên âm ngay phía sau.",
            "lip_shape_vi": "Môi mở theo khẩu hình nguyên âm đi kèm.",
            "airflow_tip_vi": "VÔ THANH — thở ra một làn hơi nhẹ từ thanh quản, không gằn cổ (hat, behind).",
            "common_spellings": ["h (hat, house, happy, behind)", "wh (who)"],
            "example_words": ["hat", "house", "happy", "behind"],
        },
        {
            "id": "cons-l",
            "symbol": "l",
            "name_vi": "Phụ âm bên /l/ (Light L & Dark L)",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Đầu lưỡi chạm chân nướu trên; luồng hơi thoát sang hai bên mép lưỡi.",
            "lip_shape_vi": "Môi mở tự nhiên.",
            "airflow_tip_vi": "HỮU THANH — đầu từ đọc sáng (light), cuối từ nâng nhẹ cuống lưỡi tạo Dark /ɫ/ (travel, feel).",
            "common_spellings": ["l (light, love, family, travel)", "ll (call)"],
            "example_words": ["light", "love", "family", "travel"],
        },
        {
            "id": "cons-r",
            "symbol": "r",
            "name_vi": "Phụ âm tiếp cận /r/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Đầu lưỡi uốn nhẹ lên gần vòm miệng nhưng TUYỆT ĐỐI không chạm vào vòm hay nướu.",
            "lip_shape_vi": "Môi hơi chu nhẹ về phía trước.",
            "airflow_tip_vi": "HỮU THANH — khác hẳn âm 'r' rung tiếng Việt; phát âm mềm, trầm và tròn môi (red, story).",
            "common_spellings": ["r (red, right, story)", "wr (write)", "rr (sorry)"],
            "example_words": ["red", "right", "write", "story"],
        },
        {
            "id": "cons-w",
            "symbol": "w",
            "name_vi": "Bán nguyên âm hai môi /w/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Cuống lưỡi nâng cao như khi chuẩn bị phát âm /uː/.",
            "lip_shape_vi": "Chu tròn môi chặt thành vòng nhỏ rồi mở nhanh sang nguyên âm kế tiếp.",
            "airflow_tip_vi": "HỮU THANH — tránh để răng chạm môi như âm /v/ (water ≠ vater).",
            "common_spellings": ["w (water, window, world)", "u sau q (quick)"],
            "example_words": ["water", "window", "world", "quick"],
        },
        {
            "id": "cons-j",
            "symbol": "j",
            "name_vi": "Bán nguyên âm ngạc cứng /j/",
            "category": "consonants",
            "voiced": True,
            "tongue_position_vi": "Thân lưỡi nâng cao sát vòm cứng (giống /iː/) rồi trượt nhanh về nguyên âm sau.",
            "lip_shape_vi": "Môi hơi giãn nhẹ sang hai bên.",
            "airflow_tip_vi": "HỮU THANH — đọc mềm như 'd/gi' miền Nam lướt nhanh (yes, music /ˈmjuːzɪk/, future).",
            "common_spellings": ["y (yes, yellow)", "u/ew (music, future)"],
            "example_words": ["yes", "yellow", "music", "future"],
        },
    ],
}

# ===========================================================================
# 4. 8 CURATED ORIGINAL VIETNAMESE-ENGLISH STUDY GUIDES / CHEAT-SHEETS
# ===========================================================================

STUDY_RESOURCES: list[dict[str, Any]] = [
    {
        "slug": "12-thi-tieng-anh",
        "title": "Bảng 12 thì tiếng Anh & dấu hiệu nhận biết",
        "subtitle": "Hệ thống hóa toàn bộ 12 thì trên 3 trục thời gian (Quá khứ – Hiện tại – Tương lai) kèm mẹo tránh nhầm lẫn.",
        "group": "grammar",
        "group_label": "Ngữ pháp",
        "level": "A1–B2",
        "format": "cheat-sheet",
        "format_label": "Bảng tra nhanh",
        "reading_minutes": 7,
        "tags": ["tenses", "12 thì", "ngữ pháp cốt lõi", "IELTS", "TOEIC"],
        "sections": [
            {
                "heading": "1. Tư duy ma trận 3 × 4 để nhớ trọn 12 thì không cần học vẹt",
                "body_vi": (
                    "Thay vì thuộc lòng 12 công thức rời rạc, hãy nhớ tiếng Anh kết hợp 3 mốc thời gian "
                    "(Present, Past, Future) với 4 thể (Simple, Continuous, Perfect, Perfect Continuous). "
                    "Bất kỳ thì Continuous nào cũng có 'be + V-ing', bất kỳ thì Perfect nào cũng có 'have + V3/ed'."
                ),
                "bullets": [
                    "Simple (Đơn): thói quen, sự thật, sự kiện trọn vẹn tại một mốc thời gian.",
                    "Continuous (Tiếp diễn): nhấn mạnh hành động ĐANG diễn ra tại thời điểm đang xét.",
                    "Perfect (Hoàn thành): nhấn mạnh KẾT QUẢ tính đến trước một mốc thời gian.",
                    "Perfect Continuous (Hoàn thành tiếp diễn): nhấn mạnh ĐỘ DÀI QUÁ TRÌNH liên tục tới mốc thời gian.",
                ],
                "table": {
                    "headers": ["Thì", "Công thức khẳng định", "Dấu hiệu tiêu biểu", "Ví dụ chuẩn"],
                    "rows": [
                        ["Present Simple", "S + V(s/es)", "always, usually, every day", "She reads daily."],
                        ["Present Continuous", "S + am/is/are + V-ing", "now, at the moment, Look!", "They are studying now."],
                        ["Present Perfect", "S + have/has + V3/ed", "since, for, already, yet, ever", "I have finished 3 lessons."],
                        ["Present Perfect Cont.", "S + have/has + been + V-ing", "all morning, for 2 hours", "He has been practicing since 7 AM."],
                        ["Past Simple", "S + V2/ed", "yesterday, last week, in 2020", "We met last Friday."],
                        ["Past Continuous", "S + was/were + V-ing", "at 8 PM yesterday, while", "I was writing when you called."],
                        ["Past Perfect", "S + had + V3/ed", "by the time, before, after", "The train had left before we arrived."],
                        ["Past Perfect Cont.", "S + had + been + V-ing", "for hours before + Past Simple", "She had been waiting for an hour."],
                        ["Future Simple", "S + will + V-inf", "tomorrow, I think, promise", "I will send the notes soon."],
                        ["Future Continuous", "S + will + be + V-ing", "at this time tomorrow", "We will be flying at noon."],
                        ["Future Perfect", "S + will + have + V3/ed", "by 2030, by the end of...", "By May, I will have learned 500 words."],
                        ["Future Perfect Cont.", "S + will + have + been + V-ing", "by next year ... for 5 years", "She will have been teaching for 10 years."],
                    ],
                },
                "vocab_words": ["habit", "schedule", "duration", "milestone"],
            },
            {
                "heading": "2. 3 cặp thì người Việt hay nhầm nhất",
                "body_vi": (
                    "Trong bài thi và giao tiếp thực tế, hơn 70% lỗi chia thì tập trung vào 3 cặp dưới đây. "
                    "Hãy kiểm tra xem câu có MỐC THỜI GIAN ĐÃ KẾT THÚC hay không trước khi chọn đáp án."
                ),
                "bullets": [
                    "Past Simple vs. Present Perfect: có 'yesterday / ago / in 2021' -> BẮT BUỘC Past Simple; còn 'since / for / so far / recently' -> Present Perfect.",
                    "Will vs. Be going to: quyết định ngay lúc nói dùng 'will'; kế hoạch chuẩn bị sẵn hoặc có dấu hiệu rõ trước mắt dùng 'be going to'.",
                    "Stative Verbs (know, believe, own, understand, want): không chia ở dạng tiếp diễn (-ing) dù có từ 'now'.",
                ],
                "table": None,
                "vocab_words": ["already", "since", "eventually", "simultaneously"],
            },
        ],
    },
    {
        "slug": "44-am-ipa-trong-am",
        "title": "Hướng dẫn 44 âm IPA & quy tắc nhấn trọng âm",
        "subtitle": "Cách đọc phiên âm chuẩn từ điển UK/US, phân biệt cặp âm dễ nhầm và 6 quy tắc trọng âm chính xác cao.",
        "group": "pronunciation",
        "group_label": "Phát âm & IPA",
        "level": "A1–C1",
        "format": "guide",
        "format_label": "Hướng dẫn chi tiết",
        "reading_minutes": 8,
        "tags": ["IPA", "phát âm", "trọng âm", "UK vs US", "schwa"],
        "sections": [
            {
                "heading": "1. Cấu trúc bảng 44 âm IPA tiếng Anh chuẩn",
                "body_vi": (
                    "Bảng phiên âm quốc tế IPA cho tiếng Anh gồm 20 nguyên âm (12 nguyên âm đơn + 8 nguyên âm đôi) và 24 phụ âm. "
                    "Biết đọc IPA giúp bạn tự phát âm chính xác bất kỳ từ mới nào trong 235.000+ mục từ điển mà không cần đoán mò theo mặt chữ."
                ),
                "bullets": [
                    "Dấu hai chấm (ː) báo hiệu nguyên âm DÀI: /iː/, /uː/, /ɑː/, /ɔː/, /ɜː/.",
                    "Dấu phẩy trên (ˈ) đặt TRƯỚC âm tiết mang trọng âm chính; dấu phẩy dưới (ˌ) là trọng âm phụ.",
                    "Âm Schwa /ə/ là chìa khóa nói tự nhiên: mọi nguyên âm không nhấn trọng âm thường rút gọn thành /ə/.",
                    "Cặp phụ âm vô thanh – hữu thanh có khẩu hình giống hệt nhau, chỉ khác độ rung dây thanh: /p/-/b/, /t/-/d/, /k/-/g/, /f/-/v/, /θ/-/ð/, /s/-/z/, /ʃ/-/ʒ/, /tʃ/-/dʒ/.",
                ],
                "table": {
                    "headers": ["Cặp âm dễ nhầm", "Ví dụ phân biệt", "Mẹo sửa nhanh cho người Việt"],
                    "rows": [
                        ["/iː/ vs /ɪ/", "sheep /ʃiːp/ ≠ ship /ʃɪp/", "Căng môi kéo dài /iː/; thả lỏng ngắn gọn /ɪ/."],
                        ["/æ/ vs /e/", "bad /bæd/ ≠ bed /bed/", "Hạ hàm rộng cho /æ/, giữ hàm vừa cho /e/."],
                        ["/θ/ vs /t/", "think /θɪŋk/ ≠ tink", "Đưa đầu lưỡi ra giữa hai răng và thổi hơi nhẹ."],
                        ["/s/ vs /ʃ/", "see /siː/ ≠ she /ʃiː/", "Chu môi tròn hẳn cho /ʃ/, kéo môi nhẹ cho /s/."],
                        ["/r/ vs /z/", "red /red/ ≠ zed", "Cuộn nhẹ đầu lưỡi vào trong, không để chạm nướu."],
                    ],
                },
                "vocab_words": ["pronunciation", "syllable", "accent", "articulation"],
            },
            {
                "heading": "2. 6 quy tắc vàng xác định trọng âm từ",
                "body_vi": (
                    "Nhấn sai trọng âm khiến người bản xứ khó nhận diện từ hơn cả sai một nguyên âm lẻ. "
                    "Hãy áp dụng nhanh 6 quy tắc có độ chính xác trên 90% sau đây:"
                ),
                "bullets": [
                    "Từ 2 âm tiết: Danh từ & Tính từ thường nhấn âm 1 (PREsent, REcord); Động từ thường nhấn âm 2 (preSENT, reCORD).",
                    "Đuôi -tion, -sion, -ic, -ial, -ian: nhấn NGAY TRƯỚC đuôi (eduCAtion, ecoNOmic, muSIcian).",
                    "Đuôi -cy, -ty, -phy, -gy, -al (3+ âm tiết): nhấn âm tiết thứ 3 tính từ cuối lên (deMOcracy, biOlogy, phoTOgraphy).",
                    "Đuôi -ee, -eer, -ese, -ette, -ique: nhấn CHÍNH đuôi đó (emploYEE, engiNEER, VietnaMESE, uNIQUE).",
                    "Tiền tố (un-, im-, re-, dis-) và hậu tố ngữ pháp (-ed, -ing, -ly, -ment, -ness) thường KHÔNG làm thay đổi trọng âm gốc.",
                ],
                "table": None,
                "vocab_words": ["emphasis", "intonation", "phonetics", "rhythm"],
            },
        ],
    },
    {
        "slug": "cum-dong-tu-phrasal-verbs",
        "title": "Cụm động từ (Phrasal Verbs) thông dụng trong giao tiếp & học thuật",
        "subtitle": "Phân loại cụm động từ tách được / không tách được và 24 cụm động từ tần suất cao kèm ngữ cảnh chuẩn.",
        "group": "vocabulary",
        "group_label": "Từ vựng",
        "level": "B1–C1",
        "format": "cheat-sheet",
        "format_label": "Bảng tra nhanh",
        "reading_minutes": 6,
        "tags": ["phrasal verbs", "giao tiếp", "speaking", "vocabulary"],
        "sections": [
            {
                "heading": "1. Quy tắc đặt tân ngữ cho Phrasal Verbs tách được (Separable)",
                "body_vi": (
                    "Với cụm động từ tách được (như turn off, put off, figure out, bring up), tân ngữ danh từ có thể đứng giữa hoặc sau tiểu từ "
                    "(turn off the light = turn the light off). TUY NHIÊN, khi tân ngữ là ĐẠI TỪ (it, them, him, her), BẮT BUỘC đặt đại từ Ở GIỮA "
                    "(turn it off — SAI: turn off it!)."
                ),
                "bullets": [
                    "Tách được (Separable): figure out, carry out, put off, turn down, give up, bring up.",
                    "Không tách được (Inseparable): look after, run into, get over, rely on.",
                    "Cụm 3 thành phần (3-word): look forward to, come up with, run out of, put up with (luôn đứng liền trước tân ngữ).",
                ],
                "table": {
                    "headers": ["Phrasal Verb", "Nghĩa tiếng Việt", "Từ học thuật tương đương", "Ví dụ ngắn"],
                    "rows": [
                        ["carry out", "tiến hành, thực hiện", "conduct / execute", "They carried out a large survey."],
                        ["come up with", "nảy ra (ý tưởng, giải pháp)", "devise / propose", "She came up with a clever solution."],
                        ["figure out", "tìm ra lời giải, hiểu ra", "determine / resolve", "We finally figured out the bug."],
                        ["put off", "trì hoãn", "postpone / defer", "Don't put off reviewing your cards."],
                        ["turn down", "từ chối; vặn nhỏ", "reject / decline", "He turned down the job offer."],
                        ["break down", "hỏng hóc; phân nhỏ dữ liệu", "malfunction / analyze", "Let's break down the formula step by step."],
                        ["run out of", "cạn kiệt, hết sạch", "exhaust / deplete", "We ran out of storage space."],
                        ["bring up", "đề cập; nuôi dưỡng", "mention / raise", "She brought up an important question."],
                    ],
                },
                "vocab_words": ["give up", "carry out", "figure out", "put off", "turn down", "break down"],
            },
            {
                "heading": "2. Khi nào nên dùng Phrasal Verbs và khi nào nên thay bằng động từ đơn?",
                "body_vi": (
                    "Trong IELTS Speaking, email công sở thân thiện và hội thoại hằng ngày, dùng Phrasal Verbs tự nhiên giúp ghi điểm bản xứ. "
                    "Trong IELTS Writing Task 2 hoặc báo cáo khoa học, hãy cân nhắc chuyển các cụm quá thân mật (như 'find out', 'get rid of') "
                    "sang động từ đơn trang trọng ('discover', 'eliminate'), trong khi các cụm như 'carry out' hay 'account for' vẫn hoàn toàn phù hợp học thuật."
                ),
                "bullets": [
                    "put off -> postpone (trì hoãn) | look into -> investigate (điều tra, xem xét).",
                    "cut down on -> reduce (cắt giảm) | go up -> increase / surge (tăng lên).",
                    "Tra trực tiếp bất kỳ cụm động từ nào ngay trên thanh tìm kiếm LexiLibre để xem nghĩa và ví dụ song ngữ!",
                ],
                "table": None,
                "vocab_words": ["postpone", "investigate", "eliminate", "implement"],
            },
        ],
    },
    {
        "slug": "anh-anh-va-anh-my",
        "title": "Khác biệt Anh–Anh (UK) và Anh–Mỹ (US) dễ nhầm",
        "subtitle": "Tổng hợp quy tắc chính tả (-our/-or, -re/-er, -ise/-ize), khác biệt từ vựng đời sống và đặc trưng phát âm UK–US.",
        "group": "vocabulary",
        "group_label": "Từ vựng",
        "level": "A2–C1",
        "format": "guide",
        "format_label": "Hướng dẫn chi tiết",
        "reading_minutes": 6,
        "tags": ["UK vs US", "spelling", "pronunciation", "IELTS"],
        "sections": [
            {
                "heading": "1. 5 nhóm quy tắc chính tả UK – US nhất quán nhất",
                "body_vi": (
                    "Trong các kỳ thi quốc tế như IELTS hay TOEFL, cả Anh–Anh và Anh–Mỹ đều được chấp nhận 100%, "
                    "miễn là bạn NHẤT QUÁN một hệ thống trong cùng một bài viết. Nắm 5 quy tắc dưới đây giúp bạn chuyển đổi tức thì:"
                ),
                "bullets": [
                    "-our (UK) ↔ -or (US): colour/color, behaviour/behavior, neighbour/neighbor, favour/favor.",
                    "-re (UK) ↔ -er (US): centre/center, theatre/theater, metre/meter, fibre/fiber.",
                    "-ise (UK phổ biến) ↔ -ize (US): organise/organize, recognise/recognize, analyse/analyze.",
                    "Gấp đôi chữ 'l' trước hậu tố: travelling/traveling, cancelled/canceled, labelled/labeled.",
                    "-ence (UK) ↔ -ense (US): defence/defense, licence (n)/license, offence/offense.",
                ],
                "table": {
                    "headers": ["Ngữ nghĩa", "Anh–Anh (UK)", "Anh–Mỹ (US)", "Lưu ý dễ nhầm"],
                    "rows": [
                        ["Khoai tây chiên giòn / lát", "chips / crisps", "french fries / chips", "'chips' mang hai nghĩa khác nhau giữa UK và US!"],
                        ["Căn hộ", "flat", "apartment", "Cả hai đều thông dụng trong giao tiếp."],
                        ["Thang máy", "lift", "elevator", "Tầng trệt: ground floor (UK) vs first floor (US)."],
                        ["Tàu điện ngầm", "underground / tube", "subway", "Ở UK, 'subway' thường chỉ đường hầm đi bộ."],
                        ["Mùa thu", "autumn", "fall", "'autumn' trang trọng hơn ở cả hai phương ngữ."],
                        ["Kỳ nghỉ", "holiday", "vacation", "Ở US, 'holiday' thường chỉ ngày lễ công cộng."],
                    ],
                },
                "vocab_words": ["colour", "chips", "schedule", "apartment", "autumn"],
            },
            {
                "heading": "2. 3 khác biệt phát âm dễ nhận ra ngay giữa UK và US",
                "body_vi": (
                    "Trên LexiLibre, mỗi mục từ đều hiển thị đồng thời cả phiên âm UK và US cùng nút nghe riêng để bạn so sánh trực tiếp:"
                ),
                "bullets": [
                    "Âm /r/ cuối âm tiết (Rhoticity): Anh-Mỹ phát âm rõ âm /r/ ở 'car, water, teacher'; Anh-Anh chuẩn (RP) lược âm /r/ khi không có nguyên âm theo sau.",
                    "Flap T (/ɾ/): Trong Anh-Mỹ, chữ 't' kẹp giữa hai nguyên âm (water, better, city) đọc mềm gần giống /d/ nhẹ; Anh-Anh bật rõ âm /t/.",
                    "Âm 'a' trong bath/dance/fast: Anh-Anh đọc dài /ɑː/ (/bɑːθ/), còn Anh-Mỹ đọc âm bẹt /æ/ (/bæθ/).",
                ],
                "table": None,
                "vocab_words": ["water", "better", "tomato", "advertisement"],
            },
        ],
    },
    {
        "slug": "phuong-phap-srs",
        "title": "Phương pháp ghi nhớ từ vựng Spaced Repetition (SRS)",
        "subtitle": "Cách hoạt động của thuật toán SM-2 trên LexiLibre, đường cong quên Ebbinghaus và lịch ôn 15 phút mỗi ngày.",
        "group": "skills",
        "group_label": "Phương pháp học",
        "level": "All",
        "format": "handbook",
        "format_label": "Cẩm nang thực hành",
        "reading_minutes": 6,
        "tags": ["SRS", "SM-2", "flashcards", "ghi nhớ dài hạn", "active recall"],
        "sections": [
            {
                "heading": "1. Vì sao học nhồi nhét quên sau 48 giờ, còn SRS giúp nhớ hàng năm?",
                "body_vi": (
                    "Theo đường cong quên của Hermann Ebbinghaus, não bộ mất hơn 60% thông tin mới trong vòng 2 ngày nếu chỉ đọc thụ động. "
                    "Spaced Repetition System (SRS — Lặp lại ngắt quãng) kết hợp với Active Recall (Gợi nhớ chủ động qua Flashcard) "
                    "đưa thẻ từ quay lại ĐÚNG THỜI ĐIỂM bạn sắp quên, giúp mỗi lần ôn củng cố trí nhớ dài hạn sâu hơn với tổng thời gian ít hơn gấp 3 lần."
                ),
                "bullets": [
                    "Lần 1 (Ngày 1): Học thẻ mới kèm phát âm UK/US và 1 câu ví dụ ngữ cảnh.",
                    "Lần 2 (Sau 1 ngày): Tự nhớ nghĩa trước khi lật thẻ — đánh giá trung thực (Quên / Khó / Tốt / Dễ).",
                    "Lần 3 (Sau 6 ngày): Thuật toán SM-2 nhân khoảng cách bằng Hệ số dễ (Ease Factor mặc định 2.5).",
                    "Các lần tiếp theo: 15 ngày -> 38 ngày -> 95 ngày... Từ vựng chuyển hẳn sang trí nhớ bền vững.",
                ],
                "table": {
                    "headers": ["Mức đánh giá trên thẻ", "Điểm SM-2", "Tác động lên lịch ôn tiếp theo"],
                    "rows": [
                        ["Quên (Again)", "1", "Đặt lại chu kỳ về 1 ngày để ôn kỹ lại ngay ngày mai."],
                        ["Khó (Hard)", "3", "Giảm nhẹ hệ số Ease Factor, rút ngắn bước nhảy chu kỳ."],
                        ["Tốt (Good)", "4", "Tăng chu kỳ chuẩn: 1 ngày -> 6 ngày -> khoảng × EF."],
                        ["Dễ (Easy)", "5", "Tăng Ease Factor, đẩy lịch ôn xa hơn để tiết kiệm thời gian."],
                    ],
                },
                "vocab_words": ["retention", "memory", "consistent", "recall"],
            },
            {
                "heading": "2. Quy trình 15 phút/ngày kết hợp Từ điển + Ôn tập trên LexiLibre",
                "body_vi": (
                    "Bạn không cần học 100 từ một lúc. Chỉ cần duy trì đều đặn mỗi ngày 15 phút để cây học tập của bạn tăng trưởng từ Hạt giống tới Kết trái:"
                ),
                "bullets": [
                    "5 phút đầu: Hoàn thành toàn bộ thẻ đến hạn trong mục 'Ôn tập' (ưu tiên thẻ cũ trước khi nạp thẻ mới).",
                    "5 phút giữa: Học 1 bài từ vựng CEFR hoặc 1 chủ đề mới (12 từ) qua 3 bước: Học thẻ -> Trắc nghiệm -> Nghe viết.",
                    "5 phút cuối: Dán danh sách từ bạn gặp khi đọc báo/tài liệu vào '+ Tạo bộ thẻ' để LexiLibre tự động điền IPA, nghĩa Việt và ví dụ từ kho 235.000+ mục từ.",
                ],
                "table": None,
                "vocab_words": ["discipline", "proficiency", "fluency", "context"],
            },
        ],
    },
    {
        "slug": "collocations-education-environment",
        "title": "Collocations cốt lõi theo chủ đề Education & Environment",
        "subtitle": "Các cụm kết hợp từ tự nhiên chuẩn bản xứ giúp bài IELTS Writing & Speaking thoát khỏi lỗi dịch từng chữ.",
        "group": "vocabulary",
        "group_label": "Từ vựng",
        "level": "B2–C1",
        "format": "cheat-sheet",
        "format_label": "Bảng tra nhanh",
        "reading_minutes": 7,
        "tags": ["collocations", "IELTS Writing", "education", "environment"],
        "sections": [
            {
                "heading": "1. Bộ Collocations chủ đề Giáo dục (Education)",
                "body_vi": (
                    "Người học thường nói sai 'do an exam' hoặc 'big knowledge' vì dịch thẳng từ tiếng Việt. "
                    "Sử dụng đúng collocation (take/sit an exam, profound knowledge, bridge the literacy gap) giúp bài viết tự nhiên và đạt điểm Lexical Resource cao."
                ),
                "bullets": [
                    "pursue higher education: theo đuổi giáo dục bậc đại học.",
                    "bridge the educational divide: thu hẹp khoảng cách giáo dục.",
                    "foster critical thinking: bồi dưỡng tư duy phản biện.",
                    "curriculum reform / vocational training: cải cách chương trình học / đào tạo nghề.",
                ],
                "table": {
                    "headers": ["Collocation chuẩn", "Nghĩa tiếng Việt", "Ví dụ học thuật"],
                    "rows": [
                        ["acquire proficiency", "đạt được sự thành thạo", "Students acquire proficiency through sustained practice."],
                        ["tuition fees", "học phí", "Rising tuition fees deter low-income applicants."],
                        ["academic integrity", "sự liêm chính học thuật", "Universities enforce strict policies on academic integrity."],
                        ["extracurricular activities", "hoạt động ngoại khóa", "Extracurricular activities build teamwork and leadership."],
                    ],
                },
                "vocab_words": ["curriculum", "scholarship", "literacy", "proficiency"],
            },
            {
                "heading": "2. Bộ Collocations chủ đề Môi trường (Environment)",
                "body_vi": (
                    "Chủ đề Môi trường xuất hiện thường xuyên trong mọi kỳ thi học thuật. Ghi nhớ cụm động từ + danh từ đi liền nhau giúp bạn viết nhanh và chính xác:"
                ),
                "bullets": [
                    "curb / cut carbon emissions: kiềm chế / cắt giảm khí thải carbon.",
                    "mitigate climate change: giảm nhẹ tác động của biến đổi khí hậu.",
                    "transition to renewable energy: chuyển dịch sang năng lượng tái tạo.",
                    "irreversible ecological damage: tổn hại sinh thái không thể đảo ngược.",
                ],
                "table": {
                    "headers": ["Collocation chuẩn", "Nghĩa tiếng Việt", "Ví dụ học thuật"],
                    "rows": [
                        ["mitigate the impact", "giảm nhẹ tác động", "Coastal forests mitigate the impact of tropical storms."],
                        ["deplete natural resources", "làm cạn kiệt tài nguyên", "Overconsumption rapidly depletes natural resources."],
                        ["sustainable development", "phát triển bền vững", "Green urban planning is central to sustainable development."],
                        ["habitat loss", "mất môi trường sống", "Deforestation remains the leading cause of habitat loss."],
                    ],
                },
                "vocab_words": ["sustainable", "emission", "mitigate", "conservation"],
            },
        ],
    },
    {
        "slug": "cau-phuc-menh-de-dao-ngu",
        "title": "Cấu trúc câu phức, mệnh đề quan hệ & đảo ngữ B2–C1",
        "subtitle": "5 mẫu câu nâng cấp độ đa dạng ngữ pháp (Grammatical Range) từ câu đơn rời rạc lên văn phong B2–C1 mạch lạc.",
        "group": "grammar",
        "group_label": "Ngữ pháp",
        "level": "B2–C1",
        "format": "guide",
        "format_label": "Hướng dẫn chi tiết",
        "reading_minutes": 7,
        "tags": ["câu phức", "đảo ngữ", "mệnh đề quan hệ", "B2", "C1", "IELTS"],
        "sections": [
            {
                "heading": "1. Biến chuỗi câu đơn nhàm chán thành câu phức chặt chẽ",
                "body_vi": (
                    "Bài viết chỉ toàn câu đơn (S + V + O) hoặc câu ghép với 'and / but / so' thường bị giữ ở band 5.5–6.0. "
                    "Hãy kết hợp 5 kỹ thuật câu phức dưới đây một cách tự nhiên, mỗi đoạn chỉ cần 2–3 cấu trúc nhấn điểm là đủ thuyết phục."
                ),
                "bullets": [
                    "Mệnh đề quan hệ bổ nghĩa cả câu (, which + V số ít): '...which underscores the urgency of reform.'",
                    "Mệnh đề phân từ rút gọn (V-ing / V3-ed): 'Equipped with open datasets, learners can study independently.'",
                    "Đảo ngữ phủ định (Not only ... but also): 'Not only does this reduce costs, but it also widens access.'",
                    "Câu chẻ nhấn mạnh (It is ... that ...): 'It is consistent daily exposure that builds fluency.'",
                    "Nhượng bộ đa dạng (While / Whereas / Albeit / Notwithstanding): tạo góc nhìn đa chiều khách quan.",
                ],
                "table": {
                    "headers": ["Câu gốc (A2–B1)", "Câu nâng cấp (B2–C1)", "Kỹ thuật áp dụng"],
                    "rows": [
                        [
                            "The app works offline. This helps rural students.",
                            "The app works offline, which greatly benefits rural students.",
                            "Mệnh đề quan hệ bổ nghĩa cả câu (, which)",
                        ],
                        [
                            "If governments invest early, costs drop later.",
                            "Were governments to invest early, long-term costs would decline.",
                            "Đảo ngữ điều kiện loại 2 (Were + S + to V)",
                        ],
                        [
                            "It is fast and it is also completely free.",
                            "Not only is the tool remarkably fast, but it is also permanently free.",
                            "Đảo ngữ Not only ... but also",
                        ],
                    ],
                },
                "vocab_words": ["coherent", "concise", "elaborate", "underscore"],
            },
            {
                "heading": "2. Kiểm tra 3 lỗi sai kinh điển khi viết câu phức",
                "body_vi": (
                    "Độ chính xác luôn quan trọng ngang bằng độ phức tạp. Trước khi nộp bài, rà nhanh 3 lỗi sau:"
                ),
                "bullets": [
                    "Lỗi Comma Splice: KHÔNG nối hai mệnh đề độc lập chỉ bằng dấu phẩy (SAI: 'It rained heavily, we stayed home.' -> ĐÚNG: dùng ';', ', so', hoặc 'Because...').",
                    "Lỗi thừa liên từ: KHÔNG viết 'Although ... but ...' hay 'Because ... so ...' trong cùng một câu.",
                    "Lỗi hòa hợp chủ – vị khi có cụm giới từ chen giữa: 'The quality of these open datasets IS remarkable' (chủ ngữ là 'quality', không phải 'datasets').",
                ],
                "table": None,
                "vocab_words": ["ambiguity", "precision", "clause", "syntax"],
            },
        ],
    },
    {
        "slug": "cam-nang-tu-dien-mo-lexilibre",
        "title": "Cẩm nang khai thác 235.000+ mục từ điển mở LexiLibre",
        "subtitle": "Hướng dẫn tận dụng tra cứu không giới hạn, nguồn dữ liệu mở xác thực, lọc nghĩa Anh–Việt/Anh–Anh và đồng bộ bộ thẻ.",
        "group": "skills",
        "group_label": "Phương pháp học",
        "level": "All",
        "format": "handbook",
        "format_label": "Cẩm nang thực hành",
        "reading_minutes": 5,
        "tags": ["LexiLibre", "hướng dẫn sử dụng", "từ điển mở", "unlimited"],
        "sections": [
            {
                "heading": "1. Kiến trúc cục bộ ưu tiên tốc độ & chính sách không giới hạn vĩnh viễn",
                "body_vi": (
                    "LexiLibre vận hành trực tiếp trên cơ sở dữ liệu SQLite cục bộ gồm hơn 235.600 mục từ Anh–Việt và Việt–Anh, "
                    "kết hợp phiên âm UK/US, nhãn trình độ CEFR (CEFR-J v1.5 & Octanove C1/C2), kho ví dụ song ngữ Tatoeba và hơn 150.000 câu ví dụ. "
                    "Mọi thao tác tra cứu, học lộ trình, xem bảng 44 âm IPA, đọc học liệu và làm giàu bộ thẻ đều hoạt động tức thì (<25ms), "
                    "100% miễn phí vĩnh viễn, không giới hạn lượt tra và không yêu cầu đăng nhập."
                ),
                "bullets": [
                    "Hỗ trợ tra từ đơn, cụm động từ (give up, carry out), thành ngữ (break the ice) và tự động tìm từ gốc khi bạn gõ dạng chia (running -> run, went -> go).",
                    "Tự động gợi ý sửa lỗi chính tả cục bộ bằng RapidFuzz khi bạn gõ nhầm (ví dụ: enviroment -> environment).",
                    "Tích hợp thẳng từ Từ điển sang Thẻ ôn tập (Flashcards) và theo dõi XP qua Cây học tập 6 giai đoạn.",
                ],
                "table": {
                    "headers": ["Phân hệ LexiLibre", "Chức năng chính", "Cần đăng nhập?"],
                    "rows": [
                        ["Trang chủ & Từ điển", "Tra 235.601 mục từ, IPA UK/US, CEFR, đồng/trái nghĩa, collocations", "Không — Không giới hạn"],
                        ["Lộ trình (A1–C2)", "36 bài Ngữ pháp + 790+ bài Từ vựng CEFR + 12 Chủ đề học thuật", "Không — Mở khóa 100%"],
                        ["Ôn tập (SRS)", "Flashcard lật 3D, SM-2 tự tính lịch ôn, dán hàng loạt tối đa 100 từ", "Không (Guest) / Tùy chọn đồng bộ"],
                        ["Học liệu & Công cụ", "8 cẩm nang chuyên sâu + Bảng tương tác 44 âm IPA + Đọc mẫu UK/US", "Không — Truy cập tự do"],
                    ],
                },
                "vocab_words": ["ephemeral", "resilient", "ubiquitous", "pragmatic"],
            },
            {
                "heading": "2. Mẹo tìm kiếm nhanh & tạo bộ thẻ học nhóm",
                "body_vi": (
                    "Tối ưu trải nghiệm học tập của bạn bằng những thao tác nhanh trên bàn phím và công cụ nhập hàng loạt:"
                ),
                "bullets": [
                    "Nhấn vào bất kỳ từ vựng nổi bật (vocab chip) nào trong bài học liệu hoặc kết quả đồng nghĩa để tra sâu ngay lập tức.",
                    "Trong mục 'Ôn tập -> + Tạo bộ thẻ', bạn có thể dán nguyên danh sách từ từ Word, Excel hoặc Google Docs (mỗi dòng `từ - nghĩa` hoặc chỉ `từ`), hệ thống sẽ tự tra và điền đủ IPA, từ loại, CEFR và ví dụ.",
                    "Nếu muốn đồng bộ tiến độ XP và bộ thẻ giữa nhiều thiết bị, chỉ cần tạo tài khoản miễn phí — dữ liệu khách của bạn vẫn an toàn.",
                ],
                "table": None,
                "vocab_words": ["serendipity", "catalyst", "meticulous", "versatile"],
            },
        ],
    },
]


# ===========================================================================
# 5. LEARNING SERVICE (LIVE SQLITE HYDRATION + XP PROGRESS + SM-2 DECKS)
# ===========================================================================


class LearningService:
    """Data-grounded learning platform service backed by dictionary.db & app_state.db."""

    def __init__(
        self,
        *,
        dict_db_path: Path | None = None,
        app_db_path: Path | None = None,
    ) -> None:
        self.dict_db_path = dict_db_path
        self.app_db_path = app_db_path
        self._cefr_counts_cache: dict[str, dict[str, int]] = {}
        self._topic_by_slug: dict[str, dict[str, Any]] = {
            t["slug"]: t for t in TOPIC_CATALOG
        }
        self._resource_by_slug: dict[str, dict[str, Any]] = {
            r["slug"]: r for r in STUDY_RESOURCES
        }
        self._grammar_by_id: dict[str, dict[str, Any]] = {}
        global_order = 0
        for lvl in GRAMMAR_LEVELS_DATA:
            for lesson in lvl["lessons"]:
                global_order += 1
                enriched = {
                    **lesson,
                    "global_order": global_order,
                    "unlocked": True,
                    "xp_reward": XP_EVENT_AWARDS["lesson_complete"],
                }
                self._grammar_by_id[lesson["id"]] = enriched

    # ------------------------------------------------------------------
    # Internal Dictionary Hydration Helpers (100% Real Local SQLite Data)
    # ------------------------------------------------------------------

    def _get_cefr_level_counts(self, conn: sqlite3.Connection) -> dict[str, int]:
        """Count distinct verified en-vi CEFR words per level (cached per DB path)."""
        from app.config import settings

        cache_key = str(self.dict_db_path or settings.DICT_DB_PATH)
        if cache_key in self._cefr_counts_cache:
            return self._cefr_counts_cache[cache_key]

        rows = conn.execute(
            """
            SELECT c.cefr_level, COUNT(DISTINCT e.id) AS cnt
            FROM cefr_levels c
            JOIN entries e
              ON e.headword_norm = c.headword_norm
             AND e.language_pair = 'en-vi'
            WHERE e.headword_norm NOT LIKE '''%'
              AND EXISTS (
                  SELECT 1 FROM senses s
                  WHERE s.entry_id = e.id
                    AND ((s.meaning_vi IS NOT NULL AND s.meaning_vi != '')
                         OR (s.definition_en IS NOT NULL AND s.definition_en != ''))
              )
            GROUP BY c.cefr_level
            """
        ).fetchall()
        counts = {lvl: 0 for lvl in CEFR_ORDER}
        for r in rows:
            lvl = str(r["cefr_level"]).upper()
            if lvl in counts:
                counts[lvl] = int(r["cnt"])
        self._cefr_counts_cache[cache_key] = counts
        return counts

    def _pick_best_ipa(
        self, pron_rows: list[sqlite3.Row]
    ) -> tuple[str | None, str | None]:
        """Pick cleanest UK and US IPA strings, falling back to general IPA if accent missing."""
        buckets: dict[str, list[str]] = {"uk": [], "us": [], "general": []}
        for pr in pron_rows:
            acc = (pr["accent"] or "general").lower()
            ipa = _clean_ipa(pr["ipa"])
            if not ipa:
                continue
            key = acc if acc in ("uk", "us") else "general"
            if ipa not in buckets[key]:
                buckets[key].append(ipa)

        def choose(primary: list[str], fallback: list[str]) -> str | None:
            for pool in (primary, fallback):
                if not pool:
                    continue
                # Prefer IPA enclosed in /.../ without whitespace
                clean = [p for p in pool if " " not in p]
                if clean:
                    return clean[0]
                return pool[0]
            return None

        ipa_uk = choose(buckets["uk"], buckets["general"])
        ipa_us = choose(buckets["us"], buckets["general"])
        return ipa_uk, ipa_us

    def _fallback_corpus_example(
        self, conn: sqlite3.Connection, headword_norm: str
    ) -> tuple[str | None, str | None]:
        cleaned = _FTS_CLEAN_RE.sub(" ", headword_norm).strip()
        if not cleaned or len(cleaned) < 2:
            return None, None
        tokens = [t for t in cleaned.split() if t]
        if not tokens:
            return None, None
        fts_query = (
            f'"{" ".join(tokens)}"' if len(tokens) > 1 else f'"{tokens[0]}"'
        )
        try:
            row = conn.execute(
                """
                SELECT bc.sentence_en, bc.sentence_vi
                FROM bilingual_corpus_fts fts
                JOIN bilingual_corpus bc ON bc.id = fts.rowid
                WHERE bilingual_corpus_fts MATCH ?
                  AND bc.word_count BETWEEN 4 AND 22
                ORDER BY bc.word_count ASC, bc.id ASC
                LIMIT 1
                """,
                (fts_query,),
            ).fetchone()
            if row:
                return str(row["sentence_en"]), str(row["sentence_vi"])
        except sqlite3.Error:
            return None, None
        return None, None

    def _hydrate_entries_by_ids(
        self,
        conn: sqlite3.Connection,
        entry_rows: list[sqlite3.Row],
        *,
        forced_cefr: str | None = None,
        preferred_pos_by_norm: dict[str, str] | None = None,
        include_examples: bool = True,
    ) -> dict[int, dict[str, Any]]:
        """Batch-hydrate rich learning word cards from dictionary.db in ~3 SQL queries."""
        if not entry_rows:
            return {}

        entry_ids = [int(r["id"]) for r in entry_rows]
        norms = list({str(r["headword_norm"]) for r in entry_rows})
        id_ph = ",".join("?" for _ in entry_ids)
        norm_ph = ",".join("?" for _ in norms)

        # 1. Batch pronunciations
        prons_by_eid: dict[int, list[sqlite3.Row]] = defaultdict(list)
        for pr in conn.execute(
            f"""
            SELECT entry_id, accent, ipa
            FROM pronunciations
            WHERE entry_id IN ({id_ph})
              AND ipa IS NOT NULL AND ipa != ''
            ORDER BY id ASC
            """,
            entry_ids,
        ).fetchall():
            prons_by_eid[int(pr["entry_id"])].append(pr)

        # 2. Batch senses
        senses_by_eid: dict[int, list[sqlite3.Row]] = defaultdict(list)
        for sr in conn.execute(
            f"""
            SELECT entry_id, pos, sense_order, meaning_vi, definition_en
            FROM senses
            WHERE entry_id IN ({id_ph})
            ORDER BY entry_id,
                     CASE WHEN meaning_vi IS NOT NULL AND meaning_vi != '' THEN 0 ELSE 1 END,
                     sense_order ASC, id ASC
            """,
            entry_ids,
        ).fetchall():
            senses_by_eid[int(sr["entry_id"])].append(sr)

        # 3. Batch verified CEFR (lowest level first) if not forced
        cefr_by_norm: dict[str, str] = {}
        if forced_cefr is None:
            for cr in conn.execute(
                f"""
                SELECT headword_norm, cefr_level
                FROM cefr_levels
                WHERE headword_norm IN ({norm_ph})
                ORDER BY CASE cefr_level
                    WHEN 'A1' THEN 1 WHEN 'A2' THEN 2 WHEN 'B1' THEN 3
                    WHEN 'B2' THEN 4 WHEN 'C1' THEN 5 WHEN 'C2' THEN 6 ELSE 7 END
                """,
                norms,
            ).fetchall():
                n = str(cr["headword_norm"])
                if n not in cefr_by_norm:
                    cefr_by_norm[n] = str(cr["cefr_level"])

        # 4. Batch examples
        examples_by_eid: dict[int, list[sqlite3.Row]] = defaultdict(list)
        if include_examples:
            for er in conn.execute(
                f"""
                SELECT entry_id, sentence_en, sentence_vi
                FROM examples
                WHERE entry_id IN ({id_ph})
                  AND sentence_en IS NOT NULL AND sentence_en != ''
                ORDER BY entry_id,
                         CASE WHEN sentence_vi IS NOT NULL AND sentence_vi != '' THEN 0 ELSE 1 END,
                         CASE WHEN length(sentence_en) BETWEEN 15 AND 140 THEN 0 ELSE 1 END,
                         id ASC
                """,
                entry_ids,
            ).fetchall():
                eid = int(er["entry_id"])
                if len(examples_by_eid[eid]) < 3:
                    examples_by_eid[eid].append(er)

        cards: dict[int, dict[str, Any]] = {}
        pref_pos_map = preferred_pos_by_norm or {}

        for row in entry_rows:
            eid = int(row["id"])
            norm = str(row["headword_norm"])
            senses = senses_by_eid.get(eid, [])

            pref_pos = canonical_pos(pref_pos_map[norm]) if norm in pref_pos_map else None
            chosen_pos: str | None = None
            meaning_vi: str | None = None
            definition_en: str | None = None

            # First pass: try preferred POS if available
            if pref_pos:
                for sr in senses:
                    if canonical_pos(sr["pos"]) == pref_pos:
                        if not meaning_vi and (sr["meaning_vi"] or "").strip():
                            meaning_vi = _short_text(sr["meaning_vi"], 180)
                            chosen_pos = pref_pos
                        if not definition_en and (sr["definition_en"] or "").strip():
                            definition_en = _short_text(sr["definition_en"], 200)
                            if not chosen_pos:
                                chosen_pos = pref_pos

            # Second pass: fill any missing POS / meaning_vi / definition_en
            for sr in senses:
                cpos = canonical_pos(sr["pos"])
                if not meaning_vi and (sr["meaning_vi"] or "").strip():
                    meaning_vi = _short_text(sr["meaning_vi"], 180)
                    if not chosen_pos:
                        chosen_pos = cpos
                if not definition_en and (sr["definition_en"] or "").strip():
                    definition_en = _short_text(sr["definition_en"], 200)
                    if not chosen_pos:
                        chosen_pos = cpos
                if meaning_vi and definition_en and chosen_pos:
                    break

            if not chosen_pos and senses:
                chosen_pos = canonical_pos(senses[0]["pos"])

            ipa_uk, ipa_us = self._pick_best_ipa(prons_by_eid.get(eid, []))

            example_en: str | None = None
            example_vi: str | None = None
            extra_examples: list[dict[str, str | None]] = []
            if include_examples:
                ex_rows = examples_by_eid.get(eid, [])
                if ex_rows:
                    example_en = str(ex_rows[0]["sentence_en"]).strip()
                    example_vi = (
                        str(ex_rows[0]["sentence_vi"]).strip()
                        if ex_rows[0]["sentence_vi"]
                        else None
                    )
                    for exr in ex_rows[:2]:
                        extra_examples.append(
                            {
                                "en": str(exr["sentence_en"]).strip(),
                                "vi": (
                                    str(exr["sentence_vi"]).strip()
                                    if exr["sentence_vi"]
                                    else None
                                ),
                            }
                        )
                else:
                    example_en, example_vi = self._fallback_corpus_example(conn, norm)
                    if example_en:
                        extra_examples.append({"en": example_en, "vi": example_vi})

            cards[eid] = {
                "headword": str(row["headword"]),
                "headword_norm": norm,
                "pos": chosen_pos or "word",
                "cefr": forced_cefr or cefr_by_norm.get(norm),
                "ipa_uk": ipa_uk,
                "ipa_us": ipa_us,
                "meaning_vi": meaning_vi or definition_en or "",
                "definition_en": definition_en,
                "example_en": example_en,
                "example_vi": example_vi,
                "examples": extra_examples,
            }

        return cards

    def _hydrate_word_list(
        self,
        conn: sqlite3.Connection,
        words: list[str],
        *,
        include_examples: bool = True,
        try_lemmas: bool = False,
    ) -> dict[str, dict[str, Any]]:
        """Hydrate a curated or user-supplied list of words from dictionary.db (en-vi)."""
        norm_inputs = [normalize_headword(w) for w in words]
        unique_norms = list(dict.fromkeys(n for n in norm_inputs if n))
        if not unique_norms:
            return {}

        ph = ",".join("?" for _ in unique_norms)
        rows = conn.execute(
            f"""
            SELECT id, headword, headword_norm
            FROM entries
            WHERE headword_norm IN ({ph})
              AND language_pair IN ('en-vi', 'en-en')
            ORDER BY CASE language_pair WHEN 'en-vi' THEN 0 ELSE 1 END
            """,
            unique_norms,
        ).fetchall()

        row_by_norm: dict[str, sqlite3.Row] = {}
        for r in rows:
            n = str(r["headword_norm"])
            if n not in row_by_norm:
                row_by_norm[n] = r

        # Optional lemma fallback for user-supplied inflected words (bulk enrich)
        alias_to_entry: dict[str, sqlite3.Row] = {}
        if try_lemmas:
            missing = [n for n in unique_norms if n not in row_by_norm]
            if missing:
                candidate_map: dict[str, list[str]] = {}
                all_cands: list[str] = []
                for m in missing:
                    cands: list[str] = []
                    if "-" in m:
                        cands.extend([m.replace("-", " "), m.replace("-", "")])
                    elif " " in m:
                        cands.append(m.replace(" ", "-"))
                    cands.extend(_generate_english_lemmas(m))
                    dedup_cands = list(dict.fromkeys(c for c in cands if c))
                    candidate_map[m] = dedup_cands
                    all_cands.extend(dedup_cands)

                uniq_cands = list(dict.fromkeys(all_cands))
                if uniq_cands:
                    c_ph = ",".join("?" for _ in uniq_cands)
                    c_rows = conn.execute(
                        f"""
                        SELECT id, headword, headword_norm
                        FROM entries
                        WHERE headword_norm IN ({c_ph})
                          AND language_pair IN ('en-vi', 'en-en')
                        ORDER BY CASE language_pair WHEN 'en-vi' THEN 0 ELSE 1 END
                        """,
                        uniq_cands,
                    ).fetchall()
                    cand_by_norm: dict[str, sqlite3.Row] = {}
                    for cr in c_rows:
                        cn = str(cr["headword_norm"])
                        if cn not in cand_by_norm:
                            cand_by_norm[cn] = cr
                    for orig, cands in candidate_map.items():
                        for c in cands:
                            if c in cand_by_norm:
                                alias_to_entry[orig] = cand_by_norm[c]
                                break

        unique_entry_rows: dict[int, sqlite3.Row] = {}
        for r in row_by_norm.values():
            unique_entry_rows[int(r["id"])] = r
        for r in alias_to_entry.values():
            unique_entry_rows[int(r["id"])] = r

        cards_by_eid = self._hydrate_entries_by_ids(
            conn,
            list(unique_entry_rows.values()),
            include_examples=include_examples,
        )

        result: dict[str, dict[str, Any]] = {}
        for n, r in row_by_norm.items():
            result[n] = cards_by_eid[int(r["id"])]
        for orig, r in alias_to_entry.items():
            result[orig] = cards_by_eid[int(r["id"])]
        return result

    # ------------------------------------------------------------------
    # 1. Overview (Live Aggregate Counts)
    # ------------------------------------------------------------------

    def get_overview(self) -> dict[str, Any]:
        entries_count = 0
        cefr_counts = {lvl: 0 for lvl in CEFR_ORDER}
        try:
            with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
                row = conn.execute("SELECT COUNT(*) AS cnt FROM entries").fetchone()
                entries_count = int(row["cnt"]) if row else 0
                cefr_counts = self._get_cefr_level_counts(conn)
        except sqlite3.Error as exc:
            logger.warning("Overview dictionary.db query failed: %s", exc)

        cefr_vocab_lessons_count = sum(
            math.ceil(cnt / 12) for cnt in cefr_counts.values() if cnt > 0
        )
        cefr_vocab_words_count = sum(cefr_counts.values())
        ipa_count = sum(len(v) for v in IPA_CHART_SPEC.values())

        return {
            "grammar_lessons_count": len(self._grammar_by_id),
            "grammar_levels_count": len(GRAMMAR_LEVELS_DATA),
            "cefr_vocab_lessons_count": cefr_vocab_lessons_count,
            "cefr_vocab_words_count": cefr_vocab_words_count,
            "cefr_breakdown": [
                {
                    "level": lvl,
                    "total_words": cefr_counts[lvl],
                    "total_lessons": math.ceil(cefr_counts[lvl] / 12)
                    if cefr_counts[lvl] > 0
                    else 0,
                }
                for lvl in CEFR_ORDER
            ],
            "topic_vocab_count": len(TOPIC_CATALOG),
            "topic_vocab_words_count": sum(len(t["words"]) for t in TOPIC_CATALOG),
            "dictionary_entries_count": entries_count,
            "ipa_phonemes_count": ipa_count,
            "resources_count": len(STUDY_RESOURCES),
            "unlimited_policy": "permanent_unlimited",
        }

    # ------------------------------------------------------------------
    # 2. Grammar Roadmap (A1–C2, 36 Original Lessons, 100% Unlocked)
    # ------------------------------------------------------------------

    def get_grammar_roadmap(self, level: str | None = None) -> dict[str, Any]:
        target_level = level.strip().upper() if level and level.strip() else None
        if target_level and target_level not in CEFR_ORDER:
            raise ValueError(f"Invalid CEFR level '{level}'. Expected one of {', '.join(CEFR_ORDER)}.")

        levels_out: list[dict[str, Any]] = []
        lessons_flat: list[dict[str, Any]] = []

        for lvl in GRAMMAR_LEVELS_DATA:
            if target_level and lvl["level"] != target_level:
                continue
            lvl_lessons = [self._grammar_by_id[ls["id"]] for ls in lvl["lessons"]]
            levels_out.append(
                {
                    "level": lvl["level"],
                    "title": lvl["title"],
                    "subtitle": lvl["subtitle"],
                    "description": lvl["description"],
                    "lesson_count": len(lvl_lessons),
                    "placement_quiz": lvl["placement_quiz"],
                    "lessons": lvl_lessons,
                }
            )
            lessons_flat.extend(lvl_lessons)

        return {
            "total_levels": len(levels_out),
            "total_lessons": len(lessons_flat),
            "all_unlocked": True,
            "levels": levels_out,
            "lessons": lessons_flat,
        }

    def get_grammar_lesson(self, lesson_id: str) -> dict[str, Any] | None:
        return self._grammar_by_id.get(lesson_id.strip())

    # ------------------------------------------------------------------
    # 3. CEFR Vocabulary Lessons (Live Dictionary.db Hydration)
    # ------------------------------------------------------------------

    def get_cefr_vocab(
        self,
        *,
        level: str = "A1",
        lesson: int = 1,
        lesson_size: int = 12,
        q: str | None = None,
    ) -> dict[str, Any]:
        active_level = (level or "A1").strip().upper()
        if active_level not in CEFR_ORDER:
            raise ValueError(f"Invalid CEFR level '{level}'. Expected one of {', '.join(CEFR_ORDER)}.")

        size = max(1, min(int(lesson_size), 24))
        search_q = normalize_headword(q) if q and q.strip() else ""

        with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
            level_counts = self._get_cefr_level_counts(conn)

            levels_summary = [
                {
                    "level": lvl,
                    "title": CEFR_TITLES[lvl]["title"],
                    "short": CEFR_TITLES[lvl]["short"],
                    "description": CEFR_TITLES[lvl]["description"],
                    "total_words": level_counts[lvl],
                    "total_lessons": max(1, math.ceil(level_counts[lvl] / size))
                    if level_counts[lvl] > 0
                    else 0,
                }
                for lvl in CEFR_ORDER
            ]

            if search_q:
                like = f"%{search_q}%"
                total_words = int(
                    conn.execute(
                        """
                        SELECT COUNT(DISTINCT e.id) AS cnt
                        FROM cefr_levels c
                        JOIN entries e
                          ON e.headword_norm = c.headword_norm
                         AND e.language_pair = 'en-vi'
                        WHERE c.cefr_level = ?
                          AND e.headword_norm NOT LIKE '''%'
                          AND e.headword_norm LIKE ?
                          AND EXISTS (
                              SELECT 1 FROM senses s
                              WHERE s.entry_id = e.id
                                AND ((s.meaning_vi IS NOT NULL AND s.meaning_vi != '')
                                     OR (s.definition_en IS NOT NULL AND s.definition_en != ''))
                          )
                        """,
                        (active_level, like),
                    ).fetchone()["cnt"]
                )
            else:
                total_words = level_counts[active_level]

            total_lessons = max(1, math.ceil(total_words / size)) if total_words > 0 else 0
            lesson_number = max(1, min(int(lesson), total_lessons)) if total_lessons > 0 else 1
            offset = (lesson_number - 1) * size

            if total_words > 0:
                if search_q:
                    like = f"%{search_q}%"
                    page_rows = conn.execute(
                        """
                        SELECT e.id, e.headword, e.headword_norm, MIN(c.pos) AS cefr_pos
                        FROM cefr_levels c
                        JOIN entries e
                          ON e.headword_norm = c.headword_norm
                         AND e.language_pair = 'en-vi'
                        WHERE c.cefr_level = ?
                          AND e.headword_norm NOT LIKE '''%'
                          AND e.headword_norm LIKE ?
                          AND EXISTS (
                              SELECT 1 FROM senses s
                              WHERE s.entry_id = e.id
                                AND ((s.meaning_vi IS NOT NULL AND s.meaning_vi != '')
                                     OR (s.definition_en IS NOT NULL AND s.definition_en != ''))
                          )
                        GROUP BY e.id, e.headword, e.headword_norm
                        ORDER BY e.headword_norm ASC
                        LIMIT ? OFFSET ?
                        """,
                        (active_level, like, size, offset),
                    ).fetchall()
                else:
                    page_rows = conn.execute(
                        """
                        SELECT e.id, e.headword, e.headword_norm, MIN(c.pos) AS cefr_pos
                        FROM cefr_levels c
                        JOIN entries e
                          ON e.headword_norm = c.headword_norm
                         AND e.language_pair = 'en-vi'
                        WHERE c.cefr_level = ?
                          AND e.headword_norm NOT LIKE '''%'
                          AND EXISTS (
                              SELECT 1 FROM senses s
                              WHERE s.entry_id = e.id
                                AND ((s.meaning_vi IS NOT NULL AND s.meaning_vi != '')
                                     OR (s.definition_en IS NOT NULL AND s.definition_en != ''))
                          )
                        GROUP BY e.id, e.headword, e.headword_norm
                        ORDER BY e.headword_norm ASC
                        LIMIT ? OFFSET ?
                        """,
                        (active_level, size, offset),
                    ).fetchall()

                pref_pos = {
                    str(r["headword_norm"]): str(r["cefr_pos"])
                    for r in page_rows
                    if r["cefr_pos"]
                }
                cards_by_eid = self._hydrate_entries_by_ids(
                    conn,
                    page_rows,
                    forced_cefr=active_level,
                    preferred_pos_by_norm=pref_pos,
                    include_examples=True,
                )
                words = [cards_by_eid[int(r["id"])] for r in page_rows if int(r["id"]) in cards_by_eid]
            else:
                words = []

        return {
            "levels": levels_summary,
            "active_level": active_level,
            "lesson_number": lesson_number,
            "lesson_size": size,
            "total_lessons": total_lessons,
            "total_words": total_words,
            "words": words,
        }

    # ------------------------------------------------------------------
    # 4. 12 Curated Academic & Practical Topics (Live Hydrated)
    # ------------------------------------------------------------------

    def list_topics(self) -> dict[str, Any]:
        topics_out = []
        for t in TOPIC_CATALOG:
            total_w = len(t["words"])
            topics_out.append(
                {
                    "slug": t["slug"],
                    "name_vi": t["name_vi"],
                    "name_en": t["name_en"],
                    "description_vi": t["description_vi"],
                    "icon": t["icon"],
                    "accent_color": t["accent_color"],
                    "level_range": t["level_range"],
                    "total_words": total_w,
                    "total_lessons": math.ceil(total_w / 12),
                    "sample_words": t["words"][:5],
                }
            )
        return {
            "total_topics": len(topics_out),
            "topics": topics_out,
        }

    def get_topic_detail(
        self,
        slug: str,
        *,
        lesson: int | None = None,
        lesson_size: int = 12,
    ) -> dict[str, Any] | None:
        topic = self._topic_by_slug.get(slug.strip().lower())
        if topic is None:
            return None

        size = max(1, min(int(lesson_size), 36))
        with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
            hydrated_map = self._hydrate_word_list(
                conn, topic["words"], include_examples=True
            )

        all_words: list[dict[str, Any]] = []
        for w in topic["words"]:
            norm = normalize_headword(w)
            if norm in hydrated_map:
                all_words.append(hydrated_map[norm])

        total_words = len(all_words)
        total_lessons = max(1, math.ceil(total_words / size)) if total_words > 0 else 0

        lessons_grouped: list[dict[str, Any]] = []
        for idx in range(total_lessons):
            chunk = all_words[idx * size : (idx + 1) * size]
            lessons_grouped.append(
                {
                    "lesson_number": idx + 1,
                    "id": f"topic-{topic['slug']}-l{idx + 1}",
                    "title": f"Bài {idx + 1}: {topic['name_vi']} ({len(chunk)} từ)",
                    "word_count": len(chunk),
                    "words": chunk,
                }
            )

        active_lesson = None
        words_out = all_words
        if lesson is not None and total_lessons > 0:
            active_lesson = max(1, min(int(lesson), total_lessons))
            words_out = lessons_grouped[active_lesson - 1]["words"]

        return {
            "slug": topic["slug"],
            "name_vi": topic["name_vi"],
            "name_en": topic["name_en"],
            "description_vi": topic["description_vi"],
            "icon": topic["icon"],
            "accent_color": topic["accent_color"],
            "level_range": topic["level_range"],
            "total_words": total_words,
            "total_lessons": total_lessons,
            "active_lesson": active_lesson,
            "lessons": lessons_grouped,
            "words": words_out,
        }

    # ------------------------------------------------------------------
    # 5. Complete 44 English IPA Phonemes (Live Hydrated Examples)
    # ------------------------------------------------------------------

    def get_ipa_chart(self, group: str | None = None) -> dict[str, Any]:
        selected_group = group.strip().lower() if group and group.strip() else None
        if selected_group and selected_group not in IPA_CHART_SPEC:
            raise ValueError(
                "Invalid IPA group. Expected 'monophthongs', 'diphthongs', or 'consonants'."
            )

        groups_to_build = (
            [selected_group]
            if selected_group
            else ["monophthongs", "diphthongs", "consonants"]
        )

        # Collect all example words across selected phonemes for ONE batched SQL hydration
        all_example_words: list[str] = []
        for grp in groups_to_build:
            for item in IPA_CHART_SPEC[grp]:
                all_example_words.extend(item["example_words"])

        with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
            hydrated_map = self._hydrate_word_list(
                conn, all_example_words, include_examples=False
            )

        groups_out: dict[str, list[dict[str, Any]]] = {}
        for grp in groups_to_build:
            phonemes_out: list[dict[str, Any]] = []
            for item in IPA_CHART_SPEC[grp]:
                examples_out: list[dict[str, Any]] = []
                for w in item["example_words"]:
                    norm = normalize_headword(w)
                    card = hydrated_map.get(norm)
                    if card:
                        examples_out.append(
                            {
                                "word": card["headword"],
                                "ipa_uk": card["ipa_uk"],
                                "ipa_us": card["ipa_us"],
                                "meaning_vi": _short_text(card["meaning_vi"], 90) or "",
                            }
                        )
                    else:
                        examples_out.append(
                            {
                                "word": w,
                                "ipa_uk": None,
                                "ipa_us": None,
                                "meaning_vi": "",
                            }
                        )

                phonemes_out.append(
                    {
                        "id": item["id"],
                        "symbol": item["symbol"],
                        "name_vi": item["name_vi"],
                        "category": item["category"],
                        "voiced": item["voiced"],
                        "tongue_position_vi": item["tongue_position_vi"],
                        "lip_shape_vi": item["lip_shape_vi"],
                        "airflow_tip_vi": item["airflow_tip_vi"],
                        "common_spellings": item["common_spellings"],
                        "examples": examples_out,
                    }
                )
            groups_out[grp] = phonemes_out

        return {
            "total_phonemes": sum(len(v) for v in IPA_CHART_SPEC.values()),
            "counts": {k: len(v) for k, v in IPA_CHART_SPEC.items()},
            "groups": groups_out,
        }

    # ------------------------------------------------------------------
    # 6. Curated Study Resources & Cheat-Sheets (Live Vocab Highlights)
    # ------------------------------------------------------------------

    def list_resources(
        self,
        *,
        q: str | None = None,
        group: str | None = None,
        level: str | None = None,
        format_type: str | None = None,
    ) -> dict[str, Any]:
        q_low = (q or "").strip().lower()
        grp_low = (group or "").strip().lower()
        lvl_up = (level or "").strip().upper()
        fmt_low = (format_type or "").strip().lower()

        items_out: list[dict[str, Any]] = []
        for res in STUDY_RESOURCES:
            if grp_low and grp_low != "all" and res["group"].lower() != grp_low:
                continue
            if fmt_low and fmt_low != "all" and res["format"].lower() != fmt_low:
                continue
            if lvl_up and lvl_up != "ALL":
                res_lvl = res["level"].upper()
                if res_lvl != "ALL" and not self._level_matches_range(lvl_up, res_lvl):
                    continue
            if q_low:
                haystack = " ".join(
                    [
                        res["title"],
                        res["subtitle"],
                        res["group_label"],
                        res["format_label"],
                        " ".join(res["tags"]),
                    ]
                ).lower()
                if q_low not in haystack:
                    continue

            items_out.append(
                {
                    "slug": res["slug"],
                    "title": res["title"],
                    "subtitle": res["subtitle"],
                    "group": res["group"],
                    "group_label": res["group_label"],
                    "level": res["level"],
                    "format": res["format"],
                    "format_label": res["format_label"],
                    "reading_minutes": res["reading_minutes"],
                    "tags": res["tags"],
                    "section_count": len(res["sections"]),
                }
            )

        return {
            "total": len(items_out),
            "filters": {
                "groups": [
                    {"value": "grammar", "label": "Ngữ pháp"},
                    {"value": "pronunciation", "label": "Phát âm & IPA"},
                    {"value": "vocabulary", "label": "Từ vựng"},
                    {"value": "skills", "label": "Phương pháp học"},
                ],
                "formats": [
                    {"value": "cheat-sheet", "label": "Bảng tra nhanh"},
                    {"value": "guide", "label": "Hướng dẫn chi tiết"},
                    {"value": "handbook", "label": "Cẩm nang thực hành"},
                ],
                "levels": ["A1", "A2", "B1", "B2", "C1", "C2", "All"],
            },
            "items": items_out,
        }

    def _level_matches_range(self, query_lvl: str, range_str: str) -> bool:
        if query_lvl in range_str:
            return True
        parts = re.split(r"[-–—]", range_str)
        if len(parts) == 2 and parts[0] in CEFR_ORDER and parts[1] in CEFR_ORDER and query_lvl in CEFR_ORDER:
            lo = CEFR_ORDER.index(parts[0])
            hi = CEFR_ORDER.index(parts[1])
            q_idx = CEFR_ORDER.index(query_lvl)
            return lo <= q_idx <= hi
        return False

    def get_resource_detail(self, slug: str) -> dict[str, Any] | None:
        res = self._resource_by_slug.get(slug.strip().lower())
        if res is None:
            return None

        all_vocab: list[str] = []
        for sec in res["sections"]:
            all_vocab.extend(sec.get("vocab_words", []))

        with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
            hydrated = self._hydrate_word_list(conn, all_vocab, include_examples=False)

        sections_out: list[dict[str, Any]] = []
        for sec in res["sections"]:
            highlights: list[dict[str, Any]] = []
            for w in sec.get("vocab_words", []):
                norm = normalize_headword(w)
                card = hydrated.get(norm)
                if card:
                    highlights.append(
                        {
                            "word": card["headword"],
                            "pos": card["pos"],
                            "cefr": card["cefr"],
                            "ipa_uk": card["ipa_uk"],
                            "ipa_us": card["ipa_us"],
                            "meaning_vi": _short_text(card["meaning_vi"], 110) or "",
                        }
                    )
                else:
                    highlights.append(
                        {
                            "word": w,
                            "pos": None,
                            "cefr": None,
                            "ipa_uk": None,
                            "ipa_us": None,
                            "meaning_vi": "",
                        }
                    )

            sections_out.append(
                {
                    "heading": sec["heading"],
                    "body_vi": sec["body_vi"],
                    "bullets": sec.get("bullets", []),
                    "table": sec.get("table"),
                    "vocab_highlights": highlights,
                }
            )

        return {
            "slug": res["slug"],
            "title": res["title"],
            "subtitle": res["subtitle"],
            "group": res["group"],
            "group_label": res["group_label"],
            "level": res["level"],
            "format": res["format"],
            "format_label": res["format_label"],
            "reading_minutes": res["reading_minutes"],
            "tags": res["tags"],
            "sections": sections_out,
        }

    # ------------------------------------------------------------------
    # 7. Bulk Flashcard Deck Enrich (Zero Login Gate, Up to 100 Words)
    # ------------------------------------------------------------------

    def enrich_deck_items(
        self, items: list[dict[str, Any]]
    ) -> dict[str, Any]:
        if len(items) > 100:
            raise ValueError("Maximum 100 items allowed per enrich request.")

        cleaned_inputs: list[tuple[str, str, str | None]] = []
        for raw in items:
            word = " ".join(str(raw.get("word") or "").strip().split())
            if not word:
                continue
            custom_meaning = str(raw.get("meaning") or "").strip() or None
            cleaned_inputs.append((word, normalize_headword(word), custom_meaning))

        with dict_db(readonly=True, db_path=self.dict_db_path) as conn:
            hydrated_map = self._hydrate_word_list(
                conn,
                [w for w, _, _ in cleaned_inputs],
                include_examples=True,
                try_lemmas=True,
            )

        # Entries that only say "xem deliberate" get the meaning and part of speech they point to
        redirected = [c for c in hydrated_map.values() if c["meaning_vi"].startswith("xem ")]
        resolved = TypingService(self.dict_db_path).prepare(
            [{"word": c["headword"], "pos": c["pos"], "meaning": c["meaning_vi"]} for c in redirected]
        )
        for card, target in zip(redirected, resolved):
            if target["answerable"]:
                card["pos"] = target["pos"]
                card["meaning_vi"] = _short_text(target["meaning_vi"], 180) or card["meaning_vi"]

        enriched: list[dict[str, Any]] = []
        matched = 0
        for raw_word, norm, custom_meaning in cleaned_inputs:
            card = hydrated_map.get(norm)
            if card:
                matched += 1
                enriched.append(
                    {
                        "input_word": raw_word,
                        "headword": card["headword"],
                        "headword_norm": card["headword_norm"],
                        "found": True,
                        "pos": card["pos"],
                        "cefr": card["cefr"],
                        "ipa_uk": card["ipa_uk"],
                        "ipa_us": card["ipa_us"],
                        "meaning_vi": custom_meaning if custom_meaning else card["meaning_vi"],
                        "dict_meaning_vi": card["meaning_vi"],
                        "definition_en": card["definition_en"],
                        "example_en": card["example_en"],
                        "example_vi": card["example_vi"],
                    }
                )
            else:
                enriched.append(
                    {
                        "input_word": raw_word,
                        "headword": raw_word,
                        "headword_norm": norm,
                        "found": False,
                        "pos": None,
                        "cefr": None,
                        "ipa_uk": None,
                        "ipa_us": None,
                        "meaning_vi": custom_meaning or "",
                        "dict_meaning_vi": None,
                        "definition_en": None,
                        "example_en": None,
                        "example_vi": None,
                    }
                )

        return {
            "total": len(enriched),
            "matched": matched,
            "items": enriched,
        }

    # ------------------------------------------------------------------
    # 8. Optional Synced Learning Progress (XP Tree, Streak, Week T2-CN)
    # ------------------------------------------------------------------

    def _current_iso_week_key(self, today: date) -> str:
        iso_year, iso_week, _ = today.isocalendar()
        return f"{iso_year}-W{iso_week:02d}"

    def _build_week_activity(
        self, raw_json: str | None, today: date
    ) -> list[dict[str, Any]]:
        week_key = self._current_iso_week_key(today)
        parsed: dict[str, Any] = {}
        if raw_json:
            try:
                loaded = json.loads(raw_json)
                if isinstance(loaded, dict):
                    parsed = loaded
            except json.JSONDecodeError:
                parsed = {}

        week_map: dict[str, int] = {}
        if parsed.get("week") == week_key and isinstance(parsed.get("days"), dict):
            week_map = {str(k): int(v) for k, v in parsed["days"].items()}

        today_idx = today.weekday()  # 0=Monday (T2) .. 6=Sunday (CN)
        return [
            {
                "day": label,
                "active": week_map.get(label, 0) > 0,
                "xp": week_map.get(label, 0),
                "is_today": idx == today_idx,
            }
            for idx, label in enumerate(WEEKDAY_LABELS)
        ]

    def get_progress(self, user_id: str | None) -> dict[str, Any]:
        today = datetime.now(timezone.utc).date()
        if not user_id:
            st = XP_STAGES[0]
            return {
                "authenticated": False,
                "total_xp": 0,
                "stage": st["stage"],
                "stage_name": st["name"],
                "stage_min_xp": st["min_xp"],
                "next_stage_xp": st["next_xp"],
                "streak_days": 0,
                "longest_streak": 0,
                "last_active_date": None,
                "week_activity": self._build_week_activity(None, today),
                "completed_lessons": [],
                "completed_count": 0,
                "total_lookups": 0,
                "total_reviews": 0,
                "total_lessons": 0,
                "stages": list(XP_STAGES),
            }

        with app_db(db_path=self.app_db_path) as conn:
            row = conn.execute(
                """
                SELECT total_xp, stage, streak_days, longest_streak,
                       last_active_date, week_activity_json,
                       total_lookups, total_reviews, total_lessons
                FROM user_learning_progress
                WHERE user_id = ?
                """,
                (user_id,),
            ).fetchone()

            comp_rows = conn.execute(
                """
                SELECT lesson_id, module_type, score, total_questions, completed_at
                FROM user_lesson_completions
                WHERE user_id = ?
                ORDER BY completed_at DESC
                """,
                (user_id,),
            ).fetchall()

        total_xp = int(row["total_xp"]) if row else 0
        st = _compute_stage(total_xp)
        last_active = row["last_active_date"] if row else None
        streak_days = int(row["streak_days"]) if row else 0
        if last_active:
            try:
                last_dt = date.fromisoformat(str(last_active))
                if (today - last_dt).days > 1:
                    streak_days = 0
            except ValueError:
                pass

        completed_lessons = [
            {
                "lesson_id": str(r["lesson_id"]),
                "module_type": str(r["module_type"]),
                "score": r["score"],
                "total_questions": r["total_questions"],
                "completed_at": str(r["completed_at"]),
            }
            for r in comp_rows
        ]

        return {
            "authenticated": True,
            "total_xp": total_xp,
            "stage": st["stage"],
            "stage_name": st["name"],
            "stage_min_xp": st["min_xp"],
            "next_stage_xp": st["next_xp"],
            "streak_days": streak_days,
            "longest_streak": int(row["longest_streak"]) if row else 0,
            "last_active_date": last_active,
            "week_activity": self._build_week_activity(
                row["week_activity_json"] if row else None, today
            ),
            "completed_lessons": completed_lessons,
            "completed_lesson_ids": [c["lesson_id"] for c in completed_lessons],
            "completed_count": len(completed_lessons),
            "total_lookups": int(row["total_lookups"]) if row else 0,
            "total_reviews": int(row["total_reviews"]) if row else 0,
            "total_lessons": int(row["total_lessons"]) if row else 0,
            "stages": list(XP_STAGES),
        }

    def record_xp(
        self,
        user_id: str | None,
        *,
        event_type: str = "lookup",
        xp_delta: int | None = None,
        lesson_id: str | None = None,
        module_type: str = "grammar",
        score: int | None = None,
        total_questions: int | None = None,
    ) -> dict[str, Any]:
        ev = (event_type or "lookup").strip().lower()
        award = (
            max(1, min(int(xp_delta), 200))
            if xp_delta is not None
            else XP_EVENT_AWARDS.get(ev, 10)
        )

        if not user_id:
            return {
                "authenticated": False,
                "persisted": False,
                "event_type": ev,
                "xp_awarded": award,
                "lesson_id": lesson_id,
                "message": "Chế độ khách: tiến độ XP được lưu cục bộ trên trình duyệt của bạn.",
            }

        today = datetime.now(timezone.utc).date()
        today_iso = today.isoformat()
        week_key = self._current_iso_week_key(today)
        day_label = WEEKDAY_LABELS[today.weekday()]

        with app_db(db_path=self.app_db_path) as conn:
            row = conn.execute(
                """
                SELECT total_xp, streak_days, longest_streak, last_active_date,
                       week_activity_json, total_lookups, total_reviews, total_lessons
                FROM user_learning_progress
                WHERE user_id = ?
                """,
                (user_id,),
            ).fetchone()

            prev_xp = int(row["total_xp"]) if row else 0
            prev_streak = int(row["streak_days"]) if row else 0
            prev_longest = int(row["longest_streak"]) if row else 0
            prev_last = str(row["last_active_date"]) if (row and row["last_active_date"]) else None
            total_lookups = int(row["total_lookups"]) if row else 0
            total_reviews = int(row["total_reviews"]) if row else 0
            total_lessons = int(row["total_lessons"]) if row else 0

            # Compute updated streak
            if prev_last == today_iso:
                new_streak = max(1, prev_streak)
            elif prev_last:
                try:
                    diff = (today - date.fromisoformat(prev_last)).days
                    new_streak = prev_streak + 1 if diff == 1 else 1
                except ValueError:
                    new_streak = 1
            else:
                new_streak = 1
            new_longest = max(prev_longest, new_streak)

            # Update weekly activity map (T2..CN)
            days_map: dict[str, int] = {}
            if row and row["week_activity_json"]:
                try:
                    parsed = json.loads(row["week_activity_json"])
                    if isinstance(parsed, dict) and parsed.get("week") == week_key:
                        raw_days = parsed.get("days", {})
                        if isinstance(raw_days, dict):
                            days_map = {str(k): int(v) for k, v in raw_days.items()}
                except json.JSONDecodeError:
                    days_map = {}
            days_map[day_label] = days_map.get(day_label, 0) + award
            week_json = json.dumps({"week": week_key, "days": days_map}, ensure_ascii=False)

            if ev == "lookup":
                total_lookups += 1
            elif ev == "flashcard_review":
                total_reviews += 1
            elif ev in ("lesson_complete", "quiz_complete", "dictation_complete"):
                total_lessons += 1

            new_xp = prev_xp + award
            new_stage = _compute_stage(new_xp)["stage"]

            conn.execute(
                """
                INSERT INTO user_learning_progress (
                    user_id, total_xp, stage, streak_days, longest_streak,
                    last_active_date, week_activity_json,
                    total_lookups, total_reviews, total_lessons, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
                ON CONFLICT(user_id) DO UPDATE SET
                    total_xp = excluded.total_xp,
                    stage = excluded.stage,
                    streak_days = excluded.streak_days,
                    longest_streak = excluded.longest_streak,
                    last_active_date = excluded.last_active_date,
                    week_activity_json = excluded.week_activity_json,
                    total_lookups = excluded.total_lookups,
                    total_reviews = excluded.total_reviews,
                    total_lessons = excluded.total_lessons,
                    updated_at = datetime('now')
                """,
                (
                    user_id,
                    new_xp,
                    new_stage,
                    new_streak,
                    new_longest,
                    today_iso,
                    week_json,
                    total_lookups,
                    total_reviews,
                    total_lessons,
                ),
            )

            clean_lesson_id = (lesson_id or "").strip()
            if clean_lesson_id:
                conn.execute(
                    """
                    INSERT INTO user_lesson_completions (
                        user_id, lesson_id, module_type, score, total_questions, completed_at
                    ) VALUES (?, ?, ?, ?, ?, datetime('now'))
                    ON CONFLICT(user_id, lesson_id) DO UPDATE SET
                        score = COALESCE(excluded.score, user_lesson_completions.score),
                        total_questions = COALESCE(excluded.total_questions, user_lesson_completions.total_questions),
                        completed_at = datetime('now')
                    """,
                    (
                        user_id,
                        clean_lesson_id,
                        (module_type or "grammar").strip()[:32],
                        score,
                        total_questions,
                    ),
                )

        progress = self.get_progress(user_id)
        return {
            **progress,
            "persisted": True,
            "event_type": ev,
            "xp_awarded": award,
            "lesson_id": lesson_id,
        }

    # ------------------------------------------------------------------
    # 9. Flashcard Decks & SM-2 Spaced Repetition CRUD
    # ------------------------------------------------------------------

    def _serialize_card(self, row: sqlite3.Row, now_iso: str) -> dict[str, Any]:
        next_rev = str(row["next_review_at"])
        reps = int(row["repetitions"])
        interval = int(row["interval_days"])
        return {
            "id": int(row["id"]),
            "deck_id": int(row["deck_id"]),
            "headword": str(row["headword"]),
            "headword_norm": str(row["headword_norm"]),
            "pos": row["pos"],
            "cefr": row["cefr"],
            "ipa_uk": row["ipa_uk"],
            "ipa_us": row["ipa_us"],
            "meaning_vi": str(row["meaning_vi"] or ""),
            "definition_en": row["definition_en"],
            "example_en": row["example_en"],
            "example_vi": row["example_vi"],
            "note": str(row["note"] or ""),
            "ease_factor": float(row["ease_factor"]),
            "interval_days": interval,
            "repetitions": reps,
            "lapses": int(row["lapses"]),
            "next_review_at": next_rev,
            "last_reviewed_at": row["last_reviewed_at"],
            "is_due": next_rev <= now_iso,
            "mastered": reps >= 3 and interval >= 14,
            "created_at": str(row["created_at"]),
        }

    def list_decks(
        self, user_id: str | None, *, include_cards: bool = False
    ) -> dict[str, Any]:
        if not user_id:
            return {"authenticated": False, "total": 0, "decks": []}

        now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        with app_db(db_path=self.app_db_path) as conn:
            deck_rows = conn.execute(
                """
                SELECT d.id, d.title, d.description, d.category, d.level, d.color,
                       d.created_at, d.updated_at,
                       COUNT(c.id) AS card_count,
                       SUM(CASE WHEN c.id IS NOT NULL AND c.next_review_at <= ? THEN 1 ELSE 0 END) AS due_count,
                       SUM(CASE WHEN c.id IS NOT NULL AND c.repetitions >= 3 AND c.interval_days >= 14 THEN 1 ELSE 0 END) AS mastered_count
                FROM flashcard_decks d
                LEFT JOIN flashcard_cards c ON c.deck_id = d.id
                WHERE d.user_id = ?
                GROUP BY d.id
                ORDER BY d.updated_at DESC, d.id DESC
                """,
                (now_iso, user_id),
            ).fetchall()

            cards_by_deck: dict[int, list[dict[str, Any]]] = defaultdict(list)
            if include_cards and deck_rows:
                deck_ids = [int(r["id"]) for r in deck_rows]
                ph = ",".join("?" for _ in deck_ids)
                for cr in conn.execute(
                    f"""
                    SELECT * FROM flashcard_cards
                    WHERE deck_id IN ({ph}) AND user_id = ?
                    ORDER BY next_review_at ASC, id ASC
                    """,
                    [*deck_ids, user_id],
                ).fetchall():
                    cards_by_deck[int(cr["deck_id"])].append(
                        self._serialize_card(cr, now_iso)
                    )

        decks_out: list[dict[str, Any]] = []
        for dr in deck_rows:
            did = int(dr["id"])
            item: dict[str, Any] = {
                "id": did,
                "title": str(dr["title"]),
                "description": str(dr["description"] or ""),
                "category": str(dr["category"] or "custom"),
                "level": dr["level"],
                "color": str(dr["color"] or "#14B8A6"),
                "card_count": int(dr["card_count"] or 0),
                "due_count": int(dr["due_count"] or 0),
                "mastered_count": int(dr["mastered_count"] or 0),
                "created_at": str(dr["created_at"]),
                "updated_at": str(dr["updated_at"]),
            }
            if include_cards:
                item["cards"] = cards_by_deck.get(did, [])
            decks_out.append(item)

        return {
            "authenticated": True,
            "total": len(decks_out),
            "decks": decks_out,
        }

    def get_deck(self, user_id: str, deck_id: int) -> dict[str, Any] | None:
        now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        with app_db(db_path=self.app_db_path) as conn:
            dr = conn.execute(
                """
                SELECT id, title, description, category, level, color, created_at, updated_at
                FROM flashcard_decks
                WHERE id = ? AND user_id = ?
                """,
                (deck_id, user_id),
            ).fetchone()
            if dr is None:
                return None

            card_rows = conn.execute(
                """
                SELECT * FROM flashcard_cards
                WHERE deck_id = ? AND user_id = ?
                ORDER BY next_review_at ASC, id ASC
                """,
                (deck_id, user_id),
            ).fetchall()

        cards = [self._serialize_card(cr, now_iso) for cr in card_rows]
        return {
            "id": int(dr["id"]),
            "title": str(dr["title"]),
            "description": str(dr["description"] or ""),
            "category": str(dr["category"] or "custom"),
            "level": dr["level"],
            "color": str(dr["color"] or "#14B8A6"),
            "card_count": len(cards),
            "due_count": sum(1 for c in cards if c["is_due"]),
            "mastered_count": sum(1 for c in cards if c["mastered"]),
            "created_at": str(dr["created_at"]),
            "updated_at": str(dr["updated_at"]),
            "cards": cards,
        }

    def create_deck(
        self,
        user_id: str,
        *,
        title: str,
        description: str = "",
        category: str = "custom",
        level: str | None = None,
        color: str = "#14B8A6",
        cards: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        clean_title = " ".join(title.strip().split())
        if not clean_title:
            raise ValueError("Deck title cannot be empty.")

        with app_db(db_path=self.app_db_path) as conn:
            cur = conn.execute(
                """
                INSERT INTO flashcard_decks (user_id, title, description, category, level, color)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    user_id,
                    clean_title[:120],
                    (description or "").strip()[:400],
                    (category or "custom").strip()[:40],
                    level.strip().upper() if level and level.strip() else None,
                    (color or "#14B8A6").strip()[:20],
                ),
            )
            deck_id = int(cur.lastrowid)

        if cards:
            self.add_cards_to_deck(user_id, deck_id, cards)

        deck = self.get_deck(user_id, deck_id)
        assert deck is not None
        return deck

    def delete_deck(self, user_id: str, deck_id: int) -> bool:
        with app_db(db_path=self.app_db_path) as conn:
            cur = conn.execute(
                "DELETE FROM flashcard_decks WHERE id = ? AND user_id = ?",
                (deck_id, user_id),
            )
            return cur.rowcount > 0

    def add_cards_to_deck(
        self,
        user_id: str,
        deck_id: int,
        cards: list[dict[str, Any]],
    ) -> list[dict[str, Any]] | None:
        if len(cards) > 100:
            raise ValueError("Maximum 100 cards can be added per request.")

        with app_db(db_path=self.app_db_path) as conn:
            owner_row = conn.execute(
                "SELECT id FROM flashcard_decks WHERE id = ? AND user_id = ?",
                (deck_id, user_id),
            ).fetchone()
            if owner_row is None:
                return None

        # Auto-hydrate any cards missing IPA / meaning / examples from dictionary.db
        words_to_hydrate: list[str] = []
        for c in cards:
            w = " ".join(str(c.get("headword") or c.get("word") or "").strip().split())
            if w and (
                not c.get("ipa_us")
                or not c.get("meaning_vi")
                or not c.get("example_en")
            ):
                words_to_hydrate.append(w)

        hydrated_map: dict[str, dict[str, Any]] = {}
        if words_to_hydrate:
            with dict_db(readonly=True, db_path=self.dict_db_path) as dconn:
                hydrated_map = self._hydrate_word_list(
                    dconn, words_to_hydrate, include_examples=True, try_lemmas=True
                )

        now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
        saved_norms: list[str] = []

        with app_db(db_path=self.app_db_path) as conn:
            for c in cards:
                raw_w = " ".join(str(c.get("headword") or c.get("word") or "").strip().split())
                norm = normalize_headword(raw_w)
                if not norm:
                    continue
                h = hydrated_map.get(norm, {})
                headword = str(c.get("headword") or h.get("headword") or raw_w)
                pos = c.get("pos") or h.get("pos")
                cefr = c.get("cefr") or h.get("cefr")
                ipa_uk = c.get("ipa_uk") or h.get("ipa_uk")
                ipa_us = c.get("ipa_us") or h.get("ipa_us")
                meaning_vi = str(c.get("meaning_vi") or c.get("meaning") or h.get("meaning_vi") or "").strip()
                definition_en = c.get("definition_en") or h.get("definition_en")
                example_en = c.get("example_en") or h.get("example_en")
                example_vi = c.get("example_vi") or h.get("example_vi")
                note = str(c.get("note") or "").strip()

                conn.execute(
                    """
                    INSERT INTO flashcard_cards (
                        deck_id, user_id, headword, headword_norm, pos, cefr,
                        ipa_uk, ipa_us, meaning_vi, definition_en,
                        example_en, example_vi, note, next_review_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(deck_id, headword_norm) DO UPDATE SET
                        headword = excluded.headword,
                        pos = COALESCE(excluded.pos, flashcard_cards.pos),
                        cefr = COALESCE(excluded.cefr, flashcard_cards.cefr),
                        ipa_uk = COALESCE(excluded.ipa_uk, flashcard_cards.ipa_uk),
                        ipa_us = COALESCE(excluded.ipa_us, flashcard_cards.ipa_us),
                        meaning_vi = CASE WHEN excluded.meaning_vi != '' THEN excluded.meaning_vi ELSE flashcard_cards.meaning_vi END,
                        definition_en = COALESCE(excluded.definition_en, flashcard_cards.definition_en),
                        example_en = COALESCE(excluded.example_en, flashcard_cards.example_en),
                        example_vi = COALESCE(excluded.example_vi, flashcard_cards.example_vi),
                        note = CASE WHEN excluded.note != '' THEN excluded.note ELSE flashcard_cards.note END,
                        updated_at = datetime('now')
                    """,
                    (
                        deck_id,
                        user_id,
                        headword,
                        norm,
                        pos,
                        cefr,
                        ipa_uk,
                        ipa_us,
                        meaning_vi,
                        definition_en,
                        example_en,
                        example_vi,
                        note,
                        now_iso,
                    ),
                )
                saved_norms.append(norm)

            conn.execute(
                "UPDATE flashcard_decks SET updated_at = datetime('now') WHERE id = ?",
                (deck_id,),
            )

            if not saved_norms:
                return []
            ph = ",".join("?" for _ in saved_norms)
            rows = conn.execute(
                f"""
                SELECT * FROM flashcard_cards
                WHERE deck_id = ? AND user_id = ? AND headword_norm IN ({ph})
                ORDER BY id ASC
                """,
                [deck_id, user_id, *saved_norms],
            ).fetchall()
            return [self._serialize_card(r, now_iso) for r in rows]

    def delete_card(self, user_id: str, deck_id: int, card_id: int) -> bool:
        with app_db(db_path=self.app_db_path) as conn:
            cur = conn.execute(
                "DELETE FROM flashcard_cards WHERE id = ? AND deck_id = ? AND user_id = ?",
                (card_id, deck_id, user_id),
            )
            return cur.rowcount > 0

    def review_card(
        self,
        user_id: str,
        card_id: int,
        *,
        quality: int | None = None,
        rating: str | None = None,
        award_xp: bool = True,
    ) -> dict[str, Any] | None:
        """Apply SM-2 spaced repetition update to a flashcard and optionally award +15 XP."""
        rating_map = {"again": 1, "hard": 3, "good": 4, "easy": 5}
        if quality is not None:
            q = max(0, min(int(quality), 5))
        elif rating:
            r_low = rating.strip().lower()
            if r_low not in rating_map:
                raise ValueError("Invalid rating. Expected 'again', 'hard', 'good', or 'easy'.")
            q = rating_map[r_low]
        else:
            q = 4

        now_dt = datetime.now(timezone.utc)
        now_iso = now_dt.strftime("%Y-%m-%d %H:%M:%S")

        with app_db(db_path=self.app_db_path) as conn:
            row = conn.execute(
                "SELECT * FROM flashcard_cards WHERE id = ? AND user_id = ?",
                (card_id, user_id),
            ).fetchone()
            if row is None:
                return None

            ef = float(row["ease_factor"])
            interval = int(row["interval_days"])
            reps = int(row["repetitions"])
            lapses = int(row["lapses"])

            if q < 3:
                reps = 0
                interval = 1
                lapses += 1
            else:
                if reps == 0:
                    interval = 1
                elif reps == 1:
                    interval = 6
                else:
                    interval = max(1, round(interval * ef))
                reps += 1

            ef_new = ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
            ef_new = round(max(1.3, ef_new), 3)
            next_dt = now_dt + timedelta(days=interval)
            next_iso = next_dt.strftime("%Y-%m-%d %H:%M:%S")

            conn.execute(
                """
                UPDATE flashcard_cards
                SET ease_factor = ?,
                    interval_days = ?,
                    repetitions = ?,
                    lapses = ?,
                    next_review_at = ?,
                    last_reviewed_at = ?,
                    updated_at = datetime('now')
                WHERE id = ? AND user_id = ?
                """,
                (ef_new, interval, reps, lapses, next_iso, now_iso, card_id, user_id),
            )
            updated_row = conn.execute(
                "SELECT * FROM flashcard_cards WHERE id = ?", (card_id,)
            ).fetchone()

        card_out = self._serialize_card(updated_row, now_iso)
        progress_out = (
            self.record_xp(user_id, event_type="flashcard_review")
            if award_xp
            else None
        )
        return {
            "card": card_out,
            "quality": q,
            "next_interval_days": interval,
            "xp_awarded": XP_EVENT_AWARDS["flashcard_review"] if award_xp else 0,
            "progress": progress_out,
        }


learning_service = LearningService()
