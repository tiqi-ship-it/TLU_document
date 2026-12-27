'use strict';
const nut = (h, t, c = '') => `<a class="btn ${c}" href="#${h}">${t}</a>`;
const daHoc = () => LS.get('done', []);
const giai = (h, t = 'Xem lời giải') => `<details><summary>${t}</summary><div>${h}</div></details>`;
const dapAnSQL = id => SQLEX.find(e => e[0] === id)[4];

/* ---------- Trang chủ ---------- */
const MOTA = ['', 'Vì sao không dùng Excel cho mọi thứ, hệ quản trị làm gì.', 'Vẽ thế giới thật thành sơ đồ trước khi nghĩ tới bảng.', 'Đổi sơ đồ thành các bảng và đặt luật cho dữ liệu.', 'Công cụ để biết cột nào quyết định cột nào.', 'Tách bảng cho hết dư thừa mà không mất thông tin.', 'Hỏi dữ liệu bằng ký hiệu toán, rồi bằng SQL.'];
PAGES['trang-chu'] = {
  t: 'Trang chủ', full: true, html() {
    const d = daHoc(), n = LESSONS.filter(l => d.includes(l.id)).length, next = LESSONS.find(l => !d.includes(l.id)) || LESSONS[0];
    return `<div class="hero"><div class="hero-in"><div><h1>Học Cơ sở dữ liệu từ hai cái bảng</h1><p>Bấm vào một sinh viên. Sợi dây màu xanh chính là khoá ngoại, ý tưởng mà cả môn học này xoay quanh. Bạn không cần biết lập trình trước.</p><div class="row">${nut(next.id, n ? 'Học tiếp: ' + next.t : 'Bắt đầu bài đầu tiên')}${nut('phong-sql', 'Mở phòng SQL', 'two')}</div></div>
<div class="hx" id="hx"><div class="cols">${tbl('SINHVIEN', ['*MaSV', 'HoTen', '>MaLop'], HXS, undefined, undefined, 'sv')}${tbl('LOP', ['*MaLop', 'TenLop'], HXL)}</div><svg aria-hidden="true"><path/><circle r="5"/><circle r="5"/></svg><p id="hxp" aria-live="polite"></p></div></div></div>
<div class="wrap"><h2 style="margin-top:0">Lộ trình</h2><p>${n ? `Bạn đã học ${n} trong ${LESSONS.length} bài.` : `${LESSONS.length} bài, đi đúng thứ tự 6 chương bài giảng. Mỗi bài khoảng 10 đến 25 phút, cuối bài có câu hỏi tự kiểm tra.`}</p><div class="bar" role="img" aria-label="Đã học ${n} trên ${LESSONS.length} bài"><i style="width:${n / LESSONS.length * 100}%"></i></div>
<div class="path">${CHUONG.map((c, i) => i ? `<section><div><h3>${c}</h3><p>${MOTA[i]}</p></div><ul>${LESSONS.filter(l => l.ch === i).map(l => `<li><a href="#${l.id}" class="${d.includes(l.id) ? 'done' : ''}">${l.t}</a></li>`).join('')}</ul></section>` : '').join('')}</div>
<h2>Khi cần dùng ngay</h2><table class="plain"><tbody>
<tr><td><a href="#phong-sql"><b>Phòng SQL</b></a></td><td>Gõ và chạy SQL ngay trên trang, ${SQLEX.length} bài có chấm tự động.</td></tr>
<tr><td><a href="#cong-cu"><b>Công cụ giải bài</b></a></td><td>Nhập đề của bạn: bao đóng, tìm khoá, phủ tối thiểu, dạng chuẩn, tách bảng, Tableau.</td></tr>
<tr><td><a href="#bai-tap"><b>Bài tập chương 4 và 5</b></a></td><td>Toàn bộ bài tập cuối chương trong bài giảng, có lời giải.</td></tr>
<tr><td><a href="#de-thi"><b>Đề thi mẫu</b></a></td><td>Mã đề 3, 60 phút, giải từng câu.</td></tr>
<tr><td><a href="#btl"><b>Bài tập lớn</b></a></td><td>Danh sách việc cần làm theo yêu cầu của môn.</td></tr>
<tr><td><a href="#slide-on"><b>Slide ôn nhanh</b></a></td><td>24 slide “Cấp tốc 3 tiếng” bạn đã có sẵn.</td></tr></tbody></table></div>`;
  }, mount(r) {
    const H = $('#hx', r), rows = $$('[data-sv]', H), lop = $$('table', H)[1].tBodies[0].rows; let cur = 0;
    const draw = () => {
      if (!H.isConnected) return; const s = HXS[cur], j = HXL.findIndex(l => l[0] === s[2]), A = rows[cur].cells[2], B = lop[j]?.cells[0], o = H.getBoundingClientRect();
      rows.forEach((x, i) => x.classList.toggle('on', i === cur)); [...lop].forEach((x, i) => x.classList.toggle('on', i === j)); $('svg', H).style.display = B ? '' : 'none';
      if (B) { const a = A.getBoundingClientRect(), b = B.getBoundingClientRect(), bw = H.clientLeft, x1 = a.right - o.left - bw - 3, y1 = a.top + a.height / 2 - o.top - bw, x2 = b.left - o.left - bw + 3, y2 = b.top + b.height / 2 - o.top - bw, m = (x1 + x2) / 2; $('path', H).setAttribute('d', `M${x1} ${y1}H${m}V${y2}H${x2}`); $$('circle', H).forEach((c, i) => { c.setAttribute('cx', i ? x2 : x1); c.setAttribute('cy', i ? y2 : y1) }) }
      $('#hxp', H).innerHTML = B ? `<b>${esc(s[1])}</b> có MaLop = ${s[2]}, tìm sang bảng LOP thì ra <b>${esc(HXL[j][1])}</b>.` : `<b>${esc(s[1])}</b> có MaLop là NULL: chưa được xếp lớp, nên không có dây nào.`;
    };
    rows.forEach((x, i) => { x.onclick = () => { cur = i; draw() }; x.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cur = i; draw() } } });
    draw(); document.fonts?.ready.then(draw); new ResizeObserver(draw).observe(H);
  }
};
const HXS = [['SV01', 'Văn An', 'K1'], ['SV02', 'Ngọc Bình', 'K1'], ['SV03', 'Hoa Cúc', 'K2'], ['SV04', 'Quốc Dũng', null]], HXL = [['K1', 'CNTT 1'], ['K2', 'CNTT 2'], ['K3', 'HTTT 1']];

/* ---------- Phòng SQL ---------- */
const MAU = {
  truong: [['Xem cả bảng', 'SELECT * FROM SINHVIEN;'], ['Nối hai bảng', 'SELECT HoTen, TenLop\nFROM SINHVIEN SV\nJOIN LOP L ON SV.MaLop = L.MaLop;'], ['Gom nhóm', 'SELECT MaLop, COUNT(*) AS SoSV\nFROM SINHVIEN\nGROUP BY MaLop\nHAVING COUNT(*) >= 2;']],
  cungung: [['Xem cả bảng', 'SELECT * FROM SP;'], ['Nối ba bảng', "SELECT Sname, Pname, Qty\nFROM S\nJOIN SP ON S.S# = SP.S#\nJOIN P ON P.P# = SP.P#;"], ['Truy vấn lồng', "SELECT Sname FROM S\nWHERE S# IN (SELECT S# FROM SP WHERE P# = 'P1');"]],
  duan: [['Xem cả bảng', 'SELECT * FROM DU_AN;'], ['Dự án và giám đốc', 'SELECT TenDA, HoTen, TrinhDo\nFROM DU_AN DA\nJOIN NHAN_VIEN NV ON DA.GD_DA = NV.MaNV;']],
  shop: [['Xem sản phẩm', 'SELECT * FROM SAN_PHAM;'], ['Doanh thu từng hoá đơn', 'SELECT MaHD, SUM(SoLuongBan * DonGiaBan) AS TongTien\nFROM CHI_TIET_HOA_DON\nGROUP BY MaHD\nORDER BY TongTien DESC;']]
};
const MUC = ['', 'Cơ bản', 'Trung bình', 'Nâng cao'];
PAGES['phong-sql'] = {
  t: 'Phòng SQL', html: () => `<h1>Phòng SQL</h1><p class="lead">Gõ SQL và chạy ngay tại đây, không phải cài gì. Cứ thử thoải mái: hỏng thì bấm “Khôi phục dữ liệu”.</p>
<div class="chips" role="group" aria-label="Chọn cơ sở dữ liệu">${Object.entries(DBS).map(([k, d]) => `<button data-db="${k}">${d.ten}</button>`).join('')}</div><p class="how" id="dbm"></p><div id="ds"></div><div class="lab"><header>Viết tự do</header><div><div class="row sm" id="mau"></div><div id="box"></div></div></div>
<h2>Bài tập chấm tự động</h2><p id="sqlp"></p><div class="row sm" role="group" aria-label="Lọc mức độ">${['Tất cả', ...MUC.slice(1)].map((m, i) => `<button data-m="${i}">${m}</button>`).join('')}</div><div id="exs"></div>
${warn(`<p>Máy chạy ở đây là <b>SQLite</b>, có lớp chuyển đổi để hiểu các lệnh SQL Server cơ bản (N'…', TOP, YEAR, MONTH, GETDATE, LEN, ISNULL, GO). Phần lớn câu SELECT chạy giống nhau. Khác biệt cần nhớ:</p><ul><li>SQL Server bắt mọi cột không gộp phải có trong GROUP BY, ở đây thì bỏ qua.</li><li>SQL Server cắt phần lẻ khi AVG hoặc chia hai số nguyên. Ở đây AVG vẫn có phần lẻ.</li><li>SQL Server thường so sánh chuỗi không phân biệt hoa thường, ở đây thì có.</li><li>Ở đây không kiểm tra độ dài và kiểu dữ liệu chặt như SQL Server.</li></ul><p>Bài tập lớn cần nộp trên SQL Server, nên hãy chạy lại trong SSMS trước khi nộp.</p>`, 'Khác với SQL Server ở đâu?')}`,
  mount(r) {
    let db = LS.get('db', 'truong'), m = 0; if (!DBS[db]) db = 'truong';
    const exs = () => {
      const ok = LS.get('sqlok', []), L = SQLEX.filter(e => e[1] === db && (!m || e[2] === m));
      $('#sqlp', r).textContent = `Đã giải ${SQLEX.filter(e => ok.includes(e[0])).length} trong ${SQLEX.length} bài của cả bốn bộ dữ liệu. Đang hiện bài của bộ “${DBS[db].ten}”.`;
      $$('[data-m]', r).forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === m));
      $('#exs', r).innerHTML = L.map((e, i) => `<div class="ex"><p style="margin-bottom:4px"><b>${i + 1}. ${e[3]}</b></p><p class="how">${MUC[e[2]]}<span data-ok>${ok.includes(e[0]) ? ', đã giải đúng' : ''}</span></p><div class="row sm"><button data-e="${e[0]}">Làm bài này</button></div><div class="bx"></div>${e[5] ? giai(`<p>${esc(e[5])}</p>`, 'Gợi ý') : ''}${giai(sql(dep(e[4])) + '<p class="how">Có thể có cách viết khác. Máy chấm theo kết quả trả về, không theo cách viết.</p>')}</div>`).join('') || '<p>Bộ dữ liệu này không có bài ở mức đã chọn. Chọn “Tất cả” để xem các bài khác.</p>';
      $$('[data-e]', r).forEach(b => b.onclick = () => { const e = SQLEX.find(x => x[0] === b.dataset.e), P = b.closest('.ex'); b.parentNode.hidden = true; sqlBox($('.bx', P), { db: e[1], key: e[0], q: '', sol: e[4], onOk() { const k = LS.get('sqlok', []); if (!k.includes(e[0])) LS.set('sqlok', [...k, e[0]]); $('[data-ok]', P).textContent = ', đã giải đúng'; $('#sqlp', r).textContent = `Đã giải ${LS.get('sqlok', []).length} trong ${SQLEX.length} bài của cả bốn bộ dữ liệu. Đang hiện bài của bộ “${DBS[db].ten}”.` } }); $('textarea', P).focus() });
    };
    const chon = k => {
      db = k; LS.set('db', k); $$('[data-db]', r).forEach(b => b.setAttribute('aria-pressed', b.dataset.db === k)); $('#dbm', r).textContent = DBS[k].mota + '.'; $('#ds', r).innerHTML = schemaHtml(k); $('#ds details', r).open = true;
      const B = sqlBox($('#box', r), { db: k, q: MAU[k][0][1] }); $('#mau', r).innerHTML = MAU[k].map((x, i) => `<button data-i="${i}">${x[0]}</button>`).join(''); $$('#mau button', r).forEach(b => b.onclick = () => { B.set(MAU[k][b.dataset.i][1]); B.go() }); exs();
    };
    $$('[data-db]', r).forEach(b => b.onclick = () => chon(b.dataset.db)); $$('[data-m]', r).forEach(b => b.onclick = () => { m = +b.dataset.m; exs() }); chon(db);
  }
};
// Xuống dòng cho câu lệnh dài để dễ đọc
const dep = s => s.replace(/\s+(FROM|WHERE|GROUP BY|HAVING|ORDER BY|LEFT JOIN|JOIN|UNION|INTERSECT|EXCEPT|AND EXISTS|AND NOT EXISTS)\b/g, (x, k, i) => { const t = s.slice(0, i); return (t.split('(').length === t.split(')').length ? '\n' : ' ') + k });

/* ---------- Công cụ ---------- */
PAGES['cong-cu'] = {
  t: 'Công cụ giải bài', html: () => `<h1>Công cụ giải bài phụ thuộc hàm</h1><p class="lead">Nhập đề của bạn hoặc chọn một đề có sẵn trong danh sách. Máy trình bày từng bước để bạn đối chiếu với bài tự làm.</p>
<div class="plus"><b>Cách nhập</b><p>Tập thuộc tính: <code>ABCDE</code> hoặc <code>MaSV, HoTen, MaLop</code>. Phụ thuộc hàm: <code>A-&gt;BC; CD-&gt;E</code>, dùng <code>-&gt;</code> hoặc <code>→</code>, ngăn nhau bằng dấu chấm phẩy hoặc xuống dòng.</p></div>
${[['baoDong', 'Bao đóng'], ['timKhoa', 'Tìm khoá'], ['phuToiThieu', 'Phủ tối thiểu'], ['dangChuan', 'Dạng chuẩn'], ['tachBang', 'Tách bảng'], ['tableau', 'Tableau']].map(([k, t]) => `<h2>${t}</h2>${use(k)}`).join('')}`
};

/* ---------- Bài tập chương ---------- */
const bt = (n, de, loi) => `<div class="ex" id="bt-${n.replace('.', '-')}"><h3 style="margin-top:0">Bài ${n}</h3>${de}${giai(loi)}</div>`;
PAGES['bai-tap'] = {
  t: 'Bài tập chương 4 và 5', html: () => `<h1>Bài tập chương 4 và 5</h1><p class="lead">Đủ các bài cuối chương trong bài giảng. Hãy tự làm ra giấy trước, sau đó mới mở lời giải.</p><p>Lời giải ở đây do trang này soạn, không phải đáp án chính thức của giảng viên. Các kết quả về khoá, phủ và dạng chuẩn đã được kiểm tra lại bằng <a href="#cong-cu">công cụ</a>.</p>
<h2>Chương 4: phụ thuộc hàm và khoá</h2>
${bt('4.1', `<p>Cho R(A,B,C,D,E,G,H), F = {AB→C; B→D; CD→E; CE→GH; G→A}. Vận dụng hệ tiên đề Armstrong tìm chuỗi suy diễn cho: (a) AB→E, (b) BG→C, (c) AB→G.</p>`, `<p><b>(a) AB → E</b></p><ol><li>AB → C (giả thiết)</li><li>B → D (giả thiết), tăng trưởng thêm A: AB → AD, tách: AB → D</li><li>Hợp 1 và 2: AB → CD</li><li>CD → E (giả thiết), bắc cầu với 3: <b>AB → E</b></li></ol><p><b>(b) BG → C</b></p><ol><li>G → A (giả thiết), tăng trưởng thêm B: BG → AB</li><li>AB → C (giả thiết), bắc cầu: <b>BG → C</b></li></ol><p><b>(c) AB → G</b></p><ol><li>AB → C (giả thiết), AB → E (kết quả câu a), hợp: AB → CE</li><li>CE → GH (giả thiết), bắc cầu: AB → GH</li><li>Tách: <b>AB → G</b></li></ol>`)}
${bt('4.2', `<p>Cho R(U), U = ABCDEG, F = {A→C, AC→D, D→EG, G→B, A→D, CG→A}.</p><ol><li>Chứng minh AB→E và AD→BC suy diễn được từ F.</li><li>Tính A⁺ và (AC)⁺.</li><li>Tìm tất cả các khoá của R.</li></ol>`, `<p><b>1.</b> (AB)⁺: có A nên lấy C, D; có D nên lấy E, G. Chứa E, vậy <b>AB → E</b>. (AD)⁺: có A nên lấy C; có D nên lấy E, G; có G nên lấy B. Chứa B và C, vậy <b>AD → BC</b>.</p><p><b>2.</b> A⁺ = A → AC → ACD → ACDEG → ABCDEG = U. Vì A⁺ đã bằng U nên (AC)⁺ = U.</p><p><b>3.</b> Mọi thuộc tính đều có mặt ở vế phải nên K₀ = ∅, phải thử từng cỡ.</p><ul><li>Một thuộc tính: A⁺ = U nên <b>A</b> là khoá. C⁺ = C, D⁺ = DEGB, G⁺ = GB, B⁺ = B, E⁺ = E đều chưa đủ.</li><li>Hai thuộc tính không chứa A: (CD)⁺ có D nên lấy E, G; có C, G nên lấy A; suy ra U. (CG)⁺ lấy A, suy ra U. Các cặp khác không có đủ.</li></ul><p>Ba khoá tối thiểu: <b>A, CD, CG</b>.</p>`)}
${bt('4.3', `<p>Xác định khoá của:</p><ul><li>Q1(ABCDEH), F = {AB→C; CD→E; AH→B; B→D; A→D}</li><li>Q2(ABCDMNPQ), F = {AM→NB; BN→CM; A→P; D→M; PC→A; DQ→A}</li><li>Q3(MNPQRSTUW), F = {M→W; MR→T; T→R; QR→T; M→U; MT→P; NP→Q; UW→R}</li></ul>`, `<p><b>Q1.</b> Vế phải có C, E, B, D. Không có A, H nên K₀ = AH. (AH)⁺ = AH + B + D + C + E = U. Khoá duy nhất: <b>AH</b>.</p><p><b>Q2.</b> Không ở vế phải: D, Q. (DQ)⁺ = DQ + M (từ D) + A (từ DQ) + N, B (từ AM) + C (từ BN) + P (từ A) = U. Khoá duy nhất: <b>DQ</b>.</p><p><b>Q3.</b> Không ở vế phải: M, N và S (S không có mặt trong F). (MNS)⁺ = MNS + W, U + R (từ UW) + T (từ MR) + P (từ MT) + Q (từ NP) = U. Khoá duy nhất: <b>MNS</b>.</p>`)}
${bt('4.4', `<p>Cho R(ABCD), F = {A→BC, B→C, AB→D} và Q(ABCDEI), G = {A→C, AB→C, C→DI, CD→I, EC→AB, EI→C}. Tìm tất cả các khoá của R, Q và phủ tối thiểu của F, G.</p>`, `<p><b>R:</b> A không ở vế phải, A⁺ = ABCD = U nên khoá duy nhất là <b>A</b>.</p><p><b>Fc:</b> tách thành A→B, A→C, B→C, AB→D. Trong AB→D, B thừa vì A⁺ có D: còn A→D. A→C thừa vì A→B→C. Kết quả <b>{A→B, B→C, A→D}</b>.</p><p><b>Q:</b> E không ở vế phải nên có trong mọi khoá. E⁺ = E chưa đủ. Thêm một thuộc tính: (AE)⁺: C, rồi D, I, rồi B = U. (CE)⁺: A, B, D, I = U. (EI)⁺: C rồi như trên = U. (BE)⁺ và (DE)⁺ không đủ. Ba khoá: <b>AE, CE, EI</b>.</p><p><b>Gc:</b> AB→C thừa B, trùng A→C. CD→I thừa D, trùng C→I. Kết quả <b>{A→C, C→D, C→I, EC→A, EC→B, EI→C}</b>.</p>`)}
<h2>Chương 5: chuẩn hoá</h2>
${bt('5.1', `<p>Khảo sát thu được mẫu “Giấy xác nhận kết quả học tập” gồm: họ tên, nơi sinh, ngày sinh, ngành, khoa, lớp, hệ, niên khoá; bảng điểm có STT, mã môn, tên môn, số TC, điểm QT, điểm thi, điểm môn, ghi chú. Hãy thiết kế CSDL lưu thông tin đó (ràng buộc tự thêm cho phù hợp).</p>`, `<p>Đây là <b>một</b> phương án. Khi làm bài, hãy ghi rõ giả thiết của bạn.</p><p><b>Bước 1, chọn thuộc tính.</b> Bỏ STT (chỉ để đếm dòng) và Điểm môn (tính được từ điểm QT và điểm thi). Thêm mã SV, mã ngành, mã khoa, mã lớp vì tên có thể trùng.</p><p><b>Bước 2, giả thiết:</b> mỗi lớp thuộc một ngành, một hệ, một niên khoá; mỗi ngành thuộc một khoa; mỗi môn mỗi sinh viên giữ một kết quả.</p><pre>MaSV → HoTen, NgaySinh, NoiSinh, MaLop
MaLop → TenLop, He, NienKhoa, MaNganh
MaNganh → TenNganh, MaKhoa
MaKhoa → TenKhoa
MaMon → TenMon, SoTC
MaSV, MaMon → DiemQT, DiemThi, GhiChu</pre><p><b>Bước 3, tách:</b> khoá của bảng gộp là (MaSV, MaMon). Phụ thuộc bộ phận tách ra SINHVIEN và MONHOC. Phụ thuộc bắc cầu tách ra LOP, NGANH, KHOA.</p><pre>KHOA     (<u>MaKhoa</u>, TenKhoa)
NGANH    (<u>MaNganh</u>, TenNganh, MaKhoa)
LOP      (<u>MaLop</u>, TenLop, He, NienKhoa, MaNganh)
SINHVIEN (<u>MaSV</u>, HoTen, NgaySinh, NoiSinh, MaLop)
MONHOC   (<u>MaMon</u>, TenMon, SoTC)
KETQUA   (<u>MaSV, MaMon</u>, DiemQT, DiemThi, GhiChu)</pre><p>Mọi bảng đều có vế trái là khoá nên đạt BCNF.</p>`)}
${bt('5.2', `<p>Xét dạng chuẩn của các lược đồ:</p><ol><li>Q(ABCD), F = {A→B, C→D}</li><li>Q(ABCD), F = {AB→C, C→D}</li><li>Q(ABCD), F = {AB→CD, CD→AB, C→B}</li><li>Q(ABCDE), F = {AB→CD, D→E, DE→ABC}</li><li>Q(ABCDEF), F = {AB→E, AC→F, AD→B, B→C, C→D}</li></ol>`, `<ol><li>Khoá AC. A→B: B phụ thuộc một phần khoá. <b>1NF</b>.</li><li>Khoá AB. C→D: C không phải siêu khoá, D không khoá, là bắc cầu. <b>2NF</b>.</li><li>Khoá AB, CD và cả AC (vì C→B). Mọi thuộc tính đều là thuộc tính khoá nên đạt 3NF. C→B có C không phải siêu khoá nên không đạt BCNF. <b>3NF</b>.</li><li>D⁺: D→E, rồi DE→ABC, vậy D là khoá. Khoá còn lại AB. Vế trái AB, D, DE đều là siêu khoá. <b>BCNF</b>.</li><li>A phải có trong khoá. (AB)⁺, (AC)⁺, (AD)⁺ đều bằng U nên có ba khoá. Thuộc tính không khoá là E, F, phụ thuộc đầy đủ và trực tiếp. B→C, C→D có vế phải là thuộc tính khoá nên 3NF cho phép, nhưng B, C không phải siêu khoá. <b>3NF</b>.</li></ol>`)}
${bt('5.3', `<p>Cho Q(ABCDEF), F = {C→F, E→A, CE→D, A→B}. Xác định khoá; phân rã về BCNF bảo toàn thông tin; phân rã về 3NF bảo toàn thông tin và phụ thuộc hàm.</p>`, `<p><b>Khoá:</b> C, E không ở vế phải. (CE)⁺ = CE + F + A + D + B = U. Khoá duy nhất <b>CE</b>. Q đang ở 1NF vì C→F là phụ thuộc bộ phận.</p><p><b>Về BCNF:</b></p><ol><li>C→F vi phạm: tách (CF) và (ABCDE).</li><li>Trên (ABCDE), A→B vi phạm: tách (AB) và (ACDE).</li><li>Trên (ACDE), E→A vi phạm: tách (EA) và (CDE).</li></ol><p>Kết quả: <b>(CF), (AB), (AE), (CDE)</b>.</p><p><b>Về 3NF:</b> F đã là phủ tối thiểu, mỗi phụ thuộc hàm cho một bảng: (CF), (AE), (CDE), (AB). Bảng CDE chứa khoá CE nên không cần thêm. Hai cách ra cùng kết quả, và cách tách này bảo toàn cả phụ thuộc hàm.</p>${warn('<p>Nếu chọn E→A trước A→B, bạn tách (EA) và (EBCD), và A→B bị mất. Vẫn đúng BCNF và bảo toàn thông tin nhưng kém hơn. Nên tách từ <b>cuối</b> chuỗi bắc cầu ngược lên.</p>')}`)}
${bt('5.4', `<p>Giả sử bài 5.3 được phân rã thành Q1(CDEF) và Q2(ABE). Hãy xác định F1, F2 và đánh giá phân rã.</p>`, `<p>F1 = {C→F, CE→D}, khoá CE. C→F là phụ thuộc bộ phận nên Q1 ở <b>1NF</b>.</p><p>F2 = {E→A, A→B}, khoá E. A→B là bắc cầu nên Q2 ở <b>2NF</b>.</p><p>Phần chung là E, mà E → AB = Q2 \\ Q1, nên <b>bảo toàn thông tin</b>. F1 ∪ F2 = F nên <b>bảo toàn phụ thuộc hàm</b>. Đúng nhưng chưa tốt: vẫn còn dư thừa, cần tách tiếp.</p>`)}
${bt('5.5', `<p>Nếu bài 5.3 được phân rã thành Q1(CF), Q2(AE), Q3(CDE), Q4(AB). Hãy xác định F1, F2, F3, F4 và đánh giá.</p>`, `<p>F1 = {C→F}, F2 = {E→A}, F3 = {CE→D}, F4 = {A→B}. Khoá lần lượt là C, E, CE, A. Vế trái nào cũng là khoá nên cả bốn đều đạt <b>BCNF</b>. Gộp lại đúng bằng F nên <b>bảo toàn phụ thuộc hàm</b>. Tableau cho dòng Q3 thành toàn a nên <b>bảo toàn thông tin</b>. Đây là phân rã tốt.</p>`)}
${bt('5.6', `<p>VẬNCHUYỂN(TÀU, LOẠITÀU, CHUYẾN, HÀNG, CẢNG, NGÀY). Mỗi tàu thuộc duy nhất một loại. Mỗi chuyến có mã riêng, xác định một tàu chở một khối lượng hàng. Mỗi tàu trong một ngày chỉ cập một cảng duy nhất của một chuyến nào đó. Xác định tập phụ thuộc hàm, dạng chuẩn, và tìm một phân rã tốt.</p>`, `<pre>F = { TÀU → LOẠITÀU ;
      CHUYẾN → TÀU, HÀNG ;
      TÀU, NGÀY → CẢNG, CHUYẾN }</pre><p><b>Khoá:</b> NGÀY không ở vế phải. {TÀU, NGÀY}⁺ = U và {CHUYẾN, NGÀY}⁺ = U. Hai khoá tối thiểu.</p><p><b>Dạng chuẩn:</b> LOẠITÀU không khoá mà phụ thuộc riêng TÀU, một phần của khoá. Vậy chỉ đạt <b>1NF</b>.</p><p><b>Phân rã về 3NF:</b></p><pre>TAU        (<u>TÀU</u>, LOẠITÀU)
CHUYENTAU  (<u>CHUYẾN</u>, TÀU, HÀNG)
CAPCANG    (<u>TÀU, NGÀY</u>, CẢNG, CHUYẾN)</pre><p>Bảo toàn thông tin và phụ thuộc hàm. CAPCANG đạt 3NF nhưng chưa BCNF, vì vẫn có CHUYẾN → TÀU. Nếu ép về BCNF thì mất phụ thuộc hàm TÀU, NGÀY → CẢNG, CHUYẾN, nên dừng ở 3NF là hợp lý.</p>`)}
${bt('5.7', `<p>PHIEUNHAP(số phiếu, ngày, mã NCC, tên NCC, địa chỉ, mã vật tư, tên vật tư, số lượng, đơn vị, đơn giá) với F = {số phiếu → ngày, mã NCC; mã NCC → tên NCC, địa chỉ; mã vật tư → tên vật tư, đơn vị, đơn giá; số phiếu, mã vật tư → số lượng}.</p><p>(a) Tách thành PHIEUNHAP(số phiếu, ngày, mã NCC, mã vật tư, tên vật tư, số lượng, đơn vị, đơn giá) và NHACUNGCAP(mã NCC, tên NCC, địa chỉ). (b) Tách thành PHIEUNHAP(số phiếu, ngày, mã NCC), DONGPHIEU(số phiếu, mã vật tư, số lượng), NHACUNGCAP(mã NCC, tên NCC, địa chỉ), VATTU(mã vật tư, tên vật tư, đơn vị, đơn giá). Mỗi cách đạt dạng chuẩn nào, vì sao?</p>`, `<p><b>(a)</b> NHACUNGCAP có khoá mã NCC, đạt BCNF. PHIEUNHAP có khoá (số phiếu, mã vật tư), mà ngày chỉ phụ thuộc số phiếu, tên vật tư chỉ phụ thuộc mã vật tư. Đó là phụ thuộc bộ phận nên chỉ đạt <b>1NF</b>. Cả CSDL ở 1NF.</p><p><b>(b)</b> Khoá lần lượt: số phiếu; (số phiếu, mã vật tư); mã NCC; mã vật tư. Trong mỗi bảng, vế trái của mọi phụ thuộc hàm đều là khoá. Cả bốn đạt <b>BCNF</b>.</p>${plus('<p>Đề cho mã vật tư → đơn giá, tức là giá không đổi. Nếu thực tế giá thay đổi theo từng lần nhập thì phụ thuộc hàm phải là số phiếu, mã vật tư → đơn giá, và đơn giá nằm ở DONGPHIEU.</p>')}`)}
${bt('5.8', `<p>BANHANG(ngày tháng, mã hàng, tên hàng, đơn giá, số lượng, tổng tiền theo ngày, thanh toán) với F = {mã hàng → tên hàng, đơn giá; ngày tháng → tổng tiền theo ngày, thanh toán; ngày tháng, mã hàng → số lượng}.</p><p>Slide chỉ cho quan hệ và phụ thuộc hàm, không ghi câu hỏi. Ở đây làm theo hướng tự nhiên nhất: tìm khoá, xét dạng chuẩn và chuẩn hoá.</p>`, `<p><b>Khoá:</b> ngày tháng và mã hàng không ở vế phải, bao đóng của cặp này bằng U. Khoá (ngày tháng, mã hàng).</p><p><b>Dạng chuẩn:</b> tên hàng phụ thuộc riêng mã hàng nên chỉ đạt <b>1NF</b>.</p><p><b>Chuẩn hoá:</b></p><pre>MATHANG  (<u>mã hàng</u>, tên hàng, đơn giá)
NGAYBAN  (<u>ngày tháng</u>, tổng tiền theo ngày, thanh toán)
BANHANG  (<u>ngày tháng, mã hàng</u>, số lượng)</pre><p>Cả ba đạt BCNF, bảo toàn thông tin và phụ thuộc hàm. Tổng tiền theo ngày có thể tính từ số lượng × đơn giá, nên theo bước chuẩn bị của quy trình chuẩn hoá thì nên bỏ khỏi bảng.</p>`)}`
};

/* ---------- Đề thi ---------- */
PAGES['de-thi'] = {
  t: 'Đề thi mẫu', html: () => `<h1>Đề thi mẫu, mã đề 3</h1><p class="lead">Đề 60 phút lấy từ tệp bài giải trong thư mục của bạn. Bấm giờ làm thử rồi hãy xem lời giải.</p>
<div class="def"><b>Lược đồ cho câu 1 và câu 2</b><pre>DU_AN     (<u>MaDA</u>, TenDA, NgayBD, TienDauTu, GD_DA)
NHAN_VIEN (<u>MaNV</u>, HoTen, ChuyenNganh, TrinhDo, NgayTuyenDung)
NHAN_SU   (<u>MaDA, MaNV</u>, ViTriChuyenMon)</pre><p>GD_DA là mã nhân viên của giám đốc dự án.</p></div>
<h2>Câu 1. Đại số quan hệ</h2>
<div class="ex"><p>a) Mã và tên các dự án có tiền đầu tư từ 500 đến 1000.</p>${giai('<pre>Π<sub>MaDA, TenDA</sub> ( σ<sub>TienDauTu ≥ 500 ∧ TienDauTu ≤ 1000</sub> (DU_AN) )</pre><p>Lọc dòng trước, lấy cột sau.</p>')}<p>b) Chuyên ngành và trình độ của giám đốc dự án DA-01.</p>${giai('<pre>T1 := Π<sub>GD_DA</sub> ( σ<sub>MaDA = ‘DA-01’</sub> (DU_AN) )\nKQ := Π<sub>ChuyenNganh, TrinhDo</sub> ( T1 ⋈<sub>GD_DA = MaNV</sub> NHAN_VIEN )</pre><p>Hai cột nối khác tên nên phải ghi rõ điều kiện, không dùng kết nối tự nhiên.</p>')}</div>
<h2>Câu 2. SQL</h2>
<div class="ex"><p>a) Viết lệnh tạo bảng DU_AN.</p>${giai(sql(`CREATE TABLE DU_AN (
  MaDA      VARCHAR(10)   PRIMARY KEY,
  TenDA     NVARCHAR(100) NOT NULL,
  NgayBD    DATE,
  TienDauTu DECIMAL(15,2) CHECK (TienDauTu >= 0),
  GD_DA     VARCHAR(10),
  FOREIGN KEY (GD_DA) REFERENCES NHAN_VIEN(MaNV)
);`) + '<p>Bảng NHAN_VIEN phải có trước. Ràng buộc CHECK là phần thêm, không bắt buộc.</p>')}
<p>b) Mã và họ tên nhân viên được tuyển vào tháng 1.</p>${giai(sql(dep(dapAnSQL('d2'))))}<p>c) Số dự án có giám đốc trình độ Thạc sĩ.</p>${giai(sql(dep(dapAnSQL('d3'))))}<p>d) Tên các dự án có cả NV-01 và NV-02 tham gia.</p>${giai(sql(`SELECT TenDA
FROM DU_AN
WHERE MaDA IN (SELECT MaDA FROM NHAN_SU WHERE MaNV = 'NV-01'
               INTERSECT
               SELECT MaDA FROM NHAN_SU WHERE MaNV = 'NV-02');`) + "<p>Viết <code>WHERE MaNV = 'NV-01' AND MaNV = 'NV-02'</code> là sai, vì một dòng chỉ có một MaNV.</p>")}<p>Muốn chạy thử các câu này, mở <a href="#phong-sql">Phòng SQL</a> và chọn bộ “Dự án”.</p></div>
<h2>Câu 3. Mô hình thực thể – liên kết</h2>
<div class="ex"><p>Cho mẫu phiếu đặt hàng qua điện thoại PHIẾU_ĐT(MãĐT, NgàyĐT, MãChiNhánh, ĐịaChỉ, MãHàng, MôTả, SốLượng, ĐơnGiá, KhuyếnMại, ThànhTiền, TổngĐT). Xác định các thuộc tính cần lưu, vẽ sơ đồ ER, cho biết loại liên kết và chuyển về dạng hạn chế.</p>
${giai(`<p><b>Thuộc tính cần lưu:</b> bỏ <b>ThànhTiền</b> (tính từ số lượng, đơn giá, khuyến mại) và <b>TổngĐT</b> (cộng các thành tiền). Còn lại: MãĐT, NgàyĐT, MãChiNhánh, ĐịaChỉ, MãHàng, MôTả, SốLượng, ĐơnGiá, KhuyếnMại.</p>${warn('<p>Bài giải có sẵn trong thư mục giữ lại TổngĐT. Theo định nghĩa thuộc tính suy diễn thì TổngĐT cũng tính được, nên bỏ. Nếu muốn giữ, hãy ghi rõ lý do.</p>', 'Khác với bài giải có sẵn')}<p><b>Liên kết:</b> CHI NHÁNH 1-n PHIẾU ĐT (một phiếu của một chi nhánh). PHIẾU ĐT n-n HÀNG HOÁ (một phiếu nhiều hàng, một hàng ở nhiều phiếu). Liên kết n-n mang theo SốLượng, ĐơnGiá, KhuyếnMại.</p><p><b>Dạng hạn chế:</b> thay liên kết n-n bằng thực thể CHI TIẾT.</p>${erd(800, 145, [['a', 'CHI NHÁNH', 10, 20, 145, ['_MãChiNhánh', 'ĐịaChỉ']], ['b', 'PHIẾU ĐT', 220, 20, 145, ['_MãĐT', 'NgàyĐT']], ['c', 'CHI TIẾT', 430, 20, 145, ['SốLượng', 'ĐơnGiá', 'KhuyếnMại'], 'mid'], ['d', 'HÀNG HOÁ', 640, 20, 145, ['_MãHàng', 'MôTả']]], [['a', 'r', 13, 'b', 'l', 13, '1', 'n'], ['b', 'r', 13, 'c', 'l', 13, '1', 'n'], ['c', 'r', 13, 'd', 'l', 13, 'n', '1']])}`)}</div>
<h2>Câu 4. Chuyển sang mô hình quan hệ</h2>
<div class="ex"><p>Chuyển sơ đồ câu 3 thành các quan hệ, chỉ rõ khoá và dạng chuẩn.</p>${giai(`<pre>CHI_NHANH  (<u>MaChiNhanh</u>, DiaChi)
PHIEU_DT   (<u>MaDT</u>, NgayDT, MaChiNhanh)
HANG_HOA   (<u>MaHang</u>, MoTa)
CHI_TIET   (<u>MaDT, MaHang</u>, SoLuong, DonGia, KhuyenMai)</pre><p>Khoá ngoại: PHIEU_DT.MaChiNhanh, CHI_TIET.MaDT, CHI_TIET.MaHang. Mọi vế trái của phụ thuộc hàm đều là khoá nên cả bốn bảng đạt BCNF, cũng tức là đạt 3NF.</p>`)}</div>`
};

/* ---------- Bài tập lớn ---------- */
const VIEC = [
  ['Phần 1: phân tích và thiết kế', ['Mô tả bài toán: mục đích, đối tượng sử dụng, nghiệp vụ', 'Viết các quy tắc nghiệp vụ thành câu, mỗi quy tắc một dòng', 'Xác định thực thể và thuộc tính (nhóm 5 người: ít nhất 8 thực thể)', 'Xác định liên kết và loại liên kết (nhóm 5 người: ít nhất 7)', 'Vẽ sơ đồ ER mở rộng, kinh điển, rồi hạn chế', 'Chuyển sơ đồ thành các quan hệ, gạch chân khoá, chỉ rõ khoá ngoại', 'Viết tập phụ thuộc hàm cho từng quan hệ', 'Kiểm tra từng quan hệ đạt BCNF chưa, tách nếu chưa']],
  ['Phần 2: cài đặt trên SQL Server', ['Viết lệnh CREATE DATABASE, CREATE TABLE đủ khoá và ràng buộc', 'Nhập ít nhất 20 bản ghi cho mỗi quan hệ', 'Dữ liệu có cả trường hợp thường, trường hợp biên và trùng ở cột không khoá', 'Thử UPDATE và DELETE', 'Chụp lại cảnh ràng buộc chặn dữ liệu sai: trùng khoá, khoá ngoại không tồn tại, vi phạm CHECK', 'Mỗi người viết ít nhất 10 truy vấn, đủ 3 mức độ']],
  ['Các kỹ thuật phải có trong truy vấn', ['GROUP BY và HAVING', 'COUNT, SUM, AVG, MIN, MAX', 'Hàm ngày tháng: YEAR, MONTH, DATEDIFF…', 'Hàm chuỗi: LEFT, LEN, UPPER, LIKE…', 'UNION, INTERSECT, EXCEPT', 'Truy vấn lồng nhau']],
  ['Báo cáo và bảo vệ', ['Báo cáo từ 20 trang, đủ 3 chương', 'Mỗi thành viên giải thích được mọi bảng trong sơ đồ', 'Mỗi thành viên giải thích được từng dòng trong truy vấn của mình']]
];
PAGES.btl = {
  t: 'Bài tập lớn', html: () => `<h1>Bài tập lớn: danh sách việc</h1><p class="lead">Tóm từ tệp yêu cầu bài tập lớn trong thư mục của bạn. Tích vào ô khi xong, trang này nhớ giúp trên trình duyệt đang dùng.</p><p id="ckp"></p>
${VIEC.map(([h, L], i) => `<h2>${h}</h2>${L.map((t, j) => `<label class="ck"><input type="checkbox" data-k="${i}-${j}"><span>${t}</span></label>`).join('')}`).join('')}
<h2>Cách tính điểm</h2><p>Theo slide mở đầu môn học: điểm quá trình chiếm một nửa, gồm kiểm tra thường xuyên 30%, kiểm tra tổng hợp 30%, đồ án 30%, chuyên cần 10%. Thi hết môn chiếm nửa còn lại, hình thức vấn đáp đồ án. Nếu giảng viên thông báo khác thì theo thông báo mới nhất.</p>
<h2>Mẫu để chứng minh ràng buộc hoạt động</h2><p>Yêu cầu có phần thử nhập dữ liệu sai. Chạy từng lệnh, chụp thông báo lỗi, ghi rõ ràng buộc nào đã chặn.</p>
${use('sql', `data-title="Bốn lệnh cố ý sai" data-db="truong" data-q="-- 1. Trùng khoá chính
INSERT INTO SINHVIEN (MaSV, HoTen) VALUES ('SV01', N'Người mới');||-- 2. Khoá ngoại trỏ tới lớp không có
INSERT INTO SINHVIEN (MaSV, HoTen, MaLop) VALUES ('SV90', N'Người mới', 'K9');||-- 3. Vi phạm CHECK: điểm lớn hơn 10
UPDATE DIEM SET DiemThi = 12 WHERE MaSV = 'SV01' AND MaMH = 'CSDL';||-- 4. Bỏ trống cột NOT NULL
INSERT INTO SINHVIEN (MaSV) VALUES ('SV91');"`)}
<h2>Bộ dữ liệu mẫu lớn hơn</h2><p>Phòng SQL có bộ “${DBS.shop.ten}” với ${Object.keys(DBS.shop.bang).length} bảng, lấy từ báo cáo của nhóm bạn. Số điện thoại và email đã thay bằng dữ liệu giả.</p>${schemaHtml('shop')}`,
  mount(r) { const S = LS.get('btl', {}), P = () => $('#ckp', r).innerHTML = `Đã xong <b>${$$('[data-k]:checked', r).length}</b> trong ${$$('[data-k]', r).length} việc.`; $$('[data-k]', r).forEach(c => { c.checked = !!S[c.dataset.k]; c.onchange = () => { S[c.dataset.k] = c.checked; LS.set('btl', S); P() } }); P() }
};

/* ---------- Thuật ngữ ---------- */
const TN = [
  ['Armstrong, hệ tiên đề', 'Ba luật gốc (phản xạ, tăng trưởng, bắc cầu) để suy ra phụ thuộc hàm mới từ những cái đã có.', 'armstrong'],
  ['Bản ghi (record)', 'Một hàng trong bảng. Trong lý thuyết gọi là bộ.', 'quan-he'],
  ['Bao đóng X⁺', 'Tất cả thuộc tính suy ra được khi biết X.', 'bao-dong'],
  ['BCNF', 'Chuẩn mà mọi phụ thuộc hàm không hiển nhiên đều có vế trái là siêu khoá.', 'chuan-cao'],
  ['Bộ (tuple)', 'Một hàng của quan hệ.', 'quan-he'],
  ['CHECK', 'Ràng buộc SQL giới hạn giá trị, ví dụ điểm từ 0 đến 10.', 'rang-buoc'],
  ['Chiếu (Π)', 'Phép lấy một số cột của bảng, bỏ dòng trùng.', 'dai-so'],
  ['Chọn (σ)', 'Phép giữ lại các dòng thoả điều kiện.', 'dai-so'],
  ['Chia (÷)', 'Phép tìm những ai ghép đủ với tất cả phần tử của một tập.', 'ket-noi-chia'],
  ['Chuẩn 1NF', 'Mỗi ô chỉ chứa một giá trị không chia nhỏ.', 'chuan-1nf'],
  ['Chuẩn 2NF', 'Đạt 1NF và không thuộc tính không khoá nào phụ thuộc vào một phần của khoá.', 'chuan-cao'],
  ['Chuẩn 3NF', 'Đạt 2NF và không có phụ thuộc bắc cầu vào khoá.', 'chuan-cao'],
  ['Cơ sở dữ liệu (database)', 'Tập dữ liệu có tổ chức, liên quan với nhau, nhiều người dùng chung được.', 'vi-sao-can-csdl'],
  ['DDL', 'Nhóm lệnh định nghĩa cấu trúc: CREATE, ALTER, DROP.', 'sql-tao-bang'],
  ['Dị thường dữ liệu', 'Rắc rối khi thêm, sửa, xoá do một thông tin bị lưu lặp ở nhiều chỗ.', 'vi-sao-can-csdl'],
  ['DISTINCT', 'Bỏ các dòng trùng trong kết quả SELECT.', 'sql-select'],
  ['DML', 'Nhóm lệnh thao tác dữ liệu: SELECT, INSERT, UPDATE, DELETE.', 'sql-tao-bang'],
  ['Độc lập dữ liệu', 'Đổi cách lưu trữ hoặc cấu trúc mà không phải viết lại chương trình.', 'ba-muc'],
  ['EXCEPT', 'Phép trừ hai kết quả trong SQL Server. Oracle gọi là MINUS.', 'sql-long-nhau'],
  ['GROUP BY', 'Gom các dòng có cùng giá trị thành nhóm để tính toán.', 'sql-group'],
  ['HAVING', 'Điều kiện lọc nhóm, viết sau GROUP BY.', 'sql-group'],
  ['Hệ quản trị CSDL (DBMS)', 'Phần mềm quản lý cơ sở dữ liệu: SQL Server, MySQL, Oracle…', 'he-csdl'],
  ['JOIN, phép kết nối (⋈)', 'Ghép dòng của hai bảng theo điều kiện, thường là khoá ngoại bằng khoá chính.', 'ket-noi-chia'],
  ['Khả hợp', 'Hai quan hệ cùng số cột và miền tương ứng giống nhau, nên hợp, giao, trừ được.', 'dai-so'],
  ['Khoá chính (primary key)', 'Khoá tối thiểu được chọn để định danh mỗi dòng. Không trùng, không NULL.', 'khoa-thuc-the'],
  ['Khoá ngoại (foreign key)', 'Cột chứa khoá chính của bảng khác, tạo sợi dây nối hai bảng.', 'rang-buoc'],
  ['Khoá tối thiểu', 'Khoá mà bỏ bớt bất kỳ thuộc tính nào thì không còn là khoá.', 'tim-khoa'],
  ['Liên kết (relationship)', 'Mối quan hệ giữa các thực thể: 1-1, 1-n, n-n.', 'lien-ket'],
  ['Lược đồ, sơ đồ (schema)', 'Cấu trúc của CSDL: có những bảng, cột, ràng buộc nào.', 'ba-muc'],
  ['Miền (domain)', 'Tập giá trị được phép của một thuộc tính.', 'quan-he'],
  ['Mô hình thực thể – liên kết (ER)', 'Cách vẽ thế giới thật bằng thực thể, thuộc tính và liên kết trước khi làm bảng.', 'thuc-the'],
  ['NULL', 'Chưa có hoặc chưa biết giá trị. Khác số 0 và chuỗi rỗng.', 'sql-select'],
  ['Phụ thuộc bắc cầu', 'X → Y → Z với Y không phải khoá. Bị loại ở 3NF.', 'phu-thuoc-ham'],
  ['Phụ thuộc bộ phận', 'Thuộc tính chỉ phụ thuộc vào một phần của khoá. Bị loại ở 2NF.', 'phu-thuoc-ham'],
  ['Phụ thuộc hàm X → Y', 'Hai dòng giống nhau ở X thì luôn giống nhau ở Y.', 'phu-thuoc-ham'],
  ['Phủ tối thiểu', 'Tập phụ thuộc hàm gọn nhất, tương đương với tập ban đầu.', 'phu-toi-thieu'],
  ['Quan hệ (relation)', 'Tên lý thuyết của bảng: tập con của tích Đề-các các miền.', 'quan-he'],
  ['Ràng buộc toàn vẹn', 'Luật mà dữ liệu phải luôn thoả mãn.', 'rang-buoc'],
  ['Siêu khoá', 'Tập thuộc tính chứa một khoá, có thể thừa thuộc tính.', 'chuan-cao'],
  ['SQL', 'Ngôn ngữ dùng để định nghĩa, hỏi và cập nhật dữ liệu quan hệ.', 'sql-tao-bang'],
  ['Tableau', 'Bảng a, b dùng để kiểm tra phép tách có bảo toàn thông tin không.', 'phep-tach'],
  ['Thể hiện (instance)', 'Dữ liệu cụ thể trong CSDL tại một thời điểm.', 'ba-muc'],
  ['Thực thể (entity)', 'Đối tượng cần lưu thông tin: một sinh viên, một môn học.', 'thuc-the'],
  ['Thuộc tính (attribute)', 'Đặc điểm của thực thể, sẽ thành cột của bảng.', 'thuc-the'],
  ['Thuộc tính khoá', 'Thuộc tính có mặt trong ít nhất một khoá tối thiểu.', 'chuan-cao'],
  ['Tích Đề-các (×)', 'Ghép mọi dòng bảng này với mọi dòng bảng kia.', 'quan-he'],
  ['Transact-SQL (T-SQL)', 'Phiên bản SQL của Microsoft SQL Server.', 'sql-tao-bang'],
  ['Truy vấn con', 'Câu SELECT đặt trong câu lệnh khác.', 'sql-long-nhau']
];
const khongDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
PAGES['thuat-ngu'] = {
  t: 'Thuật ngữ', html: () => `<h1>Thuật ngữ</h1><p class="lead">${TN.length} từ hay gặp, giải thích trong một câu. Gõ không dấu cũng tìm được.</p><label>Tìm thuật ngữ<input type="text" id="tim" autocomplete="off"></label><div class="scroll" style="margin-top:20px"><table class="plain"><thead><tr><th>Từ</th><th>Nghĩa</th><th>Học ở bài</th></tr></thead><tbody id="tn"></tbody></table></div><p id="tn0" aria-live="polite"></p>`,
  mount(r) { const v = () => { const q = khongDau($('#tim', r).value.trim()), L = TN.filter(t => khongDau(t[0] + ' ' + t[1]).includes(q)); $('#tn', r).innerHTML = L.map(t => `<tr><td><b>${t[0]}</b></td><td>${t[1]}</td><td><a href="#${t[2]}">${LESSONS.find(l => l.id === t[2]).t}</a></td></tr>`).join(''); $('#tn0', r).textContent = L.length ? '' : 'Không có thuật ngữ nào khớp. Thử một từ ngắn hơn.' }; $('#tim', r).oninput = v; v() }
};

/* ---------- Slide ôn ---------- */
const SL = [['0.0', 'Tổng quan khoá học'], ['1.1', 'Tổng quan hệ cơ sở dữ liệu'], ['1.2', 'Kiến trúc 3 mức và mô hình dữ liệu'], ['2.1', 'Mô hình thực thể – liên kết'], ['2.2', '3 phiên bản ER và chuẩn hoá sơ đồ'], ['3.1', 'Mô hình quan hệ'], ['3.2', 'Từ ER hạn chế sang lược đồ quan hệ'], ['3.3', 'Ràng buộc toàn vẹn'], ['4.1', 'Phụ thuộc hàm'], ['4.2', 'Hệ tiên đề Armstrong'], ['4.3', 'Thuật toán tìm bao đóng'], ['4.4', 'Phủ tối thiểu'], ['4.5', 'Siêu khoá, khoá tối thiểu'], ['5.1', 'Chuẩn 1NF và 2NF'], ['5.2', 'Chuẩn 3NF và BCNF'], ['5.3', 'Phép tách và chuẩn hoá hoá đơn'], ['6.1', 'Đại số quan hệ, phần 1'], ['6.2', 'Đại số quan hệ, phần 2'], ['6.3', 'SQL nền tảng và DDL'], ['6.4', 'SQL DML và truy vấn cơ bản'], ['6.5', 'SQL JOIN trực quan'], ['6.6', 'SQL thống kê, GROUP BY, HAVING'], ['6.7', 'SQL nâng cao'], ['6.8', 'Tổng kết và đề thực hành 15 phút']];
PAGES['slide-on'] = {
  t: 'Slide ôn nhanh', html: () => `<h1>Slide ôn nhanh</h1><p class="lead">Bộ “CSDL Cấp Tốc 3 Tiếng” có sẵn trong thư mục của bạn. Dùng để ôn lại sau khi đã học các bài.</p><p>Mình giữ nguyên nội dung các slide này và chưa đối chiếu từng slide với bài giảng. Nếu thấy khác nhau, hãy theo bài giảng của môn.</p><div class="gal">${SL.map(([f, t], i) => `<button data-i="${i}"><img src="slides/${f}.webp" alt="" width="1600" height="1060" loading="lazy"><span>${f}. ${t}</span></button>`).join('')}</div>
<dialog id="dlg" aria-label="Xem slide"><div class="row sm" style="margin-bottom:10px"><button data-p>Trước</button><button data-n>Sau</button><b id="dt" style="flex:1"></b><button data-x class="pri">Đóng</button></div><div class="scroll" style="overflow:auto"><img alt=""></div></dialog>`,
  mount(r) { const D = $('#dlg', r); let i = 0; const go = k => { i = (k + SL.length) % SL.length; const g = $('img', D); g.src = `slides/${SL[i][0]}.webp`; g.alt = 'Slide ' + SL[i][0] + ': ' + SL[i][1]; $('#dt', D).textContent = SL[i][0] + '. ' + SL[i][1] }; $$('.gal button', r).forEach(b => b.onclick = () => { go(+b.dataset.i); D.showModal() }); $('[data-p]', D).onclick = () => go(i - 1); $('[data-n]', D).onclick = () => go(i + 1); $('[data-x]', D).onclick = () => D.close(); D.onclick = e => { if (e.target === D) D.close() }; D.onkeydown = e => { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1) } }
};

/* ---------- Tài liệu ---------- */
const TL = [['1. CSDL - Tổng quan hệ CSDL.pptx', 'Chương 1, 20 slide', 'vi-sao-can-csdl'], ['2. CSDL - Mô hình TT-LK.pptx', 'Chương 2, 71 slide', 'thuc-the'], ['3. CSDL - Mô hình Quan hệ.pptx', 'Chương 3, 31 slide', 'quan-he'], ['4. CSDL - Phụ thuộc hàm và khóa.pptx', 'Chương 4, 55 slide', 'phu-thuoc-ham'], ['5. CSDL - Chuẩn CSDL.pptx', 'Chương 5, 63 slide', 'chuan-1nf'], ['6. CSDL - Ngôn ngữ thao tác CSDL.pptx', 'Chương 6, 75 slide', 'dai-so'], ['BaiGiai_CSDLiệu.docx', 'Bài giải đề thi mã 3', 'de-thi'], ['Yêu cầu về nội dung BTL cuối kỳ.docx', 'Yêu cầu bài tập lớn', 'btl'], ['ThucHanh3.docx', 'Bài thực hành', 'phong-sql']];
PAGES['tai-lieu'] = {
  t: 'Tài liệu gốc', html() {
    const loc = location.protocol === 'file:';
    return `<h1>Tài liệu gốc</h1><p class="lead">Trang này soạn lại từ các tệp sau trong thư mục môn học của bạn. Mỗi bài đều ghi số slide để bạn mở đối chiếu.</p>${loc ? '<p>Bấm tên tệp để mở. Thư mục web phải nằm bên trong thư mục chứa các tệp này.</p>' : '<p>Các tệp gốc có thông tin cá nhân của giảng viên nên không đưa lên bản web. Khi mở bản lưu trong máy, tên tệp ở đây sẽ bấm được.</p>'}
<div class="scroll"><table class="plain"><thead><tr><th>Tệp</th><th>Nội dung</th><th>Trên trang này</th></tr></thead><tbody>${TL.map(([f, d, h]) => `<tr><td>${loc ? `<a href="../${encodeURIComponent(f)}">${esc(f)}</a>` : esc(f)}</td><td>${d}</td><td><a href="#${h}">Mở phần tương ứng</a></td></tr>`).join('')}</tbody></table></div>
<h2>Đọc trang này thế nào</h2><ul><li>Khung <b>Định nghĩa trong bài giảng</b>: nội dung của giảng viên, dùng để trả lời khi thi.</li><li>Khung <b>Bổ sung ngoài bài giảng</b>: kiến thức thêm cho dễ hiểu hoặc cần cho bài tập lớn.</li><li>Ví dụ đời thường và lời giải bài tập do trang này soạn.</li><li>Chỗ nào slide có vẻ gõ nhầm, bài học ghi rõ số slide và lý do. Nếu còn băn khoăn, hãy hỏi lại giảng viên.</li></ul>
<h2>Mã nguồn dùng kèm</h2><p>Phòng SQL dùng sql.js 1.13.0 (SQLite biên dịch sang JavaScript, giấy phép MIT). Tiến độ học lưu trong trình duyệt của bạn, không gửi đi đâu.</p>`;
  }
};
