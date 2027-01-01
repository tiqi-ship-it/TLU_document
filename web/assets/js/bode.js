// Trang ôn theo bộ đề: chọn đề, làm quiz, làm như thi, tự luận, câu sai, đáp án đã sửa.
(() => {
  'use strict';
  const B = window.BODE, icon = window.netIcon, root = document.getElementById('bode');
  const KEY = 'netlab_bode_1', ABC = 'ABCDEFGH';
  const CH = ['Lắp ráp máy tính', 'Chương 1', 'Chương 2', 'Chương 3', 'Chương 4', 'Chương 5'];

  // ---------- Dữ liệu ----------
  const byId = {}, twins = {};
  B.sets.forEach(set => {
    [['mc', false], ['tl', true]].forEach(([part, written]) => set[part].forEach(x => {
      x.set = set; x.written = written;
      byId[x.id] = x;
      (twins[x.k] = twins[x.k] || []).push(x);
    }));
  });
  const all = part => B.sets.flatMap(s => s[part]);
  const unique = list => { const seen = new Set(); return list.filter(x => !seen.has(x.k) && seen.add(x.k)); };
  const mixed = {
    slug: 'gop', name: 'Ôn tất cả, bỏ câu trùng', files: [],
    desc: 'Gộp cả ' + B.sets.length + ' bộ. Câu xuất hiện ở nhiều đề chỉ làm một lần, dưới mỗi câu có ghi nó nằm ở những đề nào.',
    mc: unique(all('mc')), tl: unique(all('tl')), mixed: true
  };
  const setOf = slug => slug === 'gop' ? mixed : B.sets.find(s => s.slug === slug);
  const right = (x, i) => i === x.a || (x.alt || []).includes(i);

  // ---------- Tiến độ lưu trong trình duyệt ----------
  // a: id -> phương án đã chọn, w: id -> 'y' | 'n', d: id -> bài nháp, s: id -> đã lưu, x: bài thi đang làm
  let st = { a: {}, w: {}, d: {}, s: {}, x: null };
  try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
  const isDone = x => x.written ? !!st.w[x.id] : st.a[x.id] !== undefined;
  const isWrong = x => x.written ? st.w[x.id] === 'n' : st.a[x.id] !== undefined && !right(x, st.a[x.id]);
  const wrongList = part => unique(all(part).filter(isWrong));

  // ---------- Hiển thị chữ ----------
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const inline = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  function md(text) {
    const out = [];
    let list = null, table = null, pre = null;
    const flush = () => {
      if (list) out.push('<' + list.tag + '>' + list.items.map(i => '<li>' + inline(i) + '</li>').join('') + '</' + list.tag + '>');
      if (table) out.push('<div class="bd-scroll"><table class="bd-table">' + table.map((r, i) =>
        '<tr>' + r.map(c => i ? '<td>' + inline(c) + '</td>' : '<th scope="col">' + inline(c) + '</th>').join('') + '</tr>').join('') + '</table></div>');
      list = table = null;
    };
    String(text).split('\n').forEach(line => {
      if (line === '```') { if (pre) { out.push('<pre>' + esc(pre.join('\n')) + '</pre>'); pre = null; } else { flush(); pre = []; } return; }
      if (pre) { pre.push(line); return; }
      const li = /^(-|\d+\.) (.*)/.exec(line);
      if (li) {
        const tag = li[1] === '-' ? 'ul' : 'ol';
        if (!list || list.tag !== tag) { flush(); list = { tag, items: [] }; }
        list.items.push(li[2]);
      } else if (/^\|.*\|$/.test(line)) {
        if (!table) { flush(); table = []; }
        table.push(line.slice(1, -1).split('|'));
      } else {
        flush();
        if (line.trim()) out.push('<p>' + inline(line) + '</p>');
      }
    });
    flush();
    return '<div class="bd-md">' + out.join('') + '</div>';
  }

  // ---------- Hình ----------
  const T = (x, y, t, o = '') => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="15" fill="#33314a" ' + o + '>' + t + '</text>';
  const svg = (w, h, label, body) => '<div class="bd-fig"><svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '">' + body + '</svg></div>';
  function chain(names, links) {
    const n = names.length, w = n > 3 ? 27 : 32, xs = names.map((_, i) => 48 + i * 374 / (n - 1));
    return svg(470, 104, names.join(' nối ') + ': ' + links.map(l => l.join(', ')).join('; '),
      links.map((l, i) => '<path d="M' + (xs[i] + w + 2) + ' 58H' + (xs[i + 1] - w - 2) + '" stroke="#7956ef" stroke-width="2" stroke-dasharray="7 5"/>' +
        T((xs[i] + xs[i + 1]) / 2, 24, l[0]) + T((xs[i] + xs[i + 1]) / 2, 44, l[1], 'font-weight="600"')).join('') +
      names.map((t, i) => '<rect x="' + (xs[i] - w) + '" y="38" width="' + 2 * w + '" height="40" rx="10" fill="#f1edff" stroke="#7956ef" stroke-width="1.5"/>' +
        T(xs[i], 64, t, 'font-weight="700"') + T(xs[i], 97, t[0] === 'R' ? 'router' : 'đầu cuối', 'font-size="12"')).join(''));
  }
  const FIG = {
    graph() {
      const P = { b: [130, 42], c: [280, 36], a: [62, 168], g: [214, 162], d: [360, 156], f: [146, 292], e: [312, 286] };
      const E = [['b', 'c', 2, 0, -9], ['a', 'b', 4, -13, 0], ['b', 'g', 1, 13, -2], ['c', 'g', 3, -13, -2], ['c', 'd', 10, 16, -2], ['a', 'g', 2, 0, -9],
        ['g', 'd', 2, 0, -9], ['a', 'f', 5, -13, 6], ['g', 'f', 8, -13, 0], ['g', 'e', 4, 13, -2], ['d', 'e', 6, 14, 4], ['f', 'e', 1, 0, -9]];
      return svg(422, 326, 'Đồ thị 7 nút. Cạnh và chi phí: ' + E.map(e => e[0] + e[1] + ' ' + e[2]).join(', '),
        E.map(([u, v, w, dx, dy]) => '<path d="M' + P[u] + 'L' + P[v] + '" stroke="#a9a5bd" stroke-width="2"/>' +
          T((P[u][0] + P[v][0]) / 2 + dx, (P[u][1] + P[v][1]) / 2 + dy + 3, w, 'font-weight="700"')).join('') +
        Object.keys(P).map(n => '<circle cx="' + P[n][0] + '" cy="' + P[n][1] + '" r="23" fill="' + ('ab'.includes(n) ? '#e4dbff' : '#fff') + '" stroke="#7956ef" stroke-width="2"/>' +
          T(P[n][0], P[n][1] + 6, n, 'font-size="17" font-weight="650"')).join(''));
    },
    pipe: () => svg(470, 118, 'Bên gửi, kênh Rs bit/giây nối tiếp kênh Rc bit/giây, bên nhận',
      '<rect x="92" y="32" width="142" height="36" rx="6" fill="#e4dbff" stroke="#7956ef" stroke-width="1.5"/><rect x="234" y="41" width="142" height="18" rx="4" fill="#f1edff" stroke="#7956ef" stroke-width="1.5"/>' +
      '<path d="M66 50h22M380 50h22m-8-6 8 6-8 6" fill="none" stroke="#7956ef" stroke-width="2"/>' +
      T(38, 46, 'Bên') + T(38, 64, 'gửi') + T(432, 46, 'Bên') + T(432, 64, 'nhận') +
      T(163, 91, 'Kênh Rs', 'font-weight="650"') + T(163, 110, 'bit/giây', 'font-size="13"') + T(305, 91, 'Kênh Rc', 'font-weight="650"') + T(305, 110, 'bit/giây', 'font-size="13"')),
    link1: () => chain(['R2', 'R3', 'R4'], [['100 m', '100 Mbps'], ['150 m', '1000 Mbps']]),
    link2: () => chain(['R1', 'R2', 'R3'], [['150 m', '100 Mbps'], ['300 m', '1000 Mbps']]),
    link3: () => chain(['ES1', 'R1', 'R2', 'ES2'], [['5000 km', '2 Mbps'], ['3000 km', '2 Mbps'], ['1000 km', '2 Mbps']]),
    hand() {
      const row = (y, dir, a, b) => '<path d="' + (dir ? 'M92 ' + y + 'L374 ' + (y + 22) : 'M378 ' + y + 'L96 ' + (y + 22)) + '" stroke="#7956ef" stroke-width="2" marker-end="url(#bdarrow)"/>' +
        T(235, y - 13, a, 'font-weight="700"') + T(235, y + 34, b, 'font-size="14"');
      return svg(470, 286, 'Bắt tay ba bước: A gửi SYN seq 100, B gửi SYN ACK seq 300 ack 101, A gửi ACK seq 101 ack 301',
        '<defs><marker id="bdarrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="#7956ef"/></marker></defs>' +
        '<path d="M90 40V280M380 40V280" stroke="#a9a5bd" stroke-width="2"/>' + T(90, 26, 'Máy A', 'font-weight="700"') + T(380, 26, 'Máy B', 'font-weight="700"') +
        row(70, 1, '1. SYN', 'seq = 100') + row(148, 0, '2. SYN, ACK', 'seq = 300, ack = 101') + row(226, 1, '3. ACK', 'seq = 101, ack = 301'));
    }
  };
  const fig = name => name ? FIG[name]() : '';

  // ---------- Trạng thái màn hình ----------
  let route = {}, list = [], at = 0, tick = null;
  const fresh = () => ({ part: 'all', chapter: 'all', status: 'all', shuffle: false, view: 'one', order: null, perm: {} });
  let f = fresh();
  const open = new Set();
  const wide = matchMedia('(min-width: 901px)');

  const shuffled = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const pct = (n, all) => all ? Math.round(n / all * 100) : 0;
  const where = x => (x.set.slug === 'de' ? 'đề.docx' : x.set.name) +
    (x.set.slug === 'de' || /^(Tự luận đề|Phần tự luận|Mạng|Lắp ráp)/.test(x.s) ? ', ' + x.s : '') + (/^\d/.test(x.n) ? ', câu ' : ', ') + x.n;
  const partsOf = items => [...new Set(items.map(x => x.s))];

  function applyFilter() {
    const src = route.slug === 'sai' ? wrongList('mc') : setOf(route.slug).mc;
    list = src.filter(x => (f.part === 'all' || x.s === f.part) && (f.chapter === 'all' || x.c === +f.chapter) &&
      (f.status === 'all' || (f.status === 'new' && !isDone(x)) || (f.status === 'wrong' && isWrong(x)) || (f.status === 'saved' && st.s[x.id])));
    if (f.shuffle) list = shuffled(list);
    f.perm = {};
    if (f.shuffle) list.forEach(x => { if (!x.fixo) f.perm[x.id] = shuffled(x.o.map((_, i) => i)); });
    at = 0;
  }

  // ---------- Thẻ câu trắc nghiệm ----------
  function card(x, pos, total, exam) {
    const chosen = exam ? st.x.a[x.id] : route.slug === 'sai' ? route.redo[x.id] : st.a[x.id];
    const graded = exam ? st.x.done : chosen !== undefined;
    const perm = f.perm[x.id] || x.o.map((_, i) => i);
    const letter = i => ABC[perm.indexOf(i)];
    const opts = perm.map((orig, i) => {
      let cls = '', tag = '';
      if (graded && right(x, orig)) { cls = 'good'; tag = 'Đúng'; }
      else if (graded && orig === chosen) { cls = 'bad'; tag = 'Bạn chọn'; }
      else if (!graded && orig === chosen) cls = 'pick';
      return '<button type="button" class="' + cls + '" data-do="pick" data-id="' + x.id + '" data-i="' + orig + '"' + (graded ? ' disabled' : '') +
        (exam && !graded ? ' aria-pressed="' + (orig === chosen) + '"' : '') + '><b>' + ABC[i] + '</b><span>' + inline(x.o[orig]) + '</span>' + (tag ? '<em>' + tag + '</em>' : '') + '</button>';
    }).join('');
    let ex = '';
    if (graded) {
      const ok = chosen !== undefined && right(x, chosen);
      const others = twins[x.k].filter(y => y !== x);
      ex = '<div class="bd-ex" role="status"><strong class="' + (ok ? 'y' : 'n') + '">' +
        (ok ? 'Chính xác' : (chosen === undefined ? 'Bạn chưa chọn. Đáp án đúng là ' : 'Chưa đúng. Đáp án đúng là ') + letter(x.a)) + '</strong>' +
        md(B.explain[x.k].replace(/\{([A-H])\}/g, (_, l) => letter(ABC.indexOf(l)))) +
        (x.fix ? '<div class="bd-fix"><b>Đáp án đã sửa so với tệp gốc' + (x.f !== null ? ' (tệp chọn ' + letter(x.f) + ')' : '') + '</b>' + inline(x.fix) + '</div>'
          : x.set.nokey ? '<p class="bd-src">Đề không kèm đáp án. Đáp án này được giải thêm khi làm trang.</p>'
          : x.f === null ? '<div class="bd-fix"><b>Tệp gốc không có đáp án</b>Đáp án này được giải thêm khi làm trang, không lấy từ tệp.</div>' : '') +
        (x.r ? '<p class="bd-src">Lưu ý: ' + inline(x.r) + '</p>' : '') +
        (others.length ? '<p class="bd-src">Câu này cũng có ở: ' + others.map(y => esc(where(y))).join('; ') + '.</p>' : '') +
        (x.c ? '<p class="bd-src"><a href="baigiang.html#CH0' + x.c + '-01">Mở bài giảng chương ' + x.c + '</a></p>' : '') + '</div>';
    }
    return '<article class="bd-card" id="q-' + x.id + '"><div class="bd-meta"><b class="bd-num">Câu ' + (pos + 1) + '/' + total + '</b><span>' + esc(where(x)) + '</span><span>' + CH[x.c] + '</span>' +
      '<button type="button" class="bd-star" data-do="star" data-id="' + x.id + '" aria-pressed="' + !!st.s[x.id] + '" aria-label="Lưu câu này">' + icon('bookmark') + '<span>' + (st.s[x.id] ? 'Đã lưu' : 'Lưu câu') + '</span></button></div>' +
      '<div class="bd-q">' + md(x.q) + '</div>' + fig(x.g) + '<div class="bd-opts">' + opts + '</div>' + ex + '</article>';
  }

  function side(items, exam) {
    const val = x => exam ? st.x.a[x.id] : route.slug === 'sai' ? route.redo[x.id] : st.a[x.id];
    const done = items.filter(x => val(x) !== undefined).length;
    const good = items.filter(x => val(x) !== undefined && right(x, val(x))).length;
    const show = !exam || st.x.done;
    return '<details class="bd-side"' + (wide.matches || route.side ? ' open' : '') + '><summary>Danh sách câu (' + done + '/' + items.length + ')</summary>' +
      '<div class="bd-prog"><span>' + (show ? 'Đúng <b class="bd-num">' + good + '</b> trên ' + done + ' câu đã làm' : 'Đã chọn <b class="bd-num">' + done + '</b> câu') + '</span><div class="bd-bar"><i style="width:' + pct(done, items.length) + '%"></i></div></div>' +
      '<div class="bd-grid">' + items.map((x, i) => {
        const v = val(x), cls = v === undefined ? (show && exam ? 'no' : '') : !show ? 'sel' : right(x, v) ? 'ok' : 'no';
        const say = v === undefined ? 'chưa làm' : !show ? 'đã chọn' : right(x, v) ? 'đúng' : 'sai';
        return '<button type="button" class="' + cls + '" data-do="jump" data-i="' + i + '" aria-label="Câu ' + (i + 1) + ', ' + say + '"' + (i === at && f.view === 'one' ? ' aria-current="true"' : '') + '>' + (i + 1) + '</button>';
      }).join('') + '</div></details>';
  }

  const stepper = (n, last) => '<div class="bd-nav"><button type="button" class="btn" data-do="step" data-i="-1"' + (at ? '' : ' disabled') + '>' + icon('left') + 'Câu trước</button>' +
    (at < n - 1 ? '<button type="button" class="btn primary" data-do="step" data-i="1">Câu sau' + icon('arrow') + '</button>' : last) + '</div>';

  const select = (name, label, value, options) => '<label><span>' + label + '</span><select data-f="' + name + '">' +
    options.map(([v, t]) => '<option value="' + esc(v) + '"' + (String(value) === String(v) ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>';

  function filters(items, written) {
    const parts = partsOf(items), chapters = [...new Set(items.map(x => x.c))].sort();
    return (!setOf(route.slug)?.mixed && parts.length > 1 ? select('part', 'Phần', f.part, [['all', 'Tất cả các phần'], ...parts.map(p => [p, p + ' (' + items.filter(x => x.s === p).length + ')'])]) : '') +
      (chapters.length > 1 ? select('chapter', 'Chương', f.chapter, [['all', 'Tất cả chương'], ...chapters.map(c => [c, CH[c] + ' (' + items.filter(x => x.c === c).length + ')'])]) : '') +
      select('status', 'Trạng thái', f.status, [['all', 'Mọi trạng thái'], ['new', 'Chưa làm'], ['wrong', written ? 'Chưa làm được' : 'Làm sai'], ...(written ? [] : [['saved', 'Đã lưu']])]);
  }

  // Trên điện thoại bộ lọc gập lại để câu hỏi hiện ngay
  const tools = html => {
    const on = ['part', 'chapter', 'status'].filter(k => f[k] !== 'all').length + (f.shuffle ? 1 : 0);
    return '<details class="bd-filter"' + (wide.matches || route.tools ? ' open' : '') + '><summary>' + icon('down') + 'Lọc và trộn câu' + (on ? ' (đang bật ' + on + ')' : '') + '</summary><div class="bd-tools">' + html + '</div></details>';
  };

  // ---------- Các màn hình ----------
  const back = '<a class="bd-back" href="#">' + icon('left') + 'Tất cả bộ đề</a>';
  function head(set) {
    const tab = (id, text) => '<a href="#' + set.slug + (id ? '--' + id : '') + '"' + ((route.tab || '') === id ? ' aria-current="page"' : '') + '>' + text + '</a>';
    return back + '<h1>' + esc(set.name) + '</h1><p class="lead sub">' + esc(set.desc) + '</p>' +
      '<nav class="bd-tabs" aria-label="Phần của bộ đề">' + (set.mc.length ? tab('', 'Quiz (' + set.mc.length + ')') + tab('thi', 'Làm như thi') : '') +
      (set.tl.length ? tab('tu-luan', 'Tự luận (' + set.tl.length + ')') : '') + (set.notes ? tab('ghi-chu', 'Ghi chú (' + set.notes.length + ')') : '') + '</nav>';
  }

  function home() {
    const row = (set, extra) => {
      const items = [...set.mc, ...set.tl], done = items.filter(isDone).length;
      return '<li><div><h2><a href="#' + set.slug + (set.mc.length ? '' : '--tu-luan') + '">' + esc(set.name) + '</a></h2><p>' + esc(set.desc) + '</p>' +
        (set.files.length ? '<p class="bd-files">Tệp: ' + set.files.map(esc).join(', ') + '</p>' : '') + '</div>' +
        '<div class="bd-prog"><span>Đã làm <b class="bd-num">' + done + '/' + items.length + '</b> câu</span><div class="bd-bar"><i style="width:' + pct(done, items.length) + '%"></i></div></div>' +
        '<div class="bd-go">' + (set.mc.length ? '<a class="btn primary" href="#' + set.slug + '">Quiz ' + set.mc.length + ' câu</a>' : '') +
        (set.tl.length ? '<a class="btn' + (set.mc.length ? '' : ' primary') + '" href="#' + set.slug + '--tu-luan">Tự luận ' + set.tl.length + ' câu</a>' : '') + (extra || '') + '</div></li>';
    };
    const wm = wrongList('mc').length, wt = wrongList('tl').length;
    const sum = p => B.files.reduce((n, x) => n + x[p], 0), nMc = all('mc').length, nTl = all('tl').length;
    const fixes = all('mc').filter(x => x.fix).length + all('tl').filter(x => x.src === 'fix').length;
    root.innerHTML = '<h1>Ôn theo bộ đề</h1><p class="lead">Đủ ' + (nMc + nTl) + ' câu trong các đề bạn gửi: ' + nMc + ' câu trắc nghiệm có giải thích và ' + nTl + ' câu tự luận có lời giải.</p>' +
      '<ul class="bd-list">' + B.sets.map(s => row(s)).join('') + '</ul>' +
      '<section class="bd-sec"><h2>Ôn chung cả ' + B.sets.length + ' bộ</h2><ul class="bd-list" style="margin-top:14px">' + row(mixed) +
      '<li><div><h2><a href="#sai">Câu sai và chưa làm được</a></h2><p>Các câu quiz bạn chọn sai và câu tự luận bạn tự chấm là chưa làm được.</p></div>' +
      '<div class="bd-prog"><span>Đang có <b class="bd-num">' + (wm + wt) + '</b> câu</span></div><div class="bd-go"><a class="btn" href="#sai">Ôn lại</a></div></li></ul></section>' +
      '<section class="bd-sec"><h2>Đối chiếu với tệp gốc</h2><p>Số câu đếm được trong từng tệp, tất cả đều có trên trang này. 59cau.docx là bản gõ lại của gk-mmt.docx nên hai tệp dùng chung một bộ, chỉ tính một lần ở dòng tổng.</p>' +
      '<div class="bd-scroll"><table class="bd-table"><tr><th scope="col">Tệp</th><th scope="col" class="r">Quiz</th><th scope="col" class="r">Tự luận</th><th scope="col" class="r">Tổng</th></tr>' +
      B.files.map(x => '<tr><td>' + esc(x.f) + '</td><td class="r">' + x.mc + '</td><td class="r">' + x.tl + '</td><td class="r">' + (x.mc + x.tl) + '</td></tr>').join('') +
      '<tr class="sum"><td>Trên trang (không tính trùng 59cau)</td><td class="r">' + nMc + '</td><td class="r">' + nTl + '</td><td class="r">' + (nMc + nTl) + '</td></tr></table></div>' +
      '<p>Có ' + fixes + ' chỗ đáp án trong tệp bị sai và đã được sửa. <a href="#sua">Xem từng chỗ và lý do</a></p></section>';
  }

  function quiz(set) {
    const items = set.mc;
    root.innerHTML = head(set) + tools(filters(items) +
      '<button type="button" class="btn' + (f.shuffle ? ' on' : '') + '" data-do="shuffle" aria-pressed="' + f.shuffle + '">Trộn câu</button>' +
      '<button type="button" class="btn' + (f.view === 'all' ? ' on' : '') + '" data-do="view" aria-pressed="' + (f.view === 'all') + '">Xem cả danh sách</button>' +
      '<button type="button" class="btn end" data-do="redo">' + icon('reset') + 'Làm lại</button>') + work('<a class="btn" href="#">Về danh sách đề</a>');
  }
  function work(last) {
    if (!list.length) return '<div class="bd-empty">Không có câu nào khớp với bộ lọc này.<br><button type="button" class="btn" data-do="clear">Bỏ bộ lọc</button></div>';
    return '<div class="bd-work"><div>' + (f.view === 'all' ? list.map((x, i) => card(x, i, list.length)).join('') : card(list[at], at, list.length) + stepper(list.length, last)) + '</div>' + side(list) + '</div>';
  }

  function written(set, items) {
    const shown = items.filter(x => (f.part === 'all' || x.s === f.part) && (f.chapter === 'all' || x.c === +f.chapter) &&
      (f.status === 'all' || (f.status === 'new' ? !isDone(x) : isWrong(x)) || open.has(x.id)));
    return tools(filters(items, true)) + (shown.length ? '<div class="bd-work one"><div>' + shown.map((x, i) => essay(x, i, shown.length)).join('') + '</div></div>'
      : '<div class="bd-empty">Không có câu nào khớp với bộ lọc này.<br><button type="button" class="btn" data-do="clear">Bỏ bộ lọc</button></div>');
  }
  function essay(x, pos, total) {
    const shown = open.has(x.id), others = twins[x.k].filter(y => y !== x), mark = st.w[x.id];
    return '<article class="bd-card" id="q-' + x.id + '"><div class="bd-meta"><b class="bd-num">Câu ' + (pos + 1) + '/' + total + '</b><span>' + esc(where(x)) + '</span><span>' + CH[x.c] + '</span>' +
      (mark ? '<span>' + (mark === 'y' ? 'Đã làm được' : 'Chưa làm được') + '</span>' : '') + '</div>' +
      '<div class="bd-q">' + md(x.q) + '</div>' + fig(x.g) +
      '<textarea class="bd-draft" data-draft="' + x.id + '" aria-label="Bài làm của bạn" placeholder="Viết bài làm của bạn ở đây rồi so với lời giải">' + esc(st.d[x.id] || '') + '</textarea>' +
      '<div class="bd-act"><button type="button" class="btn' + (shown ? '' : ' primary') + '" data-do="answer" data-id="' + x.id + '" aria-expanded="' + shown + '">' + (shown ? 'Ẩn lời giải' : 'Xem lời giải') + '</button></div>' +
      (shown ? '<div class="bd-ans">' + md(x.a) + fig(x.ga) +
        (x.src === 'fix' ? '<div class="bd-fix"><b>Đã sửa so với tệp gốc</b>' + inline(x.r) + '</div>' : '') +
        (x.src === 'own' ? '<p class="bd-src">Tệp gốc không có lời giải, lời giải này được soạn thêm khi làm trang.</p>' : '') +
        (x.r && x.src !== 'fix' ? '<p class="bd-src">Lưu ý: ' + inline(x.r) + '</p>' : '') +
        (others.length ? '<p class="bd-src">Câu này cũng có ở: ' + others.map(y => esc(where(y))).join('; ') + '.</p>' : '') +
        '<div class="bd-act"><span class="state">Bạn làm được chưa?</span><button type="button" class="btn y" data-do="mark" data-id="' + x.id + '" data-v="y" aria-pressed="' + (mark === 'y') + '">Làm được</button>' +
        '<button type="button" class="btn n" data-do="mark" data-id="' + x.id + '" data-v="n" aria-pressed="' + (mark === 'n') + '">Chưa được</button></div></div>' : '') + '</article>';
  }

  function notes(set) {
    const cell = (t, n, c = '') => '<span class="' + c + '" style="grid-column:span ' + n + '">' + t + '</span>';
    root.innerHTML = head(set) + '<div class="bd-figs"><figure><figcaption>Cấu trúc UDP segment (tiêu đề 8 byte)</figcaption><div class="bd-hdr">' +
      cell('Source Port (16 bit)', 4) + cell('Destination Port (16 bit)', 4) + cell('Length (16 bit)', 4) + cell('Checksum (16 bit)', 4) + cell('Data', 8, 'd') + '</div>' +
      '<p class="bd-src">Length là độ dài toàn bộ segment, gồm cả tiêu đề, tính theo byte.</p></figure>' +
      '<figure><figcaption>Cấu trúc TCP segment (mỗi hàng 32 bit)</figcaption><div class="bd-hdr">' + cell('Source Port (16)', 4) + cell('Destination Port (16)', 4) + cell('Sequence number (32)', 8) + cell('Acknowledgement number (32)', 8) +
      cell('Header length, cờ URG ACK PSH RST SYN FIN', 4) + cell('Receive window (16)', 4) + cell('Checksum (16)', 4) + cell('Urgent data pointer (16)', 4) + cell('Options (độ dài thay đổi)', 8) + cell('Application data', 8, 'd') + '</div></figure></div>' +
      '<p class="lead" style="margin-bottom:14px">Phần ghi chú ở đầu tệp, viết lại cho rõ. Dòng nào khác với tệp thì có ghi lý do bên dưới. 8 câu trắc nghiệm nằm lẫn trong phần này đã đưa sang Quiz.</p>' +
      '<ol class="bd-notes">' + set.notes.map(n => '<li>' + inline(n.t) + (n.r ? '<small>' + inline(n.r) + '</small>' : '') + '</li>').join('') + '</ol>';
  }

  function review() {
    const mc = wrongList('mc'), tl = wrongList('tl');
    const tab = (id, t) => '<a href="#sai' + (id ? '--' + id : '') + '"' + ((route.tab || '') === id ? ' aria-current="page"' : '') + '>' + t + '</a>';
    let h = back + '<h1>Câu sai và chưa làm được</h1><p class="lead">Làm lại từng câu. Trả lời đúng thì câu đó tự ra khỏi danh sách ở lần mở sau.</p><nav class="bd-tabs" aria-label="Loại câu">' + tab('', 'Quiz (' + mc.length + ')') + tab('tu-luan', 'Tự luận (' + tl.length + ')') + '</nav>';
    if (route.tab === 'tu-luan') h += tl.length || route.kept.length ? '<div class="bd-work one"><div>' + route.kept.map((x, i) => essay(x, i, route.kept.length)).join('') + '</div></div>' : '<div class="bd-empty">Chưa có câu tự luận nào được đánh dấu chưa làm được.</div>';
    else h += list.length ? work('<a class="btn" href="#">Về danh sách đề</a>') : '<div class="bd-empty">Chưa có câu nào sai. Làm một bộ đề rồi quay lại đây.</div>';
    root.innerHTML = h;
  }

  function corrections() {
    const mc = all('mc').filter(x => x.fix), tl = all('tl').filter(x => x.src === 'fix'), none = all('mc').filter(x => x.f === null && !x.fix && !x.set.nokey), bare = B.sets.filter(s => s.nokey);
    root.innerHTML = back + '<h1>Đáp án đã sửa so với tệp gốc</h1><p class="lead">Những chỗ tệp đề đánh dấu sai hoặc hai tệp mâu thuẫn nhau. Nếu thầy cô chấm theo đáp án khác, hãy hỏi lại trước khi thi.</p>' +
      '<div style="margin-top:20px">' + mc.map(x => '<article class="bd-card"><div class="bd-meta"><b>' + esc(where(x)) + '</b><span>' + CH[x.c] + '</span></div><div class="bd-q">' + md(x.q) + '</div>' +
        '<div class="bd-opts">' + (x.f !== null ? '<button disabled class="bad"><b>' + ABC[x.f] + '</b><span>' + inline(x.o[x.f]) + '</span><em>Tệp chọn</em></button>' : '') +
        '<button disabled class="good"><b>' + ABC[x.a] + '</b><span>' + inline(x.o[x.a]) + '</span><em>Đúng</em></button></div><p class="bd-src">' + inline(x.fix) + '</p></article>').join('') +
      tl.map(x => '<article class="bd-card"><div class="bd-meta"><b>' + esc(where(x)) + ' (tự luận)</b><span>' + CH[x.c] + '</span></div><div class="bd-q">' + md(x.q) + '</div><p class="bd-src">' + inline(x.r) + '</p></article>').join('') + '</div>' +
      '<section class="bd-sec"><h2>Câu trắc nghiệm mà tệp không có đáp án</h2><p>' + none.map(x => esc(where(x)) + ': đáp án ' + ABC[x.a] + ', ' + inline(x.o[x.a])).join('. ') + '. Đáp án của các câu này được giải thêm khi làm trang.</p>' +
      bare.map(s => '<p>Bộ ' + esc(s.name) + ' không kèm đáp án nên cả ' + s.mc.length + ' câu trắc nghiệm và ' + s.tl.length + ' câu tự luận đều được giải thêm khi làm trang.</p>').join('') + '</section>';
  }

  // ---------- Làm như thi ----------
  const clock = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function exam(set) {
    const x = st.x && st.x.slug === set.slug ? st.x : null;
    clearInterval(tick);
    if (!x) {
      const parts = partsOf(set.mc);
      root.innerHTML = head(set) + '<div class="bd-card"><h2>Làm một lượt, nộp bài rồi mới xem đáp án</h2><p class="bd-src">Có đồng hồ đếm thời gian làm bài.' +
        (set.time ? ' Đề gốc cho ' + set.time + ' phút, tính cả phần tự luận.' : '') + '</p><div class="bd-tools" style="margin:16px 0 0">' +
        (!set.mixed && parts.length > 1 ? select('xpart', 'Phần', parts[0], [...parts.map(p => [p, p + ' (' + set.mc.filter(q => q.s === p).length + ' câu)']), ['all', 'Tất cả (' + set.mc.length + ' câu)']]) : '') +
        select('xnum', 'Số câu', set.mc.length > 100 ? 25 : 0, [[0, 'Lấy hết, đúng thứ tự'], [25, '25 câu ngẫu nhiên'], [40, '40 câu ngẫu nhiên']].filter(o => o[0] < set.mc.length)) +
        '<button type="button" class="btn primary" data-do="start">Bắt đầu</button></div></div>';
      return;
    }
    list = x.ids.map(id => byId[id]).filter(Boolean);
    at = Math.min(at, list.length - 1);
    f.perm = {};
    const good = list.filter(q => x.a[q.id] !== undefined && right(q, x.a[q.id])).length;
    const bar = x.done
      ? '<div class="bd-score"><div><strong>' + (Math.round(good / list.length * 100) / 10).toLocaleString('vi') + '</strong> / 10 điểm</div><span>Đúng ' + good + '/' + list.length + ' câu, làm trong <span class="bd-time">' + clock(x.end - x.start) + '</span></span>' +
        '<div class="bd-go"><button type="button" class="btn" data-do="view">' + (f.view === 'all' ? 'Xem từng câu' : 'Xem cả danh sách') + '</button><button type="button" class="btn primary" data-do="quit">Làm lượt khác</button></div></div>'
      : '<div class="bd-tools"><span>Thời gian <span class="bd-time" id="bd-clock">' + clock(Date.now() - x.start) + '</span></span><button type="button" class="btn end" data-do="quit">Bỏ bài này</button><button type="button" class="btn primary" data-do="submit">Nộp bài</button></div>';
    root.innerHTML = head(set) + bar + '<div class="bd-work"><div>' + (x.done && f.view === 'all' ? list.map((q, i) => card(q, i, list.length, true)).join('')
      : card(list[at], at, list.length, true) + stepper(list.length, x.done ? '<a class="btn" href="#">Về danh sách đề</a>' : '<button type="button" class="btn primary" data-do="submit">Nộp bài</button>')) + '</div>' + side(list, true) + '</div>';
    if (!x.done) tick = setInterval(() => { const c = document.getElementById('bd-clock'); if (c) c.textContent = clock(Date.now() - x.start); else clearInterval(tick); }, 1000);
  }

  // ---------- Điều hướng ----------
  function draw() {
    clearInterval(tick);
    const set = setOf(route.slug);
    if (route.slug === 'sai') return review();
    if (route.slug === 'sua') return corrections();
    if (!set) return home();
    if (route.tab === 'tu-luan') root.innerHTML = head(set) + written(set, set.tl);
    else if (route.tab === 'ghi-chu' && set.notes) notes(set);
    else if (route.tab === 'thi' && set.mc.length) exam(set);
    else if (set.mc.length) quiz(set);
    else root.innerHTML = head(set) + written(set, set.tl);
  }
  function go(hash) {
    const [slug, tab] = hash.split('--');
    route = { slug, tab, redo: {}, kept: slug === 'sai' ? wrongList('tl') : [] };
    f = fresh();
    at = 0;
    open.clear();
    const set = setOf(slug);
    if (!tab && set && !set.mc.length) route.tab = 'tu-luan';
    if ((set && !tab && set.mc.length) || slug === 'sai') {
      applyFilter();
      // Mở tiếp ở câu chưa làm đầu tiên
      const next = list.findIndex(x => !isDone(x));
      if (slug !== 'sai' && next > 0) at = next;
    }
    draw();
    document.title = 'NetLab · ' + (set ? set.name : slug === 'sai' ? 'Câu sai' : slug === 'sua' ? 'Đáp án đã sửa' : 'Ôn theo bộ đề');
    scrollTo(0, 0);
  }
  function reveal(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ block: 'start' });
  }
  function toCard() {
    const c = root.querySelector('.bd-card'), nav = document.getElementById('netnav').getBoundingClientRect().bottom;
    if (!c) return;
    const top = c.getBoundingClientRect().top;
    if (top < nav || top > innerHeight / 2) c.scrollIntoView({ block: 'start' });
  }

  function pick(id, i) {
    const x = byId[id];
    if (route.tab === 'thi') { if (!st.x || st.x.done) return; st.x.a[id] = i; }
    else {
      if (route.slug === 'sai') { if (route.redo[id] !== undefined) return; route.redo[id] = i; }
      else if (st.a[id] !== undefined) return;
      // Ở mục câu sai, một câu trùng giữa các đề chỉ hiện một lần nên ghi kết quả cho mọi bản đang sai.
      (route.slug === 'sai' ? twins[x.k].filter(isWrong) : [x]).forEach(y => { st.a[y.id] = y === x ? i : right(x, i) ? y.a : st.a[y.id]; });
    }
    save();
    draw();
    // Trên màn hình thấp, kéo phần giải thích vào chỗ nhìn thấy
    if (f.view === 'one') root.querySelector('.bd-ex')?.scrollIntoView({ block: 'nearest' });
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-do]');
    if (!b) return;
    const id = b.dataset.id, i = +b.dataset.i, set = setOf(route.slug), y = scrollY;
    switch (b.dataset.do) {
      case 'pick': pick(id, i); if (f.view === 'all') scrollTo(0, y); refocus(id); break;
      case 'star': if (st.s[id]) delete st.s[id]; else st.s[id] = 1; save(); draw(); root.querySelector('[data-do=star][data-id="' + id + '"]')?.focus({ preventScroll: true }); break;
      case 'step': at += i; draw(); toCard(); break;
      case 'jump':
        if (f.view === 'all') { reveal('q-' + list[i].id); break; }
        at = i; draw(); toCard(); break;
      case 'shuffle': f.shuffle = !f.shuffle; applyFilter(); draw(); break;
      case 'view': f.view = f.view === 'all' ? 'one' : 'all'; draw(); break;
      case 'clear': Object.assign(f, { part: 'all', chapter: 'all', status: 'all' }); if (route.tab !== 'tu-luan') applyFilter(); draw(); break;
      case 'redo': {
        const n = list.filter(x => st.a[x.id] !== undefined).length;
        if (n && confirm('Xóa kết quả ' + n + ' câu đang hiện để làm lại từ đầu?')) { list.forEach(x => delete st.a[x.id]); save(); applyFilter(); draw(); }
        break;
      }
      case 'answer': if (open.has(id)) open.delete(id); else open.add(id); draw(); scrollTo(0, y); root.querySelector('[data-do=answer][data-id="' + id + '"]')?.focus({ preventScroll: true }); break;
      case 'mark': {
        // Ở mục câu chưa làm được, câu trùng giữa các đề chỉ hiện một lần nên chấm luôn cho mọi bản.
        const v = st.w[id] === b.dataset.v ? null : b.dataset.v;
        (route.slug === 'sai' ? twins[byId[id].k].filter(x => x.id === id || st.w[x.id]) : [byId[id]]).forEach(x => { if (v) st.w[x.id] = v; else delete st.w[x.id]; });
        save(); draw(); scrollTo(0, y); root.querySelector('[data-do=mark][data-id="' + id + '"][data-v="' + b.dataset.v + '"]')?.focus({ preventScroll: true }); break;
      }
      case 'start': {
        const val = n => root.querySelector('[data-f=' + n + ']')?.value;
        const part = val('xpart') || 'all', num = +val('xnum');
        let items = set.mc.filter(x => part === 'all' || x.s === part);
        if (num) items = shuffled(items).slice(0, num);
        st.x = { slug: set.slug, ids: items.map(x => x.id), a: {}, start: Date.now() };
        at = 0; f.view = 'one'; save(); draw(); scrollTo(0, 0); break;
      }
      case 'submit': {
        const left = st.x.ids.filter(q => st.x.a[q] === undefined).length;
        if (left && !confirm('Còn ' + left + ' câu chưa chọn. Vẫn nộp bài?')) break;
        st.x.done = true; st.x.end = Date.now();
        Object.assign(st.a, st.x.a);
        at = 0; save(); draw(); scrollTo(0, 0); break;
      }
      case 'quit': if (st.x.done || confirm('Bỏ bài đang làm?')) { st.x = null; at = 0; f.view = 'one'; save(); draw(); } break;
    }
  });
  function refocus(id) {
    const next = root.querySelector('.bd-nav .primary') || root.querySelector('#q-' + CSS.escape(id) + ' .bd-star');
    if (next) next.focus({ preventScroll: true });
  }
  root.addEventListener('change', e => {
    const name = e.target.dataset.f;
    if (!name || name[0] === 'x') return;
    f[name] = e.target.value;
    open.clear();
    if (route.tab !== 'tu-luan') applyFilter();
    draw();
    root.querySelector('[data-f=' + name + ']')?.focus({ preventScroll: true });
  });
  root.addEventListener('input', e => {
    const id = e.target.dataset.draft;
    if (!id) return;
    if (e.target.value.trim()) st.d[id] = e.target.value; else delete st.d[id];
    save();
  });
  root.addEventListener('toggle', e => { if (e.target.matches('.bd-side')) route.side = e.target.open; else if (e.target.matches('.bd-filter')) route.tools = e.target.open; }, true);
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(TEXTAREA|SELECT|INPUT)$/.test(e.target.tagName) || f.view === 'all' || !root.querySelector('.bd-opts [data-do]')) return;
    const x = list[at], k = e.key.toUpperCase();
    if (e.key === 'ArrowRight' && at < list.length - 1) { at++; draw(); toCard(); }
    else if (e.key === 'ArrowLeft' && at) { at--; draw(); toCard(); }
    else {
      const i = /^[1-8]$/.test(k) ? +k - 1 : k.length === 1 ? ABC.indexOf(k) : -1;
      if (i < 0 || i >= x.o.length) return;
      pick(x.id, (f.perm[x.id] || x.o.map((_, n) => n))[i]);
    }
  });
  // Tự đổi màn hình khi bấm link trong trang, phòng khi khung xem không cho đổi địa chỉ
  root.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const hash = a.getAttribute('href').slice(1);
    try { location.hash = hash; } catch {}
    if (location.hash.slice(1) !== hash) go(hash);
  });
  addEventListener('hashchange', () => go(location.hash.slice(1)));
  wide.addEventListener('change', draw);
  go(location.hash.slice(1));
})();
