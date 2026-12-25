"""8 bài ngữ pháp A1 nền tảng: lý thuyết ở đây, câu hỏi ở grammar_a1/*.txt.

Mỗi dòng câu hỏi có 6 phần ngăn bằng "|":
    loại|yêu cầu|câu|dịch|đáp án|giải thích
C = trắc nghiệm (đáp án đúng đứng đầu, giao diện tự xáo trộn), F = điền từ (mọi đáp án
được chấp nhận). Các đáp án ngăn bằng ";". Bài chưa có tệp câu hỏi chỉ hiện lý thuyết.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

QUESTION_DIR = Path(__file__).with_name("grammar_a1")
LEVEL_SIZES = {"easy": 20, "medium": 30, "hard": 30}
DEFAULT_PROMPTS = {"C": "Chọn đáp án đúng.", "F": "Điền vào chỗ trống."}


def parse_questions(text: str) -> dict[str, list[dict[str, Any]]]:
    levels: dict[str, list[dict[str, Any]]] = {}
    current = ""
    for number, raw in enumerate(text.splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("["):
            current = line.strip("[]")
            levels[current] = []
            continue
        parts = [p.strip() for p in line.split("|")]
        if len(parts) != 6 or parts[0] not in DEFAULT_PROMPTS or not current:
            raise ValueError(f"Dòng {number} sai định dạng: {line}")
        kind, prompt, sentence, vi, answers, explanation = parts
        values = [a.strip() for a in answers.split(";") if a.strip()]
        question: dict[str, Any] = {
            "type": "choice" if kind == "C" else "fill",
            "prompt": prompt or DEFAULT_PROMPTS[kind],
            "sentence": sentence,
            "vi": vi,
            "explanation_vi": explanation,
        }
        if kind == "C":
            question["options"] = values
        else:
            question["answers"] = values
        levels[current].append(question)
    return levels


def _table(title: str, headers: list[str], rows: list[list[str]]) -> dict[str, Any]:
    return {"title": title, "headers": headers, "rows": rows}


def _ex(*pairs: tuple[str, str]) -> list[dict[str, str]]:
    return [{"en": en, "vi": vi} for en, vi in pairs]


def _err(*items: tuple[str, str, str]) -> list[dict[str, str]]:
    return [{"wrong": w, "right": r, "note_vi": n} for w, r, n in items]


_LESSONS: list[dict[str, Any]] = [
    {
        "id": "a1-to-be-subject-pronouns",
        "file": "01-to-be.txt",
        "category": "Từ loại",
        "title": "To be & subject pronouns",
        "summary": "Đại từ chủ ngữ và cách chia am, is, are.",
        "explanation_vi": (
            "Đại từ chủ ngữ (I, you, he, she, it, we, they) đứng trước động từ và cho biết ai hoặc cái gì "
            "đang được nói tới. Động từ to be nghĩa là thì, là, ở, và đổi dạng theo chủ ngữ. "
            "Tiếng Việt nói \"Tôi đói\", còn tiếng Anh phải có to be: I am hungry."
        ),
        "tables": [
            _table(
                "Chia to be theo chủ ngữ",
                ["Chủ ngữ", "Khẳng định", "Viết tắt", "Phủ định"],
                [
                    ["I", "I am", "I'm", "I'm not"],
                    ["He / She / It", "He is", "He's", "He isn't / He's not"],
                    ["You / We / They", "They are", "They're", "They aren't / They're not"],
                ],
            ),
            _table(
                "Chọn đại từ nào?",
                ["Nói về", "Dùng", "Ví dụ"],
                [
                    ["một người nam", "he", "my father → he"],
                    ["một người nữ", "she", "Mrs Lan → she"],
                    ["một vật, con vật, thời tiết, giờ giấc", "it", "the book → it"],
                    ["nhóm có người nói", "we", "Nam and I → we"],
                    ["nhóm có người nghe", "you", "you and Mai → you"],
                    ["nhiều người hoặc nhiều vật", "they", "the keys → they"],
                ],
            ),
        ],
        "formulas": [
            "(+) S + am / is / are + ...",
            "(-) S + am / is / are + not + ...",
            "(?) Am / Is / Are + S + ... ?",
            "Trả lời ngắn: Yes, I am. / No, I'm not.",
        ],
        "examples": _ex(
            ("I am a student.", "Tôi là học sinh."),
            ("My brother and I are at home.", "Anh trai tôi và tôi đang ở nhà."),
            ("Is it cold today? – No, it isn't.", "Hôm nay trời có lạnh không? – Không."),
        ),
        "common_mistakes": _err(
            ("I hungry.", "I am hungry.", "Tính từ không tự làm vị ngữ. Phải có to be đứng trước."),
            ("I have ten years old.", "I am ten years old.", "Nói tuổi dùng to be, không dùng have."),
            ("Yes, I'm.", "Yes, I am.", "Câu trả lời ngắn với Yes không được viết tắt."),
        ),
    },
    {
        "id": "a1-object-pronouns",
        "file": "02-object-pronouns.txt",
        "replaces": "a1-03-pronouns-possessives",
        "category": "Từ loại",
        "title": "Object pronouns",
        "summary": "me, you, him, her, it, us, them đứng sau động từ và giới từ.",
        "explanation_vi": (
            "Đại từ tân ngữ chỉ người hoặc vật nhận hành động. Nó đứng sau động từ (I love her) "
            "hoặc sau giới từ như for, to, with, at (This is for him). Đứng trước động từ thì dùng "
            "đại từ chủ ngữ, đứng sau thì dùng đại từ tân ngữ."
        ),
        "tables": [
            _table(
                "Chủ ngữ và tân ngữ",
                ["Chủ ngữ", "Tân ngữ", "Ví dụ"],
                [
                    ["I", "me", "She knows me."],
                    ["you", "you", "I trust you."],
                    ["he", "him", "We help him."],
                    ["she", "her", "They like her."],
                    ["it", "it", "Open it."],
                    ["we", "us", "Come with us."],
                    ["they", "them", "I see them."],
                ],
            ),
        ],
        "formulas": [
            "Chủ ngữ + động từ + tân ngữ: I love her.",
            "Giới từ + tân ngữ: for me, with us, to them",
            "give + vật + to + người: Give it to me.",
        ],
        "examples": _ex(
            ("She loves him, but he doesn't love her.", "Cô ấy yêu anh ấy, nhưng anh ấy không yêu cô ấy."),
            ("Where are my keys? I can't find them.", "Chìa khóa của tôi đâu? Tôi không tìm thấy chúng."),
            ("My parents love my sister and me.", "Bố mẹ yêu chị tôi và tôi."),
        ),
        "common_mistakes": _err(
            ("I love she.", "I love her.", "Sau động từ phải dùng tân ngữ her."),
            ("Me and Nam are friends.", "Nam and I are friends.", "Trong bài học và bài thi, chủ ngữ của câu dùng I."),
            ("This is for Lan and I.", "This is for Lan and me.", "Bỏ Lan and đi sẽ thấy ngay: for me, không phải for I."),
        ),
    },
    {
        "id": "a1-nouns-plurals",
        "file": "03-nouns-plurals.txt",
        "replaces": "a1-02-nouns-articles",
        "category": "Từ loại",
        "title": "Nouns & plurals",
        "summary": "Đổi danh từ từ số ít sang số nhiều, gồm cả danh từ bất quy tắc.",
        "explanation_vi": (
            "Danh từ gọi tên người, vật hoặc nơi chốn. Khi có từ hai trở lên, danh từ đếm được chuyển sang số nhiều. "
            "Đa số chỉ thêm s, một số đổi đuôi, và một số ít phải học thuộc."
        ),
        "tables": [
            _table(
                "Quy tắc thêm s",
                ["Danh từ tận cùng", "Cách đổi", "Ví dụ"],
                [
                    ["đa số", "+ s", "book → books"],
                    ["s, ss, sh, ch, x", "+ es", "box → boxes, watch → watches"],
                    ["phụ âm + y", "y → ies", "baby → babies"],
                    ["nguyên âm + y", "+ s", "boy → boys"],
                    ["f, fe (một số từ)", "→ ves", "knife → knives, leaf → leaves"],
                    ["phụ âm + o (một số từ)", "+ es", "tomato → tomatoes, potato → potatoes"],
                ],
            ),
            _table(
                "Danh từ bất quy tắc",
                ["Số ít", "Số nhiều", "Nghĩa"],
                [
                    ["man / woman", "men / women", "đàn ông / phụ nữ"],
                    ["child", "children", "đứa trẻ"],
                    ["person", "people", "người"],
                    ["tooth / foot / goose", "teeth / feet / geese", "răng / bàn chân / ngỗng"],
                    ["mouse", "mice", "chuột"],
                    ["sheep / fish", "sheep / fish", "cừu / cá (không đổi)"],
                ],
            ),
        ],
        "formulas": [
            "a / one + danh từ số ít: one chair",
            "two, three, many + danh từ số nhiều: two chairs",
            "Danh từ số nhiều + are: The children are here.",
            "Luôn số nhiều: glasses, jeans, trousers, scissors",
        ],
        "examples": _ex(
            ("There are three boxes on the table.", "Có ba cái hộp trên bàn."),
            ("The children brush their teeth.", "Bọn trẻ đánh răng."),
            ("My glasses are new.", "Kính của tôi mới."),
        ),
        "common_mistakes": _err(
            ("two childrens", "two children", "Children đã là số nhiều, không thêm s."),
            ("three dog's", "three dogs", "Dấu nháy không dùng để tạo số nhiều."),
            ("photoes, pianoes", "photos, pianos", "Những từ này là ngoại lệ, chỉ thêm s."),
        ),
    },
    {
        "id": "a1-countable-uncountable",
        "file": "04-countable-uncountable.txt",
        "replaces": "a1-02-nouns-articles",
        "category": "Từ loại",
        "title": "Countable & uncountable nouns",
        "summary": "Danh từ nào đếm được, danh từ nào không, và cách đo lượng.",
        "explanation_vi": (
            "Danh từ đếm được có thể đứng sau số đếm: one apple, two apples. Danh từ không đếm được như water, rice, "
            "money, advice không thêm s, không đi với a/an và luôn đi với động từ số ít. "
            "Muốn đếm chúng thì đếm vật chứa hoặc phần: a glass of water, a piece of advice."
        ),
        "tables": [
            _table(
                "So sánh hai loại",
                ["", "Đếm được", "Không đếm được"],
                [
                    ["a / an", "an egg", "không dùng"],
                    ["thêm s", "two eggs", "không thêm: milk"],
                    ["động từ", "The eggs are fresh.", "The milk is fresh."],
                    ["hỏi số lượng", "How many eggs?", "How much milk?"],
                ],
            ),
            _table(
                "Cách đo danh từ không đếm được",
                ["Cụm từ", "Nghĩa"],
                [
                    ["a glass of water", "một ly nước"],
                    ["a cup of tea", "một tách trà"],
                    ["a bottle of milk", "một chai sữa"],
                    ["a slice of bread", "một lát bánh mì"],
                    ["a piece of advice / furniture", "một lời khuyên / một món đồ nội thất"],
                ],
            ),
        ],
        "formulas": [
            "How many + danh từ số nhiều?",
            "How much + danh từ không đếm được?",
            "số đếm + vật chứa + of + danh từ: two bottles of water",
        ],
        "examples": _ex(
            ("There is some rice in the bowl.", "Có một ít cơm trong bát."),
            ("I drink two cups of coffee a day.", "Tôi uống hai tách cà phê mỗi ngày."),
            ("The information is useful.", "Thông tin này hữu ích."),
        ),
        "common_mistakes": _err(
            ("many informations", "a lot of information", "Information không đếm được nên không có s và không đi với many."),
            ("two breads", "two slices of bread", "Bread không đếm được, phải đếm lát hoặc ổ."),
            ("The money are on the table.", "The money is on the table.", "Danh từ không đếm được đi với is."),
        ),
    },
    {
        "id": "a1-possessives",
        "file": "05-possessives.txt",
        "replaces": "a1-03-pronouns-possessives",
        "category": "Từ loại",
        "title": "Possessives",
        "summary": "my và mine, 's và s', whose: nói cái gì là của ai.",
        "explanation_vi": (
            "Tính từ sở hữu (my, your, his...) luôn đứng trước danh từ. Đại từ sở hữu (mine, yours, his...) đứng một mình "
            "và thay cho cả cụm. Với tên người hoặc danh từ chỉ người, thêm 's: Nam's bike. "
            "Với đồ vật thường dùng of: the title of the book."
        ),
        "tables": [
            _table(
                "Tính từ và đại từ sở hữu",
                ["Chủ ngữ", "Trước danh từ", "Đứng một mình"],
                [
                    ["I", "my book", "mine"],
                    ["you", "your book", "yours"],
                    ["he", "his book", "his"],
                    ["she", "her book", "hers"],
                    ["it", "its name", "(không dùng)"],
                    ["we", "our book", "ours"],
                    ["they", "their book", "theirs"],
                ],
            ),
            _table(
                "Đặt dấu nháy",
                ["Danh từ", "Thêm", "Ví dụ"],
                [
                    ["số ít", "'s", "my friend's house (một người bạn)"],
                    ["số nhiều có s", "'", "my friends' house (nhiều người bạn)"],
                    ["số nhiều không có s", "'s", "the children's room"],
                ],
            ),
        ],
        "formulas": [
            "my / your / his / her / its / our / their + danh từ",
            "danh từ + be + mine / yours / his / hers / ours / theirs",
            "Whose + danh từ + is this? – It's Nam's.",
        ],
        "examples": _ex(
            ("This is my phone. That one is yours.", "Đây là điện thoại của tôi. Cái kia là của bạn."),
            ("Lan's brother is a driver.", "Anh trai của Lan là tài xế."),
            ("The dog is eating its dinner.", "Con chó đang ăn bữa tối của nó."),
        ),
        "common_mistakes": _err(
            ("This is mine book.", "This is my book.", "Có danh từ theo sau thì dùng my."),
            ("The cat likes it's bed.", "The cat likes its bed.", "It's là it is. Của nó là its, không có dấu nháy."),
            ("She loves his husband.", "She loves her husband.", "Chọn his hay her theo người sở hữu, không theo danh từ phía sau."),
        ),
    },
    {
        "id": "a1-this-that-these-those",
        "file": "06-this-that-these-those.txt",
        "category": "Từ loại",
        "title": "This, that, these, those",
        "summary": "Chỉ vật ở gần hay xa, một hay nhiều.",
        "explanation_vi": (
            "Hỏi hai câu: vật ở gần hay xa, và có một hay nhiều. This và these chỉ vật ở gần người nói. "
            "That và those chỉ vật ở xa. This và that đi với số ít hoặc danh từ không đếm được, "
            "these và those đi với số nhiều."
        ),
        "tables": [
            _table(
                "Chọn từ nào?",
                ["", "Gần (here)", "Xa (over there)"],
                [
                    ["Số ít", "this book", "that book"],
                    ["Số nhiều", "these books", "those books"],
                    ["Không đếm được", "this water", "that water"],
                ],
            ),
        ],
        "formulas": [
            "This / That + is + danh từ số ít",
            "These / Those + are + danh từ số nhiều",
            "What is this / that? – It's ...",
            "What are these / those? – They're ...",
        ],
        "examples": _ex(
            ("This is my friend Hoa.", "Đây là Hoa, bạn tôi."),
            ("Those birds over there are beautiful.", "Những con chim đằng kia thật đẹp."),
            ("Are these your shoes? – Yes, they are.", "Đây có phải giày của bạn không? – Vâng."),
        ),
        "common_mistakes": _err(
            ("This shoes are new.", "These shoes are new.", "Shoes là số nhiều nên dùng these."),
            ("What are these? – These are keys. (khi trả lời)", "What are these? – They're keys.", "Trả lời thường dùng it hoặc they, không cần lặp lại this, these."),
            ("Those is my bag.", "That is my bag.", "Bag là số ít nên dùng that is."),
        ),
    },
    {
        "id": "a1-articles",
        "file": "07-articles.txt",
        "replaces": "a1-02-nouns-articles",
        "category": "Mạo từ",
        "title": "A, an & the",
        "summary": "Khi nào dùng a, an, the và khi nào không cần mạo từ.",
        "explanation_vi": (
            "A và an đứng trước danh từ đếm được số ít, khi nói tới một vật bất kỳ hoặc nhắc tới lần đầu. "
            "Chọn a hay an theo âm đọc, không theo chữ viết: a university, an hour. "
            "The dùng khi người nghe biết rõ đang nói tới vật nào."
        ),
        "tables": [
            _table(
                "Chọn mạo từ",
                ["Dùng", "Khi nào", "Ví dụ"],
                [
                    ["a", "trước phụ âm (theo âm đọc)", "a dog, a uniform"],
                    ["an", "trước nguyên âm (theo âm đọc)", "an egg, an hour"],
                    ["the", "đã nhắc tới trước đó", "I have a cat. The cat is black."],
                    ["the", "chỉ có một", "the sun, the moon"],
                    ["không mạo từ", "nói chung về số nhiều, không đếm được", "I like cats. I drink milk."],
                    ["không mạo từ", "tên người, đa số tên nước, bữa ăn, môn thể thao", "Vietnam, have lunch, play football"],
                ],
            ),
        ],
        "formulas": [
            "a / an + danh từ đếm được số ít",
            "a / an + nghề nghiệp: She is a doctor.",
            "the + vật đã xác định: Close the door.",
            "play + the + nhạc cụ: play the guitar",
        ],
        "examples": _ex(
            ("I have a dog and a cat. The dog is brown.", "Tôi có một con chó và một con mèo. Con chó màu nâu."),
            ("She is an engineer.", "Cô ấy là kỹ sư."),
            ("The sun is hot.", "Mặt trời nóng."),
        ),
        "common_mistakes": _err(
            ("He is teacher.", "He is a teacher.", "Nói nghề nghiệp của một người phải có a hoặc an."),
            ("an university", "a university", "University bắt đầu bằng âm /j/ nên dùng a."),
            ("I like the music. (nói chung)", "I like music.", "Nói chung về một thứ thì không dùng the."),
        ),
    },
    {
        "id": "a1-some-any-much-many",
        "file": "08-some-any-much-many.txt",
        "category": "Lượng từ",
        "title": "Some, any, much & many",
        "summary": "Nói và hỏi về số lượng.",
        "explanation_vi": (
            "Some và any dùng khi không nói rõ số lượng. Some thường ở câu khẳng định, any thường ở câu phủ định và câu hỏi. "
            "Khi mời hoặc xin, câu hỏi vẫn dùng some: Would you like some tea? "
            "Many đi với danh từ số nhiều, much đi với danh từ không đếm được."
        ),
        "tables": [
            _table(
                "Some và any",
                ["Loại câu", "Dùng", "Ví dụ"],
                [
                    ["Khẳng định", "some", "I have some eggs."],
                    ["Phủ định", "any", "I don't have any eggs."],
                    ["Câu hỏi", "any", "Do you have any eggs?"],
                    ["Mời, xin", "some", "Can I have some water?"],
                ],
            ),
            _table(
                "Much, many và a lot of",
                ["", "Số nhiều", "Không đếm được"],
                [
                    ["Câu hỏi, phủ định", "many books", "much time"],
                    ["Khẳng định", "a lot of books", "a lot of time"],
                    ["Một ít", "a few books", "a little time"],
                ],
            ),
        ],
        "formulas": [
            "some / any + danh từ số nhiều hoặc không đếm được",
            "How many + danh từ số nhiều?",
            "How much + danh từ không đếm được?",
            "How much is it? (hỏi giá)",
        ],
        "examples": _ex(
            ("There is some milk, but there aren't any eggs.", "Có một ít sữa nhưng không có quả trứng nào."),
            ("How many brothers do you have?", "Bạn có mấy anh em trai?"),
            ("Would you like some cake?", "Bạn ăn chút bánh nhé?"),
        ),
        "common_mistakes": _err(
            ("I don't have some money.", "I don't have any money.", "Câu phủ định dùng any."),
            ("How much friends do you have?", "How many friends do you have?", "Friends đếm được nên dùng many."),
            ("I have much books.", "I have a lot of books.", "Câu khẳng định thường dùng a lot of, và books không đi với much."),
        ),
    },
]


def load_lessons() -> list[dict[str, Any]]:
    out = []
    for order, source in enumerate(_LESSONS, 1):
        lesson = {k: v for k, v in source.items() if k != "file"}
        path = QUESTION_DIR / source["file"]
        lesson.update(order=order, level="A1", quiz=[])
        if path.exists():
            lesson["exercises"] = parse_questions(path.read_text(encoding="utf-8"))
        out.append(lesson)
    return out


A1_CORE_LESSONS = load_lessons()
