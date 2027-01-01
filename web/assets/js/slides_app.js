/* ==========================================================================
   CSE-MMT Visual Lecture Deck — Interactive Slide Viewer Engine
   100% offline-capable (file://), zero external JS dependencies.
   ========================================================================== */

(function () {
  'use strict';

  const DEFAULT_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<rect x="2" y="3" width="20" height="14" rx="2"></rect>' +
    '<line x1="8" y1="21" x2="16" y2="21"></line>' +
    '<line x1="12" y1="17" x2="12" y2="21"></line>' +
    '</svg>';

  const CHAPTER_NAMES = {
    all: 'Tất cả 5 chương',
    intro: 'Tổng quan học phần',
    ch1: 'Chương 1: Tổng quan Mạng Máy Tính',
    ch2: 'Chương 2: Tầng Ứng dụng (Application Layer)',
    ch3: 'Chương 3: Tầng Giao vận (Transport Layer)',
    ch4: 'Chương 4: Tầng Mạng (Network Layer)',
    ch5: 'Chương 5: Tầng Liên kết dữ liệu (Link Layer)',
  };

  const PRACTICE_SLIDES = new Set([
    'CH01-04', 'CH01-07', 'CH02-03', 'CH02-04', 'CH02-07',
    'CH03-02', 'CH03-04', 'CH03-05', 'CH03-07',
    'CH04-03', 'CH04-04', 'CH04-06', 'CH04-08',
    'CH05-02', 'CH05-03', 'CH05-05', 'CH05-06'
  ]);
  function getStudyPriority(slideId) {
    if (PRACTICE_SLIDES.has(slideId)) return 'Luyện bài tập';
    return 'Cốt lõi';
  }

  // Aggregate slides in canonical chapter order
  const ALL_SLIDES = []
    .concat(Array.isArray(window.MMT_SLIDES_12) ? window.MMT_SLIDES_12 : [])
    .concat(Array.isArray(window.MMT_SLIDES_3) ? window.MMT_SLIDES_3 : [])
    .concat(Array.isArray(window.MMT_SLIDES_45) ? window.MMT_SLIDES_45 : []);

  function requestedMode() {
    const requested = new URLSearchParams(location.search).get('mode');
    return ['quick', 'full'].includes(requested) ? requested : 'start';
  }

  const state = {
    chapter: 'all',
    query: '',
    filtered: [],
    index: 0,
    gridMode: false,
    presentationMode: false,
    mode: requestedMode(),
  };

  // DOM References
  const el = {
    chapterPills: document.getElementById('chapter-pills'),
    search: document.getElementById('slide-search'),
    btnGrid: document.getElementById('btn-grid'),
    btnFullscreen: document.getElementById('btn-fullscreen'),
    btnPrint: document.getElementById('btn-print'),
    btnStudyMode: document.getElementById('btn-study-mode'),
    stageWrapper: document.getElementById('stage-wrapper'),
    stageViewport: document.getElementById('stage-viewport'),
    stageScaleBox: document.getElementById('stage-scale-box'),
    stagePrev: document.getElementById('stage-prev'),
    stageNext: document.getElementById('stage-next'),
    btnPrev: document.getElementById('btn-prev'),
    btnNext: document.getElementById('btn-next'),
    slideCounter: document.getElementById('slide-counter'),
    stageChapterLabel: document.getElementById('stage-chapter-label'),
    stageProgressPct: document.getElementById('stage-progress-pct'),
    stageProgressFill: document.getElementById('stage-progress-fill'),
    deckEmpty: document.getElementById('deck-empty'),
    btnResetFilter: document.getElementById('btn-reset-filter'),
    gridOverview: document.getElementById('grid-overview'),
    filmstripWrap: document.getElementById('filmstrip-wrap'),
    filmstrip: document.getElementById('filmstrip'),
    printDeck: document.getElementById('print-deck'),
  };

  // Utilities
  function normalizeVi(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripHtml(html) {
    return String(html || '').replace(/<[^>]+>/g, ' ');
  }

  function slideTitle(slide) {
    return state.mode === 'start' ? window.NETLAB_START[slide.id].title : slide.title;
  }

  // The grid and print layout use a non-interactive copy with solutions.
  function buildSlideFrameHtml(slide, staticMode = false) {
    if (state.mode === 'start') return window.NetReader.render(slide, staticMode);
    const id = escapeHtml(slide.id || 'SLIDE');
    const title = escapeHtml(slide.title || '');
    const subtitle = escapeHtml(slide.subtitle || '');
    const chapterTag = escapeHtml(slide.chapterLabel || CHAPTER_NAMES[slide.chapter] || '');
    const iconHtml = slide.icon && slide.icon.trim() ? slide.icon : DEFAULT_ICON_SVG;
    const bodyHtml = slide.bodyHtml || slide.html || '';
    const studyNote = window.MMT_STUDY_NOTES && window.MMT_STUDY_NOTES[slide.id];

    const quickMode = state.mode === 'quick' && studyNote;
    const titleBarHtml =
      slide.hideTitleBar || !title
        ? ''
        : '<div class="slide-title-bar">' +
            '<div class="slide-title-icon">' + iconHtml + '</div>' +
            '<div class="slide-title-text">' +
              '<h1 class="slide-title">' + title + '</h1>' +
              (subtitle ? '<p class="slide-subtitle">' + subtitle + '</p>' : '') +
            '</div>' +
            (chapterTag ? '<span class="slide-chapter-tag">' + chapterTag + '</span>' : '') +
          '</div>';

    return (
      '<article class="slide-frame ' + (quickMode ? 'quick-mode' : 'full-mode') + '" data-slide-id="' + id + '">' +
        '<header class="slide-header">' +
          '<span class="slide-header-title">NetLab · Mạng máy tính</span>' +
          '<span class="slide-id-badge">' + id + '</span>' +
        '</header>' +
        '<div class="slide-content">' +
          titleBarHtml +
          (studyNote ?
            '<section class="slide-quick-panel"' + (quickMode ? '' : ' hidden') + ' aria-label="Nội dung học nhanh">' +
              '<div class="quick-study-heading">' +
                '<span class="quick-study-kicker">NẮM NHANH</span>' +
                '<span class="quick-study-focus">' + escapeHtml(studyNote.focus) + '</span>' +
                '<span class="quick-study-priority ' + (getStudyPriority(slide.id) === 'Luyện bài tập' ? 'practice' : 'core') + '">' + escapeHtml(getStudyPriority(slide.id)) + '</span>' +
              '</div>' +
              '<div class="quick-study-core"><span class="quick-study-label">Ý chính</span><p>' + escapeHtml(studyNote.core) + '</p></div>' +
              '<div class="quick-study-check">' +
                '<span class="quick-study-label">Tự kiểm tra</span>' +
                '<p>' + escapeHtml(studyNote.check) + '</p>' +
                (staticMode ? '' : '<button class="quick-answer-toggle" type="button" aria-expanded="false">Hiện gợi ý trả lời</button>') +
                '<div class="quick-answer" '+(staticMode ? '' : 'hidden')+' aria-live="polite"><strong>Gợi ý trả lời. </strong>' + escapeHtml(studyNote.answer) + '</div>' +
              '</div>' +
              '<div class="quick-study-footer"'+(staticMode?' hidden':'')+'>' +
                '<span>Thử trả lời trước khi mở gợi ý.</span>' +
                '<button class="quick-detail-toggle" type="button">Xem sơ đồ và nội dung đầy đủ</button>' +
              '</div>' +
            '</section>' : '') +
          '<div class="slide-body"' + (quickMode ? ' hidden' : '') + '>' + bodyHtml + '</div>' +
        '</div>' +
        '<footer class="slide-footer">' +
          '<span>Mạng máy tính · Học liệu ôn tập theo Kurose &amp; Ross</span>' +
        '</footer>' +
      '</article>'
    );
  }

  // Update slide counts on chapter pills
  function updateChapterCounts() {
    const counts = { all: ALL_SLIDES.length, intro: 0, ch1: 0, ch2: 0, ch3: 0, ch4: 0, ch5: 0 };
    ALL_SLIDES.forEach(function (s) {
      if (counts[s.chapter] !== undefined) {
        counts[s.chapter] += 1;
      }
    });
    Object.keys(counts).forEach(function (key) {
      const badge = document.querySelector('[data-count="' + key + '"]');
      if (badge) badge.textContent = String(counts[key]);
    });
  }

  // Precompute searchable text once per slide
  ALL_SLIDES.forEach(function (slide) {
    const kw = Array.isArray(slide.keywords) ? slide.keywords.join(' ') : '';
    slide._searchIndex = normalizeVi(
      [slide.id, slide.chapter, slide.chapterLabel, slide.title, slide.subtitle, kw,
        ...Object.values(window.NETLAB_START[slide.id]).flat(), ...Object.values(window.MMT_STUDY_NOTES?.[slide.id] || {}),
        stripHtml(slide.bodyHtml || slide.html)].join(' ')
    );
  });

  // Apply chapter & keyword filters
  function applyFilters(preserveSlideId) {
    const q = normalizeVi(state.query);
    state.filtered = ALL_SLIDES.filter(function (slide) {
      const matchChapter = state.chapter === 'all' || slide.chapter === state.chapter;
      if (!matchChapter) return false;
      if (!q) return true;
      return slide._searchIndex.indexOf(q) !== -1;
    });

    if (preserveSlideId) {
      const foundIdx = state.filtered.findIndex(function (s) {
        return s.id === preserveSlideId;
      });
      state.index = foundIdx >= 0 ? foundIdx : 0;
    } else if (state.index >= state.filtered.length) {
      state.index = Math.max(0, state.filtered.length - 1);
    }

    renderAll();
  }

  // Compute exact CSS transform scale for main 1280x720 stage
  function updateStageScale() {
    if (!state.presentationMode || !el.stageViewport || !el.stageScaleBox) return;
    const rect = el.stageViewport.getBoundingClientRect();
    if (rect.width <= 0) return;
    const scale = rect.width / 1280;
    el.stageScaleBox.style.transform = 'scale(' + scale + ')';
  }

  // Compute exact CSS transform scale for Grid Overview thumbnails
  function updateGridThumbScales() {
    if (!state.gridMode || !el.gridOverview) return;
    const previews = el.gridOverview.querySelectorAll('.grid-thumb-preview');
    previews.forEach(function (preview) {
      const w = preview.getBoundingClientRect().width;
      const box = preview.querySelector('.grid-thumb-scale');
      if (w > 0 && box) {
        box.style.transform = 'scale(' + w / 1280 + ')';
      }
    });
  }

  // Render active slide on main 16:9 stage
  function renderStage() {
    const total = state.filtered.length;
    const links = document.getElementById('study-links');
    links.replaceChildren();
    syncStudyModeButton();
    if (total === 0) {
      el.stageWrapper.style.display = 'none';
      el.filmstripWrap.style.display = 'none';
      el.gridOverview.classList.remove('active');
      el.deckEmpty.style.display = 'block';
      return;
    }

    el.deckEmpty.style.display = 'none';

    if (state.gridMode) {
      el.stageWrapper.style.display = 'none';
      el.filmstripWrap.style.display = 'none';
      el.gridOverview.classList.add('active');
      renderGridOverview();
      return;
    }

    el.gridOverview.classList.remove('active');
    el.stageWrapper.style.display = 'flex';
    el.filmstripWrap.style.display = 'block';

    const slide = state.filtered[state.index];
    const chapter = Number(slide.chapter.slice(2));
    if (chapter >= 1 && chapter <= 5) {
      const n = Number(slide.id.split('-')[1]);
      const models = window.netLessons.slice((chapter-1)*3,chapter*3).filter(l=>l.slide===n);
      const firstQuestion = window.netQuestionSlides[chapter-1].indexOf(n) + 1;
      const quizUrl = 'quiz.html?chapter=' + chapter + (firstQuestion ? '&slide='+n : '');
      const pdf = '../MMT-Chuong'+chapter+'-'+(chapter<4?'v':'V')+'2.pdf';
      links.innerHTML = models.map(model=>'<a href="index.html#'+model.slug+'">'+
        (models.length===1?'Xem mô phỏng':escapeHtml(model.name))+'</a>').join('') +
        '<a target="_blank" rel="noopener" href="'+pdf+'">PDF chương '+chapter+' ↗</a>' +
        '<a href="'+quizUrl+'">'+(firstQuestion?'Luyện chủ đề này':'Quiz chương '+chapter)+'</a>';
    } else {
      links.innerHTML = '<a href="index.html">Xem mô phỏng</a><a href="quiz.html">Làm quiz</a>';
    }
    el.stageScaleBox.innerHTML = buildSlideFrameHtml(slide);
    if (state.mode === 'start') window.NetReader.bind(el.stageScaleBox,slide);
    else bindQuickStudyEvents();
    updateStageScale();

    // Update counter & progress bar
    const currentNum = state.index + 1;
    const pct = Math.round((currentNum / total) * 100);
    el.slideCounter.textContent = currentNum + ' / ' + total;
    el.stageChapterLabel.textContent =
      (slide.chapterLabel || CHAPTER_NAMES[slide.chapter] || '') + ' · ' + slide.id;
    el.stageProgressPct.textContent = pct + '%';
    el.stageProgressFill.style.width = pct + '%';

    // Update button disabled states
    const atStart = state.index <= 0;
    const atEnd = state.index >= total - 1;
    el.btnPrev.disabled = atStart;
    el.stagePrev.disabled = atStart;
    el.btnNext.disabled = atEnd;
    el.stageNext.disabled = atEnd;
    const actions = document.getElementById('lesson-actions');
    const detailMode = state.mode === 'start' ? 'full' : 'start';
    const next = state.filtered[state.index + 1];
    const nextChapter = !next && !state.query && state.chapter !== 'all' && ALL_SLIDES[ALL_SLIDES.indexOf(slide)+1];
    const following = next || nextChapter;
    actions.innerHTML = '<button type="button" class="deck-btn" data-change-mode="' + detailMode + '">' +
      (detailMode === 'full' ? 'Xem slide đầy đủ' : 'Đọc bản nhập môn') + '</button>' +
      (following ? '<button class="read-follow" type="button"><span>' +
        (nextChapter ? 'Sang chương tiếp theo' : 'Bài tiếp theo') + '</span>' +
        escapeHtml(slideTitle(following))+' <b aria-hidden="true">→</b></button>' :
        '<a class="deck-btn deck-btn-primary" href="' + (chapter ? 'quiz.html?chapter='+chapter : 'quiz.html') + '">Làm quiz →</a>');
    actions.querySelector('[data-change-mode]').onclick = () => {
      document.querySelector('button[data-read="'+detailMode+'"]').click();
    };
    if (following) actions.querySelector('.read-follow').onclick = () => {
      if (next) stepSlide(1);
      else {
        document.querySelector('[data-chapter="'+nextChapter.chapter+'"]').click();
        revealSlideStart();
      }
    };

    // Update URL hash without scrolling
    if (slide.id && (window.location.hash !== '#' + slide.id || requestedMode() !== state.mode)) {
      try {
        const url = new URL(location.href);
        if (state.mode === 'start') url.searchParams.delete('mode');
        else url.searchParams.set('mode', state.mode);
        url.hash = slide.id;
        history.replaceState(null, '', url);
      } catch (e) {
        // Ignore on restricted file:// environments
      }
    }

    // Highlight active filmstrip card
    highlightFilmstripCard();
  }

  // Render bottom scrollable filmstrip
  function renderFilmstrip() {
    if (!el.filmstrip) return;
    if (state.filtered.length === 0) {
      el.filmstrip.innerHTML = '';
      return;
    }

    const html = state.filtered
      .map(function (slide, idx) {
        const activeClass = idx === state.index ? ' active' : '';
        return (
          '<button class="film-card' + activeClass + '" data-idx="' + idx + '" title="' + escapeHtml(slide.id + ' – ' + slideTitle(slide)) + '">' +
            '<div class="film-card-top">' +
              '<span class="film-id">' + escapeHtml(slide.id) + '</span>' +
              '<span class="film-idx">#' + (idx + 1) + '</span>' +
            '</div>' +
            '<div class="film-title">' + escapeHtml(slideTitle(slide)) + '</div>' +
          '</button>'
        );
      })
      .join('');

    el.filmstrip.innerHTML = html;
    highlightFilmstripCard();
  }

  function highlightFilmstripCard() {
    if (!el.filmstrip) return;
    const cards = el.filmstrip.querySelectorAll('.film-card');
    cards.forEach(function (card, idx) {
      const isActive = idx === state.index;
      card.classList.toggle('active', isActive);
      if (isActive && !state.gridMode) {
        const strip = el.filmstrip;
        strip.scrollLeft += card.getBoundingClientRect().left - strip.getBoundingClientRect().left - (strip.clientWidth-card.offsetWidth)/2;
      }
    });
  }

  // Render Grid Overview thumbnails
  function renderGridOverview() {
    if (!el.gridOverview) return;
    const html = state.filtered
      .map(function (slide, idx) {
        const activeClass = idx === state.index ? ' active' : '';
        return (
          '<div class="grid-thumb-card' + activeClass + '" data-idx="' + idx + '" tabindex="0" role="button" aria-label="Mở slide ' + escapeHtml(slide.id) + '">' +
            '<div class="grid-thumb-preview">' +
              '<div class="grid-thumb-scale" inert>' + buildSlideFrameHtml(slide, true) + '</div>' +
            '</div>' +
            '<div class="grid-thumb-meta">' +
              '<span class="grid-thumb-title" title="' + escapeHtml(slideTitle(slide)) + '">' + escapeHtml(slideTitle(slide)) + '</span>' +
              '<span class="grid-thumb-badge">' + escapeHtml(slide.id) + '</span>' +
            '</div>' +
          '</div>'
        );
      })
      .join('');

    el.gridOverview.innerHTML = html;
    requestAnimationFrame(updateGridThumbScales);
  }

  function renderAll() {
    renderFilmstrip();
    renderStage();
  }

  function syncStudyModeButton() {
    document.body.dataset.read = state.mode;
    document.querySelectorAll('button[data-read]').forEach(btn=>{
      const active = btn.dataset.read === state.mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed',String(active));
    });
  }

  function bindQuickStudyEvents() {
    const answerButton = el.stageScaleBox.querySelector('.quick-answer-toggle');
    const answer = el.stageScaleBox.querySelector('.quick-answer');
    if (answerButton && answer) {
      answerButton.addEventListener('click', function () {
        const reveal = answer.hidden;
        answer.hidden = !reveal;
        answerButton.textContent = reveal ? 'Ẩn gợi ý trả lời' : 'Hiện gợi ý trả lời';
        answerButton.setAttribute('aria-expanded', String(reveal));
      });
    }

    const detailButton = el.stageScaleBox.querySelector('.quick-detail-toggle');
    if (detailButton) {
      detailButton.addEventListener('click', function () {
        state.mode = 'full';
        renderAll();
        revealSlideStart();
      });
    }
  }

  // Navigation helpers
  function goToSlide(idx) {
    if (state.filtered.length === 0) return;
    const clamped = Math.max(0, Math.min(state.filtered.length - 1, idx));
    if (state.index === clamped) return;
    state.index = clamped;
    renderStage();
    revealSlideStart();
  }

  function revealSlideStart() {
    if (state.presentationMode || state.gridMode) return;
    const toolbarBottom = document.getElementById('netnav').getBoundingClientRect().bottom;
    if (el.stageWrapper.getBoundingClientRect().top < toolbarBottom) {
      el.stageWrapper.scrollIntoView({block:'start', behavior:'instant'});
    }
  }

  function stepSlide(delta) {
    goToSlide(state.index + delta);
  }

  function jumpToSlideId(slideId) {
    if (!slideId) return false;
    const targetId = slideId.replace(/^#/, '').trim().toUpperCase();
    if (!targetId) return false;

    let idx = state.filtered.findIndex(function (s) {
      return String(s.id || '').toUpperCase() === targetId;
    });

    if (idx === -1) {
      // Reset filters if the slide exists in ALL_SLIDES
      const existsInAll = ALL_SLIDES.some(function (s) {
        return String(s.id || '').toUpperCase() === targetId;
      });
      if (!existsInAll) return false;
      state.chapter = 'all';
      state.query = '';
      if (el.search) el.search.value = '';
      updateActiveChapterPill();
      applyFilters(targetId);
      idx = state.filtered.findIndex(function (s) {
        return String(s.id || '').toUpperCase() === targetId;
      });
    }

    if (idx >= 0) {
      state.index = idx;
      if (state.gridMode) toggleGridMode(false);
      else renderStage();
      return true;
    }
    return false;
  }

  function updateActiveChapterPill() {
    if (!el.chapterPills) return;
    const pills = el.chapterPills.querySelectorAll('.ch-pill');
    pills.forEach(function (pill) {
      pill.classList.toggle('active', pill.getAttribute('data-chapter') === state.chapter);
    });
  }

  // Toggle Grid Overview mode
  function toggleGridMode(force) {
    const next = typeof force === 'boolean' ? force : !state.gridMode;
    state.gridMode = next;
    el.btnGrid.classList.toggle('active', state.gridMode);
    el.btnGrid.setAttribute('aria-pressed', String(state.gridMode));
    if (state.gridMode && state.presentationMode) {
      togglePresentationMode(false);
    }
    renderStage();
  }

  // Toggle Fullscreen Presentation mode
  function togglePresentationMode(force) {
    const next = typeof force === 'boolean' ? force : !state.presentationMode;
    state.presentationMode = next;
    if (state.presentationMode && state.gridMode) {
      state.gridMode = false;
      el.btnGrid.classList.remove('active');
      el.btnGrid.setAttribute('aria-pressed', 'false');
    }
    document.body.classList.toggle('presentation-mode', state.presentationMode);
    el.btnFullscreen.classList.toggle('active', state.presentationMode);

    if (state.presentationMode) {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(function () {});
      }
    } else {
      if (document.exitFullscreen && document.fullscreenElement) {
        document.exitFullscreen().catch(function () {});
      }
    }

    renderStage();
    requestAnimationFrame(updateStageScale);
  }

  // Populate print container with all currently filtered slides
  function populatePrintDeck() {
    if (!el.printDeck) return;
    const slidesToPrint = state.filtered.length > 0 ? state.filtered : ALL_SLIDES;
    el.printDeck.innerHTML = slidesToPrint
      .map(function (slide, i) {
        const page = buildSlideFrameHtml(slide, true).replace('<small class="eg-page-no"></small>',
          '<small class="eg-page-no">NetLab · '+(i+1)+' / '+slidesToPrint.length+'</small>');
        return '<div class="print-page">' + page + '</div>';
      })
      .join('');
  }

  function clearPrintDeck() {
    if (el.printDeck) el.printDeck.innerHTML = '';
  }

  function handlePrint() {
    populatePrintDeck();
    setTimeout(function () {
      window.print();
    }, 60);
  }

  // Bind Event Listeners
  function bindEvents() {
    // Chapter pills
    if (el.chapterPills) {
      el.chapterPills.addEventListener('click', function (e) {
        const pill = e.target.closest('.ch-pill');
        if (!pill) return;
        const ch = pill.getAttribute('data-chapter');
        if (!ch || ch === state.chapter) return;
        state.chapter = ch;
        state.index = 0;
        updateActiveChapterPill();
        applyFilters();
      });
    }

    // Live search
    if (el.search) {
      el.search.addEventListener('input', function () {
        state.query = el.search.value;
        state.index = 0;
        applyFilters();
      });
    }

    // Reset filter button
    if (el.btnResetFilter) {
      el.btnResetFilter.addEventListener('click', function () {
        state.chapter = 'all';
        state.query = '';
        if (el.search) el.search.value = '';
        updateActiveChapterPill();
        applyFilters();
      });
    }

    // Prev / Next buttons
    el.btnPrev.addEventListener('click', function () { stepSlide(-1); });
    el.btnNext.addEventListener('click', function () { stepSlide(1); });
    el.stagePrev.addEventListener('click', function () { stepSlide(-1); });
    el.stageNext.addEventListener('click', function () { stepSlide(1); });

    // Mode buttons
    el.btnGrid.addEventListener('click', function () { toggleGridMode(); });
    el.btnFullscreen.addEventListener('click', function () { togglePresentationMode(); });
    el.btnPrint.addEventListener('click', handlePrint);
    function chooseMode(mode) {
      state.mode = mode;
      renderAll();
      revealSlideStart();
    }
    document.querySelectorAll('button[data-read]').forEach(btn=>{
      btn.addEventListener('click', () => chooseMode(btn.dataset.read));
    });

    // Filmstrip click
    el.filmstrip.addEventListener('click', function (e) {
      const card = e.target.closest('.film-card');
      if (!card) return;
      const idx = Number(card.getAttribute('data-idx'));
      if (!Number.isNaN(idx)) goToSlide(idx);
    });

    // Grid thumbnail click / Enter
    el.gridOverview.addEventListener('click', function (e) {
      const card = e.target.closest('.grid-thumb-card');
      if (!card) return;
      const idx = Number(card.getAttribute('data-idx'));
      if (!Number.isNaN(idx)) {
        state.index = idx;
        toggleGridMode(false);
        revealSlideStart();
      }
    });

    el.gridOverview.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('.grid-thumb-card');
      if (!card) return;
      e.preventDefault();
      const idx = Number(card.getAttribute('data-idx'));
      if (!Number.isNaN(idx)) {
        state.index = idx;
        toggleGridMode(false);
        revealSlideStart();
      }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      const tag = (e.target && e.target.tagName) || '';
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === 'Escape') {
        if (isTyping) {
          e.target.blur();
          return;
        }
        if (state.gridMode) {
          toggleGridMode(false);
          return;
        }
        if (state.presentationMode) {
          togglePresentationMode(false);
          return;
        }
        return;
      }

      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        if (!state.gridMode) stepSlide(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        if (!state.gridMode) stepSlide(-1);
      } else if (e.key === ' ') {
        if (tag !== 'BUTTON' && tag !== 'A' && !state.gridMode) {
          e.preventDefault();
          stepSlide(1);
        }
      } else if (e.key === 'Home') {
        if (!state.gridMode) {
          e.preventDefault();
          goToSlide(0);
        }
      } else if (e.key === 'End') {
        if (!state.gridMode) {
          e.preventDefault();
          goToSlide(state.filtered.length - 1);
        }
      } else if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        toggleGridMode();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        togglePresentationMode();
      }
    });

    // Sync state if user exits native browser fullscreen via Esc
    document.addEventListener('fullscreenchange', function () {
      if (!document.fullscreenElement && state.presentationMode) {
        state.presentationMode = false;
        document.body.classList.remove('presentation-mode');
        el.btnFullscreen.classList.remove('active');
        requestAnimationFrame(updateStageScale);
      }
    });

    // URL hash navigation
    window.addEventListener('hashchange', function () {
      if (window.location.hash) {
        jumpToSlideId(window.location.hash);
      }
    });

    // Print lifecycle
    window.addEventListener('beforeprint', populatePrintDeck);
    window.addEventListener('afterprint', clearPrintDeck);

    // Responsive scaling observer
    if (typeof ResizeObserver !== 'undefined' && el.stageViewport) {
      const ro = new ResizeObserver(function () {
        updateStageScale();
        updateGridThumbScales();
      });
      ro.observe(el.stageViewport);
      ro.observe(document.body);
    }
    window.addEventListener('resize', function () {
      updateStageScale();
      updateGridThumbScales();
    });
  }

  // Initialize App
  function init() {
    updateChapterCounts();
    bindEvents();
    const id = location.hash.slice(1).toUpperCase();
    applyFilters(id);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

