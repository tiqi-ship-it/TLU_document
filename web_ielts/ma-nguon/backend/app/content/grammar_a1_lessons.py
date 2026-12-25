"""19 bài ngữ pháp A1: lý thuyết ở đây, câu hỏi ở grammar_a1/*.txt.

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
    {
        "id": "a1-adjectives-adverbs",
        "file": "09-adjectives-adverbs.txt",
        "category": "Từ loại",
        "title": "Adjectives & adverbs",
        "summary": "Tính từ tả người, vật; trạng từ tả cách làm.",
        "explanation_vi": (
            "Tính từ cho biết người hoặc vật như thế nào: a slow car. Trạng từ cho biết hành động diễn ra "
            "như thế nào: He drives slowly. Tính từ đứng trước danh từ hoặc sau to be, "
            "còn trạng từ chỉ cách thức thường đứng sau động từ hoặc sau tân ngữ."
        ),
        "tables": [
            _table(
                "Vị trí",
                ["Loại từ", "Đứng ở đâu", "Ví dụ"],
                [
                    ["Tính từ", "trước danh từ", "a quiet room"],
                    ["Tính từ", "sau be, look, feel, taste", "The room is quiet."],
                    ["Trạng từ", "sau động từ", "She speaks quietly."],
                    ["Trạng từ", "sau tân ngữ", "He opens the door quietly."],
                ],
            ),
            _table(
                "Đổi tính từ thành trạng từ",
                ["Tính từ", "Cách đổi", "Trạng từ"],
                [
                    ["slow, quick", "+ ly", "slowly, quickly"],
                    ["easy, happy", "y → ily", "easily, happily"],
                    ["terrible, gentle", "le → ly", "terribly, gently"],
                    ["good", "bất quy tắc", "well"],
                    ["fast, hard, late, early", "giữ nguyên", "fast, hard, late, early"],
                ],
            ),
        ],
        "formulas": [
            "tính từ + danh từ: a big house",
            "S + be + tính từ: The house is big.",
            "S + động từ + trạng từ: She sings beautifully.",
            "Tính từ không có số nhiều: two big houses",
        ],
        "examples": _ex(
            ("My sister is a careful driver.", "Chị tôi là người lái xe cẩn thận."),
            ("My sister drives carefully.", "Chị tôi lái xe cẩn thận."),
            ("He speaks English well.", "Anh ấy nói tiếng Anh giỏi."),
        ),
        "common_mistakes": _err(
            ("She sings beautiful.", "She sings beautifully.", "Tả cách hát thì dùng trạng từ."),
            ("a car red", "a red car", "Tính từ đứng trước danh từ, ngược với tiếng Việt."),
            ("He runs fastly.", "He runs fast.", "Fast vừa là tính từ vừa là trạng từ, không thêm ly."),
        ),
    },
    {
        "id": "a1-adverbs-of-frequency",
        "file": "10-adverbs-of-frequency.txt",
        "category": "Từ loại",
        "title": "Adverbs of frequency",
        "summary": "always, usually, often, sometimes, never: nói mức độ thường xuyên.",
        "explanation_vi": (
            "Trạng từ tần suất cho biết việc gì xảy ra thường xuyên đến đâu. Nó đứng trước động từ thường "
            "nhưng đứng sau to be. Các cụm như every day, once a week thường đứng cuối câu."
        ),
        "tables": [
            _table(
                "Mức độ thường xuyên",
                ["Trạng từ", "Khoảng", "Nghĩa"],
                [
                    ["always", "100%", "luôn luôn"],
                    ["usually", "80%", "thường thường"],
                    ["often", "60%", "hay, thường"],
                    ["sometimes", "40%", "thỉnh thoảng"],
                    ["rarely", "10%", "hiếm khi"],
                    ["never", "0%", "không bao giờ"],
                ],
            ),
            _table(
                "Vị trí trong câu",
                ["Trường hợp", "Vị trí", "Ví dụ"],
                [
                    ["động từ thường", "trước động từ", "I always get up early."],
                    ["to be", "sau to be", "She is always late."],
                    ["phủ định", "sau don't / doesn't", "I don't usually eat meat."],
                    ["câu hỏi", "sau chủ ngữ", "Do you often cook?"],
                ],
            ),
        ],
        "formulas": [
            "S + trạng từ tần suất + động từ thường",
            "S + am / is / are + trạng từ tần suất",
            "How often + do / does + S + động từ?",
            "once / twice / three times + a week",
        ],
        "examples": _ex(
            ("I usually walk to school.", "Tôi thường đi bộ đến trường."),
            ("He is never angry.", "Anh ấy không bao giờ giận."),
            ("How often do you swim? – Twice a week.", "Bạn bơi bao lâu một lần? – Hai lần một tuần."),
        ),
        "common_mistakes": _err(
            ("I drink always tea.", "I always drink tea.", "Trạng từ tần suất đứng trước động từ thường."),
            ("She always is happy.", "She is always happy.", "Với to be thì trạng từ đứng sau."),
            ("I don't never smoke.", "I never smoke.", "Never đã mang nghĩa phủ định nên không dùng thêm don't."),
        ),
    },
    {
        "id": "a1-05-prepositions-time-place",
        "file": "11-prepositions.txt",
        "category": "Giới từ",
        "title": "Prepositions of time & place",
        "summary": "in, on, at cho thời gian và nơi chốn, cùng các giới từ chỉ vị trí.",
        "explanation_vi": (
            "In, on, at đi từ rộng đến hẹp. In dùng cho khoảng lớn (năm, tháng, thành phố), on dùng cho ngày và bề mặt, "
            "at dùng cho giờ và một điểm cụ thể. Các giới từ như under, next to, between, behind cho biết vị trí so với vật khác."
        ),
        "tables": [
            _table(
                "In, on, at",
                ["Giới từ", "Thời gian", "Nơi chốn"],
                [
                    ["in", "in May, in 2026, in summer, in the morning", "in Vietnam, in the box, in the kitchen"],
                    ["on", "on Monday, on 5 June, on Monday morning", "on the table, on the wall, on the second floor"],
                    ["at", "at 7 o'clock, at night, at the weekend", "at home, at school, at the bus stop"],
                ],
            ),
            _table(
                "Giới từ chỉ vị trí",
                ["Giới từ", "Nghĩa", "Ví dụ"],
                [
                    ["under", "ở dưới", "The cat is under the chair."],
                    ["next to", "bên cạnh", "I sit next to Lan."],
                    ["between", "ở giữa hai vật", "The bank is between the café and the school."],
                    ["behind", "ở phía sau", "The garden is behind the house."],
                    ["in front of", "ở phía trước", "The bus stops in front of the hotel."],
                ],
            ),
        ],
        "formulas": [
            "in + tháng, năm, mùa, buổi",
            "on + thứ, ngày tháng, buổi của một ngày cụ thể",
            "at + giờ, night, the weekend",
            "Không dùng giới từ trước: today, tomorrow, every day, next week",
        ],
        "examples": _ex(
            ("My birthday is in October.", "Sinh nhật tôi vào tháng Mười."),
            ("The class starts at 8 o'clock on Monday.", "Lớp học bắt đầu lúc 8 giờ thứ Hai."),
            ("The keys are on the table, next to the lamp.", "Chìa khóa ở trên bàn, bên cạnh cái đèn."),
        ),
        "common_mistakes": _err(
            ("in Monday morning", "on Monday morning", "Đã có thứ cụ thể thì dùng on, dù có morning."),
            ("in night", "at night", "In the morning, in the evening nhưng at night."),
            ("I'll see you on next week.", "I'll see you next week.", "Trước next, last, every không dùng in, on, at."),
        ),
    },
    {
        "id": "a1-01-present-simple",
        "file": "12-present-simple.txt",
        "category": "Thì",
        "title": "Present simple",
        "summary": "Thì hiện tại đơn: thói quen, sự thật và lịch cố định.",
        "explanation_vi": (
            "Thì hiện tại đơn nói về thói quen, sự thật và lịch cố định. Với he, she, it, động từ thêm s hoặc es. "
            "Câu phủ định và câu hỏi mượn do hoặc does, và khi đó động từ chính trở về nguyên mẫu."
        ),
        "tables": [
            _table(
                "Ba dạng câu",
                ["Chủ ngữ", "Khẳng định", "Phủ định", "Câu hỏi"],
                [
                    ["I / You / We / They", "I work.", "I don't work.", "Do you work?"],
                    ["He / She / It", "She works.", "She doesn't work.", "Does she work?"],
                ],
            ),
            _table(
                "Thêm s, es sau he, she, it",
                ["Động từ tận cùng", "Cách đổi", "Ví dụ"],
                [
                    ["đa số", "+ s", "read → reads"],
                    ["o, s, sh, ch, x", "+ es", "go → goes, watch → watches"],
                    ["phụ âm + y", "y → ies", "study → studies"],
                    ["nguyên âm + y", "+ s", "play → plays"],
                    ["have", "bất quy tắc", "has"],
                ],
            ),
        ],
        "formulas": [
            "(+) S + V / V-s / V-es",
            "(-) S + don't / doesn't + V",
            "(?) Do / Does + S + V?",
            "Trả lời ngắn: Yes, I do. / No, she doesn't.",
        ],
        "examples": _ex(
            ("He teaches English.", "Anh ấy dạy tiếng Anh."),
            ("They don't work on Sundays.", "Họ không làm việc vào Chủ nhật."),
            ("Does the shop open at nine?", "Cửa hàng có mở cửa lúc chín giờ không?"),
        ),
        "common_mistakes": _err(
            ("She like coffee.", "She likes coffee.", "Chủ ngữ she thì động từ thêm s."),
            ("He doesn't likes fish.", "He doesn't like fish.", "Đã có doesn't thì động từ về nguyên mẫu."),
            ("Do she live here?", "Does she live here?", "She đi với does."),
        ),
    },
    {
        "id": "a1-like-love-hate-ving",
        "file": "13-like-love-hate.txt",
        "category": "Dạng thức động từ",
        "title": "Like, love & hate + V-ing",
        "summary": "Nói về việc mình thích, yêu hoặc ghét làm.",
        "explanation_vi": (
            "Sau like, love, enjoy, hate, khi nói về một hoạt động, ta dùng động từ thêm ing: I like swimming. "
            "Sau các từ này cũng có thể là danh từ hoặc đại từ: I like music, I like it. "
            "Riêng would like nghĩa là muốn, và đi với to + động từ."
        ),
        "tables": [
            _table(
                "Mức độ thích",
                ["Động từ", "Nghĩa", "Ví dụ"],
                [
                    ["love", "rất thích", "I love cooking."],
                    ["like / enjoy", "thích", "She enjoys reading."],
                    ["don't mind", "không ngại", "I don't mind waiting."],
                    ["don't like", "không thích", "He doesn't like running."],
                    ["hate", "ghét", "They hate getting up early."],
                ],
            ),
            _table(
                "Cách thêm ing",
                ["Động từ", "Cách đổi", "Ví dụ"],
                [
                    ["đa số", "+ ing", "read → reading"],
                    ["tận cùng là e câm", "bỏ e + ing", "dance → dancing"],
                    ["ngắn: phụ âm + nguyên âm + phụ âm", "gấp đôi chữ cuối", "swim → swimming"],
                    ["tận cùng là ie", "ie → ying", "lie → lying"],
                ],
            ),
        ],
        "formulas": [
            "S + like / love / enjoy / hate + V-ing",
            "S + don't / doesn't + like + V-ing",
            "Do / Does + S + like + V-ing?",
            "would like + to + động từ: I'd like to go.",
        ],
        "examples": _ex(
            ("My father loves fishing.", "Bố tôi rất thích câu cá."),
            ("Do you like dancing?", "Bạn có thích nhảy không?"),
            ("She hates washing the dishes.", "Cô ấy ghét rửa bát."),
        ),
        "common_mistakes": _err(
            ("I like swim.", "I like swimming.", "Sau like cần V-ing khi nói về sở thích."),
            ("She enjoys to read.", "She enjoys reading.", "Enjoy chỉ đi với V-ing."),
            ("I am like cooking.", "I like cooking.", "Like đã là động từ, không thêm am."),
        ),
    },
    {
        "id": "a1-04-present-continuous",
        "file": "14-present-continuous.txt",
        "category": "Thì",
        "title": "Present continuous",
        "summary": "Thì hiện tại tiếp diễn: việc đang xảy ra lúc nói.",
        "explanation_vi": (
            "Thì hiện tại tiếp diễn dùng cho việc đang diễn ra lúc nói hoặc việc tạm thời quanh hiện tại. "
            "Luôn cần đủ hai phần: am, is, are và động từ thêm ing. "
            "Các động từ như know, want, like, need thường không dùng ở thì này."
        ),
        "tables": [
            _table(
                "Ba dạng câu",
                ["Chủ ngữ", "Khẳng định", "Phủ định", "Câu hỏi"],
                [
                    ["I", "I am eating.", "I'm not eating.", "Am I eating?"],
                    ["He / She / It", "She is eating.", "She isn't eating.", "Is she eating?"],
                    ["You / We / They", "They are eating.", "They aren't eating.", "Are they eating?"],
                ],
            ),
            _table(
                "Phân biệt với hiện tại đơn",
                ["", "Hiện tại đơn", "Hiện tại tiếp diễn"],
                [
                    ["Dùng cho", "thói quen", "việc đang xảy ra"],
                    ["Dấu hiệu", "every day, usually, often", "now, at the moment, Look!, Listen!"],
                    ["Ví dụ", "I drink tea every day.", "I'm drinking tea now."],
                ],
            ),
        ],
        "formulas": [
            "(+) S + am / is / are + V-ing",
            "(-) S + am / is / are + not + V-ing",
            "(?) Am / Is / Are + S + V-ing?",
            "What + am / is / are + S + doing?",
        ],
        "examples": _ex(
            ("Listen! The baby is crying.", "Nghe này! Em bé đang khóc."),
            ("We aren't watching TV at the moment.", "Lúc này chúng tôi không xem TV."),
            ("What are you doing?", "Bạn đang làm gì vậy?"),
        ),
        "common_mistakes": _err(
            ("She reading a book.", "She is reading a book.", "Thiếu to be trước V-ing."),
            ("I am wanting some water.", "I want some water.", "Want thường không chia tiếp diễn."),
            ("They are play football now.", "They are playing football now.", "Sau are phải là V-ing."),
        ),
    },
    {
        "id": "a1-basic-word-order",
        "file": "15-basic-word-order.txt",
        "category": "Cấu trúc câu",
        "title": "Basic word order",
        "summary": "Sắp xếp từ trong câu: chủ ngữ, động từ, tân ngữ, nơi chốn, thời gian.",
        "explanation_vi": (
            "Câu tiếng Anh cơ bản đi theo thứ tự: chủ ngữ, động từ, tân ngữ, nơi chốn, thời gian. "
            "Câu luôn phải có chủ ngữ, và không để từ nào chen giữa động từ và tân ngữ. "
            "Thời gian có thể đưa lên đầu câu."
        ),
        "tables": [
            _table(
                "Khung câu",
                ["Chủ ngữ", "Động từ", "Tân ngữ", "Nơi chốn", "Thời gian"],
                [
                    ["I", "drink", "coffee", "at home", "every morning."],
                    ["My son", "plays", "football", "in the park", "on Sundays."],
                    ["We", "live", "", "in Hue.", ""],
                ],
            ),
            _table(
                "Trong cụm danh từ",
                ["Thứ tự", "Ví dụ"],
                [
                    ["mạo từ + tính từ + danh từ", "a small house"],
                    ["sở hữu + tính từ + danh từ", "my new phone"],
                    ["số đếm + tính từ + danh từ", "two black cats"],
                    ["very + tính từ", "The cake is very good."],
                ],
            ),
        ],
        "formulas": [
            "S + V + O + nơi chốn + thời gian",
            "S + be + tính từ / danh từ",
            "Thời gian + , + S + V + O",
            "S + like + O + very much",
        ],
        "examples": _ex(
            ("She reads books in bed at night.", "Cô ấy đọc sách trên giường vào buổi tối."),
            ("On Fridays, we eat fish.", "Vào thứ Sáu, chúng tôi ăn cá."),
            ("I like this song very much.", "Tôi rất thích bài hát này."),
        ),
        "common_mistakes": _err(
            ("I like very much coffee.", "I like coffee very much.", "Không chen very much giữa động từ và tân ngữ."),
            ("I go every day to school.", "I go to school every day.", "Nơi chốn đứng trước thời gian."),
            ("Is very hot today.", "It is very hot today.", "Câu phải có chủ ngữ."),
        ),
    },
    {
        "id": "a1-negatives-questions",
        "file": "16-negatives-questions.txt",
        "category": "Cấu trúc câu",
        "title": "Negatives & questions",
        "summary": "Tạo câu phủ định và câu hỏi Yes/No với be, do và can.",
        "explanation_vi": (
            "Trước hết xem câu có to be, can hay động từ thường. Với be và can, thêm not để phủ định "
            "và đảo lên trước chủ ngữ để hỏi. Với động từ thường, phải mượn do hoặc does. "
            "Câu trả lời ngắn lặp lại đúng trợ động từ của câu hỏi."
        ),
        "tables": [
            _table(
                "Phủ định và câu hỏi",
                ["Loại câu", "Khẳng định", "Phủ định", "Câu hỏi"],
                [
                    ["to be", "He is tired.", "He isn't tired.", "Is he tired?"],
                    ["can", "She can swim.", "She can't swim.", "Can she swim?"],
                    ["động từ thường", "They like tea.", "They don't like tea.", "Do they like tea?"],
                    ["he / she / it", "He likes tea.", "He doesn't like tea.", "Does he like tea?"],
                    ["tiếp diễn", "It is raining.", "It isn't raining.", "Is it raining?"],
                ],
            ),
            _table(
                "Trả lời ngắn",
                ["Câu hỏi", "Có", "Không"],
                [
                    ["Are you ready?", "Yes, I am.", "No, I'm not."],
                    ["Do you drive?", "Yes, I do.", "No, I don't."],
                    ["Does she drive?", "Yes, she does.", "No, she doesn't."],
                    ["Can they drive?", "Yes, they can.", "No, they can't."],
                ],
            ),
        ],
        "formulas": [
            "be / can: S + be / can + not",
            "be / can: Be / Can + S + ... ?",
            "động từ thường: S + don't / doesn't + V",
            "động từ thường: Do / Does + S + V?",
        ],
        "examples": _ex(
            ("I'm not hungry.", "Tôi không đói."),
            ("Does your brother play the guitar?", "Anh trai bạn có chơi đàn guitar không?"),
            ("Can you help me? – Yes, I can.", "Bạn giúp tôi được không? – Được."),
        ),
        "common_mistakes": _err(
            ("I not like fish.", "I don't like fish.", "Động từ thường phải mượn don't."),
            ("Are you like coffee?", "Do you like coffee?", "Like là động từ thường nên câu hỏi dùng do."),
            ("Do you a student?", "Are you a student?", "Trước danh từ cần to be, không phải do."),
        ),
    },
    {
        "id": "a1-wh-questions",
        "file": "17-wh-questions.txt",
        "replaces": "a1-06-can-there-is-questions",
        "category": "Cấu trúc câu",
        "title": "Wh- questions",
        "summary": "Hỏi thông tin với what, who, where, when, why, which, how.",
        "explanation_vi": (
            "Từ hỏi đứng đầu câu, sau đó là trợ động từ, chủ ngữ và động từ. "
            "Chọn từ hỏi theo thông tin muốn biết. Khi who hoặc what chính là chủ ngữ, "
            "không cần do, does: Who lives here?"
        ),
        "tables": [
            _table(
                "Chọn từ hỏi",
                ["Từ hỏi", "Hỏi về", "Ví dụ"],
                [
                    ["what", "vật, việc", "What is your job?"],
                    ["who", "người", "Who is that man?"],
                    ["where", "nơi chốn", "Where do you live?"],
                    ["when / what time", "thời gian / giờ", "When is your birthday?"],
                    ["why", "lý do", "Why are you sad? – Because..."],
                    ["which", "chọn trong vài cái", "Which bag is yours?"],
                    ["how", "cách thức, phương tiện", "How do you go to work?"],
                ],
            ),
            _table(
                "How đi với từ khác",
                ["Cụm từ", "Hỏi về"],
                [
                    ["How old", "tuổi"],
                    ["How many / How much", "số lượng"],
                    ["How often", "mức độ thường xuyên"],
                    ["How long", "độ dài, thời gian bao lâu"],
                    ["How far", "khoảng cách"],
                ],
            ),
        ],
        "formulas": [
            "Wh- + am / is / are + S?",
            "Wh- + do / does + S + V?",
            "Wh- + can + S + V?",
            "Who + V-s ... ? (hỏi chủ ngữ)",
        ],
        "examples": _ex(
            ("Where does your aunt work?", "Cô bạn làm việc ở đâu?"),
            ("Why is he late? – Because the bus is slow.", "Sao anh ấy đến muộn? – Vì xe buýt chạy chậm."),
            ("Who wants ice cream?", "Ai muốn ăn kem?"),
        ),
        "common_mistakes": _err(
            ("Where you live?", "Where do you live?", "Động từ thường cần do hoặc does trong câu hỏi."),
            ("What does he does?", "What does he do?", "Sau does, động từ ở nguyên mẫu."),
            ("Who does live here?", "Who lives here?", "Who là chủ ngữ nên không cần does."),
        ),
    },
    {
        "id": "a1-there-is-there-are",
        "file": "18-there-is-there-are.txt",
        "replaces": "a1-06-can-there-is-questions",
        "category": "Cấu trúc câu",
        "title": "There is / There are",
        "summary": "Nói có cái gì ở đâu.",
        "explanation_vi": (
            "Dùng there is, there are để nói có một vật hoặc người ở đâu đó. There is đi với số ít hoặc danh từ "
            "không đếm được, there are đi với số nhiều. Nói ai sở hữu cái gì thì dùng have, không dùng there is."
        ),
        "tables": [
            _table(
                "Các dạng câu",
                ["", "Số ít, không đếm được", "Số nhiều"],
                [
                    ["Khẳng định", "There is a bed.", "There are two beds."],
                    ["Phủ định", "There isn't any milk.", "There aren't any eggs."],
                    ["Câu hỏi", "Is there a bank near here?", "Are there any shops?"],
                    ["Trả lời ngắn", "Yes, there is.", "No, there aren't."],
                ],
            ),
            _table(
                "Phân biệt",
                ["Muốn nói", "Dùng", "Ví dụ"],
                [
                    ["có gì ở đâu", "there is / are", "There is a dog in the garden."],
                    ["ai có gì", "have / has", "She has a dog."],
                    ["nói tiếp về vật đó", "it / they", "There is a dog. It is black."],
                ],
            ),
        ],
        "formulas": [
            "There is + a / an + danh từ số ít",
            "There is + some + danh từ không đếm được",
            "There are + some / số đếm + danh từ số nhiều",
            "How many + danh từ số nhiều + are there?",
        ],
        "examples": _ex(
            ("There is a park near my house.", "Có một công viên gần nhà tôi."),
            ("There are thirty students in the class.", "Có ba mươi học sinh trong lớp."),
            ("Is there any sugar? – No, there isn't.", "Có đường không? – Không."),
        ),
        "common_mistakes": _err(
            ("There is two chairs.", "There are two chairs.", "Two chairs là số nhiều nên dùng are."),
            ("Have a book on the table.", "There is a book on the table.", "Câu \"có\" chỉ sự tồn tại dùng there is, không dùng have."),
            ("Are there any milk?", "Is there any milk?", "Milk không đếm được nên dùng is."),
        ),
    },
    {
        "id": "a1-can-could-imperatives",
        "file": "19-can-could-imperatives.txt",
        "replaces": "a1-06-can-there-is-questions",
        "category": "Động từ khuyết thiếu",
        "title": "Can, could & imperatives",
        "summary": "Nói khả năng, xin phép, nhờ giúp và ra lời chỉ dẫn.",
        "explanation_vi": (
            "Can nói về khả năng hiện tại hoặc xin phép. Could nói về khả năng trong quá khứ, "
            "và cũng dùng để nhờ một cách lịch sự. Sau can và could là động từ nguyên mẫu, không có to. "
            "Câu mệnh lệnh bắt đầu ngay bằng động từ, phủ định thêm Don't."
        ),
        "tables": [
            _table(
                "Can và could",
                ["Dùng để", "Từ", "Ví dụ"],
                [
                    ["nói khả năng hiện tại", "can / can't", "I can swim."],
                    ["nói khả năng trong quá khứ", "could / couldn't", "I could swim when I was five."],
                    ["xin phép", "Can I ... ?", "Can I open the window?"],
                    ["nhờ lịch sự", "Could you ... ?", "Could you help me, please?"],
                ],
            ),
            _table(
                "Câu mệnh lệnh",
                ["Loại", "Cấu trúc", "Ví dụ"],
                [
                    ["bảo làm", "động từ nguyên mẫu", "Open your book."],
                    ["bảo đừng làm", "Don't + động từ", "Don't run."],
                    ["lịch sự hơn", "thêm please", "Please sit down."],
                    ["rủ cùng làm", "Let's + động từ", "Let's go home."],
                ],
            ),
        ],
        "formulas": [
            "S + can / could + động từ nguyên mẫu",
            "S + can't / couldn't + động từ nguyên mẫu",
            "Can / Could + S + động từ?",
            "Động từ + ... ! / Don't + động từ + ... !",
        ],
        "examples": _ex(
            ("She can speak three languages.", "Cô ấy nói được ba thứ tiếng."),
            ("Could you close the door, please?", "Bạn đóng cửa giúp tôi được không?"),
            ("Don't touch that! It's hot.", "Đừng chạm vào! Nóng đấy."),
        ),
        "common_mistakes": _err(
            ("He cans swim.", "He can swim.", "Can không thêm s."),
            ("I can to drive.", "I can drive.", "Sau can không có to."),
            ("Not open the door.", "Don't open the door.", "Mệnh lệnh phủ định bắt đầu bằng Don't."),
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


A1_LESSONS = load_lessons()
