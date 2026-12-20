// AI đơn giản: cấp 1-6 đi ngẫu nhiên, 7-18 nhìn 1 nước, 19-36 nhìn 2 nước (chưa phải Stockfish)
const V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
function ev(g) {
  let s = 0;
  for (const r of g.board()) for (const p of r) if (p) s += (p.color === "w" ? 1 : -1) * V[p.type];
  return s;
}
function search(g, d, a, b) {
  if (g.mate()) return g.turn() === "w" ? -999 : 999;
  if (g.over()) return 0;
  if (!d) return ev(g);
  const w = g.turn() === "w";
  let best = w ? -1e4 : 1e4;
  for (const m of g.all()) {
    g.move(m); const s = search(g, d - 1, a, b); g.undo();
    if (w) { best = Math.max(best, s); a = Math.max(a, s); } else { best = Math.min(best, s); b = Math.min(b, s); }
    if (b <= a) break;
  }
  return best;
}
export function pickMove(g, lvl) {
  const ms = g.all();
  if (lvl <= 6) return ms[Math.random() * ms.length | 0];
  const d = lvl <= 18 ? 1 : 2, w = g.turn() === "w";
  let best = [], bs = w ? -1e4 : 1e4;
  for (const m of ms) {
    g.move(m); const s = search(g, d - 1, -1e4, 1e4); g.undo();
    if (s === bs) best.push(m); else if (w ? s > bs : s < bs) { bs = s; best = [m]; }
  }
  return best[Math.random() * best.length | 0];
}
