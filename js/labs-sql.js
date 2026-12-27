'use strict';
// Chạy SQL ngay trong trình duyệt bằng SQLite (sql.js), có lớp chuyển đổi nhẹ từ cú pháp SQL Server
const SQLRun = {
  p: null,
  load() { return this.p ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/sql-asm.js'; s.onload = () => initSqlJs().then(ok, no); s.onerror = () => { this.p = null; no(new Error('Không tải được tệp lib/sql-asm.js. Hãy giữ nguyên thư mục lib nằm cạnh index.html.')) }; document.head.append(s) }) },
  // Đổi vài chỗ khác nhau giữa T-SQL và SQLite, không đụng vào phần nằm trong nháy
  tsql(s) {
    s = s.replace(/[‘’′]/g, "'").replace(/[“”]/g, '"').replace(/\u00a0/g, ' ');
    s = s.split(/(--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|\[[^\]]*\])/).map((p, i, A) => i % 2 ? (/^(--|\/\*)/.test(p) ? ' ' : p) : (A[i + 1]?.[0] === "'" ? p.replace(/\bN$/i, '') : p).replace(/^[ \t]*GO[ \t]*;?[ \t]*$/gim, ';').replace(/\b([A-Za-z]\w*)#/g, '[$1#]').replace(/\bMINUS\b/gi, 'EXCEPT').replace(/\bISNULL\s*\(/gi, 'IFNULL(').replace(/\b(LEFT|RIGHT)\s*\(/gi, 'T_$1(').replace(/\bLEN\s*\(/gi, 'LENGTH(').replace(/\bCOUNT_BIG\s*\(/gi, 'COUNT(')).join('');
    return s;
  },
  split(s) { const o = []; let c = ''; s.split(/('(?:[^']|'')*')/).forEach((p, i) => { if (i % 2) c += p; else { const a = p.split(';'); a.forEach((x, k) => { c += x; if (k < a.length - 1) { o.push(c); c = '' } }) } }); o.push(c); return o.map(x => x.trim()).filter(Boolean) },
  async open(name) {
    const S = await this.load(), db = new S.Database(), f = (n, g) => db.create_function(n, g), part = (a, b) => v => v == null ? null : +String(v).slice(a, b);
    f('YEAR', part(0, 4)); f('MONTH', part(5, 7)); f('DAY', part(8, 10)); f('GETDATE', () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10) });
    f('UPPER', v => v == null ? null : String(v).toUpperCase()); f('LOWER', v => v == null ? null : String(v).toLowerCase());
    f('T_LEFT', (v, n) => v == null ? null : String(v).slice(0, n)); f('T_RIGHT', (v, n) => v == null ? null : n > 0 ? String(v).slice(-n) : ''); f('REVERSE', v => v == null ? null : [...String(v)].reverse().join('')); f('CHARINDEX', (a, b) => b == null ? null : String(b).indexOf(a) + 1);
    if (name) db.exec(this.tsql(DBS[name].sql)); db.exec('PRAGMA foreign_keys=ON'); return db;
  },
  run(db, text) {
    const out = [];
    for (let q of this.split(this.tsql(text))) {
      const w = q.match(/^\w+/)?.[0].toUpperCase();
      if (w === 'USE' || /^CREATE\s+DATABASE/i.test(q)) { out.push({ note: 'Bỏ qua lệnh ' + q.split(/\s+/).slice(0, 2).join(' ') + ': phòng SQL đã mở sẵn một cơ sở dữ liệu. Trong SQL Server thì lệnh này cần thiết.' }); continue }
      if (/^ALTER\s+TABLE\s+\S+\s+(ALTER|CHANGE)\s+COLUMN/i.test(q)) throw new Error('Phòng SQL này không hỗ trợ đổi kiểu cột. Trong SQL Server viết: ALTER TABLE Bảng ALTER COLUMN Cột KiểuMới;');
      const top = q.match(/^SELECT\s+(DISTINCT\s+)?TOP\s*\(?\s*(\d+)\s*\)?\s+(WITH\s+TIES\s+)?/i);
      if (top) { if (top[3]) throw new Error('Phòng SQL này chưa hỗ trợ TOP … WITH TIES. Lệnh này vẫn dùng được trong SQL Server.'); q = 'SELECT ' + (top[1] || '') + q.slice(top[0].length) + ' LIMIT ' + top[2] }
      const st = db.prepare(q); try { const cols = st.getColumnNames(), rows = []; while (st.step()) rows.push(st.get()); if (cols.length) out.push({ cols, rows }); else out.push({ note: /^(INSERT|UPDATE|DELETE)$/.test(w) ? `Xong: ${db.getRowsModified()} dòng bị ảnh hưởng.` : 'Xong: lệnh đã chạy.', dml: true }) } finally { st.free() }
    } return out;
  },
  err(m) {
    m = String(m.message || m); const R = [[/no such table: (.+)/, 'Không có bảng $1. Xem lại tên bảng ở danh sách bên trên.'], [/no such column: (.+)/, 'Không có cột $1. Có thể gõ sai tên, quên FROM bảng chứa cột đó, hoặc quên đặt chuỗi trong nháy đơn.'], [/ambiguous column name: (.+)/, 'Cột $1 có ở nhiều bảng. Ghi rõ tên bảng, ví dụ SINHVIEN.$1.'], [/near "(.+?)": syntax error/, 'Sai cú pháp gần chỗ “$1”. Lỗi thường nằm ngay trước đó: thiếu dấu phẩy, thiếu ngoặc hoặc gõ sai từ khoá.'], [/incomplete input/, 'Câu lệnh chưa kết thúc: có thể thiếu ngoặc đóng hoặc thiếu phần sau.'], [/UNIQUE constraint failed: (.+)/, 'Bị từ chối: giá trị trùng ở $1, vi phạm khoá chính hoặc UNIQUE.'], [/FOREIGN KEY constraint failed/, 'Bị từ chối: vi phạm khoá ngoại. Hoặc mã bạn nhập không có ở bảng cha, hoặc dòng bạn xoá đang được bảng khác dùng.'], [/NOT NULL constraint failed: (.+)/, 'Bị từ chối: $1 không được để trống.'], [/CHECK constraint failed: ?(.*)/, 'Bị từ chối: vi phạm ràng buộc CHECK ($1).'], [/misuse of aggregate/, 'Hàm gộp (COUNT, SUM…) không đặt được ở đây. Điều kiện trên nhóm phải viết ở HAVING.'], [/do not have the same number of result columns/, 'Hai câu SELECT quanh UNION/INTERSECT/EXCEPT phải có cùng số cột (khả hợp).'], [/table (.+) already exists/, 'Bảng $1 đã có rồi. Xoá bằng DROP TABLE hoặc bấm “Khôi phục dữ liệu”.']];
    for (const [r, t] of R) { const x = m.match(r); if (x) return t.replaceAll('$1', x[1] ?? '') } return m;
  },
  html: r => r.note ? `<p class="say good">${esc(r.note)}</p>` : r.rows.length ? tbl(`${r.rows.length} dòng`, r.cols, r.rows.slice(0, 200)) + (r.rows.length > 200 ? '<p class="how">Chỉ hiện 200 dòng đầu.</p>' : '') : `<p class="say">Câu lệnh đúng nhưng không có dòng nào thoả. Các cột: ${r.cols.map(esc).join(', ')}.</p>`,
  same(a, b, ord) { if (!a || !a.cols) return 'Câu lệnh của bạn chưa trả về bảng kết quả nào.'; if (a.cols.length !== b.cols.length) return `Kết quả cần ${b.cols.length} cột, của bạn có ${a.cols.length} cột.`; const k = r => r.map(v => typeof v === 'number' ? +v.toFixed(4) : v).map(v => JSON.stringify(v)).join('|'), x = a.rows.map(k), y = b.rows.map(k); if (x.length !== y.length) return `Kết quả cần ${y.length} dòng, của bạn có ${x.length} dòng.`; if (x.slice().sort().join('\n') !== y.slice().sort().join('\n')) return 'Đủ số dòng và số cột nhưng giá trị khác đáp án. Kiểm tra thứ tự cột và điều kiện lọc.'; if (ord && x.join('\n') !== y.join('\n')) return 'Đúng dữ liệu rồi, chỉ còn sai thứ tự sắp xếp.'; return '' }
};
let sqlN = 0;
function sqlBox(el, { db, q = '', key, sol, onOk }) {
  const n = ++sqlN; let D;
  el.innerHTML = `<label for="sql${n}">Câu lệnh SQL</label><textarea class="sql" id="sql${n}" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(key ? LS.get('sql.' + key, q) : q)}</textarea><div class="row sm" style="margin:10px 0 0"><button class="pri" data-r>${sol ? 'Chạy và chấm' : 'Chạy'}</button><button data-z>Khôi phục dữ liệu</button><span class="how" style="margin:0">Ctrl + Enter để chạy</span></div><div class="res" aria-live="polite"></div>`;
  const T = $('textarea', el), O = $('.res', el);
  const go = async () => {
    if (key) LS.set('sql.' + key, T.value); O.innerHTML = '<p class="say">Đang chạy… Lần đầu mất vài giây để tải bộ máy SQL.</p>';
    try { D ??= await SQLRun.open(db); const r = SQLRun.run(D, T.value); let v = ''; if (sol) { const F = await SQLRun.open(db), g = SQLRun.run(F, sol)[0]; F.close(); const m = SQLRun.same(r.filter(x => x.cols).at(-1), g, /ORDER BY/i.test(sol)); v = m ? `<p class="say bad"><b>Chưa đúng.</b> ${m}</p>` : '<p class="say good"><b>Đúng.</b> Kết quả khớp với đáp án.</p>'; if (!m) onOk?.() } O.innerHTML = v + (r.length ? r.map(SQLRun.html).join('') : '<p class="say">Chưa có câu lệnh nào để chạy.</p>') }
    catch (x) { O.innerHTML = `<p class="say bad"><b>Có lỗi.</b> ${esc(SQLRun.err(x))}</p>` }
  };
  $('[data-r]', el).onclick = go; T.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go() } };
  $('[data-z]', el).onclick = () => { D?.close(); D = null; O.innerHTML = '<p class="say good">Dữ liệu đã về như ban đầu.</p>' };
  return { set(v) { T.value = v; T.focus() }, go };
}
const schemaHtml = db => `<details><summary>Các bảng trong “${esc(DBS[db].ten)}”</summary><div>${Object.entries(DBS[db].bang).map(([t, c]) => `<p style="margin-bottom:6px;max-width:none"><code>${t}(${c})</code></p>`).join('')}</div></details>`;
// Ô chạy thử trong bài học: <div data-lab="sql" data-db="truong" data-q="...">
lab('sql', 'Chạy thử', '', (el, d) => { const db = d.db || 'truong', qs = d.q.split('||'); el.innerHTML = `${qs.length > 1 ? `<div class="row sm">${qs.map((q, i) => `<button data-q="${i}">Ví dụ ${i + 1}</button>`).join('')}</div>` : ''}<div class="bx"></div>${schemaHtml(db)}`; const B = sqlBox($('.bx', el), { db, q: qs[0].trim() }); $$('[data-q]', el).forEach(b => b.onclick = () => { B.set(qs[b.dataset.q].trim()); B.go() }) });
