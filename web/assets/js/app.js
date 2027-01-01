(function () {
  const STORAGE_KEY = "mmt_k67_progress_v1";

  const DEFAULT_LECTURER_ACT = {
    1: "Giảng giải kiến trúc Biên – Lõi mạng, chứng minh công thức 4 thành phần độ trễ (d_proc, d_queue, d_trans, d_prop) và minh họa đóng gói OSI/TCP-IP trên Wireshark.",
    2: "Phân tích mô hình Client-Server vs P2P, cấu trúc thông điệp HTTP Request/Response, Cookie, Web Caching, truy vấn DNS phân cấp và lập trình Socket TCP/UDP.",
    3: "Xây dựng máy trạng thái hữu hạn (FSM) từ rdt1.0 đến rdt3.0, so sánh Go-Back-N & Selective Repeat, phân tích cấu trúc gói TCP/UDP, tính Checksum 16-bit và kiểm soát tắc nghẽn TCP.",
    4: "Giải thích kiến trúc Router, cấu trúc gói IPv4, hướng dẫn thuật toán chia Subnet CIDR, phân mảnh gói IP theo MTU, cấp phát DHCP, NAT và chạy từng bước thuật toán Dijkstra & Bellman-Ford.",
    5: "Hướng dẫn mã phát hiện lỗi Parity 1D/2D, phép chia đa thức Modulo-2 (CRC), phân loại giao thức đa truy cập (TDMA/FDMA, ALOHA, CSMA/CD), bản tin ARP và cơ chế Switch tự học."
  };

  const DEFAULT_STUDENT_ACT = {
    1: "Giải các bài tập tính độ trễ truyền (L/R), trễ lan truyền (d/s), trễ hàng đợi FIFO, thông lượng cổ chai và phân biệt PDU của 5 tầng mạng.",
    2: "Tính tổng thời gian tải trang Web theo RTT (Non-persistent vs Persistent HTTP), đọc gói tin HTTP/DNS thực tế trên Wireshark và viết code Socket cơ bản.",
    3: "Biểu diễn thông điệp ASCII sang nhị phân 16-bit để tính UDP Checksum, vẽ biểu đồ thời gian truyền & đánh số Sequence/ACK cho TCP và tính cửa sổ cwnd.",
    4: "Giải bài tập chia mạng con (Subnetting), lập bảng phân mảnh IPv4 (Length, ID, MF, Offset), viết bảng định tuyến từ mặt nạ mạng và lập bảng Dijkstra / Distance Vector.",
    5: "Thực hiện phép chia XOR tìm phần dư CRC <D, R>, tính hiệu suất kênh truyền đa truy cập, điền bảng địa chỉ MAC/IP khi qua Switch và Router."
  };

  const DEFAULT_PDF_BOOKMARKS = {
    1: [
      { title: "1.1 Khái niệm, Thành phần & Phân loại Mạng", page: 5, note: "Hosts, Links, Topology (Bus, Ring, Star, Mesh), LAN/MAN/WAN" },
      { title: "1.2 Cấu trúc Internet: Biên mạng & Lõi mạng", page: 12, note: "DSL, Cable, FTTH, Chuyển mạch gói vs Chuyển mạch kênh" },
      { title: "1.3 Bốn thành phần Độ trễ & Thông lượng", page: 19, note: "Công thức d_proc, d_queue, d_trans = L/R, d_prop = d/s" },
      { title: "Bài tập Chương 1: Tính Độ trễ & Hàng đợi (Slide 26-27)", page: 26, note: "5 bài tập tự luận trọng tâm về d_trans, d_prop, d_queue" },
      { title: "1.4 Kiến trúc Phân tầng OSI (7 tầng) & TCP/IP (5 tầng)", page: 55, note: "Chức năng từng tầng & Quá trình đóng gói Encapsulation" }
    ],
    2: [
      { title: "2.1 Nguyên lý Ứng dụng Mạng & Socket", page: 4, note: "Kiến trúc Client-Server, P2P, Tiến trình & Địa chỉ Port" },
      { title: "2.2 Web và Giao thức HTTP (Non-persistent vs Persistent)", page: 16, note: "Cấu trúc bản tin HTTP Request/Response, tính số RTT" },
      { title: "Cookie, Web Caching (Proxy) & Conditional GET", page: 31, note: "Cơ chế định danh phiên và giảm độ trễ tải trang" },
      { title: "2.3 Dịch vụ Thư điện tử (SMTP, POP3, IMAP)", page: 38, note: "So sánh đẩy thư (SMTP) và kéo thư (POP3/IMAP)" },
      { title: "2.4 Hệ thống Tên miền DNS (Root, TLD, Authoritative)", page: 47, note: "Truy vấn đệ quy vs tương tác, bản ghi A, NS, CNAME, MX" },
      { title: "Bài tập Chương 2: Phân tích HTTP & Wireshark (Slide 60-61)", page: 60, note: "16 câu hỏi thực chiến phân tích gói tin HTTP GET/OK" }
    ],
    3: [
      { title: "3.1 Dịch vụ Tầng Giao vận & Dồn kênh / Phân kênh", page: 4, note: "Multiplexing & Demultiplexing dựa trên bộ 2-tuple / 4-tuple" },
      { title: "3.2 Giao thức UDP & Thuật toán Tính Checksum 16-bit", page: 13, note: "Cấu trúc 8-byte Header UDP & Phép cộng bù 1 có nhớ quay vòng" },
      { title: "Bài tập UDP & Biểu diễn gói tin từ chuỗi ASCII (Slide 21-23)", page: 21, note: "6 bài tập đóng gói UDP và tính Checksum từ thông điệp ASCII" },
      { title: "3.3 Truyền dữ liệu tin cậy (rdt1.0 -> rdt3.0, GBN, SR)", page: 24, note: "FSM, Stop-and-Wait, Go-Back-N và Selective Repeat" },
      { title: "3.4 Giao thức TCP: Cấu trúc Segment, RTT, Seq & ACK", page: 42, note: "Bắt tay 3 bước, đánh số thứ tự theo Byte và Flow Control" },
      { title: "3.5 Kiểm soát Tắc nghẽn TCP & Bài tập Tổng hợp (Slide 67)", page: 67, note: "Slow Start, AIMD, TCP Reno/Tahoe và bài tập tính Seq/ACK" }
    ],
    4: [
      { title: "4.1 Tổng quan Tầng Mạng & Kiến trúc Router", page: 4, note: "Forwarding vs Routing, Mặt phẳng dữ liệu & điều khiển" },
      { title: "Bài tập Bảng chuyển tiếp & Longest Prefix Match (Slide 14, 20-21)", page: 14, note: "So khớp tiền tố dài nhất (LPM) và cơ chế Switching" },
      { title: "4.2 Địa chỉ IPv4, Chia mạng con (Subnetting) & Bài tập (Slide 28-35)", page: 28, note: "Các lớp địa chỉ A/B/C, CIDR và bài tập chia mạng con" },
      { title: "Cấu trúc Gói tin IPv4 & Bài tập Phân mảnh MTU (Slide 48, 56)", page: 48, note: "Tính Length, ID, cờ MF và Fragment Offset (chia cho 8)" },
      { title: "4.3 Giao thức DHCP, NAT & ICMP (Slide 70-74)", page: 70, note: "4 bước DHCP DORA, bảng dịch địa chỉ NAT và bài tập định tuyến" },
      { title: "4.4 Thuật toán Định tuyến Dijkstra & Bellman-Ford (Slide 83-84)", page: 83, note: "Bài tập lập bảng từng bước Link-State (Dijkstra) & Distance Vector" }
    ],
    5: [
      { title: "5.1 Dịch vụ Tầng Liên kết & Các kỹ thuật Phát hiện lỗi", page: 4, note: "Vị trí cài đặt tại card mạng NIC, Parity 1 chiều & 2 chiều" },
      { title: "Mã kiểm tra dư vòng CRC & Bài tập chia XOR (Slide 17-20)", page: 17, note: "Đa thức sinh G, phép chia Modulo-2 tìm R và 6 bài tập CRC" },
      { title: "5.2 Giao thức Đa truy cập: Chia kênh, ALOHA, CSMA/CD (Slide 39-44)", page: 39, note: "TDMA/FDMA, Slotted ALOHA, CSMA/CD, CSMA/CA và bài tập" },
      { title: "5.3 Địa chỉ MAC, Giao thức ARP & Khung tin Ethernet (Slide 52-60)", page: 52, note: "Quá trình phân giải IP -> MAC qua ARP và chuyển mạch Switch" }
    ]
  };

  const DIAGRAM_DEFAULT_PAGE = {
    ch1_architecture: 12,
    ch1_delay: 20,
    ch1_layers: 58,
    ch2_arch_socket: 7,
    ch2_http: 18,
    ch2_dns_email: 49,
    ch3_mux_udp: 15,
    ch3_rdt_pipeline: 35,
    ch3_tcp_congestion: 58,
    ch4_router_ipv4: 45,
    ch4_dhcp_frag: 53,
    ch4_routing_algo: 77,
    ch5_crc_parity: 14,
    ch5_mac_access: 26,
    ch5_arp_switch: 50
  };

  function loadState() {
    const defaults = {
      completedChapters: {},
      checkedRubrics: {},
      viewedFragments: {},
      checkedCriteria: {},
      quizScores: {},
      lastChapter: 1,
      readingSize: 16.5
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Object.assign({}, defaults, parsed, {
          completedChapters: parsed.completedChapters || {},
          checkedRubrics: parsed.checkedRubrics || {},
          viewedFragments: parsed.viewedFragments || {},
          checkedCriteria: parsed.checkedCriteria || {},
          quizScores: parsed.quizScores || {},
          lastChapter: Number(parsed.lastChapter) || 1,
          readingSize: Number(parsed.readingSize) || 16.5
        });
      }
    } catch (e) {}
    return defaults;
  }

  let state = loadState();
  let currentView = "home"; // home | ebook | chapter | syllabus | slides | lab
  let currentChapterId = state.lastChapter || 1;
  let activeLabTab = 1;

  // Chapter Inline PDF Drawer state
  let chapterPdfOpen = false;
  let chapterPdfPage = 1;

  // Syllabus view state
  let syllabusFilterChapter = "all"; // 'all' | 1..5
  let syllabusSearchQuery = "";
  let collapsedFragments = {}; // fragId -> boolean

  // Slides & PDF view state
  let slidesMode = "svg"; // 'svg' | 'pdf'
  let slidesChapterFilter = "all"; // 'all' | 1..5
  let activePdfChapter = 1;
  let activePdfPage = 1;

  // Lightbox state
  let currentLightboxKey = null;
  let currentLightboxZoom = 1;

  function applyReadingSize() {
    const sz = Math.min(22, Math.max(14, Number(state.readingSize) || 16.5));
    state.readingSize = sz;
    document.documentElement.style.setProperty("--reading-size", `${sz}px`);
  }
  applyReadingSize();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    updateGlobalProgressUI();
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }

  function removeDiacritics(str) {
    return (str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase();
  }

  // Reliable KaTeX Math Renderer with retry if defer scripts are still loading
  function triggerMathRender(targetEl, attempt) {
    const el = targetEl || document.getElementById("app-main");
    if (!el) return;
    const tries = attempt || 0;
    if (typeof window.renderMathInElement === "function") {
      try {
        window.renderMathInElement(el, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false }
          ],
          throwOnError: false
        });
      } catch (e) {}
    } else if (tries < 15) {
      setTimeout(() => triggerMathRender(el, tries + 1), 80);
    }
  }

  // Build or normalize syllabus fragments for a chapter (uses ch.syllabusItems with automatic fallback)
  function getChapterSyllabusItems(ch) {
    if (Array.isArray(ch.syllabusItems) && ch.syllabusItems.length > 0) {
      return ch.syllabusItems.map((item, idx) => {
        const code = item.code || item.num || item.id || `${ch.id}.${idx + 1}`;
        const id = item.id || code;
        const secNum =
          item.secNum ||
          (ch.theory[idx] ? ch.theory[idx].num : ch.theory[0]?.num || code);
        const criteria =
          Array.isArray(item.criteria) && item.criteria.length > 0
            ? item.criteria
            : [ch.rubric[idx] || ch.outcomes[idx] || `Nắm vững nội dung mục ${code}`];
        return {
          id,
          code,
          title: item.title || `Chuyên đề ${code}`,
          secNum,
          criteria
        };
      });
    }

    // Automatic fallback built from ch.theory + ch.rubric + ch.outcomes
    return ch.theory.map((sec, idx) => {
      const code = sec.num || `${ch.id}.${idx + 1}`;
      const critList = [];
      if (ch.rubric[idx]) critList.push(ch.rubric[idx]);
      if (ch.outcomes[idx] && ch.outcomes[idx] !== ch.rubric[idx]) {
        critList.push(ch.outcomes[idx]);
      }
      if (ch.exercises[idx]) {
        critList.push(
          `Giải và trình bày được: ${ch.exercises[idx].title} (${ch.exercises[idx].badge})`
        );
      }
      if (critList.length === 0) {
        critList.push(`Hiểu và vận dụng được kiến thức mục ${code}: ${sec.title}`);
      }
      return {
        id: code,
        code,
        title: sec.title,
        secNum: code,
        criteria: critList
      };
    });
  }

  function getChapterBookmarks(ch) {
    if (Array.isArray(ch.pdfBookmarks) && ch.pdfBookmarks.length > 0) {
      return ch.pdfBookmarks;
    }
    return DEFAULT_PDF_BOOKMARKS[ch.id] || [
      { title: `Trang bìa & Mục lục ${ch.shortTitle}`, page: 1, note: "Slide mở đầu chương" }
    ];
  }

  function getAllDiagramsList() {
    const list = [];
    window.MMT_DATA.chapters.forEach((ch) => {
      const keys = Array.isArray(ch.diagrams) ? ch.diagrams : [];
      keys.forEach((dKey) => {
        const d = window.MMT_DIAGRAMS[dKey];
        if (d) {
          list.push({
            key: dKey,
            chapterId: d.chapterId || ch.id,
            pdfPage: d.pdfPage || DIAGRAM_DEFAULT_PAGE[dKey] || 1,
            title: d.title,
            caption: d.caption,
            svg: d.svg
          });
        }
      });
    });
    return list;
  }

  function getSyllabusProgressStats() {
    let totalFragments = 0;
    let viewedFragmentsCount = 0;
    let totalCriteria = 0;
    let checkedCriteriaCount = 0;

    window.MMT_DATA.chapters.forEach((ch) => {
      const items = getChapterSyllabusItems(ch);
      items.forEach((item) => {
        totalFragments++;
        if (state.viewedFragments[item.id]) viewedFragmentsCount++;
        item.criteria.forEach((_, cIdx) => {
          totalCriteria++;
          if (state.checkedCriteria[`${item.id}-${cIdx}`]) {
            checkedCriteriaCount++;
          }
        });
      });
    });

    const fragRatio = totalFragments > 0 ? viewedFragmentsCount / totalFragments : 0;
    const critRatio = totalCriteria > 0 ? checkedCriteriaCount / totalCriteria : 0;
    const pct = Math.round(((fragRatio + critRatio) / 2) * 100);

    return {
      totalFragments,
      viewedFragmentsCount,
      totalCriteria,
      checkedCriteriaCount,
      pct
    };
  }

  function getProgressStats() {
    const totalChapters = window.MMT_DATA.chapters.length;
    const doneChapters = Object.keys(state.completedChapters).filter(
      (k) => state.completedChapters[k]
    ).length;

    let totalRubrics = 0;
    let doneRubrics = 0;
    window.MMT_DATA.chapters.forEach((ch) => {
      ch.rubric.forEach((_, idx) => {
        totalRubrics++;
        if (state.checkedRubrics[`${ch.id}-${idx}`]) doneRubrics++;
      });
    });

    const syl = getSyllabusProgressStats();
    const effectiveDoneRubrics = Math.max(doneRubrics, syl.checkedCriteriaCount);
    const effectiveTotalRubrics = Math.max(totalRubrics, syl.totalCriteria);

    const pct = Math.round(
      ((doneChapters * 2 +
        (syl.viewedFragmentsCount / Math.max(1, syl.totalFragments)) * 1.5 +
        (effectiveDoneRubrics / Math.max(1, effectiveTotalRubrics)) * 1.5) /
        (totalChapters * 2 + 3)) *
        100
    );
    return {
      totalChapters,
      doneChapters,
      totalRubrics,
      doneRubrics,
      pct: Math.min(100, pct),
      syl
    };
  }

  function updateGlobalProgressUI() {
    const stats = getProgressStats();
    const badge = document.getElementById("topbar-progress-pct");
    if (badge) badge.textContent = `${stats.pct}%`;
  }

  // Smoothly scroll to a section ID inside the current page without changing URL hash
  window.scrollToSection = function (sectionId) {
    const target = document.getElementById(sectionId);
    if (!target) return;
    const topbarHeight = 78;
    const rect = target.getBoundingClientRect();
    const offsetTop = rect.top + window.pageYOffset - topbarHeight;
    window.scrollTo({ top: Math.max(0, offsetTop), behavior: "smooth" });
    target.classList.remove("sec-highlight");
    void target.offsetWidth;
    target.classList.add("sec-highlight");
  };

  // Navigate to a specific chapter and scroll directly to a section (e.g. '1.1' or 'sec-exercises')
  window.openChapterSection = function (chId, secNumOrId) {
    navigateTo("chapter", Number(chId), true);
    setTimeout(() => {
      const targetId =
        document.getElementById(`theory-sec-${secNumOrId}`)
          ? `theory-sec-${secNumOrId}`
          : document.getElementById(secNumOrId)
          ? secNumOrId
          : "sec-theory";
      window.scrollToSection(targetId);
    }, 60);
  };

  // ==================== NAVIGATION ====================
  window.navigateTo = function (view, chapterId, skipScrollTop) {
    currentView = view;
    if (chapterId) {
      currentChapterId = Number(chapterId);
      state.lastChapter = currentChapterId;
      chapterPdfOpen = false;
      chapterPdfPage = 1;
      saveState();
    }

    document.querySelectorAll(".nav-pill[data-view]").forEach((btn) => {
      const btnView = btn.getAttribute("data-view");
      const isMatch =
        btnView === view || (view === "chapter" && btnView === "ebook");
      btn.classList.toggle("active", isMatch);
    });

    const hero = document.getElementById("hero-section");
    if (hero) hero.style.display = view === "home" ? "block" : "none";

    const main = document.getElementById("app-main");
    if (!main) return;

    if (view === "home") renderHome(main);
    else if (view === "ebook") renderEbookIndex(main);
    else if (view === "chapter") renderChapter(main, currentChapterId);
    else if (view === "syllabus") renderSyllabus(main);
    else if (view === "slides") renderSlidesGallery(main);
    else if (view === "lab") renderLabStudio(main, activeLabTab);
    else if (view === "resources") renderResources(main);

    if (!skipScrollTop) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setTimeout(() => triggerMathRender(main), 25);
  };

  // ==================== 1. HOME VIEW ====================
  function renderHome(container) {
    const stats = getProgressStats();
    const nextCh =
      window.MMT_DATA.chapters.find((c) => !state.completedChapters[c.id]) ||
      window.MMT_DATA.chapters[0];

    container.innerHTML = `
      <!-- Study Dashboard -->
      <div class="dashboard-card" id="study-dashboard">
        <div>
          <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;margin-bottom:0.35rem;">
            <span class="badge badge-indigo">📊 BẢNG ĐIỀU KHIỂN HỌC TẬP</span>
            <span class="badge badge-ok">Hoàn thành: ${stats.doneChapters}/${stats.totalChapters} chương</span>
            <span class="badge badge-teal">Đề cương đã xem: ${stats.syl.viewedFragmentsCount}/${stats.syl.totalFragments} mảnh</span>
          </div>
          <h2 style="font-size:1.25rem;font-weight:800;margin-bottom:0.2rem;">
            Tiến độ toàn khóa: <span style="color:var(--accent)">${stats.pct}%</span>
          </h2>
          <div class="progress-track">
            <div class="progress-fill" style="width:${stats.pct}%"></div>
          </div>
          <p style="font-size:0.86rem;color:var(--muted);">
            Gợi ý học tập: <strong>1. Đọc nội dung chương</strong> &rarr; <strong>2. Xem slide và sơ đồ</strong> &rarr; <strong>3. Làm bài tập, thực hành</strong> &rarr; <strong>4. Tự kiểm tra bằng quiz</strong>.
          </p>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.6rem;min-width:240px;">
          <button class="btn btn-primary" onclick="navigateTo('chapter', ${nextCh.id})">
            ▶ Học tiếp: Chương ${nextCh.id} &rarr;
          </button>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('ebook')">
            📖 Mở Mục lục Ebook 5 Chương
          </button>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('syllabus')">
            📋 Xem Đề cương &amp; Rubric tự kiểm
          </button>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('resources')">
            🔗 Mở nguồn học liệu
          </button>
          <button class="btn btn-outline btn-sm" onclick="resetAllProgress()" style="color:var(--err);border-color:var(--err-line);">
            ↺ Đặt lại tiến độ học tập
          </button>
        </div>
      </div>

      <!-- Search & Filter Bar -->
      <div class="section-title">Lộ trình 5 Chương chuẩn Đề cương Mạng Máy Tính</div>
      <div class="search-bar-wrap">
        <div class="search-input-box">
          <span class="search-icon">🔍</span>
          <input type="text" id="home-search-input" placeholder="Tìm nhanh chương, giao thức (HTTP, DNS, TCP, UDP, Subnet, Dijkstra, CRC, ARP)... (Nhấn phím /)" oninput="filterHomeChapters(this.value)" />
        </div>
        <span class="badge badge-indigo" id="chapter-count-badge">Hiển thị 5/5 chương</span>
      </div>

      <!-- 5 Chapter Cards Grid -->
      <div class="cards-grid" id="home-chapters-grid">
        ${window.MMT_DATA.chapters.map((ch) => renderChapterCardHTML(ch)).join("")}
      </div>

      <!-- Chapter PDF Materials -->
      <div class="section-title" style="margin-top:3rem;">PDF bài giảng theo chương</div>
      <div class="cards-grid">
        ${window.MMT_DATA.chapters
          .map(
            (ch) => `
          <div class="card" style="padding:1.25rem 1.4rem;">
            <div>
              <div class="card-tag-row">
                <span class="badge badge-indigo">PDF bài giảng · Chương ${ch.id}</span>
                <span class="badge badge-teal">${ch.clo}</span>
              </div>
              <h3 style="font-size:1.05rem;padding-right:0;">${ch.title}</h3>
              <p class="desc" style="font-size:0.84rem;margin-bottom:0.9rem;">Tài liệu gốc: <code>${ch.pdfFile.replace("../", "")}</code> (ThS. Nguyễn Thị Phương Thảo - ĐH Thủy Lợi)</p>
            </div>
            <div class="card-footer">
              <button class="btn btn-outline btn-sm" onclick="openPdfViewerAt(${ch.id}, 1)">📄 Đọc PDF ngay trên web</button>
              <a href="${ch.pdfFile}" target="_blank" class="btn btn-outline btn-sm">Mở tab mới &nearr;</a>
              <button class="btn btn-primary btn-sm" onclick="navigateTo('chapter', ${ch.id})">Học Ch.${ch.id} &rarr;</button>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
  }

  // ==================== COURSE MATERIALS & REFERENCES ====================
  function renderResources(container) {
    const officialResources = [
      {
        tag: "NetAcad · Cisco",
        title: "How Routers Work",
        description: "Bài học về cách bộ định tuyến hoạt động trong mạng.",
        url: "https://www.netacad.com/courses/networking-basics/how-routers-work?courseLang=en-US",
        label: "Mở bài học"
      },
      {
        tag: "Cisco · CCST Networking",
        title: "Networking Training",
        description: "Khóa học nền tảng về thiết bị mạng, giao thức, kết nối và xử lý sự cố.",
        url: "https://www.cisco.com/site/us/en/learn/training-certifications/training/courses/ccst-networking.html",
        label: "Xem khóa học"
      },
      {
        tag: "University of Edinburgh",
        title: "Computer Communications and Networks",
        description: "Tài liệu mở nhập môn về truyền thông máy tính và mạng.",
        url: "https://opencourse.inf.ed.ac.uk/comn",
        label: "Mở học liệu"
      }
    ];

    const pdfCards = window.MMT_DATA.chapters.map((ch) => `
      <div class="card">
        <div>
          <span class="badge badge-indigo">PDF · Chương ${ch.id}</span>
          <h3>${ch.title}</h3>
          <p class="desc">${ch.duration} · PDF bài giảng của chương.</p>
        </div>
        <div class="card-footer">
          <a class="btn btn-primary btn-sm" href="${ch.pdfFile}" target="_blank" rel="noopener">Mở PDF &nearr;</a>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('chapter', ${ch.id})">Học chương &rarr;</button>
        </div>
      </div>
    `).join("");

    container.innerHTML = `
      <div class="section-title">Nguồn học liệu tham khảo</div>
      <p class="desc" style="margin-bottom:1.25rem;">Các liên kết bên ngoài do bạn cung cấp, mở trong tab mới.</p>
      <div class="cards-grid">
        ${officialResources.map((item) => `
          <div class="card">
            <div>
              <span class="badge badge-teal">${item.tag}</span>
              <h3>${item.title}</h3>
              <p class="desc">${item.description}</p>
            </div>
            <div class="card-footer">
              <a class="btn btn-primary btn-sm" href="${item.url}" target="_blank" rel="noopener noreferrer">${item.label} &nearr;</a>
            </div>
          </div>
        `).join("")}
      </div>

      <div class="section-title" style="margin-top:2.5rem;">Tài liệu môn học</div>
      <p class="desc" style="margin-bottom:1.25rem;">PDF bài giảng được lưu trong thư mục tài liệu của dự án.</p>
      <div class="cards-grid">
        ${pdfCards}
        <div class="card">
          <div>
            <span class="badge badge-warn">PDF tổng hợp</span>
            <h3>Tài liệu mạng máy tính tổng hợp</h3>
            <p class="desc">Bản PDF tổng hợp tài liệu môn học.</p>
          </div>
          <div class="card-footer">
            <a class="btn btn-primary btn-sm" href="../mmt-tong-hop-tong-hop.pdf" target="_blank" rel="noopener">Mở PDF &nearr;</a>
          </div>
        </div>
      </div>
    `;
  }

  function chapterQuizLabel(ch) {
    const score = state.quizScores[ch.id];
    if (score && typeof score === "object") return `Quiz ôn tập · ${score.score}/${score.total} đúng`;
    if (typeof score === "number") return `Quiz ebook · ${score}/${ch.quizzes.length} đúng`;
    return `Quiz ebook · ${ch.quizzes.length} câu`;
  }

  function renderChapterCardHTML(ch) {
    const isDone = !!state.completedChapters[ch.id];
    return `
      <div class="card" data-chapter-card="${ch.id}">
        <div>
          <span class="card-chip">${ch.chip}</span>
          <div class="card-tag-row">
            <span class="badge badge-indigo">${ch.duration}</span>
            <span class="badge badge-teal">${ch.exercises.length} cụm bài tập</span>
            <span class="badge badge-warn">${ch.clo}</span>
            ${isDone ? `<span class="badge badge-ok">✓ Đã hoàn thành</span>` : ""}
          </div>
          <h3>${ch.title}</h3>
          <p class="desc">${ch.summary}</p>
          <ul class="card-topics">
            ${ch.theory.map((t) => `<li><strong>${t.num}:</strong> ${t.title}</li>`).join("")}
          </ul>
        </div>
        <div class="card-footer">
          <span style="font-size:0.8rem;color:var(--muted);font-family:'JetBrains Mono',monospace;">
            ${chapterQuizLabel(ch)}
          </span>
          <div style="display:flex;gap:0.4rem;">
            <button class="btn btn-outline btn-sm" onclick="openLabForChapter(${ch.id})">🧪 Lab</button>
            <button class="btn btn-primary btn-sm" onclick="navigateTo('chapter', ${ch.id})">Học Chương ${ch.id} &rarr;</button>
          </div>
        </div>
      </div>
    `;
  }

  window.filterHomeChapters = function (query) {
    const q = removeDiacritics(query.trim());
    let visible = 0;
    window.MMT_DATA.chapters.forEach((ch) => {
      const el = document.querySelector(`[data-chapter-card="${ch.id}"]`);
      if (!el) return;
      const haystack = removeDiacritics(
        `${ch.title} ${ch.summary} ${ch.theory.map((t) => t.title + " " + t.html).join(" ")}`
      );
      const match = !q || haystack.includes(q);
      el.style.display = match ? "flex" : "none";
      if (match) visible++;
    });
    const badge = document.getElementById("chapter-count-badge");
    if (badge) badge.textContent = `Hiển thị ${visible}/5 chương`;
  };

  window.openLabForChapter = function (chId) {
    activeLabTab = Number(chId);
    navigateTo("lab");
  };

  window.openSlidesForChapter = function (chId) {
    slidesChapterFilter = Number(chId);
    activePdfChapter = Number(chId);
    activePdfPage = 1;
    navigateTo("slides");
  };

  // ==================== 2A. EBOOK 5-CHAPTER INDEX HUB (MỤC LỤC EBOOK) ====================
  function renderEbookIndex(container) {
    const lastChId = Number(state.lastChapter) || 1;
    const resumeCh =
      window.MMT_DATA.chapters.find((c) => c.id === lastChId) ||
      window.MMT_DATA.chapters[0];
    const stats = getProgressStats();

    container.innerHTML = `
      <!-- Top Breadcrumb & Quick Stats -->
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:1.25rem;">
        <div>
          <span class="badge badge-indigo">📖 GIÁO TRÌNH ĐIỆN TỬ TƯƠNG TÁC · 5 CHƯƠNG</span>
          <h1 style="font-size:1.75rem;font-weight:800;margin-top:0.35rem;">Mục lục Ebook Mạng Máy Tính (Kurose &amp; Ross · Top-Down)</h1>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button class="btn btn-outline btn-sm" onclick="navigateTo('syllabus')">📋 Đề cương &amp; Tự kiểm</button>
          <button class="btn btn-outline btn-sm" onclick="navigateTo('slides')">🖼️ Sơ đồ &amp; Slide PDF</button>
        </div>
      </div>

      <!-- Resume Learning Banner (Tiếp tục học) -->
      <div class="ebook-resume-banner">
        <div style="max-width:700px;">
          <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.65rem;">
            <span class="hero-badge accent">⏱️ TIẾP TỤC HỌC CHƯƠNG GẦN NHẤT</span>
            <span class="hero-badge">${resumeCh.duration}</span>
            <span class="hero-badge">${resumeCh.slideCount} Slides PDF</span>
            <span class="hero-badge">Tiến độ khóa học: ${stats.pct}%</span>
          </div>
          <h2 style="font-size:1.45rem;font-weight:800;margin-bottom:0.45rem;color:#fff;">
            ${resumeCh.title}
          </h2>
          <p style="color:#cbd5e1;font-size:0.94rem;margin-bottom:0;">
            ${resumeCh.summary}
          </p>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.55rem;min-width:240px;">
          <button class="btn btn-primary" onclick="navigateTo('chapter', ${resumeCh.id})">
            ▶ Tiếp tục học Chương ${resumeCh.id} &rarr;
          </button>
          <button class="btn btn-outline btn-sm" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.22);" onclick="openPdfViewerAt(${resumeCh.id}, 1)">
            📄 Mở Slide PDF gốc Chương ${resumeCh.id}
          </button>
        </div>
      </div>

      <!-- 4-Step Learning Loop Overview -->
      <div class="section-title" style="margin-top:0.5rem;">Phương pháp Học 4 Bước Khép kín trong mỗi Chương Ebook</div>
      <div class="ebook-loop-grid">
        <div class="ebook-loop-card">
          <span class="mono" style="font-size:0.75rem;font-weight:700;color:var(--accent);">BƯỚC 1 · LÝ THUYẾT &amp; CẦU NỐI</span>
          <strong style="font-size:0.98rem;color:var(--ink);">Đọc lý thuyết cô đọng</strong>
          <span style="font-size:0.84rem;color:var(--muted);">Hệ thống hóa toàn bộ định nghĩa, công thức đóng khung và liên hệ trực tiếp với tư duy OOP C++ &amp; Web Frontend.</span>
        </div>
        <div class="ebook-loop-card">
          <span class="mono" style="font-size:0.75rem;font-weight:700;color:#0891b2;">BƯỚC 2 · SƠ ĐỒ &amp; SLIDE PDF</span>
          <strong style="font-size:0.98rem;color:var(--ink);">Trực quan hóa bằng SVG &amp; PDF</strong>
          <span style="font-size:0.84rem;color:var(--muted);">Xem 15 sơ đồ kiến trúc/giao thức độ phân giải cao và đối chiếu trực tiếp với trình đọc Slide PDF gốc ngay trong trang.</span>
        </div>
        <div class="ebook-loop-card">
          <span class="mono" style="font-size:0.75rem;font-weight:700;color:var(--ok);">BƯỚC 3 · BÀI TẬP &amp; PHÒNG LAB</span>
          <strong style="font-size:0.98rem;color:var(--ink);">Giải bài tập &amp; Chạy mô phỏng</strong>
          <span style="font-size:0.84rem;color:var(--muted);">Thực hành trên máy tính mô phỏng (Delay, HTTP RTT, UDP Checksum, Subnet/MTU, CRC) và xem lời giải từng bước 19+ bài tập slide.</span>
        </div>
        <div class="ebook-loop-card">
          <span class="mono" style="font-size:0.75rem;font-weight:700;color:var(--accent-2);">BƯỚC 4 · TỰ KIỂM &amp; QUIZ</span>
          <strong style="font-size:0.98rem;color:var(--ink);">Checklist Rubric &amp; Trắc nghiệm</strong>
          <span style="font-size:0.84rem;color:var(--muted);">Tự đánh giá chuẩn đầu ra CLO qua bộ câu hỏi trắc nghiệm có giải thích chi tiết và lưu tiến độ tự động.</span>
        </div>
      </div>

      <!-- 5 Rich Ebook Chapter Cards -->
      <div class="section-title">Danh mục 5 Chương Ebook &amp; Chuyên đề Chi tiết</div>
      <div style="display:flex;flex-direction:column;gap:1.35rem;">
        ${window.MMT_DATA.chapters
          .map((ch) => {
            const isDone = !!state.completedChapters[ch.id];
            const bookmarks = getChapterBookmarks(ch);
            return `
            <div class="card" style="padding:1.65rem 1.85rem;">
              <span class="card-chip">${ch.chip}</span>
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:0.65rem;">
                <div class="card-tag-row" style="margin-bottom:0;">
                  <span class="badge badge-indigo">${ch.duration}</span>
                  <span class="badge badge-teal">${ch.slideCount} trang Slide PDF</span>
                  <span class="badge badge-indigo">${ch.exercises.length} cụm bài tập tự luận</span>
                  <span class="badge badge-warn">${ch.clo}</span>
                  ${isDone ? `<span class="badge badge-ok">✓ Đã hoàn thành</span>` : ""}
                </div>
                <span class="mono" style="font-size:0.8rem;color:var(--muted);">
                  ${chapterQuizLabel(ch)}
                </span>
              </div>

              <h3 style="font-size:1.3rem;margin-bottom:0.4rem;">${ch.title}</h3>
              <p class="desc" style="margin-bottom:1rem;">${ch.summary}</p>

              <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(300px, 1fr));gap:1.25rem;margin-bottom:1.1rem;">
                <!-- Column 1: Clickable Section Links -->
                <div>
                  <div class="mono" style="font-size:0.76rem;font-weight:700;color:var(--accent);text-transform:uppercase;margin-bottom:0.5rem;">
                    📑 CÁC MỤC LÝ THUYẾT (BẤM ĐỂ MỞ ĐẾN ĐÚNG MỤC)
                  </div>
                  <div class="ebook-sec-list" style="margin:0;">
                    ${ch.theory
                      .map(
                        (sec) => `
                      <button type="button" class="ebook-sec-link" onclick="openChapterSection(${ch.id}, '${sec.num}')">
                        <span><strong class="mono" style="color:var(--accent);">${sec.num}</strong> · ${sec.title}</span>
                        <span style="color:var(--accent);font-weight:700;">&rarr;</span>
                      </button>
                    `
                      )
                      .join("")}
                  </div>
                </div>

                <!-- Column 2: Chapter Outcomes & Quick Landmarks -->
                <div style="background:#f8fafc;border:1px solid var(--line);border-radius:var(--r-md);padding:1rem 1.15rem;">
                  <div class="mono" style="font-size:0.76rem;font-weight:700;color:var(--teal);text-transform:uppercase;margin-bottom:0.45rem;">
                    🎯 CHUẨN ĐẦU RA CỐT LÕI CHƯƠNG ${ch.id}
                  </div>
                  <ul style="margin:0 0 0.85rem 1.15rem;font-size:0.85rem;color:var(--ink-2);display:flex;flex-direction:column;gap:0.3rem;">
                    ${ch.outcomes.map((o) => `<li>${o}</li>`).join("")}
                  </ul>
                  <div style="display:flex;gap:0.4rem;flex-wrap:wrap;padding-top:0.6rem;border-top:1px dashed var(--line-2);">
                    <button type="button" class="btn btn-outline btn-sm" onclick="openChapterSection(${ch.id}, 'sec-diagrams')">
                      🖼️ ${ch.diagrams.length} Sơ đồ SVG
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="openChapterSection(${ch.id}, 'sec-exercises')">
                      ✍️ ${ch.exercises.length} Bài tập có lời giải
                    </button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="openChapterSection(${ch.id}, 'sec-quiz')">
                      🧠 ${ch.quizzes.length} Câu Quiz
                    </button>
                  </div>
                </div>
              </div>

              <div class="card-footer">
                <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                  <button type="button" class="btn btn-outline btn-sm" onclick="openPdfViewerAt(${ch.id}, 1)">
                    📄 Đọc Slide PDF (${ch.slideCount} trang)
                  </button>
                  <button type="button" class="btn btn-outline btn-sm" onclick="openLabForChapter(${ch.id})">
                    🧪 Phòng Lab Ch.${ch.id}
                  </button>
                </div>
                <button type="button" class="btn btn-primary" onclick="navigateTo('chapter', ${ch.id})">
                  📖 Đọc Chương ${ch.id} &rarr;
                </button>
              </div>
            </div>
          `;
          })
          .join("")}
      </div>
    `;
  }

  // ==================== 2B. CHAPTER EBOOK READING VIEW ====================
  window.changeReadingFontSize = function (delta) {
    if (delta === 0) {
      state.readingSize = 16.5;
    } else {
      state.readingSize = Math.min(22, Math.max(14, (Number(state.readingSize) || 16.5) + delta));
    }
    applyReadingSize();
    saveState();
    const lbl = document.getElementById("reading-size-label");
    if (lbl) lbl.textContent = `${Math.round((state.readingSize / 16.5) * 100)}%`;
  };

  window.toggleChapterInlinePdf = function (page) {
    if (page !== undefined) {
      chapterPdfOpen = true;
      chapterPdfPage = Number(page) || 1;
    } else {
      chapterPdfOpen = !chapterPdfOpen;
    }
    const drawer = document.getElementById("chapter-inline-pdf-drawer");
    if (!drawer) return;
    drawer.style.display = chapterPdfOpen ? "block" : "none";
    if (chapterPdfOpen) {
      renderChapterInlinePdfFrame(currentChapterId, chapterPdfPage);
      window.scrollToSection("chapter-inline-pdf-drawer");
    }
  };

  window.jumpChapterInlinePdfPage = function (chId, page) {
    chapterPdfOpen = true;
    chapterPdfPage = Number(page) || 1;
    const drawer = document.getElementById("chapter-inline-pdf-drawer");
    if (drawer) drawer.style.display = "block";
    renderChapterInlinePdfFrame(chId, chapterPdfPage);
  };

  function renderChapterInlinePdfFrame(chId, page) {
    const ch =
      window.MMT_DATA.chapters.find((c) => c.id === Number(chId)) ||
      window.MMT_DATA.chapters[0];
    const holder = document.getElementById("chapter-inline-pdf-frame-holder");
    if (!holder || !ch) return;
    const p = Math.max(1, Number(page) || 1);
    holder.innerHTML = "";
    void holder.offsetHeight;
    holder.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.65rem;">
        <span class="badge badge-indigo">📄 Đang hiển thị: ${ch.pdfFile.replace("../", "")} · Trang ${p} / ${ch.slideCount}</span>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" onclick="openPdfViewerAt(${ch.id}, ${p})">🖼️ Mở ở chế độ Toàn trang</button>
          <a href="${ch.pdfFile}#page=${p}" target="_blank" class="btn btn-primary btn-sm">Mở file PDF tab mới (Trang ${p}) &nearr;</a>
        </div>
      </div>
      <iframe src="${ch.pdfFile}#page=${p}" style="width:100%;height:74vh;border:none;border-radius:12px;background:#0f172a;" title="Slide PDF ${ch.title}"></iframe>
    `;
  }

  function renderChapter(container, chId) {
    const ch =
      window.MMT_DATA.chapters.find((c) => c.id === Number(chId)) ||
      window.MMT_DATA.chapters[0];
    const isDone = !!state.completedChapters[ch.id];
    const prevCh = window.MMT_DATA.chapters.find((c) => c.id === ch.id - 1);
    const nextCh = window.MMT_DATA.chapters.find((c) => c.id === ch.id + 1);
    const bookmarks = getChapterBookmarks(ch);
    const sizePct = Math.round(((Number(state.readingSize) || 16.5) / 16.5) * 100);

    container.innerHTML = `
      <!-- Top Chapter Switcher & Reading Controls -->
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:1.25rem;">
        <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" onclick="navigateTo('ebook')">&larr; Mục lục Ebook 5 Chương</button>
          <button type="button" class="btn btn-outline btn-sm" onclick="navigateTo('home')">🏠 Trang chủ</button>
        </div>
        <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;">
          ${window.MMT_DATA.chapters
            .map(
              (c) => `
            <button type="button" class="btn btn-sm ${c.id === ch.id ? "btn-primary" : "btn-outline"}" onclick="navigateTo('chapter', ${c.id})">
              Ch.${c.id}: ${c.shortTitle}
            </button>
          `
            )
            .join("")}
          <div class="font-controls" title="Chỉnh cỡ chữ đọc Ebook">
            <button type="button" onclick="changeReadingFontSize(-1)" title="Giảm cỡ chữ">A-</button>
            <button type="button" id="reading-size-label" onclick="changeReadingFontSize(0)" title="Đặt lại cỡ chữ mặc định">${sizePct}%</button>
            <button type="button" onclick="changeReadingFontSize(1)" title="Tăng cỡ chữ">A+</button>
          </div>
        </div>
      </div>

      <!-- Chapter Header Card -->
      <div class="theory-card" style="background:linear-gradient(135deg, #0f172a, #1e1b4b);color:#fff;border:none;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:0.75rem;">
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <span class="hero-badge accent">CHƯƠNG ${ch.chip} / 05</span>
            <span class="hero-badge">${ch.duration}</span>
            <span class="hero-badge">${ch.slideCount} Slides Gốc</span>
            <span class="hero-badge">${ch.clo}</span>
          </div>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-outline" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.25);" onclick="toggleChapterInlinePdf(1)">
              📄 Xem Slide PDF gốc ngay trong trang
            </button>
            <button type="button" class="btn btn-sm ${isDone ? "btn-ok completed" : "btn-ok"}" onclick="toggleChapterComplete(${ch.id})">
              ${isDone ? "✓ Đã hoàn thành chương (Bấm để bỏ)" : "○ Đánh dấu đã học xong chương này"}
            </button>
          </div>
        </div>
        <h1 style="font-size:clamp(1.55rem, 2.8vw, 2.2rem);font-weight:800;margin-bottom:0.6rem;">${ch.title}</h1>
        <p style="color:#cbd5e1;font-size:1rem;margin-bottom:0;">${ch.summary}</p>
      </div>

      <!-- 4-Step Active Learning Roadmap (Smooth Scroll without changing URL hash) -->
      <nav aria-label="Lộ trình 4 bước học Chương ${ch.id}" class="roadmap-grid">
        <button type="button" onclick="scrollToSection('sec-theory')" class="roadmap-step">
          <span class="step-num">BƯỚC 1 · LÝ THUYẾT</span>
          <span class="step-title">Đọc lý thuyết cô đọng</span>
          <span class="step-sub">${ch.theory.length} chuyên đề + Liên hệ C++/Web</span>
        </button>
        <button type="button" onclick="scrollToSection('sec-diagrams')" class="roadmap-step">
          <span class="step-num">BƯỚC 2 · TRỰC QUAN</span>
          <span class="step-title">Sơ đồ &amp; Slide bài giảng</span>
          <span class="step-sub">${ch.diagrams.length} sơ đồ SVG + PDF gốc</span>
        </button>
        <button type="button" onclick="scrollToSection('sec-exercises')" class="roadmap-step">
          <span class="step-num">BƯỚC 3 · BÀI TẬP &amp; LAB</span>
          <span class="step-title">Giải bài tập &amp; Mô phỏng</span>
          <span class="step-sub">${ch.exercises.length} bài tập slide + Máy tính Lab</span>
        </button>
        <button type="button" onclick="scrollToSection('sec-quiz')" class="roadmap-step">
          <span class="step-num">BƯỚC 4 · TỰ KIỂM TRA</span>
          <span class="step-title">Quiz &amp; Tiêu chí Rubric</span>
          <span class="step-sub">${ch.quizzes.length} câu trắc nghiệm + Checklist</span>
        </button>
      </nav>

      <!-- Learning Outcomes & Bridge to C++ / Frontend -->
      <div class="theory-card">
        <h3><span class="sec-num">MỤC TIÊU</span> Sau chương này, em làm được gì?</h3>
        <ul>
          ${ch.outcomes.map((o) => `<li>${o}</li>`).join("")}
        </ul>
        <div class="callout bridge" style="margin-bottom:0;">
          <div class="callout-title">💡 ${ch.bridgeNote.title}</div>
          <div>${ch.bridgeNote.text}</div>
        </div>
      </div>

      <!-- STEP 1: CORE THEORY -->
      <div id="sec-theory" class="section-title">1. Lý thuyết trọng tâm ngắn gọn, dễ hiểu</div>
      ${ch.theory
        .map(
          (sec) => `
        <div class="theory-card" id="theory-sec-${sec.num}">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.85rem;">
            <h3 style="margin-bottom:0;"><span class="sec-num">${sec.num}</span> ${sec.title}</h3>
            <button type="button" class="btn btn-outline btn-sm" onclick="navigateTo('syllabus')">📋 Đối chiếu Đề cương mục ${sec.num}</button>
          </div>
          <div class="theory-body">${sec.html}</div>
        </div>
      `
        )
        .join("")}

      <!-- STEP 2: VISUAL DIAGRAMS & SLIDES -->
      <div id="sec-diagrams" class="section-title">2. Hình ảnh &amp; Sơ đồ minh họa trực quan</div>
      ${ch.diagrams
        .map((dKey) => {
          const d = window.MMT_DIAGRAMS[dKey];
          if (!d) return "";
          const pdfPage = d.pdfPage || DIAGRAM_DEFAULT_PAGE[dKey] || 1;
          return `
          <div class="theory-card">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:0.75rem;">
              <h3 style="margin-bottom:0;font-size:1.1rem;">🖼️ ${d.title}</h3>
              <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" onclick="jumpChapterInlinePdfPage(${ch.id}, ${pdfPage}); window.scrollToSection('chapter-inline-pdf-drawer');">
                  📄 Xem Slide PDF (Trang ${pdfPage})
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="openDiagramLightbox('${dKey}')">
                  🔍 Phóng to toàn màn hình
                </button>
              </div>
            </div>
            <div class="diagram-figure" onclick="openDiagramLightbox('${dKey}')" style="cursor:zoom-in;">
              ${d.svg}
            </div>
            <div class="diagram-caption">
              <span>📌 ${d.caption}</span>
            </div>
          </div>
        `;
        })
        .join("")}

      <!-- Embedded PDF Slide Reference Bar & Collapsible Inline PDF Viewer -->
      <div class="callout note" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;">
        <div>
          <div class="callout-title">📚 Đối chiếu với Slide PDF gốc của giảng viên (${ch.slideCount} trang)</div>
          <div>Đối chiếu công thức và bài tập với tài liệu lớp <code>${ch.pdfFile.replace("../", "")}</code>.</div>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" onclick="toggleChapterInlinePdf()">
            📖 Đọc Slide PDF ngay trong trang
          </button>
          <a href="${ch.pdfFile}" target="_blank" class="btn btn-outline btn-sm">📄 Mở tab mới &nearr;</a>
        </div>
      </div>

      <!-- Collapsible Inline PDF Viewer Drawer -->
      <div id="chapter-inline-pdf-drawer" class="chapter-pdf-drawer" style="display:${chapterPdfOpen ? "block" : "none"};">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:0.85rem;">
          <div>
            <span class="badge badge-indigo">TRÌNH ĐỌC SLIDE PDF GỐC TRONG TRANG</span>
            <h3 style="font-size:1.12rem;font-weight:800;margin-top:0.25rem;">${ch.title} (${ch.slideCount} slides)</h3>
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="toggleChapterInlinePdf()">✕ Thu gọn trình đọc PDF</button>
        </div>
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.9rem;">
          ${bookmarks
            .map(
              (bm) => `
            <button type="button" class="btn btn-outline btn-sm" onclick="jumpChapterInlinePdfPage(${ch.id}, ${bm.page})">
              📌 Trang ${bm.page}: ${bm.title}
            </button>
          `
            )
            .join("")}
        </div>
        <div id="chapter-inline-pdf-frame-holder"></div>
      </div>

      <!-- STEP 3: INTERACTIVE SIMULATOR FOR THIS CHAPTER + EXERCISES -->
      <div id="sec-exercises" class="section-title">3. Phòng Lab Mô phỏng &amp; Bài tập tự luận trong Slide (Có lời giải chi tiết)</div>
      
      <!-- Inline Interactive Simulator for Chapter -->
      ${renderInlineSimulatorForChapter(ch.id)}

      <!-- Chapter Exercises with Toggleable Step-by-Step Solutions -->
      ${ch.exercises
        .map(
          (ex, idx) => `
        <div class="exercise-card">
          <div class="exercise-header">
            <div>
              <span class="badge badge-indigo" style="margin-bottom:0.35rem;">${ex.badge}</span>
              <h3 style="font-size:1.15rem;font-weight:700;">Bài ${idx + 1}: ${ex.title}</h3>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="toggleExerciseSolution('${ex.id}')">
              👁️ Xem / Ẩn lời giải chi tiết
            </button>
          </div>
          <div class="exercise-problem">${ex.problem}</div>
          <div class="exercise-solution" id="sol-${ex.id}">
            <div style="font-weight:700;color:var(--ok);margin-bottom:0.65rem;display:flex;align-items:center;gap:0.4rem;">
              ✓ HƯỚNG DẪN GIẢI CHI TIẾT TỪNG BƯỚC (GIẢNG VIÊN):
            </div>
            ${ex.solution}
          </div>
        </div>
      `
        )
        .join("")}

      <!-- STEP 4: SELF-CHECK RUBRIC & INTERACTIVE QUIZ -->
      <div id="sec-quiz" class="section-title">4. Tiêu chí Tự kiểm (Rubric) &amp; Trắc nghiệm (Quick Quiz)</div>
      
      <div class="theory-card">
        <h3><span class="sec-num">CHECKLIST</span> Tự kiểm tra trước khi chuyển sang chương tiếp theo</h3>
        <p style="font-size:0.9rem;color:var(--muted);">Hãy tích vào từng tiêu chí dưới đây khi em đã tự giải thích và làm được bài tập tương ứng:</p>
        <div style="display:flex;flex-direction:column;gap:0.6rem;margin-top:0.85rem;">
          ${ch.rubric
            .map((r, rIdx) => {
              const key = `${ch.id}-${rIdx}`;
              const checked = !!state.checkedRubrics[key];
              return `
              <label style="display:flex;align-items:flex-start;gap:0.75rem;padding:0.75rem 1rem;border-radius:10px;border:1px solid ${checked ? "var(--ok-line)" : "var(--line)"};background:${checked ? "var(--ok-soft)" : "#f8fafc"};cursor:pointer;">
                <input type="checkbox" ${checked ? "checked" : ""} onchange="toggleRubricCheck('${key}', this.checked)" style="margin-top:0.25rem;width:18px;height:18px;accent-color:var(--ok);" />
                <span style="font-size:0.93rem;color:var(--ink);font-weight:${checked ? "600" : "400"};">${r}</span>
              </label>
            `;
            })
            .join("")}
        </div>
      </div>

      <!-- Interactive Quiz Container -->
      <div id="chapter-quiz-box">
        ${renderQuizHTML(ch)}
      </div>

      <!-- Bottom Chapter Stepper -->
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-top:2.5rem;padding-top:1.5rem;border-top:1px solid var(--line-2);">
        ${
          prevCh
            ? `<button type="button" class="btn btn-outline" onclick="navigateTo('chapter', ${prevCh.id})">&larr; Chương ${prevCh.id}: ${prevCh.shortTitle}</button>`
            : `<button type="button" class="btn btn-outline" onclick="navigateTo('ebook')">&larr; Về Mục lục Ebook</button>`
        }
        <button type="button" class="btn ${isDone ? "btn-ok completed" : "btn-primary"}" onclick="toggleChapterComplete(${ch.id})">
          ${isDone ? "✓ Đã hoàn thành Chương " + ch.id : "✓ Hoàn thành Chương " + ch.id}
        </button>
        ${
          nextCh
            ? `<button type="button" class="btn btn-primary" onclick="navigateTo('chapter', ${nextCh.id})">Chương ${nextCh.id}: ${nextCh.shortTitle} &rarr;</button>`
            : `<button type="button" class="btn btn-primary" onclick="navigateTo('syllabus')">Xem Tổng kết Đề cương &rarr;</button>`
        }
      </div>
    `;

    if (chapterPdfOpen) {
      renderChapterInlinePdfFrame(ch.id, chapterPdfPage);
    }
  }

  window.toggleExerciseSolution = function (exId) {
    const el = document.getElementById(`sol-${exId}`);
    if (!el) return;
    el.classList.toggle("open");
    triggerMathRender(el);
  };

  window.toggleChapterComplete = function (chId) {
    state.completedChapters[chId] = !state.completedChapters[chId];
    saveState();
    showToast(
      state.completedChapters[chId]
        ? `🎉 Tuyệt vời! Đã ghi nhận hoàn thành Chương ${chId}`
        : `Đã bỏ đánh dấu hoàn thành Chương ${chId}`
    );
    if (currentView === "chapter") {
      renderChapter(document.getElementById("app-main"), chId);
      triggerMathRender(document.getElementById("app-main"));
    } else if (currentView === "ebook") {
      renderEbookIndex(document.getElementById("app-main"));
    }
  };

  window.toggleRubricCheck = function (key, checked) {
    state.checkedRubrics[key] = checked;
    saveState();
    showToast(
      checked ? "✓ Đã lưu tiêu chí tự kiểm!" : "Đã bỏ đánh dấu tiêu chí"
    );
  };

  // ==================== QUIZ ENGINE ====================
  function renderQuizHTML(ch) {
    return `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;flex-wrap:wrap;gap:0.5rem;">
        <h3 style="font-size:1.15rem;font-weight:800;">🧠 Trắc nghiệm kiểm tra nhanh Chương ${ch.id} (${ch.quizzes.length} câu)</h3>
        <button type="button" class="btn btn-outline btn-sm" onclick="resetChapterQuiz(${ch.id})">Làm lại Quiz ↻</button>
      </div>
      ${ch.quizzes
        .map(
          (qz, qIdx) => `
        <div class="quiz-card" id="qcard-${ch.id}-${qIdx}">
          <div class="quiz-question">Câu ${qIdx + 1}: ${qz.q}</div>
          <div class="quiz-options">
            ${qz.options
              .map(
                (opt, oIdx) => `
              <button type="button" class="quiz-opt" id="qopt-${ch.id}-${qIdx}-${oIdx}" onclick="answerQuiz(${ch.id}, ${qIdx}, ${oIdx})">
                <strong class="mono">${String.fromCharCode(65 + oIdx)}.</strong>
                <span>${opt}</span>
              </button>
            `
              )
              .join("")}
          </div>
          <div class="quiz-explanation" id="qexp-${ch.id}-${qIdx}" style="display:none;">
            <strong>Giải thích của Giảng viên:</strong> ${qz.explain}
          </div>
        </div>
      `
        )
        .join("")}
      <div id="quiz-summary-${ch.id}" class="callout note" style="display:none;"></div>
    `;
  }

  const sessionQuizAnswers = {};

  window.answerQuiz = function (chId, qIdx, selectedIdx) {
    const ch = window.MMT_DATA.chapters.find((c) => c.id === chId);
    if (!ch) return;
    const qz = ch.quizzes[qIdx];
    if (!sessionQuizAnswers[chId]) sessionQuizAnswers[chId] = {};
    if (sessionQuizAnswers[chId][qIdx] !== undefined) return; // already locked

    sessionQuizAnswers[chId][qIdx] = selectedIdx;

    qz.options.forEach((_, oIdx) => {
      const btn = document.getElementById(`qopt-${chId}-${qIdx}-${oIdx}`);
      if (!btn) return;
      btn.disabled = true;
      if (oIdx === qz.correct) btn.classList.add("correct");
      else if (oIdx === selectedIdx && selectedIdx !== qz.correct)
        btn.classList.add("wrong");
    });

    const exp = document.getElementById(`qexp-${chId}-${qIdx}`);
    if (exp) {
      exp.style.display = "block";
      triggerMathRender(exp);
    }

    // Check if all answered
    const answeredCount = Object.keys(sessionQuizAnswers[chId]).length;
    if (answeredCount === ch.quizzes.length) {
      let correctCount = 0;
      ch.quizzes.forEach((q, idx) => {
        if (sessionQuizAnswers[chId][idx] === q.correct) correctCount++;
      });
      state.quizScores[chId] = correctCount;
      if (correctCount === ch.quizzes.length) {
        state.completedChapters[chId] = true;
      }
      saveState();

      const sumEl = document.getElementById(`quiz-summary-${chId}`);
      if (sumEl) {
        sumEl.style.display = "block";
        sumEl.innerHTML = `
          <div class="callout-title">🎯 Kết quả Quiz Chương ${chId}: ${correctCount} / ${ch.quizzes.length} câu đúng!</div>
          <div>${
            correctCount === ch.quizzes.length
              ? "Xuất sắc! Em đã nắm vững toàn bộ kiến thức cốt lõi của chương này. Chương đã được tự động đánh dấu hoàn thành!"
              : "Em hãy xem lại phần giải thích ở các câu sai và thử bấm 'Làm lại Quiz ↻' để đạt điểm tuyệt đối nhé."
          }</div>
        `;
      }
    }
  };

  window.resetChapterQuiz = function (chId) {
    delete sessionQuizAnswers[chId];
    const ch = window.MMT_DATA.chapters.find((c) => c.id === chId);
    const box = document.getElementById("chapter-quiz-box");
    if (ch && box) {
      box.innerHTML = renderQuizHTML(ch);
      triggerMathRender(box);
    }
  };

  // ==================== 3. SYLLABUS & RUBRIC VIEW (ĐỀ CƯƠNG & TỰ KIỂM - MODELED ON CSE122-K67) ====================
  function renderSyllabus(container) {
    const sylStats = getSyllabusProgressStats();

    container.innerHTML = `
      <!-- Top Interactive Syllabus Dashboard Card -->
      <div class="dashboard-card" style="grid-template-columns:1fr;gap:1.15rem;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:1rem;">
          <div>
            <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.45rem;">
              <span class="badge badge-indigo">📋 ĐỀ CƯƠNG CHI TIẾT &amp; RUBRIC TỰ KIỂM</span>
              <span class="badge badge-ok" id="syl-badge-fragments">${sylStats.viewedFragmentsCount} / ${sylStats.totalFragments} mảnh kiến thức đã xem</span>
              <span class="badge badge-teal" id="syl-badge-criteria">${sylStats.checkedCriteriaCount} / ${sylStats.totalCriteria} tiêu chí tự kiểm đã đạt</span>
            </div>
            <h2 style="font-size:1.35rem;font-weight:800;margin-bottom:0.2rem;">
              Tiến độ Đề cương &amp; Tự kiểm: <span style="color:var(--accent)" id="syl-pct-text">${sylStats.pct}%</span>
            </h2>
            <p style="font-size:0.88rem;color:var(--muted);">
              Bấm vào từng tiêu chí để tự kiểm tra mức độ hiểu bài, hoặc đánh dấu <strong>"Đã xem"</strong> cho từng mảnh kiến thức sau khi ôn tập.
            </p>
          </div>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" onclick="toggleAllSyllabusFragments(false)">▾ Mở rộng tất cả</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="toggleAllSyllabusFragments(true)">▴ Thu gọn tất cả</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="resetSyllabusProgress()" style="color:var(--err);border-color:var(--err-line);">↺ Đặt lại tiến độ</button>
          </div>
        </div>

        <div class="progress-track" style="margin:0;">
          <div class="progress-fill" id="syl-progress-bar" style="width:${sylStats.pct}%"></div>
        </div>

        <!-- Search & Chapter Filter Pills -->
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.85rem;padding-top:0.35rem;">
          <div class="search-input-box" style="min-width:280px;flex:1;">
            <span class="search-icon">🔍</span>
            <input
              type="text"
              id="syllabus-search-input"
              value="${syllabusSearchQuery.replace(/"/g, "&quot;")}"
              placeholder="Tìm nhanh mảnh kiến thức, mã mục (1.3, 3.2), giao thức hoặc tiêu chí tự kiểm..."
              oninput="filterSyllabusSearch(this.value)"
            />
          </div>
          <div class="filter-pills" id="syllabus-chapter-pills">
            <button type="button" class="filter-pill ${syllabusFilterChapter === "all" ? "active" : ""}" onclick="setSyllabusChapterFilter('all')">
              Tất cả (${sylStats.totalFragments} mảnh)
            </button>
            ${window.MMT_DATA.chapters
              .map(
                (ch) => `
              <button type="button" class="filter-pill ${Number(syllabusFilterChapter) === ch.id ? "active" : ""}" onclick="setSyllabusChapterFilter(${ch.id})">
                Chương ${ch.id}
              </button>
            `
              )
              .join("")}
          </div>
        </div>
      </div>

      <!-- Chapters & Expandable Fragment Cards Container -->
      <div id="syllabus-chapters-container">
        ${renderSyllabusChaptersHTML()}
      </div>
    `;
  }

  function renderSyllabusChaptersHTML() {
    const q = removeDiacritics(syllabusSearchQuery.trim());
    let anyRendered = false;

    const html = window.MMT_DATA.chapters
      .map((ch) => {
        if (
          syllabusFilterChapter !== "all" &&
          Number(syllabusFilterChapter) !== ch.id
        ) {
          return "";
        }

        const allItems = getChapterSyllabusItems(ch);
        const filteredItems = allItems.filter((item) => {
          if (!q) return true;
          const hay = removeDiacritics(
            `${ch.title} ${item.code} ${item.title} ${item.criteria.join(" ")}`
          );
          return hay.includes(q);
        });

        if (filteredItems.length === 0) return "";
        anyRendered = true;

        const lecturerAct =
          ch.lecturerAct || DEFAULT_LECTURER_ACT[ch.id] || "Giảng lý thuyết, phân tích giao thức và hướng dẫn giải bài tập.";
        const studentAct =
          ch.studentAct || DEFAULT_STUDENT_ACT[ch.id] || "Đọc Ebook, thực hành mô phỏng Lab và tự giải bài tập tự luận.";
        const viewedInCh = allItems.filter((it) => state.viewedFragments[it.id]).length;

        return `
          <div class="syl-chapter-block" data-syl-chapter="${ch.id}">
            <!-- Chapter Header Card -->
            <div class="syl-chapter-card">
              <div class="syl-chapter-main">
                <div class="syl-num-badge">${ch.id}</div>
                <div>
                  <h3 style="font-size:1.22rem;font-weight:800;color:var(--ink);margin-bottom:0.2rem;">
                    ${ch.title}
                  </h3>
                  <div class="syl-activities">
                    <strong>Giảng viên:</strong> ${lecturerAct} &middot; <strong>Sinh viên:</strong> ${studentAct}
                  </div>
                  <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                    <span class="badge badge-indigo">⏱️ ${ch.duration}</span>
                    <span class="badge badge-teal">🧩 ${allItems.length} mảnh</span>
                    <span class="badge badge-warn">⚠️ ${ch.clo}</span>
                    <span class="badge ${viewedInCh === allItems.length ? "badge-ok" : "badge-indigo"}" id="syl-ch-count-${ch.id}">
                      ✓ Đã xem ${viewedInCh}/${allItems.length} mảnh
                    </span>
                  </div>
                </div>
              </div>
              <div style="display:flex;gap:0.45rem;flex-wrap:wrap;align-items:center;">
                <button type="button" class="btn btn-primary btn-sm" onclick="navigateTo('chapter', ${ch.id})">
                  📖 Ebook Ch.${ch.id}
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="openSlidesForChapter(${ch.id})">
                  🖼️ Sơ đồ &amp; PDF Ch.${ch.id}
                </button>
                <button type="button" class="btn btn-outline btn-sm" onclick="openLabForChapter(${ch.id})">
                  🧪 Phòng Lab Ch.${ch.id}
                </button>
              </div>
            </div>

            <!-- Sub-topic Fragment Cards -->
            <div class="syl-fragments-list">
              ${filteredItems
                .map((item) => renderSyllabusFragmentCardHTML(ch, item))
                .join("")}
            </div>
          </div>
        `;
      })
      .join("");

    if (!anyRendered) {
      return `
        <div class="theory-card" style="text-align:center;padding:2.5rem;">
          <p style="font-size:1.05rem;font-weight:600;color:var(--ink-2);margin-bottom:0.5rem;">
            Không tìm thấy mảnh kiến thức hoặc tiêu chí nào khớp với từ khóa "${syllabusSearchQuery}".
          </p>
          <button type="button" class="btn btn-outline btn-sm" onclick="filterSyllabusSearch(''); document.getElementById('syllabus-search-input').value='';">
            Xóa bộ lọc tìm kiếm
          </button>
        </div>
      `;
    }
    return html;
  }

  function renderSyllabusFragmentCardHTML(ch, item) {
    const isViewed = !!state.viewedFragments[item.id];
    const isCollapsed = !!collapsedFragments[item.id];
    const doneCrit = item.criteria.filter(
      (_, cIdx) => state.checkedCriteria[`${item.id}-${cIdx}`]
    ).length;

    return `
      <div class="syl-fragment-card ${isViewed ? "viewed" : ""}" id="syl-frag-${item.id}">
        <div class="syl-frag-header" onclick="toggleFragmentCollapse('${item.id}')">
          <span class="syl-code-pill">${item.code}</span>
          <span class="syl-frag-title">${item.title}</span>
          <div style="display:flex;align-items:center;gap:0.5rem;">
            <span class="badge ${isViewed ? "badge-ok" : "badge-indigo"}" id="syl-frag-badge-${item.id}">
              ${isViewed ? "✓ Đã xem" : `${doneCrit}/${item.criteria.length} tiêu chí`}
            </span>
            <button type="button" class="syl-collapse-btn" id="syl-collapse-icon-${item.id}" title="Đóng / Mở mảnh kiến thức" onclick="event.stopPropagation(); toggleFragmentCollapse('${item.id}')">
              ${isCollapsed ? "▸" : "▾"}
            </button>
          </div>
        </div>

        <div class="syl-frag-body ${isCollapsed ? "collapsed" : ""}" id="syl-frag-body-${item.id}">
          <div class="syl-criteria-header">
            <span>TIÊU CHÍ TỰ KIỂM (BẤM ĐỂ ĐÁNH DẤU ĐÃ NẮM VỮNG)</span>
            <span id="syl-crit-counter-${item.id}">Đạt ${doneCrit}/${item.criteria.length}</span>
          </div>
          <div class="syl-criteria-list">
            ${item.criteria
              .map((critText, cIdx) => {
                const cKey = `${item.id}-${cIdx}`;
                const isChecked = !!state.checkedCriteria[cKey];
                return `
                <div class="syl-criterion-item ${isChecked ? "checked" : ""}" id="syl-crit-row-${cKey}" onclick="toggleSyllabusCriterion('${ch.id}', '${item.id}', ${cIdx}, ${item.criteria.length})">
                  <span class="syl-custom-check">${isChecked ? "✓" : ""}</span>
                  <span>${critText}</span>
                </div>
              `;
              })
              .join("")}
          </div>

          <div class="syl-frag-actions">
            <button
              type="button"
              class="btn btn-sm ${isViewed ? "btn-ok completed" : "btn-outline"}"
              id="syl-view-btn-${item.id}"
              onclick="toggleFragmentViewed('${ch.id}', '${item.id}')"
            >
              ${isViewed ? "✓ Đã xem" : "○ Đánh dấu đã xem"}
            </button>
            <button
              type="button"
              class="btn btn-primary btn-sm"
              onclick="openChapterSection(${ch.id}, '${item.secNum || item.code}')"
            >
              📖 Đọc mục này trong Ebook &rarr;
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function refreshSyllabusDashboardStats() {
    const sylStats = getSyllabusProgressStats();
    const fragBadge = document.getElementById("syl-badge-fragments");
    const critBadge = document.getElementById("syl-badge-criteria");
    const pctText = document.getElementById("syl-pct-text");
    const bar = document.getElementById("syl-progress-bar");
    if (fragBadge)
      fragBadge.textContent = `${sylStats.viewedFragmentsCount} / ${sylStats.totalFragments} mảnh kiến thức đã xem`;
    if (critBadge)
      critBadge.textContent = `${sylStats.checkedCriteriaCount} / ${sylStats.totalCriteria} tiêu chí tự kiểm đã đạt`;
    if (pctText) pctText.textContent = `${sylStats.pct}%`;
    if (bar) bar.style.width = `${sylStats.pct}%`;

    window.MMT_DATA.chapters.forEach((ch) => {
      const chBadge = document.getElementById(`syl-ch-count-${ch.id}`);
      if (!chBadge) return;
      const items = getChapterSyllabusItems(ch);
      const viewedInCh = items.filter((it) => state.viewedFragments[it.id]).length;
      chBadge.textContent = `✓ Đã xem ${viewedInCh}/${items.length} mảnh`;
      chBadge.className = `badge ${viewedInCh === items.length ? "badge-ok" : "badge-indigo"}`;
    });
  }

  window.toggleFragmentCollapse = function (fragId) {
    collapsedFragments[fragId] = !collapsedFragments[fragId];
    const body = document.getElementById(`syl-frag-body-${fragId}`);
    const icon = document.getElementById(`syl-collapse-icon-${fragId}`);
    if (body) body.classList.toggle("collapsed", !!collapsedFragments[fragId]);
    if (icon) icon.textContent = collapsedFragments[fragId] ? "▸" : "▾";
  };

  window.toggleAllSyllabusFragments = function (collapse) {
    window.MMT_DATA.chapters.forEach((ch) => {
      getChapterSyllabusItems(ch).forEach((item) => {
        collapsedFragments[item.id] = collapse;
      });
    });
    const box = document.getElementById("syllabus-chapters-container");
    if (box) {
      box.innerHTML = renderSyllabusChaptersHTML();
      triggerMathRender(box);
    }
  };

  window.toggleSyllabusCriterion = function (chId, fragId, cIdx, totalCrit) {
    const cKey = `${fragId}-${cIdx}`;
    state.checkedCriteria[cKey] = !state.checkedCriteria[cKey];

    // Count checked criteria in this fragment
    let doneCrit = 0;
    for (let i = 0; i < totalCrit; i++) {
      if (state.checkedCriteria[`${fragId}-${i}`]) doneCrit++;
    }
    if (doneCrit === totalCrit && totalCrit > 0) {
      state.viewedFragments[fragId] = true;
    }

    saveState();

    // Update DOM elements in-place without losing scroll
    const row = document.getElementById(`syl-crit-row-${cKey}`);
    if (row) {
      row.classList.toggle("checked", !!state.checkedCriteria[cKey]);
      const checkSpan = row.querySelector(".syl-custom-check");
      if (checkSpan)
        checkSpan.textContent = state.checkedCriteria[cKey] ? "✓" : "";
    }
    const counter = document.getElementById(`syl-crit-counter-${fragId}`);
    if (counter) counter.textContent = `Đạt ${doneCrit}/${totalCrit}`;

    updateFragmentViewedUI(fragId, doneCrit, totalCrit);
    refreshSyllabusDashboardStats();
  };

  window.toggleFragmentViewed = function (chId, fragId) {
    state.viewedFragments[fragId] = !state.viewedFragments[fragId];
    saveState();

    const ch = window.MMT_DATA.chapters.find((c) => c.id === Number(chId));
    const item = ch
      ? getChapterSyllabusItems(ch).find((it) => it.id === fragId)
      : null;
    const totalCrit = item ? item.criteria.length : 0;
    let doneCrit = 0;
    for (let i = 0; i < totalCrit; i++) {
      if (state.checkedCriteria[`${fragId}-${i}`]) doneCrit++;
    }

    updateFragmentViewedUI(fragId, doneCrit, totalCrit);
    refreshSyllabusDashboardStats();
    showToast(
      state.viewedFragments[fragId]
        ? `✓ Đã đánh dấu đã xem mục ${fragId}`
        : `Đã bỏ đánh dấu mục ${fragId}`
    );
  };

  function updateFragmentViewedUI(fragId, doneCrit, totalCrit) {
    const isViewed = !!state.viewedFragments[fragId];
    const card = document.getElementById(`syl-frag-${fragId}`);
    const badge = document.getElementById(`syl-frag-badge-${fragId}`);
    const btn = document.getElementById(`syl-view-btn-${fragId}`);

    if (card) card.classList.toggle("viewed", isViewed);
    if (badge) {
      badge.className = `badge ${isViewed ? "badge-ok" : "badge-indigo"}`;
      badge.textContent = isViewed
        ? "✓ Đã xem"
        : `${doneCrit}/${totalCrit} tiêu chí`;
    }
    if (btn) {
      btn.className = `btn btn-sm ${isViewed ? "btn-ok completed" : "btn-outline"}`;
      btn.textContent = isViewed ? "✓ Đã xem" : "○ Đánh dấu đã xem";
    }
  }

  window.filterSyllabusSearch = function (val) {
    syllabusSearchQuery = val || "";
    const box = document.getElementById("syllabus-chapters-container");
    if (box) {
      box.innerHTML = renderSyllabusChaptersHTML();
      triggerMathRender(box);
    }
  };

  window.setSyllabusChapterFilter = function (chFilter) {
    syllabusFilterChapter = chFilter;
    const main = document.getElementById("app-main");
    if (main) {
      renderSyllabus(main);
      triggerMathRender(main);
    }
  };

  window.resetSyllabusProgress = function () {
    if (
      confirm(
        "Em có chắc muốn đặt lại toàn bộ tiến độ các mảnh kiến thức và tiêu chí tự kiểm trong Đề cương?"
      )
    ) {
      state.viewedFragments = {};
      state.checkedCriteria = {};
      state.checkedRubrics = {};
      saveState();
      renderSyllabus(document.getElementById("app-main"));
      showToast("Đã đặt lại tiến độ Đề cương & Tự kiểm!");
    }
  };

  // ==================== 4. SLIDES & DIAGRAMS DUAL-MODE VIEW (SƠ ĐỒ SVG & TRÌNH ĐỌC SLIDE PDF GỐC) ====================
  window.switchSlidesMode = function (mode) {
    slidesMode = mode === "pdf" ? "pdf" : "svg";
    if (slidesMode === "pdf" && slidesChapterFilter !== "all") {
      activePdfChapter = Number(slidesChapterFilter) || 1;
    }
    const main = document.getElementById("app-main");
    if (main) renderSlidesGallery(main);
  };

  window.setSlidesChapterFilter = function (filterVal) {
    slidesChapterFilter = filterVal;
    if (filterVal !== "all") {
      activePdfChapter = Number(filterVal);
      activePdfPage = 1;
    }
    const main = document.getElementById("app-main");
    if (main) renderSlidesGallery(main);
  };

  window.openPdfViewerAt = function (chId, page) {
    slidesMode = "pdf";
    activePdfChapter = Number(chId) || 1;
    slidesChapterFilter = activePdfChapter;
    activePdfPage = Math.max(1, Number(page) || 1);

    if (currentView !== "slides") {
      navigateTo("slides");
    } else {
      const main = document.getElementById("app-main");
      if (main) renderSlidesGallery(main);
    }
  };

  window.jumpEmbeddedPdfPage = function (chId, page) {
    const ch =
      window.MMT_DATA.chapters.find((c) => c.id === Number(chId)) ||
      window.MMT_DATA.chapters[0];
    if (!ch) return;
    activePdfChapter = ch.id;
    activePdfPage = Math.min(ch.slideCount, Math.max(1, Number(page) || 1));

    // Update page input & active bookmark buttons
    const pageInput = document.getElementById("pdf-page-input");
    if (pageInput) pageInput.value = activePdfPage;

    const extLink = document.getElementById("pdf-external-link");
    if (extLink) {
      extLink.href = `${ch.pdfFile}#page=${activePdfPage}`;
      extLink.innerHTML = `Mở file PDF tab mới (Trang ${activePdfPage}) &nearr;`;
    }

    const statusBadge = document.getElementById("pdf-current-page-badge");
    if (statusBadge) {
      statusBadge.textContent = `Trang ${activePdfPage} / ${ch.slideCount}`;
    }

    document.querySelectorAll(".pdf-bookmark-btn[data-bm-page]").forEach((btn) => {
      const bmPage = Number(btn.getAttribute("data-bm-page"));
      btn.classList.toggle("active", bmPage === activePdfPage);
    });

    // Recreate iframe element so browser PDF viewer jumps directly to #page=${activePdfPage}
    const frameHolder = document.getElementById("embedded-pdf-iframe-holder");
    if (frameHolder) {
      frameHolder.innerHTML = "";
      void frameHolder.offsetHeight;
      frameHolder.innerHTML = `<iframe src="${ch.pdfFile}#page=${activePdfPage}" style="width:100%;height:78vh;border:none;border-radius:12px;" title="Slide PDF ${ch.title} - Trang ${activePdfPage}"></iframe>`;
    }
  };

  function renderSlidesGallery(container) {
    const allDiagrams = getAllDiagramsList();
    const totalSlidesCount = window.MMT_DATA.chapters.reduce(
      (acc, c) => acc + (Number(c.slideCount) || 0),
      0
    );

    container.innerHTML = `
      <!-- Header & Dual Mode Switcher -->
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;margin-bottom:1.25rem;">
        <div>
          <span class="badge badge-indigo">🖼️ THƯ VIỆN TRỰC QUAN &amp; SLIDE BÀI GIẢNG GỐC</span>
          <h1 style="font-size:1.65rem;font-weight:800;margin-top:0.3rem;">Sơ đồ Trực quan SVG &amp; Trình đọc Slide PDF Gốc</h1>
        </div>
        <div class="mode-tabs" role="tablist">
          <button
            type="button"
            class="mode-tab ${slidesMode === "svg" ? "active" : ""}"
            onclick="switchSlidesMode('svg')"
          >
            🖼️ Sơ đồ trực quan SVG (${allDiagrams.length})
          </button>
          <button
            type="button"
            class="mode-tab ${slidesMode === "pdf" ? "active" : ""}"
            onclick="switchSlidesMode('pdf')"
          >
            📄 Trình đọc Slide PDF gốc (5 file PDF · ${totalSlidesCount} trang)
          </button>
        </div>
      </div>

      <!-- Chapter Selector Pills Bar -->
      <div class="dashboard-card" style="grid-template-columns:1fr;padding:1.1rem 1.4rem;margin-bottom:1.5rem;gap:0.75rem;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;">
          <div class="filter-pills">
            ${
              slidesMode === "svg"
                ? `<button type="button" class="filter-pill ${slidesChapterFilter === "all" ? "active" : ""}" onclick="setSlidesChapterFilter('all')">
                    Tất cả 5 chương (${allDiagrams.length} sơ đồ)
                  </button>`
                : ""
            }
            ${window.MMT_DATA.chapters
              .map((ch) => {
                const isAct =
                  slidesMode === "pdf"
                    ? activePdfChapter === ch.id
                    : Number(slidesChapterFilter) === ch.id;
                return `
                  <button
                    type="button"
                    class="filter-pill ${isAct ? "active" : ""}"
                    onclick="${slidesMode === "pdf" ? `openPdfViewerAt(${ch.id}, 1)` : `setSlidesChapterFilter(${ch.id})`}"
                  >
                    Chương ${ch.id}: ${ch.shortTitle} (${slidesMode === "pdf" ? `${ch.slideCount} trang` : `${ch.diagrams.length} sơ đồ`})
                  </button>
                `;
              })
              .join("")}
          </div>
          <span style="font-size:0.84rem;color:var(--muted);">
            ${
              slidesMode === "svg"
                ? "💡 Bấm vào sơ đồ để phóng to (Zoom + / -) hoặc nhảy tới đúng trang PDF gốc"
                : "💡 Bấm vào các mốc trang bên trái để nhảy trực tiếp tới bài giảng hoặc trang bài tập trong PDF"
            }
          </span>
        </div>
      </div>

      <!-- Mode Content Area -->
      <div id="slides-mode-body">
        ${slidesMode === "svg" ? renderSvgGalleryModeHTML() : renderPdfReaderModeHTML()}
      </div>
    `;
  }

  function renderSvgGalleryModeHTML() {
    return window.MMT_DATA.chapters
      .filter(
        (ch) =>
          slidesChapterFilter === "all" || Number(slidesChapterFilter) === ch.id
      )
      .map((ch) => {
        const bookmarks = getChapterBookmarks(ch);
        return `
          <div class="theory-card">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">
              <div>
                <div style="display:flex;gap:0.45rem;align-items:center;flex-wrap:wrap;margin-bottom:0.3rem;">
                  <span class="badge badge-indigo">CHƯƠNG ${ch.id}</span>
                  <span class="badge badge-teal">${ch.slideCount} trang Slide PDF</span>
                  <span class="badge badge-warn">${ch.clo}</span>
                </div>
                <h3 style="margin-bottom:0;">${ch.title}</h3>
              </div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" onclick="openPdfViewerAt(${ch.id}, 1)">
                  📄 Mở Trình đọc PDF Chương ${ch.id}
                </button>
                <a href="${ch.pdfFile}" target="_blank" class="btn btn-outline btn-sm">
                  Mở file PDF tab mới &nearr;
                </a>
                <button type="button" class="btn btn-primary btn-sm" onclick="navigateTo('chapter', ${ch.id})">
                  📖 Đọc Ebook Chương ${ch.id} &rarr;
                </button>
              </div>
            </div>

            <!-- Quick PDF Landmarks Strip for this Chapter -->
            <div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;margin-bottom:1.15rem;padding:0.65rem 0.85rem;background:#f8fafc;border-radius:10px;border:1px solid var(--line);">
              <span class="mono" style="font-size:0.75rem;font-weight:700;color:var(--accent);">📌 NHẢY NHANH TỚI TRANG PDF:</span>
              ${bookmarks
                .map(
                  (bm) => `
                <button type="button" class="btn btn-outline btn-sm" style="padding:0.25rem 0.6rem;font-size:0.76rem;" onclick="openPdfViewerAt(${ch.id}, ${bm.page})">
                  Trang ${bm.page}: ${bm.title}
                </button>
              `
                )
                .join("")}
            </div>

            <!-- 3 SVG Diagrams Grid -->
            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(350px, 1fr));gap:1.15rem;">
              ${ch.diagrams
                .map((dKey) => {
                  const d = window.MMT_DIAGRAMS[dKey];
                  if (!d) return "";
                  const pdfPage = d.pdfPage || DIAGRAM_DEFAULT_PAGE[dKey] || 1;
                  return `
                  <div class="diagram-figure" style="margin:0;display:flex;flex-direction:column;justify-content:space-between;text-align:left;">
                    <div>
                      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:0.5rem;margin-bottom:0.6rem;">
                        <div style="font-weight:700;font-size:0.93rem;color:var(--ink);">${d.title}</div>
                        <span class="badge badge-indigo" style="white-space:nowrap;">Slide #${pdfPage}</span>
                      </div>
                      <div onclick="openDiagramLightbox('${dKey}')" style="cursor:zoom-in;" title="Bấm để phóng to sơ đồ">
                        ${d.svg}
                      </div>
                      <div class="diagram-caption" style="justify-content:flex-start;text-align:left;">${d.caption}</div>
                    </div>
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;margin-top:0.85rem;padding-top:0.75rem;border-top:1px dashed var(--line-2);">
                      <button type="button" class="btn btn-outline btn-sm" onclick="openDiagramLightbox('${dKey}')">
                        🔍 Phóng to (Zoom)
                      </button>
                      <button type="button" class="btn btn-primary btn-sm" onclick="openPdfViewerAt(${ch.id}, ${pdfPage})">
                        📄 Xem PDF tại trang ${pdfPage}
                      </button>
                    </div>
                  </div>
                `;
                })
                .join("")}
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderPdfReaderModeHTML() {
    const ch =
      window.MMT_DATA.chapters.find((c) => c.id === Number(activePdfChapter)) ||
      window.MMT_DATA.chapters[0];
    const bookmarks = getChapterBookmarks(ch);
    const page = Math.min(ch.slideCount, Math.max(1, Number(activePdfPage) || 1));

    return `
      <div class="pdf-reader-layout">
        <!-- Left Sidebar: PDF Bookmarks & Page Jump Controls -->
        <aside class="pdf-bookmarks-panel">
          <div style="margin-bottom:0.9rem;">
            <span class="badge badge-indigo" style="margin-bottom:0.3rem;">CHƯƠNG ${ch.id} · ${ch.slideCount} SLIDES</span>
            <h3 style="font-size:1.08rem;font-weight:800;color:var(--ink);">${ch.title}</h3>
            <p style="font-size:0.8rem;color:var(--muted);margin-top:0.2rem;">
              File gốc: <code>${ch.pdfFile.replace("../", "")}</code>
            </p>
          </div>

          <!-- Manual Page Jump Input -->
          <div style="display:flex;align-items:center;gap:0.4rem;margin-bottom:1rem;background:#f1f5f9;padding:0.55rem;border-radius:10px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="jumpEmbeddedPdfPage(${ch.id}, Math.max(1, (Number(document.getElementById('pdf-page-input').value)||1) - 1))" title="Trang trước">&larr;</button>
            <input
              type="number"
              id="pdf-page-input"
              value="${page}"
              min="1"
              max="${ch.slideCount}"
              style="width:68px;padding:0.35rem 0.5rem;border-radius:6px;border:1px solid var(--line-2);font-family:'JetBrains Mono',monospace;font-weight:700;text-align:center;"
              onkeydown="if(event.key==='Enter') jumpEmbeddedPdfPage(${ch.id}, this.value)"
            />
            <span class="mono" style="font-size:0.78rem;color:var(--muted);">/ ${ch.slideCount}</span>
            <button type="button" class="btn btn-outline btn-sm" onclick="jumpEmbeddedPdfPage(${ch.id}, Math.min(${ch.slideCount}, (Number(document.getElementById('pdf-page-input').value)||1) + 1))" title="Trang sau">&rarr;</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="jumpEmbeddedPdfPage(${ch.id}, document.getElementById('pdf-page-input').value)">Đi</button>
          </div>

          <!-- Key Slide Landmarks / Bookmarks -->
          <div class="mono" style="font-size:0.74rem;font-weight:700;color:var(--muted);text-transform:uppercase;margin-bottom:0.55rem;">
            📌 MỤC LỤC TRANG TRỌNG TÂM &amp; BÀI TẬP
          </div>
          <div>
            ${bookmarks
              .map(
                (bm) => `
              <button
                type="button"
                class="pdf-bookmark-btn ${bm.page === page ? "active" : ""}"
                data-bm-page="${bm.page}"
                onclick="jumpEmbeddedPdfPage(${ch.id}, ${bm.page})"
              >
                <div style="display:flex;align-items:center;justify-content:space-between;width:100%;">
                  <strong style="font-size:0.86rem;color:var(--ink);">${bm.title}</strong>
                  <span class="badge badge-indigo" style="font-size:0.7rem;">Trang ${bm.page}</span>
                </div>
                ${bm.note ? `<span style="font-size:0.77rem;color:var(--muted);">${bm.note}</span>` : ""}
              </button>
            `
              )
              .join("")}
          </div>

          <!-- Visual Diagrams of this Chapter quick jump -->
          <div class="mono" style="font-size:0.74rem;font-weight:700;color:var(--muted);text-transform:uppercase;margin:1rem 0 0.5rem;">
            🖼️ SƠ ĐỒ SVG TƯƠNG ỨNG CHƯƠNG ${ch.id}
          </div>
          <div style="display:flex;flex-direction:column;gap:0.4rem;">
            ${ch.diagrams
              .map((dKey) => {
                const d = window.MMT_DIAGRAMS[dKey];
                if (!d) return "";
                const p = d.pdfPage || DIAGRAM_DEFAULT_PAGE[dKey] || 1;
                return `
                <div style="display:flex;gap:0.35rem;">
                  <button type="button" class="btn btn-outline btn-sm" style="flex:1;justify-content:flex-start;text-align:left;font-size:0.76rem;" onclick="openDiagramLightbox('${dKey}')">
                    🔍 ${d.title}
                  </button>
                  <button type="button" class="btn btn-outline btn-sm" style="font-size:0.74rem;" onclick="jumpEmbeddedPdfPage(${ch.id}, ${p})">
                    Tr.${p}
                  </button>
                </div>
              `;
              })
              .join("")}
          </div>
        </aside>

        <!-- Right Main Area: Embedded Interactive PDF Viewer -->
        <div class="pdf-frame-panel">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:0.75rem;padding:0.25rem 0.4rem;color:#fff;">
            <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">
              <span class="badge badge-ok" id="pdf-current-page-badge">Trang ${page} / ${ch.slideCount}</span>
              <strong style="font-size:0.95rem;">${ch.title}</strong>
            </div>
            <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" style="background:rgba(255,255,255,0.1);color:#fff;border-color:rgba(255,255,255,0.2);" onclick="navigateTo('chapter', ${ch.id})">
                📖 Mở Ebook &amp; Lời giải Bài tập Ch.${ch.id}
              </button>
              <a
                id="pdf-external-link"
                href="${ch.pdfFile}#page=${page}"
                target="_blank"
                class="btn btn-primary btn-sm"
              >
                Mở file PDF tab mới (Trang ${page}) &nearr;
              </a>
            </div>
          </div>
          <div id="embedded-pdf-iframe-holder">
            <iframe src="${ch.pdfFile}#page=${page}" style="width:100%;height:78vh;border:none;border-radius:12px;" title="Slide PDF ${ch.title} - Trang ${page}"></iframe>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== LIGHTBOX WITH ZOOM & PREV/NEXT & PDF JUMP ====================
  window.openDiagramLightbox = function (dKey) {
    const allList = getAllDiagramsList();
    const idx = allList.findIndex((item) => item.key === dKey);
    const item = idx >= 0 ? allList[idx] : null;
    const d = window.MMT_DIAGRAMS[dKey];
    if (!d) return;

    currentLightboxKey = dKey;
    currentLightboxZoom = 1;

    const lb = document.getElementById("lightbox-modal");
    const title = document.getElementById("lightbox-title");
    const body = document.getElementById("lightbox-body");
    const counter = document.getElementById("lightbox-counter");
    const pdfBtn = document.getElementById("lightbox-pdf-btn");
    const zoomReset = document.getElementById("lightbox-zoom-reset");

    if (!lb || !title || !body) return;

    const chId = item ? item.chapterId : d.chapterId || 1;
    const pdfPage = item ? item.pdfPage : d.pdfPage || DIAGRAM_DEFAULT_PAGE[dKey] || 1;

    title.textContent = d.title;
    if (counter && idx >= 0) {
      counter.textContent = `${idx + 1} / ${allList.length} · Ch.${chId}`;
    }
    if (zoomReset) zoomReset.textContent = "100%";
    if (pdfBtn) {
      pdfBtn.textContent = `📄 Xem PDF tại trang ${pdfPage}`;
    }

    body.innerHTML = `
      <div id="lightbox-svg-stage">
        <div id="lightbox-svg-inner" style="width:100%;">
          ${d.svg}
        </div>
      </div>
      <p style="margin-top:0.85rem;color:var(--ink-2);font-size:0.92rem;text-align:center;">
        📌 ${d.caption}
      </p>
    `;
    lb.classList.add("open");
  };

  window.zoomLightbox = function (delta) {
    currentLightboxZoom = Math.min(2.4, Math.max(0.6, currentLightboxZoom + delta));
    applyLightboxZoom();
  };

  window.resetLightboxZoom = function () {
    currentLightboxZoom = 1;
    applyLightboxZoom();
  };

  function applyLightboxZoom() {
    const inner = document.getElementById("lightbox-svg-inner");
    const zoomReset = document.getElementById("lightbox-zoom-reset");
    const pct = Math.round(currentLightboxZoom * 100);
    if (inner) inner.style.width = `${pct}%`;
    if (zoomReset) zoomReset.textContent = `${pct}%`;
  }

  window.stepLightboxDiagram = function (dir) {
    const allList = getAllDiagramsList();
    if (allList.length === 0) return;
    const curIdx = allList.findIndex((item) => item.key === currentLightboxKey);
    const nextIdx =
      curIdx < 0
        ? 0
        : (curIdx + dir + allList.length) % allList.length;
    window.openDiagramLightbox(allList[nextIdx].key);
  };

  window.jumpToLightboxPdf = function () {
    const allList = getAllDiagramsList();
    const item = allList.find((it) => it.key === currentLightboxKey);
    const d = window.MMT_DIAGRAMS[currentLightboxKey];
    const chId = item ? item.chapterId : (d && d.chapterId) || 1;
    const pdfPage =
      item ? item.pdfPage : (d && d.pdfPage) || DIAGRAM_DEFAULT_PAGE[currentLightboxKey] || 1;
    window.closeLightbox();
    window.openPdfViewerAt(chId, pdfPage);
  };

  window.closeLightbox = function () {
    const lb = document.getElementById("lightbox-modal");
    if (lb) lb.classList.remove("open");
  };

  // ==================== 5. INTERACTIVE LAB SIMULATORS ====================
  function renderLabStudio(container, tabId) {
    activeLabTab = Number(tabId) || 1;
    container.innerHTML = `
      <div class="section-title">Phòng Lab Mô phỏng &amp; Giải Bài tập Tự động (5 Chặng)</div>
      <p style="color:var(--ink-2);margin-bottom:1.25rem;">
        Thực hành phương pháp <strong>"Đoán kết quả trước &middot; Nhập thông số chạy thử &middot; Kiểm tra từng bước giải"</strong> cho 5 dạng bài tập cốt lõi trong đề thi Mạng máy tính.
      </p>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:1.5rem;">
        <button type="button" class="btn ${activeLabTab === 1 ? "btn-primary" : "btn-outline"}" onclick="switchLabTab(1)">🧪 Lab 1: Độ trễ &amp; Thông lượng</button>
        <button type="button" class="btn ${activeLabTab === 2 ? "btn-primary" : "btn-outline"}" onclick="switchLabTab(2)">🌐 Lab 2: HTTP RTT &amp; Bản tin</button>
        <button type="button" class="btn ${activeLabTab === 3 ? "btn-primary" : "btn-outline"}" onclick="switchLabTab(3)">🔢 Lab 3: UDP Checksum &amp; ASCII</button>
        <button type="button" class="btn ${activeLabTab === 4 ? "btn-primary" : "btn-outline"}" onclick="switchLabTab(4)">🖧 Lab 4: Chia Subnet &amp; Phân mảnh IP</button>
        <button type="button" class="btn ${activeLabTab === 5 ? "btn-primary" : "btn-outline"}" onclick="switchLabTab(5)">🛡️ Lab 5: Chia đa thức Mã vòng CRC</button>
      </div>
      <div id="lab-studio-content">
        ${renderInlineSimulatorForChapter(activeLabTab)}
      </div>
    `;
  }

  window.switchLabTab = function (tabId) {
    activeLabTab = Number(tabId);
    const main = document.getElementById("app-main");
    if (currentView === "lab" && main) {
      renderLabStudio(main, activeLabTab);
    }
  };

  function renderInlineSimulatorForChapter(chId) {
    if (chId === 1) {
      return `
        <div class="sim-box">
          <span class="badge badge-teal" style="margin-bottom:0.4rem;">PHÒNG LAB TƯƠNG TÁC CHƯƠNG 1</span>
          <h3 style="font-size:1.18rem;font-weight:800;">Máy tính Độ trễ (d_trans, d_prop, d_end-to-end) &amp; Thông lượng</h3>
          <div class="sim-controls">
            <div class="sim-field">
              <label>Kích thước gói L (Bytes)</label>
              <input type="number" id="sim1-L" value="1000" min="1" />
            </div>
            <div class="sim-field">
              <label>Tốc độ truyền R (Mbps)</label>
              <input type="number" id="sim1-R" value="1" step="0.1" min="0.001" />
            </div>
            <div class="sim-field">
              <label>Khoảng cách d (km)</label>
              <input type="number" id="sim1-d" value="6000" min="0" />
            </div>
            <div class="sim-field">
              <label>Vận tốc s (×10⁸ m/s)</label>
              <input type="number" id="sim1-s" value="2.5" step="0.1" min="0.1" />
            </div>
            <div class="sim-field">
              <label>Số chặng Liên kết (N)</label>
              <input type="number" id="sim1-N" value="2" min="1" />
            </div>
            <div class="sim-field">
              <label>Trễ xử lý d_proc (ms)</label>
              <input type="number" id="sim1-proc" value="2" step="0.1" min="0" />
            </div>
            <button type="button" class="btn btn-primary" onclick="runSimChapter1()">⚡ Tính toán ngay</button>
          </div>
          <div class="sim-output" id="sim1-out">Bấm "Tính toán ngay" để xem từng bước giải...</div>
        </div>
      `;
    }
    if (chId === 2) {
      return `
        <div class="sim-box">
          <span class="badge badge-teal" style="margin-bottom:0.4rem;">PHÒNG LAB TƯƠNG TÁC CHƯƠNG 2</span>
          <h3 style="font-size:1.18rem;font-weight:800;">Mô phỏng Thời gian tải Web: Non-Persistent vs Persistent HTTP</h3>
          <div class="sim-controls">
            <div class="sim-field">
              <label>Số ảnh / objects trong trang HTML</label>
              <input type="number" id="sim2-objs" value="10" min="0" />
            </div>
            <div class="sim-field">
              <label>RTT giữa Client &amp; Web Server (ms)</label>
              <input type="number" id="sim2-rtt" value="50" min="1" />
            </div>
            <div class="sim-field">
              <label>Số bước truy vấn DNS (0 nếu đã cache)</label>
              <input type="number" id="sim2-dns" value="2" min="0" />
            </div>
            <button type="button" class="btn btn-primary" onclick="runSimChapter2()">⚡ So sánh Non-Persistent &amp; Persistent</button>
          </div>
          <div class="sim-output" id="sim2-out">Bấm nút để xem sự chênh lệch số RTT và tổng thời gian phản hồi...</div>
        </div>
      `;
    }
    if (chId === 3) {
      return `
        <div class="sim-box">
          <span class="badge badge-teal" style="margin-bottom:0.4rem;">PHÒNG LAB TƯƠNG TÁC CHƯƠNG 3</span>
          <h3 style="font-size:1.18rem;font-weight:800;">Máy tính Internet Checksum 16-bit &amp; Đóng gói gói tin UDP từ chuỗi ASCII</h3>
          <div class="sim-controls">
            <div class="sim-field">
              <label>Cổng nguồn (Source Port)</label>
              <input type="number" id="sim3-src" value="46900" min="0" max="65535" />
            </div>
            <div class="sim-field">
              <label>Cổng đích (Dest Port)</label>
              <input type="number" id="sim3-dst" value="80" min="0" max="65535" />
            </div>
            <div class="sim-field">
              <label>Thông điệp ASCII (VD: &lt;!do)</label>
              <input type="text" id="sim3-msg" value="<!do" />
            </div>
            <button type="button" class="btn btn-primary" onclick="runSimChapter3()">⚡ Đóng gói UDP &amp; Tính Checksum</button>
          </div>
          <div class="sim-output" id="sim3-out">Mặc định đang để bài tập 6 trang 22 (thông điệp "&lt;!do", Source Port 46900, Dest Port 80). Bấm nút để giải từng bước!</div>
        </div>
      `;
    }
    if (chId === 4) {
      return `
        <div class="sim-box">
          <span class="badge badge-teal" style="margin-bottom:0.4rem;">PHÒNG LAB TƯƠNG TÁC CHƯƠNG 4</span>
          <h3 style="font-size:1.18rem;font-weight:800;">Công cụ Giải Bài tập Chia Mạng Con (Subnetting) &amp; Phân mảnh IPv4 (MTU)</h3>
          <div class="sim-controls">
            <div class="sim-field">
              <label>Địa chỉ IP / CIDR (VD: 192.168.1.0/24)</label>
              <input type="text" id="sim4-cidr" value="139.12.0.0/16" />
            </div>
            <div class="sim-field">
              <label>Số mạng con cần chia (K)</label>
              <input type="number" id="sim4-k" value="5" min="1" max="1024" />
            </div>
            <div class="sim-field">
              <label>Gói IP cần phân mảnh (Bytes)</label>
              <input type="number" id="sim4-pkt" value="3000" min="28" />
            </div>
            <div class="sim-field">
              <label>MTU đường truyền (Bytes)</label>
              <input type="number" id="sim4-mtu" value="500" min="68" />
            </div>
            <button type="button" class="btn btn-primary" onclick="runSimChapter4()">⚡ Chia Subnet &amp; Phân mảnh IP</button>
          </div>
          <div class="sim-output" id="sim4-out">Bấm nút để xem bảng chia mạng con và bảng các mảnh IP Fragmentation...</div>
        </div>
      `;
    }
    return `
      <div class="sim-box">
        <span class="badge badge-teal" style="margin-bottom:0.4rem;">PHÒNG LAB TƯƠNG TÁC CHƯƠNG 5</span>
        <h3 style="font-size:1.18rem;font-weight:800;">Máy tính Chia đa thức Mã vòng CRC (Phép chia XOR) &amp; Kiểm tra lỗi</h3>
        <div class="sim-controls">
          <div class="sim-field">
            <label>Chuỗi dữ liệu nhị phân D</label>
            <input type="text" id="sim5-d" value="10100101" />
          </div>
          <div class="sim-field">
            <label>Chuỗi sinh nhị phân G (VD: 10011 cho x⁴+x+1)</label>
            <input type="text" id="sim5-g" value="10011" />
          </div>
          <button type="button" class="btn btn-primary" onclick="runSimChapter5()">⚡ Tính Mã dư CRC (R) &amp; &lt;D, R&gt;</button>
        </div>
        <div class="sim-output" id="sim5-out">Mặc định đang để Bài tập 1 trang 19 (D = 10100101, G = 10011). Bấm nút để xem phép chia XOR!</div>
      </div>
    `;
  }

  // Simulator 1 Logic
  window.runSimChapter1 = function () {
    const L_bytes = parseFloat(document.getElementById("sim1-L").value) || 1000;
    const R_mbps = parseFloat(document.getElementById("sim1-R").value) || 1;
    const d_km = parseFloat(document.getElementById("sim1-d").value) || 6000;
    const s_e8 = parseFloat(document.getElementById("sim1-s").value) || 2.5;
    const N = parseInt(document.getElementById("sim1-N").value) || 1;
    const d_proc_ms =
      parseFloat(document.getElementById("sim1-proc").value) || 0;

    const L_bits = L_bytes * 8;
    const R_bps = R_mbps * 1e6;
    const d_m = d_km * 1000;
    const s_ms = s_e8 * 1e8;

    const d_trans_ms = (L_bits / R_bps) * 1000;
    const d_prop_ms = (d_m / s_ms) * 1000;
    const total_e2e_ms = N * (d_trans_ms + d_prop_ms) + (N - 1) * d_proc_ms;

    document.getElementById("sim1-out").innerHTML = `
[1] Đổi đơn vị chuẩn:
    • Kích thước gói L = ${L_bytes} Bytes × 8 = ${L_bits.toLocaleString()} bits
    • Tốc độ truyền R  = ${R_mbps} Mbps = ${R_bps.toLocaleString()} bps
    • Chiều dài cáp d  = ${d_km} km = ${d_m.toLocaleString()} mét

[2] Tính độ trễ trên 1 chặng liên kết:
    • Trễ truyền tin (d_trans = L / R)   = ${L_bits} / ${R_bps} = ${d_trans_ms.toFixed(4)} ms
    • Trễ lan truyền (d_prop  = d / s)   = ${d_m} / (${s_e8}×10⁸) = ${d_prop_ms.toFixed(4)} ms

[3] Tổng độ trễ Đầu cuối (End-to-End Delay qua N = ${N} liên kết, ${N - 1} switch/router ở giữa):
    • d_end-to-end = ${N} × (${d_trans_ms.toFixed(3)} + ${d_prop_ms.toFixed(3)}) + ${N - 1} × ${d_proc_ms} ms
                   = <strong style="color:#34d399;font-size:1.05rem;">${total_e2e_ms.toFixed(4)} ms</strong> (${(total_e2e_ms / 1000).toFixed(6)} giây)
    `.trim();
  };

  // Simulator 2 Logic
  window.runSimChapter2 = function () {
    const N = parseInt(document.getElementById("sim2-objs").value) || 0;
    const rtt = parseFloat(document.getElementById("sim2-rtt").value) || 50;
    const dnsSteps = parseInt(document.getElementById("sim2-dns").value) || 0;

    const totalObjs = 1 + N; // 1 HTML + N referenced objects
    const nonPersRTT = dnsSteps + totalObjs * 2;
    const persNoPipeRTT = dnsSteps + 1 + totalObjs;
    const persPipeRTT = dnsSteps + 1 + 1 + (N > 0 ? 1 : 0);

    document.getElementById("sim2-out").innerHTML = `
• Tổng số đối tượng cần tải = 1 file HTML gốc + ${N} objects tham chiếu = ${totalObjs} objects.
• Thời gian phân giải DNS ban đầu = ${dnsSteps} RTT = ${dnsSteps * rtt} ms.

1. NON-PERSISTENT HTTP (Mỗi object mở/đóng 1 kết nối TCP mới = 2 RTT/object):
   • Tổng số RTT = ${dnsSteps} (DNS) + ${totalObjs} × 2 = <strong style="color:#fbbf24;">${nonPersRTT} RTT</strong> (${nonPersRTT * rtt} ms)

2. PERSISTENT HTTP - Tuần tự không Pipeline (Giữ 1 kết nối TCP, chỉ tốn 1 RTT bắt tay đầu tiên):
   • Tổng số RTT = ${dnsSteps} (DNS) + 1 (TCP Handshake) + ${totalObjs} = <strong style="color:#38bdf8;">${persNoPipeRTT} RTT</strong> (${persNoPipeRTT * rtt} ms)

3. PERSISTENT HTTP - Có Pipelining (Gửi đồng thời yêu cầu ${N} ảnh ngay khi đọc xong HTML):
   • Tổng số RTT = ${dnsSteps} (DNS) + 1 (TCP) + 1 (HTML) + ${N > 0 ? 1 : 0} (${N} ảnh song song) = <strong style="color:#34d399;">${persPipeRTT} RTT</strong> (${persPipeRTT * rtt} ms)
    `.trim();
  };

  // Simulator 3 Logic
  window.runSimChapter3 = function () {
    const srcPort =
      parseInt(document.getElementById("sim3-src").value) & 0xffff;
    const dstPort =
      parseInt(document.getElementById("sim3-dst").value) & 0xffff;
    const msg = document.getElementById("sim3-msg").value || "";

    const bytes = [];
    for (let i = 0; i < msg.length; i++) {
      bytes.push(msg.charCodeAt(i) & 0xff);
    }
    const udpLen = 8 + bytes.length;
    const paddedBytes = bytes.slice();
    if (paddedBytes.length % 2 === 1) paddedBytes.push(0);

    const words = [srcPort, dstPort, udpLen];
    for (let i = 0; i < paddedBytes.length; i += 2) {
      words.push((paddedBytes[i] << 8) | paddedBytes[i + 1]);
    }

    let sum = 0;
    words.forEach((w) => {
      sum += w;
      if (sum > 0xffff) {
        sum = (sum & 0xffff) + (sum >> 16);
      }
    });
    const checksum = ~sum & 0xffff;

    const toBin16 = (val) =>
      val
        .toString(2)
        .padStart(16, "0")
        .replace(/(.{4})/g, "$1 ")
        .trim();
    const toHex16 = (val) =>
      "0x" + val.toString(16).toUpperCase().padStart(4, "0");

    let dataLines = "";
    for (let i = 3; i < words.length; i++) {
      dataLines += `    W${i + 1} (Data)       = ${toBin16(words[i])}  (${toHex16(words[i])})\n`;
    }

    document.getElementById("sim3-out").innerHTML = `
[1] Chuyển đổi các trường Header &amp; ASCII sang từ 16-bit:
    W1 (Source Port = ${srcPort}) = ${toBin16(srcPort)}  (${toHex16(srcPort)})
    W2 (Dest Port   = ${dstPort})    = ${toBin16(dstPort)}  (${toHex16(dstPort)})
    W3 (UDP Length  = ${udpLen}B)    = ${toBin16(udpLen)}  (${toHex16(udpLen)})
${dataLines.trimEnd()}

[2] Cộng 16-bit có nhớ quay vòng (Wrap-around carry) &amp; Lấy Bù 1:
    • Tổng 16-bit (Sum)      = ${toBin16(sum)}  (${toHex16(sum)})
    • Bù 1 (UDP Checksum)    = <strong style="color:#34d399;">${toBin16(checksum)}  (${toHex16(checksum)})</strong>

[3] Gói tin UDP xuất ra (32-bit / dòng đúng chuẩn bài thi):
    Dòng 1 (Ports):          ${toBin16(srcPort)}   ${toBin16(dstPort)}
    Dòng 2 (Len | Checksum): ${toBin16(udpLen)}   ${toBin16(checksum)}
    `.trim();
  };

  // Simulator 4 Logic
  window.runSimChapter4 = function () {
    const cidrStr = (
      document.getElementById("sim4-cidr").value || "192.168.1.0/24"
    ).trim();
    const K = Math.max(
      1,
      parseInt(document.getElementById("sim4-k").value) || 4
    );
    const pktSize =
      parseInt(document.getElementById("sim4-pkt").value) || 3000;
    const mtu = parseInt(document.getElementById("sim4-mtu").value) || 500;

    const parts = cidrStr.split("/");
    const ipParts = (parts[0] || "192.168.1.0")
      .split(".")
      .map((x) => parseInt(x) || 0);
    let prefix = parseInt(parts[1]);
    if (isNaN(prefix)) {
      if (ipParts[0] < 128) prefix = 8;
      else if (ipParts[0] < 192) prefix = 16;
      else prefix = 24;
    }

    let s = 0;
    while (1 << s < K) s++;
    const newPrefix = Math.min(30, prefix + s);
    const hostBits = 32 - newPrefix;
    const numSubnets = 1 << (newPrefix - prefix);
    const blockSize = Math.pow(2, hostBits);
    const usableHosts = Math.max(0, blockSize - 2);

    const ipInt =
      ((ipParts[0] << 24) |
        (ipParts[1] << 16) |
        (ipParts[2] << 8) |
        ipParts[3]) >>>
      0;
    const maskInt =
      newPrefix === 0 ? 0 : (0xffffffff << (32 - newPrefix)) >>> 0;
    const origMaskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const baseNetInt = (ipInt & origMaskInt) >>> 0;

    const intToIp = (n) =>
      `${(n >>> 24) & 255}.${(n >>> 16) & 255}.${(n >>> 8) & 255}.${n & 255}`;

    let subnetList = "";
    const showCount = Math.min(numSubnets, 8);
    for (let i = 0; i < showCount; i++) {
      const net = (baseNetInt + i * blockSize) >>> 0;
      const bcast = (net + blockSize - 1) >>> 0;
      const firstH = intToIp((net + 1) >>> 0);
      const lastH = intToIp((bcast - 1) >>> 0);
      subnetList += `    Mạng ${i + 1}: Network = ${intToIp(net)}/${newPrefix} | Host: ${firstH} -> ${lastH} | Broadcast = ${intToIp(bcast)}\n`;
    }

    // Fragmentation calculation
    const totalPayload = Math.max(0, pktSize - 20);
    const maxFragData = Math.floor((mtu - 20) / 8) * 8;
    let fragLines = "";
    if (maxFragData >= 8) {
      let rem = totalPayload;
      let offsetBytes = 0;
      let fIdx = 1;
      while (rem > 0 && fIdx <= 12) {
        const curData = Math.min(rem, maxFragData);
        rem -= curData;
        const mf = rem > 0 ? 1 : 0;
        fragLines += `    Mảnh ${fIdx}: Length = ${curData + 20}B (Data ${curData}B) | Flag(MF) = ${mf} | Offset = ${offsetBytes}/8 = ${offsetBytes / 8}\n`;
        offsetBytes += curData;
        fIdx++;
      }
    }

    document.getElementById("sim4-out").innerHTML = `
[A] KẾT QUẢ CHIA MẠNG CON (${cidrStr} chia thành ${K} mạng con):
    • Số bit cần mượn: s = ${newPrefix - prefix} bit (2^${newPrefix - prefix} = ${numSubnets} mạng con)
    • Subnet Mask mới: /${newPrefix} (${intToIp(maskInt)})
    • Số Host khả dụng mỗi mạng con: 2^${hostBits} - 2 = <strong style="color:#34d399;">${usableHosts.toLocaleString()} hosts</strong>
${subnetList.trimEnd()}

[B] KẾT QUẢ PHÂN MẢNH GÓI IP (${pktSize}B = 20B Header + ${totalPayload}B Data qua MTU = ${mtu}B):
    • Payload tối đa mỗi mảnh (chia hết cho 8) = ${maxFragData} Bytes
${fragLines.trimEnd()}
    `.trim();
  };

  // Simulator 5 Logic (CRC XOR Division)
  window.runSimChapter5 = function () {
    const D = (document.getElementById("sim5-d").value || "10100101").replace(
      /[^01]/g,
      ""
    );
    const G = (document.getElementById("sim5-g").value || "10011").replace(
      /[^01]/g,
      ""
    );
    if (!D || G.length < 2) return;

    const r = G.length - 1;
    const padded = D + "0".repeat(r);
    let working = padded.split("").map(Number);
    const gArr = G.split("").map(Number);

    for (let i = 0; i < D.length; i++) {
      if (working[i] === 1) {
        for (let j = 0; j < gArr.length; j++) {
          working[i + j] ^= gArr[j];
        }
      }
    }
    const R = working.slice(D.length).join("");
    const transmitted = D + R;

    document.getElementById("sim5-out").innerHTML = `
[1] Phân tích thông số CRC:
    • Dữ liệu gốc D = ${D} (${D.length} bits)
    • Chuỗi sinh  G = ${G} (${G.length} bits => Bậc đa thức r = ${r} bits)
    • Dịch trái thêm ${r} bit 0: D · 2^${r} = ${D} ${"0".repeat(r)}

[2] Thực hiện chia Modulo-2 (Phép XOR không nhớ) của (${D}${"0".repeat(r)}) cho (${G}):
    • Phần dư CRC (${r} bits): <strong style="color:#fbbf24;font-size:1.05rem;">R = ${R}</strong>
    • Khung truyền đi &lt;D, R&gt;: <strong style="color:#34d399;font-size:1.05rem;">${transmitted}</strong> (chia hết cho G theo modulo-2!)
    `.trim();
  };

  window.resetAllProgress = function () {
    if (confirm("Em có chắc muốn đặt lại toàn bộ tiến độ học tập và điểm Quiz?")) {
      localStorage.removeItem(STORAGE_KEY);
      state = loadState();
      applyReadingSize();
      updateGlobalProgressUI();
      navigateTo("home");
      showToast("Đã đặt lại toàn bộ tiến độ học tập!");
    }
  };

  // Keyboard shortcuts & Scroll progress
  window.addEventListener("scroll", () => {
    const doc = document.documentElement;
    const top = doc.scrollTop || document.body.scrollTop;
    const height = doc.scrollHeight - doc.clientHeight;
    const pct = height > 0 ? Math.min(100, (top / height) * 100) : 0;
    const bar = document.getElementById("reading-progress");
    if (bar) bar.style.width = pct + "%";
  });

  window.addEventListener("keydown", (e) => {
    const lb = document.getElementById("lightbox-modal");
    const isLbOpen = lb && lb.classList.contains("open");
    if (isLbOpen) {
      if (e.key === "Escape") {
        window.closeLightbox();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        window.stepLightboxDiagram(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        window.stepLightboxDiagram(1);
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        window.zoomLightbox(0.2);
      } else if (e.key === "-") {
        e.preventDefault();
        window.zoomLightbox(-0.2);
      }
      return;
    }

    if (e.key === "/" && document.activeElement.tagName !== "INPUT") {
      const inp =
        document.getElementById("home-search-input") ||
        document.getElementById("syllabus-search-input");
      if (inp) {
        e.preventDefault();
        inp.focus();
      }
    }
  });

  window.addEventListener("DOMContentLoaded", () => {
    updateGlobalProgressUI();
    const startView = new URLSearchParams(location.search).get("view");
    navigateTo(["ebook", "slides", "lab", "syllabus", "resources"].includes(startView) ? startView : "home");
  });
})();
