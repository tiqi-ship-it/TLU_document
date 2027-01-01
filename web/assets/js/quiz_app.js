(function () {
  const STORAGE_KEY = "mmt_k67_quiz_app_v1";
  const EBOOK_STORAGE_KEY = "mmt_k67_progress_v1";

  const CHAPTER_META = {
    1: {
      id: 1,
      title: "Chương 1: Tổng quan về Mạng Máy Tính và Internet",
      shortTitle: "Chương 1: Tổng quan & Độ trễ",
      color: "#4f46e5",
      pdfFile: "../MMT-Chuong1-v2.pdf"
    },
    2: {
      id: 2,
      title: "Chương 2: Tầng Ứng Dụng (Application Layer)",
      shortTitle: "Chương 2: Tầng Ứng dụng (HTTP, FTP, SMTP, DNS)",
      color: "#0891b2",
      pdfFile: "../MMT-Chuong2-v2.pdf"
    },
    3: {
      id: 3,
      title: "Chương 3: Tầng Giao Vận (Transport Layer)",
      shortTitle: "Chương 3: Tầng Giao vận (UDP, RDT, GBN/SR, TCP)",
      color: "#059669",
      pdfFile: "../MMT-Chuong3-v2.pdf"
    },
    4: {
      id: 4,
      title: "Chương 4: Tầng Mạng (Network Layer)",
      shortTitle: "Chương 4: Tầng Mạng (IPv4, Subnet, NAT, Định tuyến)",
      color: "#d97706",
      pdfFile: "../MMT-Chuong4-V2.pdf"
    },
    5: {
      id: 5,
      title: "Chương 5: Tầng Liên Kết Dữ Liệu và Mạng LAN",
      shortTitle: "Chương 5: Tầng Liên kết (Parity/CRC, MAC, ARP, Switch)",
      color: "#7c3aed",
      pdfFile: "../MMT-Chuong5-V2.pdf"
    }
  };

  // ==================== BUILD UNIFIED 100-QUESTION BANK ====================
  function buildUnifiedBank() {
    const rawList = [];
    if (Array.isArray(window.MMT_QUIZ_BANK_123)) {
      rawList.push(...window.MMT_QUIZ_BANK_123);
    }
    if (Array.isArray(window.MMT_QUIZ_BANK_45)) {
      rawList.push(...window.MMT_QUIZ_BANK_45);
    }

    const seenIds = new Set();
    const bank = [];

    rawList.forEach((item, idx) => {
      if (!item || !item.q) return;
      const chId = Number(item.chapterId) || 1;
      const id = String(item.id || `q${chId}-${String(idx + 1).padStart(2, "0")}`);
      if (seenIds.has(id)) return;
      seenIds.add(id);

      bank.push({
        id,
        chapterId: chId,
        topic: String(item.topic || "Lý thuyết trọng tâm"),
        difficulty: String(item.difficulty || "Cơ bản"),
        slideRef: String(item.slideRef || `Chương ${chId} · Slide bài giảng`),
        q: String(item.q),
        options: Array.isArray(item.options) && item.options.length >= 2
          ? item.options.slice(0, 4).map(String)
          : ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],
        correct: Math.min(3, Math.max(0, Number(item.correct) || 0)),
        explain: String(item.explain || "Xem chi tiết trong slide bài giảng chính thức.")
      });
    });

    // Fallback from window.MMT_DATA.chapters if any chapter has < 20 questions
    if (window.MMT_DATA && Array.isArray(window.MMT_DATA.chapters)) {
      window.MMT_DATA.chapters.forEach((ch) => {
        const chId = Number(ch.id);
        const existingForCh = bank.filter((q) => q.chapterId === chId);
        if (existingForCh.length < 20 && Array.isArray(ch.quiz)) {
          ch.quiz.forEach((fb, idx) => {
            if (bank.filter((q) => q.chapterId === chId).length >= 20) return;
            const fbId = String(fb.id || `q${chId}-fb-${idx + 1}`);
            if (seenIds.has(fbId)) return;
            // Also avoid duplicate question text
            if (bank.some((q) => q.q.trim() === String(fb.q || "").trim())) return;
            seenIds.add(fbId);
            bank.push({
              id: fbId,
              chapterId: chId,
              topic: String(fb.topic || ch.shortTitle || `Chương ${chId}`),
              difficulty: String(fb.difficulty || "Cơ bản"),
              slideRef: String(fb.slideRef || `Chương ${chId} · Slide bài giảng`),
              q: String(fb.q || ""),
              options: Array.isArray(fb.options) ? fb.options.slice(0, 4).map(String) : ["A", "B", "C", "D"],
              correct: Math.min(3, Math.max(0, Number(fb.correct) || 0)),
              explain: String(fb.explain || "")
            });
          });
        }
      });
    }

    return bank;
  }

  let ALL_QUESTIONS = [];
  let QUESTION_BY_ID = {};

  function ensureBankLoaded() {
    if (ALL_QUESTIONS.length === 0) {
      ALL_QUESTIONS = buildUnifiedBank();
      QUESTION_BY_ID = {};
      ALL_QUESTIONS.forEach((q) => {
        QUESTION_BY_ID[q.id] = q;
      });
    }
  }

  // ==================== PERSISTENT STATE ====================
  function loadState() {
    const defaults = {
      history: {}, // qId -> { selected: number, isCorrect: boolean, attempts: number, correctCount: number, updatedAt: number }
      bookmarks: {}, // qId -> true
      mistakes: {}, // qId -> true
      examLogs: [], // Array of completed exam summaries
      autoRemoveMistakeOnCorrect: false
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          history: parsed.history && typeof parsed.history === "object" ? parsed.history : {},
          bookmarks: parsed.bookmarks && typeof parsed.bookmarks === "object" ? parsed.bookmarks : {},
          mistakes: parsed.mistakes && typeof parsed.mistakes === "object" ? parsed.mistakes : {},
          examLogs: Array.isArray(parsed.examLogs) ? parsed.examLogs : [],
          autoRemoveMistakeOnCorrect: Boolean(parsed.autoRemoveMistakeOnCorrect)
        };
      }
    } catch (e) {}
    return defaults;
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      // Sync chapter mastery count to ebook progress storage
      syncToEbookStorage();
    } catch (e) {}
    updateTopStatsUI();
  }

  function syncToEbookStorage() {
    try {
      ensureBankLoaded();
      const raw = localStorage.getItem(EBOOK_STORAGE_KEY);
      const ebookState = raw ? JSON.parse(raw) : {};
      const quizScores = ebookState.quizScores || {};
      for (let chId = 1; chId <= 5; chId++) {
        const chQuestions = ALL_QUESTIONS.filter((q) => q.chapterId === chId);
        let correct = 0;
        let answered = 0;
        chQuestions.forEach((q) => {
          const h = state.history[q.id];
          if (h) {
            answered++;
            if (h.isCorrect) correct++;
          }
        });
        if (answered > 0 && typeof quizScores[chId] !== "number") {
          quizScores[chId] = { score: correct, total: chQuestions.length };
        } else if (!answered && typeof quizScores[chId] === "object") {
          delete quizScores[chId];
        }
      }
      ebookState.quizScores = quizScores;
      localStorage.setItem(EBOOK_STORAGE_KEY, JSON.stringify(ebookState));
    } catch (e) {}
  }

  // ==================== RUNTIME UI STATE ====================
  let currentMode = "practice"; // 'practice' | 'exam' | 'review' | 'analytics'

  // Mode 1: Practice state
  let practiceFilter = {
    slide: null,
    chapter: "all", // 'all' | 1..5
    topic: "all", // 'all' | topic string
    difficulty: "all", // 'all' | 'Cơ bản' | 'Vận dụng' | 'Hay bẫy thi'
    status: "all", // 'all' | 'unanswered' | 'wrong' | 'correct' | 'bookmarked'
    search: "",
    viewStyle: "single", // 'single' | 'list'
    currentIndex: 0,
    isShuffled: false,
    showFilters: false,
    statusIds: null
  };
  let practiceShuffledOrder = null; // Array of question IDs when shuffled
  let practiceOptionPerms = {}; // qId -> [0,1,2,3] permutation of original option indices
  let practiceSessionAnswers = {}; // qId -> originalOptionIdx (mirrors state.history unless reset for re-try)

  // Mode 2: Timed Exam Simulator state
  let examState = {
    phase: "setup", // 'setup' | 'active' | 'result'
    config: {
      presetKey: "midterm30",
      title: "Đề kiểm tra giữa kỳ 30 phút",
      chapters: [1, 2, 3, 4, 5],
      difficulty: "all",
      questionCount: 30,
      durationMinutes: 30,
      shuffleOptions: true
    },
    questions: [], // Array of question objects in the active exam
    optionPerms: {}, // qId -> [0, 1, 2, 3]
    answers: {}, // qId -> originalOptionIdx
    flags: {}, // qId -> true
    currentIndex: 0,
    viewStyle: "single", // 'single' | 'list'
    startedAt: 0,
    remainingSec: 0,
    totalDurationSec: 0,
    timerId: null,
    resultSummary: null,
    resultFilter: "all" // 'all' | 'wrong' | 'unanswered' | 'correct' | 'flagged'
  };

  // Mode 3: Mistakes & Bookmarks Review state
  let reviewState = {
    tab: "mistakes", // 'mistakes' | 'bookmarks' | 'all'
    chapter: "all", // 'all' | 1..5
    sessionAnswers: {}, // qId -> originalOptionIdx for live re-attempt in review mode
    optionPerms: {} // qId -> [0, 1, 2, 3]
  };

  // ==================== UTILITIES ====================
  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function removeDiacritics(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function formatTimeMMSS(seconds) {
    const s = Math.max(0, Math.floor(Number(seconds) || 0));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(window.__quizToastTimer);
    window.__quizToastTimer = setTimeout(() => t.classList.remove("show"), 2500);
  }

  function getDifficultyBadgeClass(diff) {
    const d = String(diff || "").toLowerCase();
    if (d.includes("bẫy")) return "badge-warn";
    if (d.includes("vận dụng")) return "badge-teal";
    return "badge-ok";
  }

  function getDifficultyIcon(diff) {
    const d = String(diff || "").toLowerCase();
    if (d.includes("bẫy")) return "🔥";
    if (d.includes("vận dụng")) return "🔵";
    return "🟢";
  }

  // ==================== HEADER & HERO LIVE STATS ====================
  function updateTopStatsUI() {
    ensureBankLoaded();
    const total = ALL_QUESTIONS.length || 100;
    let practiced = 0;
    let correct = 0;

    ALL_QUESTIONS.forEach((q) => {
      const h = state.history[q.id];
      if (h) {
        practiced++;
        if (h.isCorrect) correct++;
      }
    });

    const acc = practiced > 0 ? Math.round((correct / practiced) * 100) : 0;
    const mistakeIds = Object.keys(state.mistakes).filter((id) => state.mistakes[id] && QUESTION_BY_ID[id]);
    const bookmarkIds = Object.keys(state.bookmarks).filter((id) => state.bookmarks[id] && QUESTION_BY_ID[id]);
    const unionReview = new Set([...mistakeIds, ...bookmarkIds]);

    const elTotal = document.getElementById("stat-total-bank");
    const elPracticed = document.getElementById("stat-practiced-count");
    const elAcc = document.getElementById("stat-accuracy-rate");
    const elReview = document.getElementById("stat-review-needed");
    const elNavReview = document.getElementById("nav-review-count");

    if (elTotal) elTotal.textContent = String(total);
    if (elPracticed) elPracticed.textContent = `${practiced}/${total}`;
    if (elAcc) elAcc.textContent = `${acc}%`;
    if (elReview) elReview.textContent = `${mistakeIds.length} sai · ${bookmarkIds.length} ⭐`;
    if (elNavReview) elNavReview.textContent = String(unionReview.size);

    // Update topbar active pill
    document.querySelectorAll(".topbar .nav-pill[data-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-mode") === currentMode);
    });

    const titles = {practice:"Quiz ôn tập", exam:"Thi thử bấm giờ", review:"Câu sai và đã lưu", analytics:"Thống kê luyện tập"};
    document.getElementById("mode-title").textContent = titles[currentMode];
    // Compact hero during active exam
    const heroEl = document.getElementById("quiz-hero-section");
    const examButton = document.querySelector("#netnav .net-exam");
    if (examButton) {
      const clock = document.getElementById("nav-exam-time");
      if (examState.phase === "active" && !clock) {
        examButton.lastChild.remove();
        const time = document.createElement("span");
        time.id = "nav-exam-time";
        time.textContent = formatTimeMMSS(examState.remainingSec);
        examButton.append(time);
        examButton.title = "Trở lại bài thi đang làm";
      } else if (examState.phase !== "active" && clock) {
        clock.replaceWith("Thi thử");
        examButton.removeAttribute("title");
      }
    }
    if (heroEl) {
      heroEl.classList.toggle("compact", currentMode === "exam" && examState.phase === "active");
    }
  }

  // ==================== MODE SWITCHER ====================
  function switchQuizMode(mode) {
    ensureBankLoaded();
    if (mode === "practice" && currentMode !== "practice") practiceFilter.statusIds = null;
    if (currentMode === "exam" && examState.phase === "active" && mode !== "exam") {
      const ok = window.confirm(
        "Bạn đang trong bài Thi thử bấm giờ chưa nộp. Chuyển sang chế độ khác sẽ tạm giữ đồng hồ chạy ngầm. Bạn có chắc muốn chuyển không?"
      );
      if (!ok) return;
    }
    currentMode = mode;
    updateTopStatsUI();
    renderCurrentMode();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  window.switchQuizMode = switchQuizMode;

  function renderCurrentMode() {
    ensureBankLoaded();
    const container = document.getElementById("quiz-main");
    if (!container) return;

    if (currentMode === "practice") {
      renderPracticeMode(container);
    } else if (currentMode === "exam") {
      renderExamMode(container);
    } else if (currentMode === "review") {
      renderReviewMode(container);
    } else if (currentMode === "analytics") {
      renderAnalyticsMode(container);
    }
  }

  // ==================== BOOKMARK (STAR) HANDLER ====================
  function toggleQuestionBookmark(qId, evt) {
    if (evt && evt.stopPropagation) evt.stopPropagation();
    if (state.bookmarks[qId]) {
      delete state.bookmarks[qId];
      showToast("Đã bỏ gắn sao câu hỏi");
    } else {
      state.bookmarks[qId] = true;
      showToast("⭐ Đã lưu vào Sổ tay câu gắn sao!");
    }
    saveState();
    renderCurrentMode();
  }
  window.toggleQuestionBookmark = toggleQuestionBookmark;

  // ==================== MODE 1: PRACTICE BY CHAPTER & TOPIC ====================
  function getFilteredPracticeQuestions() {
    ensureBankLoaded();
    const f = practiceFilter;
    const normQuery = removeDiacritics(f.search.trim());
    // Hold this set until the learner changes filters so answers and feedback stay visible.
    if (["unanswered", "wrong", "correct"].includes(f.status) && !f.statusIds) {
      f.statusIds = new Set(ALL_QUESTIONS.filter(q => {
        const answer = practiceSessionAnswers[q.id];
        if (f.status === "unanswered") return answer === undefined;
        return answer !== undefined && (answer === q.correct) === (f.status === "correct");
      }).map(q => q.id));
    }

    let list = ALL_QUESTIONS.filter((q) => {
      if (f.chapter !== "all" && q.chapterId !== Number(f.chapter)) return false;
      if (f.slide && slideNumber(q) !== f.slide) return false;
      if (f.topic !== "all" && q.topic !== f.topic) return false;
      if (f.difficulty !== "all" && q.difficulty !== f.difficulty) return false;

      if (f.statusIds && !f.statusIds.has(q.id)) return false;
      if (f.status === "bookmarked" && !state.bookmarks[q.id]) return false;

      if (normQuery) {
        const hay = removeDiacritics(
          `${q.id} ${q.topic} ${q.slideRef} ${q.q} ${q.options.join(" ")} ${q.explain}`
        );
        if (!hay.includes(normQuery)) return false;
      }
      return true;
    });

    if (f.isShuffled && Array.isArray(practiceShuffledOrder)) {
      const orderMap = {};
      practiceShuffledOrder.forEach((id, i) => {
        orderMap[id] = i;
      });
      list.sort((a, b) => (orderMap[a.id] ?? 999) - (orderMap[b.id] ?? 999));
    }

    return list;
  }

  function getTopicsForCurrentChapter() {
    ensureBankLoaded();
    const ch = practiceFilter.chapter;
    const topics = new Set();
    ALL_QUESTIONS.forEach((q) => {
      if (ch === "all" || q.chapterId === Number(ch)) {
        if (q.topic) topics.add(q.topic);
      }
    });
    return Array.from(topics);
  }

  function setPracticeChapter(ch) {
    practiceFilter.slide = null;
    practiceFilter.chapter = ch === "all" ? "all" : Number(ch);
    practiceFilter.statusIds = null;
    practiceFilter.topic = "all";
    practiceFilter.currentIndex = 0;
    renderCurrentMode();
  }
  window.setPracticeChapter = setPracticeChapter;

  function setPracticeTopic(topic) {
    practiceFilter.topic = topic || "all";
    practiceFilter.statusIds = null;
    practiceFilter.currentIndex = 0;
    renderCurrentMode();
  }
  window.setPracticeTopic = setPracticeTopic;

  function setPracticeDifficulty(diff) {
    practiceFilter.difficulty = diff || "all";
    practiceFilter.statusIds = null;
    practiceFilter.currentIndex = 0;
    renderCurrentMode();
  }
  window.setPracticeDifficulty = setPracticeDifficulty;

  function setPracticeStatusFilter(st) {
    practiceFilter.status = st || "all";
    practiceFilter.statusIds = null;
    practiceFilter.currentIndex = 0;
    renderCurrentMode();
  }
  window.setPracticeStatusFilter = setPracticeStatusFilter;

  window.togglePracticeFilters = function (button) {
    practiceFilter.showFilters = !practiceFilter.showFilters;
    const expanded = practiceFilter.showFilters;
    document.getElementById("practice-filters").hidden = !expanded;
    button.setAttribute("aria-expanded", String(expanded));
  };

  function handlePracticeSearch(val) {
    practiceFilter.search = val || "";
    practiceFilter.currentIndex = 0;
    renderCurrentMode();
    const input = document.getElementById("practice-search-input");
    if (input) {
      input.focus();
      const len = input.value.length;
      input.setSelectionRange(len, len);
    }
  }
  window.handlePracticeSearch = handlePracticeSearch;

  function setPracticeViewStyle(style) {
    practiceFilter.viewStyle = style === "list" ? "list" : "single";
    renderCurrentMode();
  }
  window.setPracticeViewStyle = setPracticeViewStyle;

  function togglePracticeShuffle() {
    ensureBankLoaded();
    if (!practiceFilter.isShuffled) {
      practiceFilter.isShuffled = true;
      practiceShuffledOrder = shuffleArray(ALL_QUESTIONS.map((q) => q.id));
      practiceOptionPerms = {};
      ALL_QUESTIONS.forEach((q) => {
        practiceOptionPerms[q.id] = shuffleArray([0, 1, 2, 3]);
      });
      practiceFilter.currentIndex = 0;
      showToast("🔀 Đã trộn ngẫu nhiên thứ tự câu hỏi và đáp án A/B/C/D!");
    } else {
      practiceFilter.isShuffled = false;
      practiceShuffledOrder = null;
      practiceOptionPerms = {};
      practiceFilter.currentIndex = 0;
      showToast("↺ Đã khôi phục thứ tự câu hỏi và đáp án gốc");
    }
    renderCurrentMode();
  }
  window.togglePracticeShuffle = togglePracticeShuffle;

  function resetCurrentFilteredPractice() {
    const filtered = getFilteredPracticeQuestions();
    if (filtered.length === 0) return;
    filtered.forEach((q) => {
      delete practiceSessionAnswers[q.id];
    });
    practiceFilter.currentIndex = 0;
    renderCurrentMode();
    showToast(`Sẵn sàng làm lại ${filtered.length} câu. Lịch sử vẫn được giữ.`);
  }
  window.resetCurrentFilteredPractice = resetCurrentFilteredPractice;

  function revealQuestion() {
    document.getElementById("toast").classList.remove("show");
    const card = document.querySelector(".quiz-workspace .mc-card");
    if (!card) return;
    const top = card.getBoundingClientRect().top;
    const nav = document.getElementById("netnav").getBoundingClientRect().bottom;
    if (top < nav || top > window.innerHeight / 2) {
      card.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  function jumpToPracticeQuestion(idx) {
    const list = getFilteredPracticeQuestions();
    if (list.length === 0) return;
    const bounded = Math.max(0, Math.min(list.length - 1, Number(idx) || 0));
    practiceFilter.currentIndex = bounded;
    if (practiceFilter.viewStyle === "list") {
      const card = document.getElementById(`mc-card-${list[bounded].id}`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.classList.add("sec-highlight");
        setTimeout(() => card.classList.remove("sec-highlight"), 1800);
      }
      return;
    }
    renderCurrentMode();
    revealQuestion();
  }
  window.jumpToPracticeQuestion = jumpToPracticeQuestion;

  function stepPracticeQuestion(delta) {
    const list = getFilteredPracticeQuestions();
    if (list.length === 0) return;
    const next = practiceFilter.currentIndex + Number(delta);
    if (next >= 0 && next < list.length) {
      practiceFilter.currentIndex = next;
      renderCurrentMode();
      revealQuestion();
    }
  }
  window.stepPracticeQuestion = stepPracticeQuestion;

  function answerPracticeQuestion(qId, originalOptIdx) {
    ensureBankLoaded();
    const q = QUESTION_BY_ID[qId];
    if (!q) return;
    // If already answered in this practice session, ignore unless reset
    if (practiceSessionAnswers[qId] !== undefined) return;

    const chosen = Number(originalOptIdx);
    const isCorrect = chosen === q.correct;
    practiceSessionAnswers[qId] = chosen;

    const prev = state.history[qId] || { attempts: 0, correctCount: 0 };
    state.history[qId] = {
      selected: chosen,
      isCorrect,
      attempts: (prev.attempts || 0) + 1,
      correctCount: (prev.correctCount || 0) + (isCorrect ? 1 : 0),
      updatedAt: Date.now()
    };

    if (!isCorrect) {
      state.mistakes[qId] = true;
      showToast("❌ Chưa chính xác — Đã tự động lưu vào Sổ tay câu hay sai!");
    } else {
      if (state.autoRemoveMistakeOnCorrect && state.mistakes[qId]) {
        delete state.mistakes[qId];
      }
      showToast("✅ Chính xác! Xem giải thích chi tiết bên dưới.");
    }

    saveState();
    renderCurrentMode();
  }
  window.answerPracticeQuestion = answerPracticeQuestion;

  function retrySinglePracticeQuestion(qId) {
    delete practiceSessionAnswers[qId];
    renderCurrentMode();
  }
  window.retrySinglePracticeQuestion = retrySinglePracticeQuestion;

  function slideNumber(q) {
    return window.netQuestionSlides[q.chapterId - 1][Number(q.id.split("-")[1]) - 1] || 1;
  }

  function studyLinks(q) {
    const c = q.chapterId;
    const question = Number(q.id.split("-")[1]);
    const n = slideNumber(q);
    const ref = "CH0" + c + "-0" + n;
    const lessons = window.netLessons.slice((c-1)*3,c*3);
    const model = lessons.find(l => l.q === question) || lessons.find(l => l.slide === n);
    const pdfPage = q.slideRef.match(/Slide\s+(\d+)/i);
    return '<a class="study-jump" target="_blank" rel="noopener" href="baigiang.html#' + ref + '">Đọc slide ' + ref + ' ↗</a>' +
      (model ? '<a class="study-jump" target="_blank" rel="noopener" href="index.html#' + model.slug + '">Xem mô phỏng ↗</a>' : '') +
      '<a class="study-jump" target="_blank" rel="noopener" href="' + CHAPTER_META[c].pdfFile + (pdfPage ? '#page='+pdfPage[1] : '') + '">Mở PDF gốc ↗</a>';
  }
  function formatQuestion(text) {
    return escapeHtml(text).replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }
  function renderQuestionCardHtml(q, displayIndex, totalInView, modeContext) {
    // modeContext: 'practice' | 'exam-active' | 'exam-result' | 'review'
    const LETTERS = ["A", "B", "C", "D"];
    let perm = [0, 1, 2, 3];
    if (modeContext === "practice" && practiceFilter.isShuffled && practiceOptionPerms[q.id]) {
      perm = practiceOptionPerms[q.id];
    } else if ((modeContext === "exam-active" || modeContext === "exam-result") && examState.optionPerms[q.id]) {
      perm = examState.optionPerms[q.id];
    } else if (modeContext === "review" && reviewState.optionPerms[q.id]) {
      perm = reviewState.optionPerms[q.id];
    }

    let selectedOriginalIdx = undefined;
    if (modeContext === "practice") {
      selectedOriginalIdx = practiceSessionAnswers[q.id];
    } else if (modeContext === "exam-active" || modeContext === "exam-result") {
      selectedOriginalIdx = examState.answers[q.id];
    } else if (modeContext === "review") {
      selectedOriginalIdx = reviewState.sessionAnswers[q.id];
    }

    const isGraded =
      modeContext === "exam-result" ||
      ((modeContext === "practice" || modeContext === "review") && selectedOriginalIdx !== undefined);
    const hasSelected = selectedOriginalIdx !== undefined;
    const isCorrect = hasSelected && selectedOriginalIdx === q.correct;
    const isBookmarked = Boolean(state.bookmarks[q.id]);
    const isFlagged = Boolean(examState.flags[q.id]);
    const isMistake = Boolean(state.mistakes[q.id]);

    let cardStateClass = "";
    if (isGraded) {
      cardStateClass = isCorrect ? "answered-correct" : "answered-wrong";
    } else if (modeContext === "exam-active" && isFlagged) {
      cardStateClass = "flagged-exam";
    }

    const optionsHtml = perm
      .map((origIdx, visualIdx) => {
        const optText = q.options[origIdx] || "";
        const letter = LETTERS[visualIdx] || String(visualIdx + 1);
        let btnClass = "mc-option-btn";
        let statusTag = "";

        if (modeContext === "exam-active") {
          if (selectedOriginalIdx === origIdx) {
            btnClass += " selected-exam";
            statusTag = `<span class="badge badge-indigo" style="margin-left:auto;">Đã chọn</span>`;
          }
        } else if (isGraded) {
          if (origIdx === q.correct) {
            btnClass += " is-correct";
            statusTag = `<span class="badge badge-ok" style="margin-left:auto;">✓ Đáp án đúng</span>`;
          } else if (selectedOriginalIdx === origIdx && origIdx !== q.correct) {
            btnClass += " is-wrong";
            statusTag = `<span class="badge" style="margin-left:auto;background:var(--err-soft);color:var(--err);border:1px solid var(--err-line);">✕ Bạn chọn</span>`;
          }
        }

        let clickAttr = "";
        if (modeContext === "practice") {
          clickAttr = `onclick="answerPracticeQuestion('${q.id}', ${origIdx})"`;
        } else if (modeContext === "exam-active") {
          clickAttr = `onclick="selectExamOption('${q.id}', ${origIdx})"`;
        } else if (modeContext === "review") {
          clickAttr = `onclick="answerReviewQuestion('${q.id}', ${origIdx})"`;
        }

        const disabledAttr = isGraded ? "disabled" : "";

        return `
          <button class="${btnClass}" ${clickAttr} ${disabledAttr}>
            <span class="mc-opt-letter">${letter}</span>
            <span style="flex:1;">${formatQuestion(optText)}</span>
            ${statusTag}
          </button>
        `;
      })
      .join("");

    // Correct visual letter for explanation banner
    const correctVisualIdx = perm.indexOf(q.correct);
    const correctLetter = LETTERS[correctVisualIdx >= 0 ? correctVisualIdx : q.correct];

    let explainHtml = "";
    if (isGraded) {
      const boxClass = isCorrect ? "mc-explain-box correct-box" : "mc-explain-box wrong-box";
      let headline = "";
      if (!hasSelected && modeContext === "exam-result") {
        headline = `<strong style="color:var(--warn);">⚪ Bạn bỏ trống câu này · Đáp án đúng là ${correctLetter}</strong>`;
      } else if (isCorrect) {
        headline = `<strong style="color:var(--ok);">✅ Chính xác! Đáp án đúng là ${correctLetter}</strong>`;
      } else {
        headline = `<strong style="color:var(--err);">❌ Chưa chính xác · Đáp án đúng là ${correctLetter}</strong>`;
      }

      let extraActionBtn = "";
      if (modeContext === "practice") {
        extraActionBtn = `
          <button class="btn btn-outline btn-sm" onclick="retrySinglePracticeQuestion('${q.id}')">
            🔄 Làm lại câu này
          </button>
        `;
      } else if (modeContext === "review") {
        extraActionBtn = `
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button class="btn btn-outline btn-sm" onclick="retrySingleReviewQuestion('${q.id}')">
              🔄 Thử lại câu này
            </button>
            ${
              isMistake
                ? `<button class="btn btn-ok btn-sm" onclick="removeQuestionFromMistakes('${q.id}')">✓ Đã nắm vững (Xóa khỏi câu sai)</button>`
                : ""
            }
          </div>
        `;
      }

      explainHtml = `
        <div class="${boxClass}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.55rem;">
            <div>${headline}</div>
            <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
              <span class="badge badge-indigo">📖 ${escapeHtml(q.slideRef)}</span>
              ${extraActionBtn}
            </div>
          </div>
          <div>${formatQuestion(q.explain)}</div><div>${studyLinks(q)}</div>
        </div>
      `;
    }

    return `
      <article class="mc-card ${cardStateClass}" id="mc-card-${q.id}">
        <div class="mc-header">
          <div class="mc-meta-badges">
            <span class="badge badge-indigo mono">Câu ${displayIndex + 1}/${totalInView} · #${escapeHtml(q.id.toUpperCase())}</span>
            <span class="badge" style="background:#f1f5f9;color:var(--ink-2);border:1px solid var(--line-2);">
              Chương ${q.chapterId}: ${escapeHtml(q.topic)}
            </span>
            <span class="badge ${getDifficultyBadgeClass(q.difficulty)}">
              ${getDifficultyIcon(q.difficulty)} ${escapeHtml(q.difficulty)}
            </span>
            <span class="badge" style="background:#f8fafc;color:var(--muted);border:1px dashed var(--line-2);">
              📄 ${escapeHtml(q.slideRef)}
            </span>
          </div>
          <div class="mc-actions">
            ${
              modeContext === "exam-active"
                ? `<button class="flag-btn ${isFlagged ? "active" : ""}" onclick="toggleExamFlag('${q.id}')" title="Đặt cờ xem lại trước khi nộp bài">
                    🚩 ${isFlagged ? "Đã gắn cờ" : "Đặt cờ"}
                  </button>`
                : ""
            }
            ${
              modeContext === "review" && isMistake
                ? `<button class="btn btn-ok btn-sm" onclick="removeQuestionFromMistakes('${q.id}')" title="Đánh dấu đã hiểu và xóa khỏi danh sách câu sai">
                    ✓ Đã thuộc
                  </button>`
                : ""
            }
            <button
              class="star-btn ${isBookmarked ? "active" : ""}"
              onclick="toggleQuestionBookmark('${q.id}', event)"
              title="Đánh dấu sao để ôn tập lại (Phím tắt: S)"
            >
              ${isBookmarked ? "⭐ Đã gắn sao" : "☆ Gắn sao"}
            </button>
          </div>
        </div>

        <div class="mc-question-text">${formatQuestion(q.q)}</div>

        <div class="mc-options-list">
          ${optionsHtml}
        </div>

        ${explainHtml}
      </article>
    `;
  }

  function renderPracticeMode(container) {
    ensureBankLoaded();
    const filtered = getFilteredPracticeQuestions();
    if (practiceFilter.currentIndex >= filtered.length) {
      practiceFilter.currentIndex = Math.max(0, filtered.length - 1);
    }

    const topics = getTopicsForCurrentChapter();
    const filterCount = [practiceFilter.topic, practiceFilter.difficulty, practiceFilter.status]
      .filter(value => value !== "all").length + Number(!!practiceFilter.search.trim());

    // Stats for current filtered list
    let filteredAnswered = 0;
    let filteredCorrect = 0;
    filtered.forEach((q) => {
      if (practiceSessionAnswers[q.id] !== undefined) {
        filteredAnswered++;
        if (practiceSessionAnswers[q.id] === q.correct) filteredCorrect++;
      }
    });

    const chapterPillsHtml = [
      { key: "all", label: `Tất cả (${ALL_QUESTIONS.length})` },
      ...[1,2,3,4,5].map(key => ({ key, label: `Chương ${key}` }))
    ]
      .map(
        (c) => `
        <button
          class="q-chip-btn ${!practiceFilter.slide && String(practiceFilter.chapter) === String(c.key) ? "active" : ""}"
          onclick="setPracticeChapter('${c.key}')"
        >
          ${c.label}
        </button>
      `
      )
      .join("");

    const diffPillsHtml = [
      { key: "all", label: "Tất cả mức độ" },
      { key: "Cơ bản", label: "Cơ bản" },
      { key: "Vận dụng", label: "Vận dụng" },
      { key: "Hay bẫy thi", label: "Hay bẫy thi" }
    ]
      .map(
        (d) => `
        <button
          class="q-chip-btn ${practiceFilter.difficulty === d.key ? "active" : ""}"
          onclick="setPracticeDifficulty('${d.key}')"
        >
          ${d.label}
        </button>
      `
      )
      .join("");

    const statusPillsHtml = [
      { key: "all", label: "Tất cả trạng thái" },
      { key: "unanswered", label: "Chưa làm" },
      { key: "wrong", label: "Làm sai" },
      { key: "correct", label: "Làm đúng" },
      { key: "bookmarked", label: "Đã gắn sao" }
    ]
      .map(
        (s) => `
        <button
          class="q-chip-btn ${practiceFilter.status === s.key ? "active" : ""}"
          onclick="setPracticeStatusFilter('${s.key}')"
        >
          ${s.label}
        </button>
      `
      )
      .join("");

    const topicOptionsHtml = [
      `<option value="all" ${practiceFilter.topic === "all" ? "selected" : ""}>Tất cả chủ đề (${topics.length} chuyên đề)</option>`,
      ...topics.map(
        (t) =>
          `<option value="${escapeHtml(t)}" ${practiceFilter.topic === t ? "selected" : ""}>${escapeHtml(t)}</option>`
      )
    ].join("");

    // Left Column Content (Single Card or Full List)
    let questionsContentHtml = "";
    if (filtered.length === 0) {
      questionsContentHtml = `
        <div class="theory-card" style="text-align:center;padding:3rem 1.5rem;">
          <div style="font-size:2.4rem;margin-bottom:0.5rem;">🔍</div>
          <h3>Không tìm thấy câu hỏi nào khớp với bộ lọc hiện tại</h3>
          <p style="color:var(--muted);margin-bottom:1.25rem;">
            Hãy thử chuyển bộ lọc trạng thái về "Tất cả trạng thái" hoặc xóa từ khóa tìm kiếm.
          </p>
          <button
            class="btn btn-primary"
            onclick="setPracticeChapter('all');setPracticeDifficulty('all');setPracticeStatusFilter('all');handlePracticeSearch('');"
          >
            ↺ Xem toàn bộ 100 câu hỏi
          </button>
        </div>
      `;
    } else if (practiceFilter.viewStyle === "single") {
      const currentQ = filtered[practiceFilter.currentIndex] || filtered[0];
      const idx = practiceFilter.currentIndex;
      questionsContentHtml = `
        ${renderQuestionCardHtml(currentQ, idx, filtered.length, "practice")}
        <div class="dashboard-card" style="padding:1rem 1.35rem;margin-bottom:0;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;">
          <button
            class="btn btn-outline"
            onclick="stepPracticeQuestion(-1)"
            ${idx <= 0 ? "disabled style='opacity:0.45;cursor:not-allowed;'" : ""}
          >
            &larr; Câu trước (Phím ←)
          </button>
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <span class="kbd-hint">1-4 hoặc A-D: Chọn đáp án</span>
            <span class="kbd-hint">S: Gắn sao ⭐</span>
            <span class="kbd-hint">← / →: Chuyển câu</span>
          </div>
          <button
            class="btn btn-primary"
            onclick="stepPracticeQuestion(1)"
            ${idx >= filtered.length - 1 ? "disabled style='opacity:0.45;cursor:not-allowed;'" : ""}
          >
            Câu tiếp theo (Phím →) &rarr;
          </button>
        </div>
      `;
    } else {
      questionsContentHtml = filtered
        .map((q, idx) => renderQuestionCardHtml(q, idx, filtered.length, "practice"))
        .join("");
    }

    // Right Column Palette
    const paletteCellsHtml = filtered
      .map((q, idx) => {
        const chosen = practiceSessionAnswers[q.id];
        const isCurrent = practiceFilter.viewStyle === "single" && idx === practiceFilter.currentIndex;
        let cls = "palette-cell";
        if (isCurrent) cls += " current";
        if (chosen !== undefined) {
          cls += chosen === q.correct ? " done-correct" : " done-wrong";
        }
        const starDot = state.bookmarks[q.id] ? `<span class="cell-dot">⭐</span>` : "";
        return `
          <button
            class="${cls}"
            onclick="jumpToPracticeQuestion(${idx})"
            title="Câu ${idx + 1}: #${escapeHtml(q.id)} (${escapeHtml(q.topic)})"
          >
            ${idx + 1}${starDot}
          </button>
        `;
      })
      .join("");

    container.innerHTML = `
      <!-- Filter & Control Toolbar -->
      <div class="quiz-toolbar">
        <div class="quiz-toolbar-row">
          <div class="filter-group">
            ${chapterPillsHtml}
            ${practiceFilter.slide ? `<button class="q-chip-btn active" title="Trở về tất cả câu hỏi trong chương" onclick="setPracticeChapter(${practiceFilter.chapter})">Slide CH0${practiceFilter.chapter}-0${practiceFilter.slide} ×</button>` : ""}
          </div>
          <button class="q-chip-btn toggle-filters" aria-controls="practice-filters"
            aria-expanded="${practiceFilter.showFilters}" onclick="togglePracticeFilters(this)">
            Bộ lọc và tìm kiếm${filterCount ? " ("+filterCount+")" : ""}
          </button>
        </div>
        <div id="practice-filters" ${practiceFilter.showFilters ? "" : "hidden"}>
        <div class="quiz-toolbar-row">
          <div class="filter-group">
            <span class="filter-label">Độ khó:</span>
            ${diffPillsHtml}
          </div>
          <div class="filter-group">
            <span class="filter-label">Trạng thái:</span>
            ${statusPillsHtml}
          </div>
        </div>

        <div class="quiz-toolbar-row">
          <div class="search-input-box" style="min-width:240px;flex:1;">
            <span class="search-icon">🔍</span>
            <input
              type="text"
              id="practice-search-input"
              aria-label="Tìm câu hỏi" placeholder="Tìm theo từ khóa, ví dụ RTT, CRC…"
              value="${escapeHtml(practiceFilter.search)}"
              oninput="handlePracticeSearch(this.value)"
            />
          </div>

          <select
            style="padding:0.68rem 0.9rem;border-radius:var(--r-md);border:1px solid var(--line-2);background:var(--paper);font-family:inherit;font-size:0.88rem;font-weight:600;color:var(--ink-2);max-width:270px;"
            aria-label="Chọn chủ đề" onchange="setPracticeTopic(this.value)"
          >
            ${topicOptionsHtml}
          </select>

          <div class="mode-tabs">
            <button
              class="mode-tab ${practiceFilter.viewStyle === "single" ? "active" : ""}"
              onclick="setPracticeViewStyle('single')"
            >
              Từng câu
            </button>
            <button
              class="mode-tab ${practiceFilter.viewStyle === "list" ? "active" : ""}"
              onclick="setPracticeViewStyle('list')"
            >
              Danh sách (${filtered.length})
            </button>
          </div>
        </div>
        </div>
        <div class="quiz-toolbar-row" style="padding-top:0.65rem;border-top:1px dashed var(--line-2);">
          <div style="font-size:0.88rem;color:var(--ink-2);">
            Đã làm <strong>${filteredAnswered}/${filtered.length}</strong> câu · Đúng <strong style="color:var(--ok);">${filteredCorrect}</strong> câu
          </div>
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <button
              class="btn ${practiceFilter.isShuffled ? "btn-primary" : "btn-outline"} btn-sm"
              onclick="togglePracticeShuffle()"
            >
              ${practiceFilter.isShuffled ? "Thứ tự gốc" : "Trộn câu và đáp án"}
            </button>
            <button
              class="btn btn-outline btn-sm"
              onclick="resetCurrentFilteredPractice()"
              title="Làm lại những câu đang lọc và giữ lịch sử luyện tập"
            >
              Làm lại
            </button>
          </div>
        </div>
      </div>

      <!-- Main 2-Column Workspace -->
      <div class="quiz-workspace">
        <div>
          ${questionsContentHtml}
        </div>

        <!-- Question Navigator Palette -->
        <aside class="palette-panel">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
            <strong style="font-size:0.95rem;color:var(--ink);">Bảng điều hướng câu hỏi</strong>
            <span class="badge badge-indigo mono">${filteredAnswered}/${filtered.length}</span>
          </div>
          <div class="progress-track" style="height:8px;margin:0.6rem 0;">
            <div
              class="progress-fill"
              style="width:${filtered.length > 0 ? Math.round((filteredAnswered / filtered.length) * 100) : 0}%;"
            ></div>
          </div>

          <div style="display:flex;gap:0.65rem;flex-wrap:wrap;font-size:0.75rem;color:var(--muted);margin-bottom:0.4rem;">
            <span><strong style="color:var(--ok);">■</strong> Đúng (${filteredCorrect})</span>
            <span><strong style="color:var(--err);">■</strong> Sai (${filteredAnswered - filteredCorrect})</span>
            <span><strong>□</strong> Chưa làm (${filtered.length - filteredAnswered})</span>
          </div>

          <div class="palette-grid">
            ${paletteCellsHtml}
          </div>

          <div style="border-top:1px dashed var(--line-2);padding-top:0.85rem;margin-top:0.5rem;display:flex;flex-direction:column;gap:0.5rem;">
            <button class="btn btn-outline btn-sm" style="width:100%;" onclick="switchQuizMode('exam')">
              ⏱️ Chuyển sang Thi thử bấm giờ
            </button>
            <button class="btn btn-outline btn-sm" style="width:100%;" onclick="switchQuizMode('review')">
              ⭐ Mở Sổ tay câu hay sai &amp; gắn sao
            </button>
          </div>
        </aside>
      </div>
    `;
  }

  // ==================== MODE 2: TIMED EXAM SIMULATOR ====================
  const EXAM_PRESETS = {
    quick15: {
      key: "quick15",
      badge: "Ôn nhanh",
      title: "Đề kiểm tra nhanh 15 phút",
      desc: "15 câu hỏi chọn lọc ngẫu nhiên phân bổ đều 5 chương (3 câu/chương). Phù hợp ôn tập phản xạ nhanh đầu giờ.",
      chapters: [1, 2, 3, 4, 5],
      questionCount: 15,
      durationMinutes: 15,
      balancedPerChapter: true
    },
    midterm30: {
      key: "midterm30",
      badge: "Giữa kỳ",
      title: "Đề kiểm tra giữa kỳ 30 phút",
      desc: "30 câu hỏi trọng tâm từ Chương 1 đến Chương 3 (Tổng quan, Độ trễ, HTTP/DNS/SMTP, UDP Checksum, RDT, GBN/SR, TCP).",
      chapters: [1, 2, 3],
      questionCount: 30,
      durationMinutes: 30,
      balancedPerChapter: true
    },
    final60: {
      key: "final60",
      badge: "Cuối kỳ",
      title: "Đề thi thử cuối kỳ 60 phút",
      desc: "Đề luyện tập gồm 50 câu, mỗi chương 10 câu lý thuyết và tính toán.",
      chapters: [1, 2, 3, 4, 5],
      questionCount: 50,
      durationMinutes: 60,
      balancedPerChapter: true
    }
  };

  function startPresetExam(presetKey) {
    ensureBankLoaded();
    const p = EXAM_PRESETS[presetKey];
    if (!p) return;

    examState.config = {
      presetKey: p.key,
      title: p.title,
      chapters: p.chapters.slice(),
      difficulty: "all",
      questionCount: p.questionCount,
      durationMinutes: p.durationMinutes,
      shuffleOptions: true
    };
    launchExamWithCurrentConfig(p.balancedPerChapter);
  }
  window.startPresetExam = startPresetExam;

  function toggleCustomExamChapter(chId) {
    const c = Number(chId);
    const idx = examState.config.chapters.indexOf(c);
    if (idx >= 0) {
      if (examState.config.chapters.length > 1) {
        examState.config.chapters.splice(idx, 1);
      } else {
        showToast("Cần chọn ít nhất 1 chương cho đề thi!");
      }
    } else {
      examState.config.chapters.push(c);
      examState.config.chapters.sort();
    }
    renderCurrentMode();
  }
  window.toggleCustomExamChapter = toggleCustomExamChapter;

  function updateCustomExamField(field, value) {
    if (field === "questionCount" || field === "durationMinutes") {
      examState.config[field] = Number(value) || 15;
    } else if (field === "shuffleOptions") {
      examState.config.shuffleOptions = Boolean(value);
    } else if (field === "difficulty") {
      examState.config.difficulty = String(value);
    }
    examState.config.presetKey = "custom";
    examState.config.title = `Đề tùy chỉnh (${examState.config.questionCount} câu · ${examState.config.durationMinutes} phút)`;
  }
  window.updateCustomExamField = updateCustomExamField;

  function startCustomExamFromForm() {
    ensureBankLoaded();
    const qCountEl = document.getElementById("custom-exam-qcount");
    const durEl = document.getElementById("custom-exam-duration");
    const diffEl = document.getElementById("custom-exam-diff");
    const shufEl = document.getElementById("custom-exam-shuffle");

    if (qCountEl) examState.config.questionCount = Number(qCountEl.value) || 20;
    if (durEl) examState.config.durationMinutes = Number(durEl.value) || 20;
    if (diffEl) examState.config.difficulty = diffEl.value || "all";
    if (shufEl) examState.config.shuffleOptions = shufEl.checked;
    examState.config.presetKey = "custom";
    examState.config.title = `Đề thi tùy chỉnh (${examState.config.questionCount} câu · Chương ${examState.config.chapters.join(",")})`;

    launchExamWithCurrentConfig(false);
  }
  window.startCustomExamFromForm = startCustomExamFromForm;

  function launchExamWithCurrentConfig(balanced) {
    ensureBankLoaded();
    if (examState.timerId) {
      clearInterval(examState.timerId);
      examState.timerId = null;
    }

    const cfg = examState.config;
    const chSet = new Set(cfg.chapters.map(Number));

    const pool = ALL_QUESTIONS.filter((q) => {
      if (!chSet.has(q.chapterId)) return false;
      if (cfg.difficulty === "basic_applied" && q.difficulty === "Hay bẫy thi") return false;
      if (cfg.difficulty === "applied_trap" && q.difficulty === "Cơ bản") return false;
      if (
        (cfg.difficulty === "Cơ bản" || cfg.difficulty === "Vận dụng" || cfg.difficulty === "Hay bẫy thi") &&
        q.difficulty !== cfg.difficulty
      ) {
        return false;
      }
      return true;
    });

    if (pool.length === 0) {
      showToast("Chưa có câu phù hợp. Hãy chọn thêm chương hoặc đổi độ khó.");
      return;
    }

    let selectedQuestions = [];
    const targetCount = Math.min(pool.length, Math.max(5, Number(cfg.questionCount) || 15));
    if (targetCount < cfg.questionCount) {
      cfg.title = `Đề tùy chỉnh (${targetCount} câu · Chương ${cfg.chapters.join(", ")})`;
      showToast(`Bộ lọc có ${targetCount} câu phù hợp. Đề sử dụng toàn bộ số câu này.`);
    }

    if (balanced && cfg.chapters.length > 1) {
      const perCh = Math.floor(targetCount / cfg.chapters.length);
      const pickedIds = new Set();
      cfg.chapters.forEach((chId) => {
        const chPool = shuffleArray(pool.filter((q) => q.chapterId === Number(chId)));
        chPool.slice(0, perCh).forEach((q) => {
          selectedQuestions.push(q);
          pickedIds.add(q.id);
        });
      });
      const remainderPool = shuffleArray(pool.filter((q) => !pickedIds.has(q.id)));
      while (selectedQuestions.length < targetCount && remainderPool.length > 0) {
        selectedQuestions.push(remainderPool.shift());
      }
      selectedQuestions = shuffleArray(selectedQuestions);
    } else {
      selectedQuestions = shuffleArray(pool).slice(0, targetCount);
    }

    const perms = {};
    selectedQuestions.forEach((q) => {
      perms[q.id] = cfg.shuffleOptions ? shuffleArray([0, 1, 2, 3]) : [0, 1, 2, 3];
    });

    const totalSec = Math.max(60, (Number(cfg.durationMinutes) || 15) * 60);

    examState.phase = "active";
    examState.questions = selectedQuestions;
    examState.optionPerms = perms;
    examState.answers = {};
    examState.flags = {};
    examState.currentIndex = 0;
    examState.viewStyle = "single";
    examState.startedAt = Date.now();
    examState.totalDurationSec = totalSec;
    examState.remainingSec = totalSec;
    examState.resultSummary = null;
    examState.resultFilter = "all";

    examState.timerId = setInterval(updateExamClock, 1000);

    updateTopStatsUI();
    renderCurrentMode();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateExamClock() {
    if (examState.phase !== "active") return false;
    const elapsed = Math.max(0, Math.floor((Date.now() - examState.startedAt) / 1000));
    examState.remainingSec = Math.max(0, examState.totalDurationSec - elapsed);
    const clock = document.getElementById("nav-exam-time");
    if (clock) clock.textContent = formatTimeMMSS(examState.remainingSec);
    const timerEl = document.getElementById("exam-live-timer");
    if (timerEl) {
      timerEl.textContent = `⏱️ ${formatTimeMMSS(examState.remainingSec)}`;
      timerEl.classList.toggle("urgent", examState.remainingSec <= 120);
    }
    if (examState.remainingSec > 0) return true;
    showToast("Đã hết giờ. Bài thi đã được nộp và chấm điểm.");
    submitExam(true);
    return false;
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateExamClock();
  });

  function selectExamOption(qId, originalOptIdx) {
    if (!updateExamClock()) return;
    examState.answers[qId] = Number(originalOptIdx);
    renderCurrentMode();
  }
  window.selectExamOption = selectExamOption;

  function toggleExamFlag(qId) {
    if (examState.phase !== "active") return;
    if (examState.flags[qId]) {
      delete examState.flags[qId];
    } else {
      examState.flags[qId] = true;
    }
    renderCurrentMode();
  }
  window.toggleExamFlag = toggleExamFlag;

  function jumpToExamQuestion(idx) {
    const bounded = Math.max(0, Math.min(examState.questions.length - 1, Number(idx) || 0));
    examState.currentIndex = bounded;
    if (examState.viewStyle === "list") {
      const q = examState.questions[bounded];
      const card = q && document.getElementById(`mc-card-${q.id}`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.classList.add("sec-highlight");
        setTimeout(() => card.classList.remove("sec-highlight"), 1500);
      }
      return;
    }
    renderCurrentMode();
    revealQuestion();
  }
  window.jumpToExamQuestion = jumpToExamQuestion;

  function stepExamQuestion(delta) {
    const next = examState.currentIndex + Number(delta);
    if (next >= 0 && next < examState.questions.length) {
      examState.currentIndex = next;
      renderCurrentMode();
      revealQuestion();
    }
  }
  window.stepExamQuestion = stepExamQuestion;

  function setExamViewStyle(style) {
    examState.viewStyle = style === "list" ? "list" : "single";
    renderCurrentMode();
  }
  window.setExamViewStyle = setExamViewStyle;

  function cancelActiveExam() {
    const ok = window.confirm("Bạn có chắc muốn hủy bài thi thử đang làm để quay về màn hình chọn đề?");
    if (!ok) return;
    if (examState.timerId) {
      clearInterval(examState.timerId);
      examState.timerId = null;
    }
    examState.phase = "setup";
    updateTopStatsUI();
    renderCurrentMode();
  }
  window.cancelActiveExam = cancelActiveExam;

  function submitExam(isAutoTimeout) {
    if (examState.phase !== "active") return;
    if (!isAutoTimeout && !updateExamClock()) return;
    const total = examState.questions.length;
    const answeredCount = Object.keys(examState.answers).length;

    if (!isAutoTimeout && answeredCount < total) {
      const unanswered = total - answeredCount;
      const ok = window.confirm(
        `Bạn còn ${unanswered}/${total} câu chưa chọn đáp án. Bạn có chắc chắn muốn nộp bài và chấm điểm ngay không?`
      );
      if (!ok) return;
    }

    if (examState.timerId) {
      clearInterval(examState.timerId);
      examState.timerId = null;
    }

    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;
    const chapterBreakdown = {};
    for (let c = 1; c <= 5; c++) {
      chapterBreakdown[c] = { total: 0, correct: 0, answered: 0 };
    }

    examState.questions.forEach((q) => {
      const chosen = examState.answers[q.id];
      const hasAns = chosen !== undefined;
      const isCorrect = hasAns && chosen === q.correct;

      chapterBreakdown[q.chapterId].total++;
      if (hasAns) {
        chapterBreakdown[q.chapterId].answered++;
        if (isCorrect) {
          correctCount++;
          chapterBreakdown[q.chapterId].correct++;
        } else {
          wrongCount++;
        }

        // Update global history & mistakes
        const prev = state.history[q.id] || { attempts: 0, correctCount: 0 };
        state.history[q.id] = {
          selected: chosen,
          isCorrect,
          attempts: (prev.attempts || 0) + 1,
          correctCount: (prev.correctCount || 0) + (isCorrect ? 1 : 0),
          updatedAt: Date.now()
        };
        practiceSessionAnswers[q.id] = chosen;
        if (!isCorrect) state.mistakes[q.id] = true;
        else if (state.autoRemoveMistakeOnCorrect) delete state.mistakes[q.id];
      } else {
        unansweredCount++;
        // Also record unanswered exam questions into mistakes so student reviews them
        state.mistakes[q.id] = true;
      }
    });

    const score10 = total > 0 ? Number(((correctCount / total) * 10).toFixed(2)) : 0;
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const timeSpentSec = Math.max(1, examState.totalDurationSec - examState.remainingSec);

    let gradeLabel = "Cần cố gắng thêm";
    if (score10 >= 9.0) gradeLabel = "Xuất sắc (A+)";
    else if (score10 >= 8.0) gradeLabel = "Giỏi (A)";
    else if (score10 >= 7.0) gradeLabel = "Khá (B)";
    else if (score10 >= 5.5) gradeLabel = "Đạt yêu cầu (C)";

    const summary = {
      id: `exam-${Date.now()}`,
      title: examState.config.title,
      date: new Date().toLocaleString("vi-VN"),
      score10,
      pct,
      gradeLabel,
      correctCount,
      wrongCount,
      unansweredCount,
      totalCount: total,
      timeSpentSec,
      durationSec: examState.totalDurationSec,
      chapterBreakdown
    };

    examState.resultSummary = summary;
    examState.phase = "result";
    examState.resultFilter = "all";

    state.examLogs.unshift(summary);
    if (state.examLogs.length > 25) {
      state.examLogs = state.examLogs.slice(0, 25);
    }

    saveState();
    updateTopStatsUI();
    renderCurrentMode();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  window.submitExam = submitExam;

  function setExamResultFilter(filterKey) {
    examState.resultFilter = filterKey || "all";
    renderCurrentMode();
  }
  window.setExamResultFilter = setExamResultFilter;

  function resetToExamSetup() {
    if (examState.timerId) {
      clearInterval(examState.timerId);
      examState.timerId = null;
    }
    examState.phase = "setup";
    updateTopStatsUI();
    renderCurrentMode();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  window.resetToExamSetup = resetToExamSetup;

  function renderExamMode(container) {
    if (examState.phase === "setup") {
      renderExamSetupView(container);
    } else if (examState.phase === "active") {
      renderExamActiveView(container);
    } else {
      renderExamResultView(container);
    }
  }

  function renderExamSetupView(container) {
    const presetCardsHtml = Object.values(EXAM_PRESETS)
      .map(
        (p) => `
        <div class="preset-card">
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.65rem;">
              <span class="badge badge-indigo mono">${p.badge}</span>
              <span class="badge badge-teal mono">${p.questionCount} câu · ${p.durationMinutes} phút</span>
            </div>
            <h3 style="font-size:1.15rem;margin-bottom:0.45rem;">${p.title}</h3>
            <p style="font-size:0.9rem;color:var(--ink-2);line-height:1.6;">${p.desc}</p>
          </div>
          <div style="padding-top:0.85rem;border-top:1px dashed var(--line-2);display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:0.85rem;color:var(--muted);">Chương ${p.chapters[0]}–${p.chapters.at(-1)}</span>
            <button class="btn btn-primary btn-sm" onclick="startPresetExam('${p.key}')">
              Bắt đầu làm đề &rarr;
            </button>
          </div>
        </div>
      `
      )
      .join("");

    const customChButtons = [1, 2, 3, 4, 5]
      .map((chId) => {
        const active = examState.config.chapters.includes(chId);
        return `
          <button
            type="button"
            class="q-chip-btn ${active ? "active" : ""}"
            onclick="toggleCustomExamChapter(${chId})"
          >
            ${active ? "✓" : "+"} Chương ${chId} (20 câu)
          </button>
        `;
      })
      .join("");

    container.innerHTML = `
      <h2 class="section-title" style="margin-top:0.5rem;">Chọn đề luyện tập</h2>
      <div class="preset-grid">
        ${presetCardsHtml}
      </div>

      <!-- Custom Exam Builder Card -->
      <div class="theory-card" style="border:2px solid var(--accent-line);">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1rem;">
          <div>
            <span class="badge badge-indigo mono" style="margin-bottom:0.35rem;">TÙY CHỈNH ĐỀ THI THEO NHU CẦU</span>
            <h3 style="margin-bottom:0.2rem;">⚙️ Tự tạo Đề thi theo Chương, Số lượng câu &amp; Thời gian</h3>
          </div>
          <button class="btn btn-primary" onclick="startCustomExamFromForm()">
            ⏱️ Tạo đề &amp; Bắt đầu bấm giờ
          </button>
        </div>

        <div style="margin-bottom:1.1rem;">
          <div class="filter-label" style="margin-bottom:0.45rem;">1. Chọn các chương đưa vào đề thi:</div>
          <div class="filter-group">
            ${customChButtons}
          </div>
        </div>

        <div class="sim-controls" style="margin:0;">
          <div class="sim-field">
            <label for="custom-exam-qcount">2. Số lượng câu hỏi</label>
            <select id="custom-exam-qcount" onchange="updateCustomExamField('questionCount', this.value)">
              <option value="10">10 câu hỏi</option>
              <option value="15">15 câu hỏi</option>
              <option value="20">20 câu hỏi</option>
              <option value="25">25 câu hỏi</option>
              <option value="30" selected>30 câu hỏi</option>
              <option value="40">40 câu hỏi</option>
              <option value="50">50 câu hỏi</option>
              <option value="100">Toàn bộ 100 câu hỏi</option>
            </select>
          </div>

          <div class="sim-field">
            <label for="custom-exam-duration">3. Thời gian làm bài</label>
            <select id="custom-exam-duration" onchange="updateCustomExamField('durationMinutes', this.value)">
              <option value="10">10 phút</option>
              <option value="15">15 phút</option>
              <option value="20">20 phút</option>
              <option value="30" selected>30 phút</option>
              <option value="45">45 phút</option>
              <option value="60">60 phút</option>
              <option value="90">90 phút</option>
            </select>
          </div>

          <div class="sim-field">
            <label for="custom-exam-diff">4. Phân loại độ khó</label>
            <select id="custom-exam-diff" onchange="updateCustomExamField('difficulty', this.value)">
              <option value="all" selected>Tất cả mức độ</option>
              <option value="basic_applied">Cơ bản &amp; Vận dụng</option>
              <option value="applied_trap">Vận dụng &amp; Hay bẫy thi (Nâng cao)</option>
              <option value="Cơ bản">Chỉ câu Cơ bản</option>
              <option value="Vận dụng">Chỉ câu Vận dụng</option>
              <option value="Hay bẫy thi">Chỉ câu Hay bẫy thi</option>
            </select>
          </div>

          <div class="sim-field" style="justify-content:center;">
            <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;text-transform:none;font-size:0.88rem;">
              <input
                type="checkbox"
                id="custom-exam-shuffle"
                checked
                onchange="updateCustomExamField('shuffleOptions', this.checked)"
                style="width:18px;height:18px;"
              />
              🔀 Đảo ngẫu nhiên vị trí đáp án A/B/C/D
            </label>
          </div>
        </div>
      </div>
    `;
    const config = examState.config;
    container.querySelector("#custom-exam-qcount").value = String(config.questionCount);
    container.querySelector("#custom-exam-duration").value = String(config.durationMinutes);
    container.querySelector("#custom-exam-diff").value = config.difficulty;
    container.querySelector("#custom-exam-shuffle").checked = config.shuffleOptions;
  }

  function renderExamActiveView(container) {
    const questions = examState.questions;
    const total = questions.length;
    const answeredCount = Object.keys(examState.answers).length;
    const flaggedCount = Object.keys(examState.flags).filter((id) => examState.flags[id]).length;
    const idx = examState.currentIndex;

    let mainColumnHtml = "";
    if (examState.viewStyle === "single") {
      const currentQ = questions[idx] || questions[0];
      mainColumnHtml = `
        ${renderQuestionCardHtml(currentQ, idx, total, "exam-active")}
        <div class="dashboard-card" style="padding:1rem 1.35rem;margin-bottom:0;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;">
          <button
            class="btn btn-outline"
            onclick="stepExamQuestion(-1)"
            ${idx <= 0 ? "disabled style='opacity:0.45;cursor:not-allowed;'" : ""}
          >
            &larr; Câu trước (Phím ←)
          </button>
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
            <span class="kbd-hint">1-4 / A-D: Chọn phương án</span>
            <span class="kbd-hint">← / →: Chuyển câu</span>
          </div>
          <button
            class="btn btn-primary"
            onclick="stepExamQuestion(1)"
            ${idx >= total - 1 ? "disabled style='opacity:0.45;cursor:not-allowed;'" : ""}
          >
            Câu tiếp theo (Phím →) &rarr;
          </button>
        </div>
      `;
    } else {
      mainColumnHtml = questions
        .map((q, i) => renderQuestionCardHtml(q, i, total, "exam-active"))
        .join("");
    }

    const paletteCellsHtml = questions
      .map((q, i) => {
        const hasAns = examState.answers[q.id] !== undefined;
        const isCurrent = examState.viewStyle === "single" && i === idx;
        const isFlagged = Boolean(examState.flags[q.id]);
        let cls = "palette-cell";
        if (isCurrent) cls += " current";
        if (hasAns) cls += " exam-answered";
        const flagDot = isFlagged ? `<span class="cell-dot">🚩</span>` : "";
        return `
          <button
            class="${cls}"
            onclick="jumpToExamQuestion(${i})"
            title="Câu ${i + 1}: ${hasAns ? "Đã chọn đáp án" : "Chưa chọn"}${isFlagged ? " (Đã đặt cờ 🚩)" : ""}"
          >
            ${i + 1}${flagDot}
          </button>
        `;
      })
      .join("");

    container.innerHTML = `
      <!-- Live Exam Sticky Countdown Header -->
      <div class="exam-live-bar">
        <div>
          <span class="badge badge-indigo mono" style="margin-bottom:0.25rem;">PHÒNG THI THỬ BẤM GIỜ</span>
          <h3 style="font-size:1.15rem;color:#fff;margin:0;">${escapeHtml(examState.config.title)}</h3>
        </div>

        <div style="display:flex;align-items:center;gap:0.85rem;flex-wrap:wrap;">
          <div class="timer-box ${examState.remainingSec <= 120 ? "urgent" : ""}" id="exam-live-timer">
            ⏱️ ${formatTimeMMSS(examState.remainingSec)}
          </div>

          <div class="mode-tabs">
            <button
              class="mode-tab ${examState.viewStyle === "single" ? "active" : ""}"
              onclick="setExamViewStyle('single')"
            >
              🎯 Từng câu
            </button>
            <button
              class="mode-tab ${examState.viewStyle === "list" ? "active" : ""}"
              onclick="setExamViewStyle('list')"
            >
              📜 Toàn bộ đề (${total})
            </button>
          </div>

          <button class="btn btn-primary" style="background:linear-gradient(135deg,#059669,#10b981);" onclick="submitExam(false)">
            🏁 Nộp bài &amp; Chấm điểm
          </button>
          <button class="btn btn-outline btn-sm" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.2);" onclick="cancelActiveExam()">
            ✕ Hủy đề
          </button>
        </div>
      </div>

      <div class="quiz-workspace">
        <div>
          ${mainColumnHtml}
        </div>

        <aside class="palette-panel">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
            <strong style="font-size:0.95rem;color:var(--ink);">Phiếu trả lời trắc nghiệm</strong>
            <span class="badge badge-indigo mono">${answeredCount}/${total} đã chọn</span>
          </div>
          <div class="progress-track" style="height:8px;margin:0.6rem 0;">
            <div
              class="progress-fill"
              style="width:${total > 0 ? Math.round((answeredCount / total) * 100) : 0}%;"
            ></div>
          </div>

          <div style="display:flex;gap:0.65rem;flex-wrap:wrap;font-size:0.75rem;color:var(--muted);margin-bottom:0.4rem;">
            <span><strong style="color:var(--accent);">■</strong> Đã chọn (${answeredCount})</span>
            <span><strong>□</strong> Chưa chọn (${total - answeredCount})</span>
            <span>🚩 Đặt cờ (${flaggedCount})</span>
          </div>

          <div class="palette-grid">
            ${paletteCellsHtml}
          </div>

          <button
            class="btn btn-primary"
            style="width:100%;margin-top:0.65rem;background:linear-gradient(135deg,#059669,#10b981);"
            onclick="submitExam(false)"
          >
            🏁 Nộp bài &amp; Xem đáp án chi tiết
          </button>
        </aside>
      </div>
    `;
  }

  function renderExamResultView(container) {
    const sum = examState.resultSummary;
    if (!sum) {
      resetToExamSetup();
      return;
    }

    const breakdownRowsHtml = [1, 2, 3, 4, 5]
      .filter((chId) => sum.chapterBreakdown[chId] && sum.chapterBreakdown[chId].total > 0)
      .map((chId) => {
        const b = sum.chapterBreakdown[chId];
        const chPct = b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0;
        const meta = CHAPTER_META[chId];
        return `
          <div style="margin-bottom:0.85rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.88rem;margin-bottom:0.25rem;">
              <strong>${escapeHtml(meta.shortTitle)}</strong>
              <span class="mono" style="font-weight:700;color:${chPct >= 70 ? "var(--ok)" : chPct >= 50 ? "var(--warn)" : "var(--err)"};">
                Đúng ${b.correct}/${b.total} câu (${chPct}%)
              </span>
            </div>
            <div class="progress-track" style="height:9px;margin:0;">
              <div
                class="progress-fill"
                style="width:${chPct}%;background:${chPct >= 70 ? "var(--ok)" : chPct >= 50 ? "var(--warn)" : "var(--err)"};"
              ></div>
            </div>
          </div>
        `;
      })
      .join("");

    // Filter questions for review
    const rf = examState.resultFilter;
    const filteredReview = examState.questions.filter((q) => {
      const chosen = examState.answers[q.id];
      const hasAns = chosen !== undefined;
      const isCorrect = hasAns && chosen === q.correct;
      if (rf === "wrong") return hasAns && !isCorrect;
      if (rf === "unanswered") return !hasAns;
      if (rf === "correct") return isCorrect;
      if (rf === "flagged") return Boolean(examState.flags[q.id]);
      return true;
    });

    const reviewCardsHtml =
      filteredReview.length === 0
        ? `<div class="theory-card" style="text-align:center;padding:2rem;">Không có câu hỏi nào trong mục lọc này.</div>`
        : filteredReview
            .map((q) => {
              const origIdx = examState.questions.indexOf(q);
              return renderQuestionCardHtml(q, origIdx, examState.questions.length, "exam-result");
            })
            .join("");

    container.innerHTML = `
      <!-- Score Banner -->
      <div class="score-banner">
        <div class="score-circle">
          <span class="big-score">${sum.score10}</span>
          <span class="sub-score">THANG ĐIỂM 10</span>
        </div>
        <div>
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.45rem;">
            <span class="hero-badge accent">KẾT QUẢ BÀI THI THỬ</span>
            <span class="hero-badge">${escapeHtml(sum.gradeLabel)}</span>
            <span class="hero-badge">⏱️ Thời gian làm: ${formatTimeMMSS(sum.timeSpentSec)}</span>
          </div>
          <h2 style="font-size:1.65rem;font-weight:800;margin-bottom:0.4rem;">${escapeHtml(sum.title)}</h2>
          <p style="color:#cbd5e1;font-size:0.95rem;margin-bottom:1.1rem;">
            Bạn trả lời đúng <strong style="color:#38bdf8;">${sum.correctCount}/${sum.totalCount}</strong> câu (${sum.pct}%) · Sai <strong style="color:#fca5a5;">${sum.wrongCount}</strong> câu · Bỏ trống <strong>${sum.unansweredCount}</strong> câu.
            ${sum.correctCount < sum.totalCount ? "Bạn có thể làm lại các câu sai và bỏ trống trong mục <strong>Câu sai và đã lưu</strong>." : ""}
          </p>
          <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="resetToExamSetup()">
              🔄 Làm đề thi thử khác
            </button>
            <button class="btn btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.22);" onclick="switchQuizMode('review')">
              ⭐ Ôn lại các câu sai trong Sổ tay
            </button>
            <button class="btn btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.22);" onclick="switchQuizMode('analytics')">
              📊 Xem biểu đồ năng lực 5 chương
            </button>
          </div>
        </div>
      </div>

      <!-- Chapter Breakdown Card -->
      <div class="theory-card">
        <h3>📊 Phân tích độ chính xác theo từng Chương trong đề thi</h3>
        <div style="margin-top:0.85rem;">
          ${breakdownRowsHtml}
        </div>
      </div>

      <!-- Detailed Question-by-Question Review -->
      <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin:1.75rem 0 1rem;">
        <h3 class="section-title" style="margin:0;">Chi tiết Đáp án &amp; Giải thích từng câu (${filteredReview.length} câu)</h3>
        <div class="filter-group">
          <button class="q-chip-btn ${rf === "all" ? "active" : ""}" onclick="setExamResultFilter('all')">
            Tất cả (${sum.totalCount})
          </button>
          <button class="q-chip-btn ${rf === "wrong" ? "active" : ""}" onclick="setExamResultFilter('wrong')">
            ❌ Câu làm sai (${sum.wrongCount})
          </button>
          <button class="q-chip-btn ${rf === "unanswered" ? "active" : ""}" onclick="setExamResultFilter('unanswered')">
            ⚪ Bỏ trống (${sum.unansweredCount})
          </button>
          <button class="q-chip-btn ${rf === "correct" ? "active" : ""}" onclick="setExamResultFilter('correct')">
            ✅ Câu làm đúng (${sum.correctCount})
          </button>
        </div>
      </div>

      <div>
        ${reviewCardsHtml}
      </div>
    `;
  }

  // ==================== MODE 3: MISTAKES & BOOKMARKS REVIEW ====================
  function setReviewTab(tab) {
    reviewState.tab = tab || "mistakes";
    renderCurrentMode();
  }
  window.setReviewTab = setReviewTab;

  function setReviewChapter(ch) {
    reviewState.chapter = ch === "all" ? "all" : Number(ch);
    renderCurrentMode();
  }
  window.setReviewChapter = setReviewChapter;

  function toggleAutoRemoveMistake(checked) {
    state.autoRemoveMistakeOnCorrect = Boolean(checked);
    saveState();
    showToast(
      state.autoRemoveMistakeOnCorrect
        ? "Đã bật: Tự động xóa khỏi danh sách câu sai khi bạn làm lại đúng"
        : "Đã tắt tự động xóa câu sai"
    );
  }
  window.toggleAutoRemoveMistake = toggleAutoRemoveMistake;

  function answerReviewQuestion(qId, originalOptIdx) {
    ensureBankLoaded();
    const q = QUESTION_BY_ID[qId];
    if (!q) return;
    if (reviewState.sessionAnswers[qId] !== undefined) return;

    const chosen = Number(originalOptIdx);
    const isCorrect = chosen === q.correct;
    reviewState.sessionAnswers[qId] = chosen;
    practiceSessionAnswers[qId] = chosen;

    const prev = state.history[qId] || { attempts: 0, correctCount: 0 };
    state.history[qId] = {
      selected: chosen,
      isCorrect,
      attempts: (prev.attempts || 0) + 1,
      correctCount: (prev.correctCount || 0) + (isCorrect ? 1 : 0),
      updatedAt: Date.now()
    };

    if (isCorrect) {
      if (state.autoRemoveMistakeOnCorrect && state.mistakes[qId]) {
        delete state.mistakes[qId];
        showToast("✅ Chính xác! Câu hỏi đã được xóa khỏi danh sách câu sai.");
      } else {
        showToast("✅ Chính xác! Bạn có thể bấm '✓ Đã thuộc' để xóa khỏi danh sách câu sai.");
      }
    } else {
      state.mistakes[qId] = true;
      showToast("❌ Vẫn chưa chính xác — Hãy đọc kỹ phần giải thích bên dưới.");
    }

    saveState();
    renderCurrentMode();
  }
  window.answerReviewQuestion = answerReviewQuestion;

  function retrySingleReviewQuestion(qId) {
    delete reviewState.sessionAnswers[qId];
    renderCurrentMode();
  }
  window.retrySingleReviewQuestion = retrySingleReviewQuestion;

  function resetAllReviewSessionAnswers() {
    reviewState.sessionAnswers = {};
    reviewState.optionPerms = {};
    ALL_QUESTIONS.forEach((q) => {
      reviewState.optionPerms[q.id] = shuffleArray([0, 1, 2, 3]);
    });
    renderCurrentMode();
    showToast("🔀 Đã làm mới & đảo đáp án để bạn luyện lại toàn bộ câu trong Sổ tay!");
  }
  window.resetAllReviewSessionAnswers = resetAllReviewSessionAnswers;

  function removeQuestionFromMistakes(qId) {
    if (state.mistakes[qId]) {
      delete state.mistakes[qId];
      delete reviewState.sessionAnswers[qId];
      saveState();
      renderCurrentMode();
      showToast("✓ Đã xóa câu hỏi khỏi danh sách Câu hay sai!");
    }
  }
  window.removeQuestionFromMistakes = removeQuestionFromMistakes;

  function renderReviewMode(container) {
    ensureBankLoaded();
    const mistakeIds = Object.keys(state.mistakes).filter((id) => state.mistakes[id] && QUESTION_BY_ID[id]);
    const bookmarkIds = Object.keys(state.bookmarks).filter((id) => state.bookmarks[id] && QUESTION_BY_ID[id]);
    const unionIds = Array.from(new Set([...mistakeIds, ...bookmarkIds]));

    let activeIds = mistakeIds;
    if (reviewState.tab === "bookmarks") activeIds = bookmarkIds;
    else if (reviewState.tab === "all") activeIds = unionIds;

    const list = activeIds
      .map((id) => QUESTION_BY_ID[id])
      .filter((q) => q && (reviewState.chapter === "all" || q.chapterId === Number(reviewState.chapter)));

    const cardsHtml =
      list.length === 0
        ? `
          <div class="theory-card" style="text-align:center;padding:3rem 1.5rem;">
            <div style="font-size:2.5rem;margin-bottom:0.5rem;">🎉</div>
            <h3>Danh sách này hiện đang trống!</h3>
            <p style="color:var(--muted);max-width:520px;margin:0 auto 1.25rem;">
              ${
                reviewState.tab === "mistakes"
                  ? "Tuyệt vời! Bạn chưa có câu trả lời sai nào tồn đọng hoặc đã khắc phục hết các câu hay sai."
                  : "Bạn chưa gắn sao (⭐) câu hỏi nào. Khi luyện tập hoặc thi thử, hãy bấm nút '☆ Gắn sao' ở những câu bẫy hoặc công thức khó nhớ."
              }
            </p>
            <button class="btn btn-primary" onclick="switchQuizMode('practice')">
              🎯 Quay lại Luyện tập 100 câu
            </button>
          </div>
        `
        : list.map((q, idx) => renderQuestionCardHtml(q, idx, list.length, "review")).join("");

    container.innerHTML = `
      <div class="quiz-toolbar">
        <div class="quiz-toolbar-row">
          <div class="mode-tabs">
            <button
              class="mode-tab ${reviewState.tab === "mistakes" ? "active" : ""}"
              onclick="setReviewTab('mistakes')"
            >
              ❌ Câu hay làm sai (${mistakeIds.length})
            </button>
            <button
              class="mode-tab ${reviewState.tab === "bookmarks" ? "active" : ""}"
              onclick="setReviewTab('bookmarks')"
            >
              ⭐ Câu đã gắn sao (${bookmarkIds.length})
            </button>
            <button
              class="mode-tab ${reviewState.tab === "all" ? "active" : ""}"
              onclick="setReviewTab('all')"
            >
              🔥 Tất cả cần ôn (${unionIds.length})
            </button>
          </div>

          <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
            <label style="display:flex;align-items:center;gap:0.45rem;font-size:0.85rem;font-weight:600;color:var(--ink-2);cursor:pointer;">
              <input
                type="checkbox"
                ${state.autoRemoveMistakeOnCorrect ? "checked" : ""}
                onchange="toggleAutoRemoveMistake(this.checked)"
                style="width:16px;height:16px;"
              />
              Tự động xóa khỏi Câu sai khi làm lại đúng
            </label>
            <button class="btn btn-primary btn-sm" onclick="resetAllReviewSessionAnswers()">
              🔀 Làm mới &amp; Đảo đáp án để luyện lại (${list.length} câu)
            </button>
          </div>
        </div>

        <div class="quiz-toolbar-row">
          <div class="filter-group">
            <span class="filter-label">Lọc theo Chương:</span>
            ${["all", 1, 2, 3, 4, 5]
              .map(
                (ch) => `
                <button
                  class="q-chip-btn ${String(reviewState.chapter) === String(ch) ? "active" : ""}"
                  onclick="setReviewChapter('${ch}')"
                >
                  ${ch === "all" ? "Tất cả 5 chương" : `Chương ${ch}`}
                </button>
              `
              )
              .join("")}
          </div>
        </div>
      </div>

      <div>
        ${cardsHtml}
      </div>
    `;
  }

  // ==================== MODE 4: MASTERY ANALYTICS (5 CHAPTERS) ====================
  function practiceSpecificChapter(chId, statusFilter) {
    practiceFilter.slide = null;
    practiceFilter.chapter = Number(chId);
    practiceFilter.topic = "all";
    practiceFilter.difficulty = "all";
    practiceFilter.status = statusFilter || "all";
    practiceFilter.statusIds = null;
    practiceFilter.search = "";
    practiceFilter.currentIndex = 0;
    switchQuizMode("practice");
  }
  window.practiceSpecificChapter = practiceSpecificChapter;

  function resetAllQuizProgress() {
    const ok = window.confirm(
      "Bạn có chắc chắn muốn ĐẶT LẠI TOÀN BỘ lịch sử luyện tập, sổ tay câu sai và nhật ký thi thử về trạng thái ban đầu không?"
    );
    if (!ok) return;
    state = {
      history: {},
      bookmarks: {},
      mistakes: {},
      examLogs: [],
      autoRemoveMistakeOnCorrect: false
    };
    practiceSessionAnswers = {};
    practiceFilter.statusIds = null;
    reviewState.sessionAnswers = {};
    saveState();
    renderCurrentMode();
    showToast("🗑️ Đã đặt lại toàn bộ dữ liệu luyện tập trắc nghiệm!");
  }
  window.resetAllQuizProgress = resetAllQuizProgress;

  function renderAnalyticsMode(container) {
    ensureBankLoaded();
    const totalBank = ALL_QUESTIONS.length || 100;
    let totalPracticed = 0;
    let totalCorrect = 0;
    let totalAttempts = 0;

    ALL_QUESTIONS.forEach((q) => {
      const h = state.history[q.id];
      if (h) {
        totalPracticed++;
        if (h.isCorrect) totalCorrect++;
        totalAttempts += Number(h.attempts) || 1;
      }
    });

    const overallAcc = totalPracticed > 0 ? Math.round((totalCorrect / totalPracticed) * 100) : 0;
    const mistakeCount = Object.keys(state.mistakes).filter((id) => state.mistakes[id] && QUESTION_BY_ID[id]).length;
    const bookmarkCount = Object.keys(state.bookmarks).filter((id) => state.bookmarks[id] && QUESTION_BY_ID[id]).length;
    const examCount = state.examLogs.length;
    const avgExamScore =
      examCount > 0
        ? (state.examLogs.reduce((acc, item) => acc + (Number(item.score10) || 0), 0) / examCount).toFixed(2)
        : "—";

    const chapterCardsHtml = [1, 2, 3, 4, 5]
      .map((chId) => {
        const meta = CHAPTER_META[chId];
        const chQuestions = ALL_QUESTIONS.filter((q) => q.chapterId === chId);
        const chTotal = chQuestions.length || 20;
        let chAnswered = 0;
        let chCorrect = 0;
        let chMistakes = 0;

        chQuestions.forEach((q) => {
          const h = state.history[q.id];
          if (h) {
            chAnswered++;
            if (h.isCorrect) chCorrect++;
          }
          if (state.mistakes[q.id]) chMistakes++;
        });

        const covPct = Math.round((chAnswered / chTotal) * 100);
        const accPct = chAnswered > 0 ? Math.round((chCorrect / chAnswered) * 100) : 0;

        let levelBadge = `<span class="badge" style="background:#f1f5f9;color:var(--muted);">Chưa luyện</span>`;
        if (chAnswered > 0) {
          if (accPct >= 85 && covPct >= 80) {
            levelBadge = `<span class="badge badge-ok">🏆 Thành thạo (${accPct}%)</span>`;
          } else if (accPct >= 65) {
            levelBadge = `<span class="badge badge-teal">📈 Khá tốt (${accPct}%)</span>`;
          } else {
            levelBadge = `<span class="badge badge-warn">⚠️ Cần củng cố (${accPct}%)</span>`;
          }
        }

        return `
          <div class="theory-card" style="margin-bottom:1rem;border-left:5px solid ${meta.color};">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:0.85rem;">
              <div>
                <h3 style="margin-bottom:0.2rem;font-size:1.12rem;">${escapeHtml(meta.title)}</h3>
                <div style="font-size:0.84rem;color:var(--muted);">
                  Đã làm <strong>${chAnswered}/${chTotal}</strong> câu (${covPct}%) · Trả lời đúng <strong style="color:var(--ok);">${chCorrect}</strong> câu · Đang sai <strong style="color:var(--err);">${chMistakes}</strong> câu
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
                ${levelBadge}
                <button class="btn btn-primary btn-sm" onclick="practiceSpecificChapter(${chId}, 'all')">
                  🎯 Luyện Chương ${chId}
                </button>
                ${
                  chMistakes > 0
                    ? `<button class="btn btn-outline btn-sm" onclick="practiceSpecificChapter(${chId}, 'wrong')">❌ Ôn ${chMistakes} câu sai</button>`
                    : ""
                }
              </div>
            </div>

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem;">
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);margin-bottom:0.2rem;">
                  <span>Độ phủ ngân hàng câu hỏi</span>
                  <strong class="mono">${chAnswered}/${chTotal} (${covPct}%)</strong>
                </div>
                <div class="progress-track" style="height:8px;margin:0;">
                  <div class="progress-fill" style="width:${covPct}%;"></div>
                </div>
              </div>
              <div>
                <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);margin-bottom:0.2rem;">
                  <span>Tỷ lệ chính xác</span>
                  <strong class="mono">${accPct}%</strong>
                </div>
                <div class="progress-track" style="height:8px;margin:0;">
                  <div
                    class="progress-fill"
                    style="width:${accPct}%;background:${accPct >= 75 ? "var(--ok)" : accPct >= 50 ? "var(--warn)" : "var(--err)"};"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    const examHistoryHtml =
      state.examLogs.length === 0
        ? `<p style="color:var(--muted);font-size:0.92rem;">Bạn chưa hoàn thành bài thi thử bấm giờ nào. Hãy thử sức ở mục <strong>⏱️ Thi thử Bấm giờ</strong>!</p>`
        : `
          <div class="data-table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Thời điểm nộp bài</th>
                  <th>Tên đề thi thử</th>
                  <th>Điểm hệ 10</th>
                  <th>Số câu đúng</th>
                  <th>Xếp loại</th>
                  <th>Thời gian làm</th>
                </tr>
              </thead>
              <tbody>
                ${state.examLogs
                  .map(
                    (log) => `
                    <tr>
                      <td class="mono" style="font-size:0.82rem;">${escapeHtml(log.date)}</td>
                      <td><strong>${escapeHtml(log.title)}</strong></td>
                      <td class="mono"><strong style="color:var(--accent);font-size:1rem;">${log.score10} / 10</strong></td>
                      <td class="mono">${log.correctCount}/${log.totalCount} (${log.pct}%)</td>
                      <td><span class="badge badge-indigo">${escapeHtml(log.gradeLabel)}</span></td>
                      <td class="mono">${formatTimeMMSS(log.timeSpentSec)}</td>
                    </tr>
                  `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        `;

    container.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin-bottom:1.25rem;">
        <h2 class="section-title" style="margin:0;">📊 Thống kê Năng lực 5 Chương &amp; Lịch sử Thi thử</h2>
        <button class="btn btn-outline btn-sm" style="color:var(--err);border-color:var(--err-line);" onclick="resetAllQuizProgress()">
          🗑️ Đặt lại dữ liệu luyện tập
        </button>
      </div>

      <!-- KPI Overview Grid -->
      <div class="ebook-loop-grid" style="margin-bottom:1.75rem;">
        <div class="ebook-loop-card">
          <span class="mono" style="font-size:0.75rem;color:var(--muted);">TIẾN ĐỘ NGÂN HÀNG ĐỀ</span>
          <strong style="font-size:1.65rem;color:var(--accent);">${totalPracticed} / ${totalBank} câu</strong>
          <span style="font-size:0.84rem;color:var(--ink-2);">Đã thực hiện tổng cộng ${totalAttempts} lượt trả lời</span>
        </div>
        <div class="ebook-loop-card">
          <span class="mono" style="font-size:0.75rem;color:var(--muted);">ĐỘ CHÍNH XÁC TÍCH LŨY</span>
          <strong style="font-size:1.65rem;color:var(--ok);">${overallAcc}% (${totalCorrect} câu đúng)</strong>
          <span style="font-size:0.84rem;color:var(--ink-2);">Tính trên ${totalPracticed} câu đã làm</span>
        </div>
        <div class="ebook-loop-card">
          <span class="mono" style="font-size:0.75rem;color:var(--muted);">SỔ TAY CẦN ÔN TẬP</span>
          <strong style="font-size:1.65rem;color:var(--warn);">${mistakeCount} câu sai · ${bookmarkCount} ⭐</strong>
          <span style="font-size:0.84rem;color:var(--ink-2);">Lưu tự động để ôn tập trọng tâm</span>
        </div>
        <div class="ebook-loop-card">
          <span class="mono" style="font-size:0.75rem;color:var(--muted);">ĐIỂM TRUNG BÌNH THI THỬ</span>
          <strong style="font-size:1.65rem;color:#7c3aed;">${avgExamScore} / 10</strong>
          <span style="font-size:0.84rem;color:var(--ink-2);">Qua ${examCount} lần nộp bài thi bấm giờ</span>
        </div>
      </div>

      <!-- 5 Chapter Mastery Progress Bars -->
      <h3 class="section-title" style="margin-top:0;">Tiến độ làm chủ từng Chương (Chương 1 &rarr; Chương 5)</h3>
      <div>
        ${chapterCardsHtml}
      </div>

      <!-- Exam History Log -->
      <div class="theory-card" style="margin-top:1.75rem;">
        <h3>⏱️ Nhật ký các lần Thi thử bấm giờ (${examCount} lần)</h3>
        <div style="margin-top:0.85rem;">
          ${examHistoryHtml}
        </div>
      </div>
    `;
  }

  // ==================== KEYBOARD SHORTCUTS & SCROLL PROGRESS ====================
  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    const key = e.key;
    const upper = key.toUpperCase();

    if (currentMode === "practice" && practiceFilter.viewStyle === "single") {
      const list = getFilteredPracticeQuestions();
      const q = list[practiceFilter.currentIndex];
      if (!q) return;

      if (key === "ArrowRight") {
        e.preventDefault();
        stepPracticeQuestion(1);
      } else if (key === "ArrowLeft") {
        e.preventDefault();
        stepPracticeQuestion(-1);
      } else if (upper === "S") {
        e.preventDefault();
        toggleQuestionBookmark(q.id);
      } else if (["1", "2", "3", "4", "A", "B", "C", "D"].includes(upper)) {
        const visualIdx = ["1", "2", "3", "4"].includes(upper)
          ? Number(upper) - 1
          : ["A", "B", "C", "D"].indexOf(upper);
        const perm =
          practiceFilter.isShuffled && practiceOptionPerms[q.id]
            ? practiceOptionPerms[q.id]
            : [0, 1, 2, 3];
        const origIdx = perm[visualIdx];
        if (origIdx !== undefined) {
          e.preventDefault();
          answerPracticeQuestion(q.id, origIdx);
        }
      }
    } else if (currentMode === "exam" && examState.phase === "active" && examState.viewStyle === "single") {
      const q = examState.questions[examState.currentIndex];
      if (!q) return;

      if (key === "ArrowRight") {
        e.preventDefault();
        stepExamQuestion(1);
      } else if (key === "ArrowLeft") {
        e.preventDefault();
        stepExamQuestion(-1);
      } else if (upper === "S") {
        e.preventDefault();
        toggleQuestionBookmark(q.id);
      } else if (upper === "F") {
        e.preventDefault();
        toggleExamFlag(q.id);
      } else if (["1", "2", "3", "4", "A", "B", "C", "D"].includes(upper)) {
        const visualIdx = ["1", "2", "3", "4"].includes(upper)
          ? Number(upper) - 1
          : ["A", "B", "C", "D"].indexOf(upper);
        const perm = examState.optionPerms[q.id] || [0, 1, 2, 3];
        const origIdx = perm[visualIdx];
        if (origIdx !== undefined) {
          e.preventDefault();
          selectExamOption(q.id, origIdx);
        }
      }
    }
  });

  window.addEventListener("beforeunload", (e) => {
    if (examState.phase === "active") {
      e.preventDefault();
      e.returnValue = "";
    }
  });
  document.addEventListener("click", e => {
    if (e.target.closest("#netnav .net-exam")) {
      e.preventDefault();
      switchQuizMode("exam");
    } else if (e.target.closest('#netnav a[aria-current="page"]')) {
      e.preventDefault();
      switchQuizMode("practice");
    }
  });
  window.addEventListener("scroll", () => {
    const bar = document.getElementById("reading-progress");
    if (!bar) return;
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
    bar.style.width = `${Math.min(100, Math.max(0, scrolled))}%`;
  });

  // ==================== INITIALIZATION ====================
  function initQuizApp() {
    ensureBankLoaded();
    for (const q of ALL_QUESTIONS) {
      const old = state.history[q.id];
      if (!old || !Number.isInteger(old.selected)) continue;
      // Earlier versions marked the wrong CRC remainder as correct.
      if (q.id === "q5-05" && old.isCorrect !== (old.selected === q.correct)) {
        old.isCorrect = old.selected === q.correct;
        if (!old.isCorrect) state.mistakes[q.id] = true;
      }
      practiceSessionAnswers[q.id] = old.selected;
    }
    // Check URL hash or query param for initial mode/chapter
    try {
      const params = new URLSearchParams(window.location.search);
      const chParam = params.get("chapter");
      const modeParam = params.get("mode");
      if (chParam && [1, 2, 3, 4, 5].includes(Number(chParam))) {
        practiceFilter.chapter = Number(chParam);
        const n = Number(params.get("slide"));
        if (window.netQuestionSlides[practiceFilter.chapter - 1].includes(n)) {
          practiceFilter.slide = n;
          for (const q of getFilteredPracticeQuestions()) delete practiceSessionAnswers[q.id];
        }
        const first = Number(params.get("q"));
        if (!practiceFilter.slide && Number.isInteger(first) && first > 0 && first <= 20) {
          practiceFilter.currentIndex = first - 1;
          delete practiceSessionAnswers["q" + chParam + "-" + String(first).padStart(2,"0")];
        }
      }
      if (modeParam && ["practice", "exam", "review", "analytics"].includes(modeParam)) {
        currentMode = modeParam;
      }
    } catch (e) {}

    updateTopStatsUI();
    renderCurrentMode();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initQuizApp);
  } else {
    initQuizApp();
  }
})();

