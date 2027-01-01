// Trang bài tập tự luận: lọc theo chương, hiện lời giải khi bấm, tự chấm và lưu tiến độ trong trình duyệt.
(() => {
  'use strict';
  const D = window.BAITAP, icon = window.netIcon, root = document.getElementById('bode');
  const KEY = 'netlab_baitap_1';
  let st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
  const open = new Set();
  let filter = 'all';

  // ---------- Hiển thị chữ ----------
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const inline = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  const LI = /^( *)(-|\d+\.) (.*)/;

  function md(text) {
    const L = text.split('\n'), out = [];
    let i = 0;
    const list = pad => {
      const first = LI.exec(L[i]), tag = first[2] === '-' ? 'ul' : 'ol';
      let h = '<' + tag + (tag === 'ol' && first[2] !== '1.' ? ' start="' + parseInt(first[2], 10) + '"' : '') + '>';
      for (let m; i < L.length && (m = LI.exec(L[i])) && m[1].length === pad;) {
        h += '<li>' + inline(m[3]);
        i++;
        const sub = i < L.length && LI.exec(L[i]);
        if (sub && sub[1].length > pad) h += list(sub[1].length);
        h += '</li>';
      }
      return h + '</' + tag + '>';
    };
    while (i < L.length) {
      const line = L[i], fig = /^\{\{(\w+)\}\}$/.exec(line.trim());
      if (!line.trim()) i++;
      else if (fig) { out.push('<div class="bt-fig">' + FIG[fig[1]]() + '</div>'); i++; }
      else if (line.startsWith('```')) {
        const pre = [];
        for (i++; i < L.length && !L[i].startsWith('```'); i++) pre.push(L[i]);
        i++;
        out.push('<pre>' + esc(pre.join('\n')) + '</pre>');
      } else if (LI.test(line)) out.push(list(LI.exec(line)[1].length));
      else if (line.startsWith('|')) {
        const rows = [];
        for (; i < L.length && L[i].startsWith('|'); i++) rows.push(L[i].slice(1, -1).split('|').map(c => c.trim()));
        rows.splice(1, 1);
        out.push('<div class="bd-scroll"><table class="bd-table">' + rows.map((r, n) => '<tr>' + r.map(c =>
          n ? '<td>' + inline(c) + '</td>' : '<th scope="col">' + inline(c) + '</th>').join('') + '</tr>').join('') + '</table></div>');
      } else { out.push('<p>' + inline(line) + '</p>'); i++; }
    }
    return '<div class="bd-md">' + out.join('') + '</div>';
  }

  // ---------- Hình ----------
  const INK = '#201f32', GREY = '#66667c', LINE = '#aaa6bd', NV = '#6743df', RED = '#b4323c';
  const T = (x, y, t, o = {}) => '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.s || 13) + '" font-weight="' + (o.w || 400) + '" fill="' + (o.f || INK) + '">' + t + '</text>';
  const P = (d, c = LINE, w = 1.5, o = '') => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" ' + o + '/>';
  const svg = (h, label, body) => '<svg viewBox="0 0 760 ' + h + '" role="img" aria-label="' + label + '">' + body + '</svg>';
  const FIG = {
    gbn() {
      const arrow = (id, c) => '<marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="' + c + '"/></marker>';
      let s = '<defs>' + arrow('bt-a', LINE) + arrow('bt-b', NV) + '</defs>';
      const side = (x0, name, stop, again, last) => {
        const xs = x0 + 92, xr = x0 + 226;
        s += T(x0 + 159, 22, name, { w: 700, s: 15 }) + T(xs, 46, 'Bên gửi', { f: GREY }) + T(xr, 46, 'Bên nhận', { f: GREY }) + P('M' + xs + ' 54V482M' + xr + ' 54V482');
        const send = (y, tx, rx, kind) => {
          s += T(xs - 8, y + 4, tx, { a: 'end', s: 12.5, w: kind === 're' ? 700 : 400 });
          if (kind === 'lost') { s += P('M' + xs + ' ' + y + 'l76 23', RED, 2) + P('M' + (xs + 71) + ' ' + (y + 18) + 'l10 10m0 -10l-10 10', RED, 2.2); return; }
          s += P('M' + xs + ' ' + y + 'L' + xr + ' ' + (y + 40), kind === 're' ? NV : LINE, kind === 're' ? 2.2 : 1.5, 'marker-end="url(#' + (kind === 're' ? 'bt-b' : 'bt-a') + ')"') + T(xr + 8, y + 44, rx, { a: 'start', s: 12.5 });
        };
        send(66, 'gói 0', 'nhận 0, ACK 0');
        send(90, 'gói 1', 'nhận 1, ACK 1');
        send(114, 'gói 2', '', 'lost');
        [3, 4, 5].forEach((n, i) => send(138 + 24 * i, 'gói ' + n, stop(n)));
        s += T(xs - 8, 274, 'Hết giờ gói 2', { a: 'end', s: 12.5, w: 700, f: RED });
        again.forEach((r, i) => send(298 + 24 * i, 'gửi lại ' + r[0], r[1], 're'));
        send(394, 'gói 6', 'nhận 6, ACK 6');
        send(418, 'gói 7', 'nhận 7, ACK 7');
      };
      side(0, 'Go-Back-N', n => 'bỏ ' + n + ', ACK 1', [2, 3, 4, 5].map(n => [n, 'nhận ' + n + ', ACK ' + n]));
      side(380, 'Selective Repeat', n => 'giữ ' + n + ', ACK ' + n, [[2, 'giao 2 đến 5, ACK 2']]);
      return svg(490, 'Mất gói 2: GBN gửi lại 4 gói, SR chỉ gửi lại 1 gói', s);
    },
    cwnd() {
      const head = [1, 2, 4, 8, 16, 17, 18, 19, 20];
      const reno = head.concat([10, 11, 12, 13, 14, 1, 2, 4, 7, 8, 9]), tahoe = head.concat([1, 2, 4, 8, 10, 1, 2, 4, 5, 6, 7]);
      const X = i => 50 + i * 34, Y = v => 300 - v * 12;
      let s = T(24, 22, 'cwnd (MSS)', { a: 'start', f: GREY });
      [0, 5, 10, 15, 20].forEach(v => { s += P('M50 ' + Y(v) + 'H696', '#e5e4ed', 1) + T(40, Y(v) + 4, v, { a: 'end', f: GREY, s: 12 }); });
      const line = (d, c, w, o) => P('M' + d.map((v, i) => X(i) + ' ' + Y(v)).join('L'), c, w, o) + d.map((v, i) => '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="3.2" fill="' + c + '"><title>Vòng ' + (i + 1) + ': ' + v + ' MSS</title></circle>').join('');
      s += line(tahoe, '#8f8ba3', 2, 'stroke-dasharray="5 4"') + line(reno, NV, 2.6);
      reno.forEach((v, i) => { s += T(X(i), 320, i + 1, { f: GREY, s: 12 }); if ([4, 8, 9, 13, 17, 19].includes(i)) s += T(X(i) + (i === 9 ? 13 : 0), Y(v) - 11, v, { w: 700 }); });
      s += T(338, 50, '3 ACK trùng sau vòng 9', { a: 'start' }) + T(510, 112, 'Hết giờ sau vòng 14', { a: 'start' }) + T(706, Y(9) + 4, 'Reno', { a: 'start', w: 700, f: NV }) + T(706, Y(7) + 8, 'Tahoe', { a: 'start', f: GREY }) + T(373, 342, 'Vòng truyền (mỗi vòng dài 1 RTT)', { f: GREY });
      return svg(354, 'Đồ thị cwnd qua 20 vòng của TCP Reno và TCP Tahoe', s);
    },
    dijkstra() {
      const N = { A: [90, 120], B: [230, 40], C: [230, 200], D: [410, 110], E: [550, 200], F: [670, 70] };
      const E = [['AB', 2, 150, 68], ['AC', 3, 150, 180], ['BC', 2, 246, 125], ['BD', 6, 326, 64], ['CD', 1, 314, 146], ['CE', 4, 390, 220], ['DE', 2, 494, 150], ['DF', 6, 540, 80], ['EF', 3, 628, 148]];
      return svg(240, 'Mạng 6 router: A-B 2, A-C 3, B-C 2, B-D 6, C-D 1, C-E 4, D-E 2, D-F 6, E-F 3',
        E.map(([e, c, x, y]) => P('M' + N[e[0]].join(' ') + 'L' + N[e[1]].join(' '), LINE, 1.8) + T(x, y, c, { w: 700, s: 15 })).join('') +
        Object.keys(N).map(k => '<circle cx="' + N[k][0] + '" cy="' + N[k][1] + '" r="22" fill="' + (k === 'A' ? '#f1edff' : '#fff') + '" stroke="' + (k === 'A' ? NV : LINE) + '" stroke-width="2"/>' + T(N[k][0], N[k][1] + 5, k, { w: 700, s: 15 })).join(''));
    },
    router() {
      const box = (x, y, w, h, c, f) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + f + '" stroke="' + c + '" stroke-width="1.6"/>';
      return svg(184, 'Máy A (192.168.1.10) nối router R (192.168.1.1 và 192.168.2.1), router nối máy B (192.168.2.20)',
        P('M170 76H266M494 76H590') + T(218, 64, 'Mạng 1', { f: GREY }) + T(542, 64, 'Mạng 2', { f: GREY }) + T(218, 96, '192.168.1.0/24', { f: GREY, s: 12 }) + T(542, 96, '192.168.2.0/24', { f: GREY, s: 12 }) +
        box(20, 32, 150, 90, LINE, '#fff') + T(95, 58, 'Máy A', { w: 700, s: 14 }) + T(95, 82, 'IP 192.168.1.10') + T(95, 104, 'MAC AA') +
        box(266, 16, 228, 120, NV, '#f1edff') + T(380, 40, 'Router R', { w: 700, s: 14 }) + P('M380 52V124') +
        T(323, 68, 'Cổng trái', { f: GREY }) + T(323, 92, '192.168.1.1') + T(323, 114, 'MAC R1') + T(437, 68, 'Cổng phải', { f: GREY }) + T(437, 92, '192.168.2.1') + T(437, 114, 'MAC R2') +
        box(590, 32, 150, 90, LINE, '#fff') + T(665, 58, 'Máy B', { w: 700, s: 14 }) + T(665, 82, 'IP 192.168.2.20') + T(665, 104, 'MAC BB') +
        T(20, 168, 'AA, BB, R1, R2 là tên viết tắt của các địa chỉ MAC 48 bit.', { a: 'start', f: GREY, s: 12.5 }));
    }
  };

  // ---------- Trang ----------
  const UNITS = '| Ký hiệu | Nghĩa | Cần nhớ |\n| - | - | - |\n| L | Kích thước gói | 1 byte = 8 bit, luôn đổi sang bit |\n| R | Tốc độ đường truyền | 1 Mbps = 10⁶ bit/giây |\n| d | Chiều dài đường truyền | 1 km = 1000 m |\n| s | Tốc độ lan truyền | Thường là 2×10⁸ hoặc 3×10⁸ m/s |\n| RTT | Thời gian một vòng đi và về | 1 s = 1000 ms, 1 ms = 1000 µs |';
  const FILTERS = [['all', 'Tất cả'], ['key', 'Trọng tâm'], ['exam', 'Dạng đã ra đề']].concat(Object.keys(D.chapters).map(c => [c, 'Chương ' + c]), [['todo', 'Chưa làm được']]);
  const match = (x, f) => f === 'all' || (f === 'key' ? x.key : f === 'exam' ? x.exam : f === 'todo' ? st[x.id] !== 'y' : String(x.c) === f);
  const dom = x => 'bai-' + x.id.replace('.', '-');

  const part = ([name, text]) => name === 'Hay nhầm'
    ? '<div class="bt-miss"><h4>Hay nhầm</h4>' + md(text) + '</div>'
    : '<h4>' + name + '</h4>' + md(text);
  function card(x) {
    const on = open.has(x.id), m = st[x.id];
    return '<article class="bd-card" id="' + dom(x) + '"><div class="bd-meta"><b>Bài ' + x.id + '</b>' +
      (x.exam ? '<span class="bt-tag exam">Dạng đã ra đề</span>' : x.key ? '<span class="bt-tag">Trọng tâm</span>' : '') +
      (m ? '<span class="bt-tag ' + m + '">' + (m === 'y' ? 'Làm được' : 'Cần ôn lại') + '</span>' : '') +
      '</div><h3>' + esc(x.t) + '</h3><div class="bt-body">' + md(x.q) +
      (on ? '<div class="bt-ans" id="' + dom(x) + '-giai">' + x.a.map(part).join('') +
        (x.p ? '<div class="bt-prac"><h4>Tự luyện</h4>' + md(x.p[0]) + '<details><summary>Xem đáp số</summary>' + md(x.p[1]) + '</details></div>' : '') + '</div>' : '') +
      '</div><div class="bt-act"><button class="btn ' + (on ? '' : 'primary') + '" data-show="' + x.id + '" aria-expanded="' + on + '">' + (on ? 'Ẩn lời giải' : 'Xem lời giải') + '</button>' +
      (on ? '<button class="btn" data-mark="y" data-id="' + x.id + '" aria-pressed="' + (m === 'y') + '">' + icon('check') + 'Làm được</button><button class="btn" data-mark="n" data-id="' + x.id + '" aria-pressed="' + (m === 'n') + '">' + icon('bookmark') + 'Cần ôn lại</button>' : '') +
      '</div></article>';
  }
  const sum = () => {
    const y = D.items.filter(x => st[x.id] === 'y').length, n = D.items.filter(x => st[x.id] === 'n').length;
    return 'Làm được <b>' + y + '/' + D.items.length + '</b> bài' + (n ? ', cần ôn lại <b>' + n + '</b> bài' : '') + '.';
  };
  function render() {
    const list = D.items.filter(x => match(x, filter));
    root.innerHTML = '<h1>Bài tập tự luận có lời giải</h1>' +
      '<p class="lead">' + D.items.length + ' bài tự soạn cho 5 chương. Đọc đề, tự làm ra giấy rồi mới mở lời giải. Nên làm trước các bài có nhãn “Dạng đã ra đề”.</p>' +
      '<p class="bt-sum" id="bt-sum" aria-live="polite">' + sum() + '</p>' +
      '<details class="bt-units"><summary>Ký hiệu và đổi đơn vị</summary>' + md(UNITS) + '</details>' +
      '<div class="bt-filter" role="group" aria-label="Lọc bài tập">' + FILTERS.map(([f, n]) => '<button class="btn" data-filter="' + f + '" aria-pressed="' + (f === filter) + '">' + n + ' (' + D.items.filter(x => match(x, f)).length + ')</button>').join('') + '</div>' +
      (list.length ? Object.keys(D.chapters).map(c => {
        const xs = list.filter(x => String(x.c) === c);
        return xs.length ? '<section><h2 class="bt-chap">Chương ' + c + '. ' + esc(D.chapters[c]) + '</h2>' + xs.map(card).join('') + '</section>' : '';
      }).join('') : '<p class="lead">Bạn đã làm được hết các bài.</p>');
  }
  const redraw = (x, focus) => {
    document.getElementById(dom(x)).outerHTML = card(x);
    document.getElementById('bt-sum').innerHTML = sum();
    const el = document.getElementById(dom(x)).querySelector(focus);
    if (el) el.focus({ preventScroll: true });
  };
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset, x = D.items.find(i => i.id === (d.show || d.id));
    if (d.filter) { filter = d.filter; render(); root.querySelector('[data-filter="' + filter + '"]').focus(); }
    else if (d.show) {
      if (!open.delete(x.id)) open.add(x.id);
      redraw(x, '[data-show]');
      if (!open.has(x.id)) document.getElementById(dom(x)).scrollIntoView({ block: 'nearest' });
    } else if (d.mark) {
      if (st[x.id] === d.mark) delete st[x.id]; else st[x.id] = d.mark;
      save();
      redraw(x, '[data-mark="' + d.mark + '"]');
    }
  });
  // Mở thẳng một bài bằng liên kết, ví dụ baitap.html#bai-5-2
  const jump = () => {
    const el = /^#bai-\d-\d$/.test(location.hash) && D.items.find(x => '#' + dom(x) === location.hash);
    if (!el) return;
    if (!match(el, filter)) { filter = 'all'; render(); }
    document.getElementById(dom(el)).scrollIntoView();
  };
  render();
  jump();
  addEventListener('hashchange', jump);
})();
