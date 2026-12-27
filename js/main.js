'use strict';
// Điều hướng: mỗi bài học hoặc trang là một #hash
const MAIN = $('#noi-dung'), SIDE = $('#side'), BTN = $('#menuBtn');
const TRANG = [['Luyện tập', ['phong-sql', 'cong-cu', 'bai-tap', 'de-thi']], ['Tra cứu', ['btl', 'thuat-ngu', 'slide-on', 'tai-lieu']]];
let cur = '';
const link = (id, t, dot) => `<a href="#${id}" ${dot ? `class="${daHoc().includes(id) ? 'done' : ''}"` : ''} ${id === cur ? 'aria-current="page"' : ''}>${dot ? '<i></i>' : ''}<span>${t}${dot && daHoc().includes(id) ? '<span class="vh"> (đã học)</span>' : ''}</span></a>`;
function side() {
  SIDE.innerHTML = link('trang-chu', 'Trang chủ') + CHUONG.map((c, i) => `<h4>${c}</h4>` + LESSONS.filter(l => l.ch === i).map(l => link(l.id, l.t, 1)).join('')).join('') + TRANG.map(([h, a]) => `<h4>${h}</h4>` + a.map(k => link(k, PAGES[k].t)).join('')).join('');
}
const menu = o => { SIDE.classList.toggle('open', o); BTN.setAttribute('aria-expanded', o) };
BTN.onclick = () => { const o = !SIDE.classList.contains('open'); menu(o); if (o) $('a[aria-current]', SIDE)?.focus() };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && SIDE.classList.contains('open')) { menu(false); BTN.focus() } });
document.addEventListener('click', e => { if (SIDE.classList.contains('open') && !e.target.closest('#side,#menuBtn')) menu(false) });
$('#skip').onclick = e => { e.preventDefault(); MAIN.focus(); MAIN.scrollIntoView() };

function bai(l) {
  const i = LESSONS.indexOf(l), p = LESSONS[i - 1], n = LESSONS[i + 1];
  return `<div class="wrap"><h1>${l.t}</h1><p class="meta">${CHUONG[l.ch]}. ${l.ref ? l.ref.replace(/^Chương \d+, s/, 'S') + '. ' : ''}Khoảng ${l.min} phút.</p>${l.html}
${l.quiz?.length ? `<div class="quiz"><h2>Tự kiểm tra</h2>${l.quiz.map((q, k) => `<fieldset class="q" data-q="${k}"><legend>${k + 1}. ${esc(q[0])}</legend>${q[1].map((o, j) => `<button data-o="${j}">${esc(o)}</button>`).join('')}<div aria-live="polite"></div></fieldset>`).join('')}</div>` : ''}
<p><button id="xong"></button></p><div class="next">${p ? `<a class="btn two" href="#${p.id}">Bài trước: ${p.t}</a>` : '<span></span>'}${n ? `<a class="btn" href="#${n.id}">Bài tiếp: ${n.t}</a>` : `<a class="btn" href="#phong-sql">Sang Phòng SQL</a>`}</div></div>`;
}
function gan(l) {
  const X = $('#xong'), has = () => daHoc().includes(l.id), ve = () => { X.textContent = has() ? 'Đã học. Bấm để bỏ đánh dấu' : 'Đánh dấu đã học bài này'; X.className = has() ? '' : 'pri'; side() };
  const dat = v => { const d = daHoc().filter(x => x !== l.id); LS.set('done', v ? [...d, l.id] : d); ve() };
  X.onclick = () => dat(!has()); ve();
  let done = 0;
  $$('.q', MAIN).forEach(F => { const q = l.quiz[F.dataset.q], B = $$('button', F); B.forEach(b => b.onclick = () => { const ok = +b.dataset.o === q[2]; b.classList.add(ok ? 'good' : 'bad'); B[q[2]].classList.add('good'); B.forEach(x => x.disabled = true); $('div', F).innerHTML = `<p><b>${ok ? 'Đúng.' : 'Chưa đúng.'}</b> ${esc(q[3])}</p>`; if (++done === l.quiz.length && !has()) dat(true) }) });
}
function di() {
  let h = location.hash.slice(1) || 'trang-chu'; const l = LESSONS.find(x => x.id === h), P = PAGES[h];
  if (!l && !P) h = 'trang-chu';
  const first = !cur; cur = h; menu(false); const pg = PAGES[h];
  MAIN.innerHTML = l ? bai(l) : pg.full ? pg.html() : `<div class="wrap">${pg.html()}</div>`;
  mountLabs(MAIN); side(); if (l) gan(l); else pg.mount?.(MAIN);
  $$('.topnav a').forEach(a => a.getAttribute('href') === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = (h === 'trang-chu' ? '' : (l || pg).t + ' | ') + 'Học Cơ sở dữ liệu';
  if (!first) { scrollTo(0, 0); MAIN.focus({ preventScroll: true }) }
  const c = $('a[aria-current]', SIDE); if (c && innerWidth > 1020) SIDE.scrollTop = Math.max(0, c.offsetTop - 200);
}
addEventListener('hashchange', di); di();
