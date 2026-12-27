'use strict';
// Tiện ích dùng chung cho mọi bài học
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('csdl.' + k)) ?? d } catch { return d } }, set(k, v) { try { localStorage.setItem('csdl.' + k, JSON.stringify(v)) } catch { } } };

const LESSONS = [], PAGES = {}, LABS = {};
const lesson = o => LESSONS.push(o);
const lab = (id, title, how, mount) => LABS[id] = { title, how, mount };

// Bảng dữ liệu. cols: ['*MaSV' khoá chính, '>MaLop' khoá ngoại, '*>MaSV' cả hai, 'Ten']
const colName = c => c.replace(/^[*>]+/, '');
function tbl(name, cols, rows, rowCls = () => '', cellCls = () => '', pick) {
  return `<div class="t">${name ? `<b>${esc(name)}</b>` : ''}<div class="scroll"><table><thead><tr>${cols.map(c =>
    `<th class="${/^\*/.test(c) ? 'pk' : ''} ${/^\*?>/.test(c) ? 'fk' : ''}">${esc(colName(c))}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) =>
    `<tr class="${rowCls(r, i) || ''}${pick ? ' pick' : ''}"${pick ? ` data-${pick}="${i}" tabindex="0"` : ''}>${r.map((v, j) => v === null ? `<td class="null ${cellCls(r, i, j) || ''}">NULL</td>` : `<td class="${cellCls(r, i, j) || ''}">${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
}
// Tô màu SQL
const KW = /\b(SELECT|DISTINCT|FROM|WHERE|GROUP|BY|HAVING|ORDER|ASC|DESC|JOIN|INNER|LEFT|RIGHT|FULL|OUTER|CROSS|ON|AS|AND|OR|NOT|IN|EXISTS|BETWEEN|LIKE|IS|NULL|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DATABASE|VIEW|ALTER|ADD|DROP|COLUMN|PRIMARY|FOREIGN|KEY|REFERENCES|CONSTRAINT|CHECK|UNIQUE|DEFAULT|UNION|INTERSECT|EXCEPT|ALL|TOP|WITH|TIES|USE|GO|COUNT|SUM|AVG|MIN|MAX|CASE|WHEN|THEN|ELSE|END|GRANT|REVOKE|BEGIN|TRANSACTION|COMMIT|ROLLBACK|INT|CHAR|VARCHAR|NVARCHAR|DATE|DECIMAL|FLOAT|REAL|TIME)\b/g;
const hl = s => s.split(/(--[^\n]*|N?'(?:[^']|'')*')/).map((p, i) => i % 2 ? `<span class="${p[0] === '-' ? 'c' : 's'}">${esc(p)}</span>` : esc(p).replace(KW, '<span class="k">$1</span>')).join('');
const sql = s => `<pre><code>${hl(s.trim())}</code></pre>`;
const def = (h) => `<div class="def"><b>Định nghĩa trong bài giảng</b>${h}</div>`;
const plus = (h) => `<div class="plus"><b>Bổ sung ngoài bài giảng</b>${h}</div>`;
const warn = (h, t = 'Hay nhầm') => `<div class="warn"><b>${t}</b>${h}</div>`;
const use = (id, data = '') => `<div data-lab="${id}" ${data}></div>`;

// Khung điều khiển từng bước. draw(i) trả về HTML của bước i
function stepper(el, n, draw, start = 0) {
  let i = start, timer;
  el.innerHTML = `<div class="row"><button data-a="p">Lùi</button><button class="pri" data-a="n">Bước tiếp</button><button data-a="r">Tự chạy</button><span class="count" aria-live="polite"></span></div><div class="stage"></div>`;
  const stop = () => { clearInterval(timer); timer = 0; $('[data-a=r]', el).textContent = 'Tự chạy' };
  const go = k => { i = Math.max(0, Math.min(n - 1, k)); $('.stage', el).innerHTML = draw(i); $('.count', el).textContent = `Bước ${i + 1}/${n}`; $('[data-a=p]', el).disabled = !i; $('[data-a=n]', el).disabled = i === n - 1; if (i === n - 1) stop() };
  $('[data-a=p]', el).onclick = () => { stop(); go(i - 1) };
  $('[data-a=n]', el).onclick = () => { stop(); go(i + 1) };
  $('[data-a=r]', el).onclick = () => { if (timer) return stop(); if (i === n - 1) go(0); $('[data-a=r]', el).textContent = 'Dừng'; timer = setInterval(() => el.isConnected ? go(i + 1) : stop(), 1500) };
  go(i);
}
function mountLabs(root) {
  $$('[data-lab]', root).forEach(el => {
    const L = LABS[el.dataset.lab]; if (!L) return;
    el.className = 'lab'; el.innerHTML = `<header>${el.dataset.title || L.title}</header><div>${L.how ? `<p class="how">${L.how}</p>` : ''}<div class="body"></div></div>`;
    L.mount($('.body', el), el.dataset);
  });
}

// Vẽ sơ đồ thực thể - liên kết bằng SVG
// ents: [id, tiêu đề, x, y, rộng, [thuộc tính: '_' khoá, '*' đa trị], loại đầu bảng]
// links: [từ, cạnh, lệch, tới, cạnh, lệch, đầu1, đầu2, vị trí gấp khúc]   (đầu: '1' hoặc 'n')
function erd(w, h, ents, links = [], extra = '') {
  const E = {}; ents.forEach(e => E[e[0]] = { x: e[2], y: e[3], w: e[4], h: 27 + (e[5].length ? e[5].length * 18 + 8 : 0) });
  const pt = (id, s, o) => { const b = E[id]; return s === 'l' ? [b.x, b.y + o] : s === 'r' ? [b.x + b.w, b.y + o] : s === 't' ? [b.x + o, b.y] : [b.x + o, b.y + b.h] };
  const foot = ([x, y], s, k) => { if (k !== 'n') return ''; const d = 13, t = 8; return s === 'l' ? `M${x} ${y - t}L${x - d} ${y}L${x} ${y + t}` : s === 'r' ? `M${x} ${y - t}L${x + d} ${y}L${x} ${y + t}` : s === 't' ? `M${x - t} ${y}L${x} ${y - d}L${x + t} ${y}` : `M${x - t} ${y}L${x} ${y + d}L${x + t} ${y}` };
  const L = links.map(([a, as, ao, b, bs, bo, ca, cb, m, cls]) => {
    const p = pt(a, as, ao), q = pt(b, bs, bo), H = s => s === 'l' || s === 'r'; let d;
    if (H(as) && H(bs)) { const x = m ?? (p[0] + q[0]) / 2; d = `M${p}H${x}V${q[1]}H${q[0]}` }
    else if (!H(as) && !H(bs)) { const y = m ?? (p[1] + q[1]) / 2; d = `M${p}V${y}H${q[0]}V${q[1]}` }
    else d = H(as) ? `M${p}H${q[0]}V${q[1]}` : `M${p}V${q[1]}H${q[0]}`;
    return `<path class="${cls || ''}" d="${d}${foot(p, as, ca)}${foot(q, bs, cb)}"/>`;
  }).join('');
  const B = ents.map(e => { const b = E[e[0]]; return `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}"/><rect class="hd ${e[6] || ''}" x="${b.x}" y="${b.y}" width="${b.w}" height="27"/><text class="h" x="${b.x + b.w / 2}" y="${b.y + 18}">${e[1]}</text>` + e[5].map((t, i) => `<text class="${t[0] === '_' ? 'u' : t[0] === '*' ? 'm' : ''}" x="${b.x + 9}" y="${b.y + 45 + i * 18}">${t.replace('_', '')}</text>`).join('') }).join('');
  return `<div class="erd-box"><svg class="erd" viewBox="0 0 ${w} ${h}" style="max-width:${w * 1.15}px" role="img" aria-label="Sơ đồ gồm: ${ents.map(e => e[1]).join(', ')}">${L}${extra}${B}</svg></div>`;
}
