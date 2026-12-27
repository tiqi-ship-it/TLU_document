'use strict';
// Thuật toán trên phụ thuộc hàm. Tập thuộc tính lưu dưới dạng số nhị phân (bit thứ i = thuộc tính thứ i)
const FD = {
  // "ABCD" hoặc "SốHĐ, MãKH, TênKH"
  attrs(s) { s = s.trim().replace(/^[{(]|[})]$/g, ''); const a = /[,;]/.test(s) ? s.split(/[,;]/).map(x => x.trim()) : /\s/.test(s) ? s.split(/\s+/) : [...s]; return [...new Set(a.filter(Boolean))] },
  // Trả về {U, F:[[trái, phải]], err}
  parse(us, fs) {
    const U = FD.attrs(us), named = U.some(x => x.length > 1), idx = new Map(U.map((a, i) => [a, i]));
    if (!U.length) return { err: 'Hãy nhập tập thuộc tính U, ví dụ ABCDE.' };
    if (U.length > 14) return { err: 'Công cụ này nhận tối đa 14 thuộc tính.' };
    const F = [], body = fs.replace(/^\s*(F\s*=\s*)?\{|\}\s*$/g, ''), parts = body.split(named ? /[;\n]/ : /[,;\n]/).map(x => x.trim()).filter(Boolean);
    for (const p of parts) {
      const m = p.split(/→|->|=>|⟶/); if (m.length !== 2) return { err: `Không đọc được “${p}”. Viết dạng AB→C hoặc AB->C.` };
      const side = []; for (const t of m) { let b = 0; const as = named ? t.split(',').map(x => x.trim()).filter(Boolean) : [...t.replace(/\s/g, '')]; if (!as.length) return { err: `“${p}” bị thiếu một vế.` }; for (const a of as) { if (!idx.has(a)) return { err: `Thuộc tính “${a}” trong “${p}” không có trong U.` }; b |= 1 << idx.get(a) } side.push(b) }
      F.push(side);
    }
    return { U, F, all: (1 << U.length) - 1, named };
  },
  set(P, s) { const o = new Set(FD.attrs(s)); let b = 0; for (const a of o) { const i = P.U.indexOf(a); if (i < 0) return -1; b |= 1 << i } return b },
  list: (P, b) => P.U.filter((_, i) => b >> i & 1),
  str: (P, b) => b ? FD.list(P, b).join(P.named ? ', ' : '') : '∅',
  fd: (P, f) => `${FD.str(P, f[0])} → ${FD.str(P, f[1])}`,
  fds: (P, F) => `{ ${F.map(f => FD.fd(P, f)).join(P.named ? ' ; ' : ', ')} }`,
  has: (b, s) => (b & s) === s,
  bits(b) { const r = []; for (let i = 0; b >> i; i++) if (b >> i & 1) r.push(1 << i); return r },
  size(b) { let n = 0; for (; b; b &= b - 1) n++; return n },
  closure(x, F) { let c = x, p; do { p = c; for (const [l, r] of F) if ((c & l) === l) c |= r } while (p !== c); return c },
  closureSteps(x, F) {
    const st = [{ c: x, add: x, k: -1, v: 0 }]; let c = x, v = 0, ch;
    do { ch = false; v++; F.forEach(([l, r], k) => { const ok = (c & l) === l, add = ok ? r & ~c : 0; c |= add; if (add) ch = true; st.push({ c, add, k, v, ok, miss: l & ~c }) }) } while (ch);
    return st;
  },
  keys(P, F = P.F, all = P.all) {
    let R = 0, L = 0; F.forEach(([l, r]) => { L |= l; R |= r & ~l });
    // Thuộc tính không bao giờ xuất hiện ở vế phải thì bắt buộc nằm trong mọi khoá
    const k0 = all & ~R, mid = FD.bits(all & R & L), res = [], n = mid.length, cand = [];
    for (let m = 0; m < 1 << n; m++) cand.push(m);
    cand.sort((a, b) => FD.size(a) - FD.size(b) || a - b);
    for (const m of cand) { let x = k0; for (let i = 0; i < n; i++) if (m >> i & 1) x |= mid[i]; if (res.some(k => (x & k) === k)) continue; if ((FD.closure(x, F) & all) === all) res.push(x) }
    return res;
  },
  LR(P) { let L = 0, R = 0; P.F.forEach(([l, r]) => { L |= l; R |= r }); return { L, R, k0: P.all & ~R, km: P.all & ~(R & ~L) } },
  split(F) { const o = [], s = new Set(); for (const [l, r] of F) for (const b of FD.bits(r & ~l)) { const k = l + '_' + b; if (!s.has(k)) { s.add(k); o.push([l, b]) } } return o },
  minCover(P, F = P.F, log = []) {
    let G = FD.split(F); log.push({ t: 'Tách vế phải', d: 'Mỗi phụ thuộc hàm chỉ còn một thuộc tính ở vế phải, bỏ cái hiển nhiên và cái trùng.', G: G.slice() });
    G = G.map(([l, r], i) => {
      let x = l; for (const b of FD.bits(l)) if (FD.size(x) > 1) { const y = x & ~b, c = FD.closure(y, G), ok = FD.has(c, r); log.push({ t: `Xét ${FD.str(P, b)} trong ${FD.fd(P, [x, r])}`, d: `(${FD.str(P, y)})⁺ = ${FD.str(P, c)} ${ok ? 'có' : 'không có'} ${FD.str(P, r)}. Vậy ${FD.str(P, b)} ${ok ? 'dư thừa, bỏ đi' : 'cần thiết, giữ lại'}.`, del: ok }); if (ok) x = y } return [x, r]
    });
    G = FD.split(G); log.push({ t: 'Kết quả sau khi rút gọn vế trái', d: '', G: G.slice() });
    for (let i = 0; i < G.length;) { const g = G[i], H = G.filter((_, j) => j !== i), c = FD.closure(g[0], H), ok = FD.has(c, g[1]); log.push({ t: `Tạm che ${FD.fd(P, g)}`, d: `Chỉ dùng phần còn lại: (${FD.str(P, g[0])})⁺ = ${FD.str(P, c)} ${ok ? 'vẫn có' : 'không còn'} ${FD.str(P, g[1])}. Vậy phụ thuộc hàm này ${ok ? 'dư thừa, xoá' : 'cần thiết, giữ lại'}.`, del: ok }); if (ok) G = H; else i++ }
    log.push({ t: 'Phủ tối thiểu', d: '', G: G.slice(), end: true }); return G;
  },
  // Chiếu F lên tập con thuộc tính
  project(F, ui) { const o = [], bs = FD.bits(ui); for (let m = 1; m < 1 << bs.length; m++) { let x = 0; bs.forEach((b, i) => { if (m >> i & 1) x |= b }); const r = FD.closure(x, F) & ui & ~x; if (r) o.push([x, r]) } return FD.minCoverQuiet(o) },
  minCoverQuiet(F) { let G = FD.split(F); G.sort((a, b) => FD.size(a[0]) - FD.size(b[0])); G = FD.split(G.map(([l, r]) => { let x = l; for (const b of FD.bits(l)) if (FD.size(x) > 1 && FD.has(FD.closure(x & ~b, G), r)) x &= ~b; return [x, r] })); for (let i = 0; i < G.length;) { const H = G.filter((_, j) => j !== i); if (FD.has(FD.closure(G[i][0], H), G[i][1])) G = H; else i++ } return G },
  // Dạng chuẩn cao nhất, kèm lý do (giả thiết đã đạt 1NF)
  nf(P, F = P.F, all = P.all) {
    const K = FD.keys(P, F, all), prime = K.reduce((a, b) => a | b, 0), S = FD.split(F), sup = x => (FD.closure(x, F) & all) === all, v = { 2: [], 3: [], B: [] };
    for (const k of K) for (const b of FD.bits(k)) { const y = k & ~b; if (!y) continue; const r = FD.closure(y, F) & all & ~y & ~prime; if (r) v[2].push([y, r, k]) }
    for (const f of S) if (!sup(f[0])) { v.B.push(f); if (!(f[1] & prime)) v[3].push(f) }
    return { K, prime, v, level: v[2].length ? '1NF' : v[3].length ? '2NF' : v.B.length ? '3NF' : 'BCNF' };
  },
  bcnf(P) {
    const log = [], out = [], q = [P.all];
    while (q.length) { const u = q.shift(), Fi = u === P.all ? FD.split(P.F) : FD.project(P.F, u), bad = Fi.find(([l]) => (FD.closure(l, P.F) & u) !== u); if (!bad) { out.push(u); log.push({ u, Fi, ok: true }); continue } const r = Fi.filter(f => f[0] === bad[0]).reduce((a, f) => a | f[1], 0); log.push({ u, Fi, bad: [bad[0], r], a: bad[0] | r, b: u & ~r }); q.unshift(bad[0] | r, u & ~r) }
    return { out: out.filter((u, i) => !out.some((w, j) => i !== j && (w & u) === u && (w !== u || j < i))), log };
  },
  synth(P) {
    const G = FD.minCover(P), m = new Map(); G.forEach(([l, r]) => m.set(l, (m.get(l) || l) | r)); let R = [...m.values()].sort((a, b) => FD.size(b) - FD.size(a)); R = R.filter((u, i) => !R.some((w, j) => j < i && (w & u) === u)); const K = FD.keys(P); let add = 0;
    // Thuộc tính không xuất hiện trong F luôn nằm trong khoá nên bước thêm khoá cũng giữ được chúng
    if (!R.some(u => K.some(k => (u & k) === k))) { add = K[0]; R.push(add) } return { G, R, K, add };
  },
  // Kỹ thuật Tableau: ô = 0 là "a", số dương là "b_k"
  tableau(P, parts) {
    let k = 0; const n = P.U.length, T = parts.map(u => P.U.map((_, j) => u >> j & 1 ? 0 : ++k)), snap = () => T.map(r => r.slice()), st = [{ T: snap(), d: 'Bảng ban đầu: ô là a nếu bảng con có thuộc tính đó, ngược lại là b đánh số.', ch: [] }], win = () => T.findIndex(r => r.every(x => !x));
    let moved = true;
    while (moved && win() < 0) { moved = false; for (const f of P.F) { const ch = [], L = P.U.map((_, j) => j).filter(j => f[0] >> j & 1), R = P.U.map((_, j) => j).filter(j => f[1] >> j & 1); for (let x = 0; x < T.length; x++)for (let y = x + 1; y < T.length; y++)if (L.every(j => T[x][j] === T[y][j])) for (const j of R) if (T[x][j] !== T[y][j]) { const to = Math.min(T[x][j], T[y][j]), from = Math.max(T[x][j], T[y][j]); T.forEach((r, i) => { if (r[j] === from) { r[j] = to; ch.push(i + ',' + j) } }) } if (ch.length) { moved = true; st.push({ T: snap(), d: `Áp dụng ${FD.fd(P, f)}: các dòng giống nhau ở ${FD.str(P, f[0])} thì phải giống nhau ở ${FD.str(P, f[1])}.`, ch }); if (win() >= 0) break } } }
    return { st, win: win() };
  },
  preserved: (P, parts) => { const G = parts.flatMap(u => FD.project(P.F, u)); return P.F.map(f => [f, FD.has(FD.closure(f[0], G), f[1])]) }
};
if (typeof module !== 'undefined') module.exports = FD;
