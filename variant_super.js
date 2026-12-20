// Engine luật "Đấu trường siêu cấp". Ko phụ thuộc chess.js. Hàng 0 = hàng 8 (đen), hàng 7 = hàng 1 (trắng).
const F = "abcdefgh";
export const COST = { p: 1, r: 2, b: 2, n: 3, q: 4, k: 4 };
const GAIN = { p: 1, r: 2, b: 2, n: 3, q: 4, k: 0 };
export const SKILL = {
  p: ["Cơ động", "Đi ngang 1 ô, ăn thẳng phía trước"],
  r: ["Bảo vệ", "Ăn được 4 ô chéo sát bên"],
  b: ["Phản chiếu", "Chạm tường phản 1 lần, vào góc thì dừng"],
  n: ["Chiến binh", "Đổi chỗ với tốt phe mình trên đường chữ L"],
  q: ["Pháo công", "Bỏ qua 1 quân cản để ăn quân ngay sau nó"],
  k: ["Kiến chúa", "Đứng yên đẻ tốt ghẻ quanh vua (sau khi vua đã đi 1 nước)"]
};
export const sq = (x, y) => F[x] + (8 - y);
export const xy = (s) => [F.indexOf(s[0]), 8 - +s[1]];
const inb = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]], ORTH = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const KN = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const other = (c) => (c === "w" ? "b" : "w");
const lastRank = (c) => (c === "w" ? 0 : 7);

// Sinh nước đi/kỹ năng thô (chưa lọc chiếu, vì luật: ăn vua là thắng)
function gen(B, x, y, castle) {
  const p = B[y][x], c = p.c, o = other(c), out = [];
  const add = (tx, ty, e) => out.push({ k: "move", from: sq(x, y), to: sq(tx, ty), cap: !!B[ty][tx], ...e });
  const free = (tx, ty) => inb(tx, ty) && !B[ty][tx];
  const foe = (tx, ty) => inb(tx, ty) && B[ty][tx] && B[ty][tx].c === o;
  const slide = (dirs) => {
    for (const [dx, dy] of dirs) {
      let tx = x + dx, ty = y + dy;
      while (inb(tx, ty)) { const q = B[ty][tx]; if (q) { if (q.c === o) add(tx, ty); break; } add(tx, ty); tx += dx; ty += dy; }
    }
  };
  if (p.t === "p") {
    const d = c === "w" ? -1 : 1, st = c === "w" ? 6 : 1;
    const addP = (tx, ty) => ty === lastRank(c) ? ["q", "r", "b", "n"].forEach((r) => add(tx, ty, { promo: r })) : add(tx, ty);
    if (p.sc) { if (free(x, y + d)) add(x, y + d); return out; }
    if (free(x, y + d)) { addP(x, y + d); if (y === st && free(x, y + 2 * d)) add(x, y + 2 * d); }
    for (const dx of [-1, 1]) if (foe(x + dx, y + d)) addP(x + dx, y + d);
    if (p.u) { for (const dx of [-1, 1]) if (free(x + dx, y)) add(x + dx, y); if (foe(x, y + d)) addP(x, y + d); }
  } else if (p.t === "n") {
    for (const [dx, dy] of KN) if (free(x + dx, y + dy) || foe(x + dx, y + dy)) add(x + dx, y + dy);
    if (p.u) {
      const seen = new Set();
      for (const [dx, dy] of KN) {
        const sx = Math.sign(dx), sy = Math.sign(dy);
        const path = Math.abs(dy) === 2 ? [[0, sy], [0, 2 * sy], [dx, 2 * sy]] : [[sx, 0], [2 * sx, 0], [2 * sx, dy]];
        for (const [px, py] of path) {
          const tx = x + px, ty = y + py, k = tx + "," + ty;
          if (seen.has(k) || !inb(tx, ty)) continue;
          seen.add(k);
          const q = B[ty][tx];
          if (q && q.t === "p" && q.c === c && y !== lastRank(c)) out.push({ k: "swap", from: sq(x, y), to: sq(tx, ty) });
        }
      }
    }
  } else if (p.t === "b") {
    if (!p.u) slide(DIAG);
    else for (const [dx0, dy0] of DIAG) {
      let dx = dx0, dy = dy0, tx = x, ty = y, ref = false;
      for (;;) {
        let nx = tx + dx, ny = ty + dy;
        if (!inb(nx, ny)) {
          if (ref) break;
          const ox = nx < 0 || nx > 7, oy = ny < 0 || ny > 7;
          if (ox && oy) break; // góc: ko phản
          if (ox) dx = -dx; else dy = -dy;
          ref = true; nx = tx + dx; ny = ty + dy;
          if (!inb(nx, ny)) break;
        }
        const q = B[ny][nx];
        if (q) { if (q.c === o) add(nx, ny); break; }
        add(nx, ny); tx = nx; ty = ny;
      }
    }
  } else if (p.t === "r") {
    slide(ORTH);
    if (p.u) for (const [dx, dy] of DIAG) if (foe(x + dx, y + dy)) add(x + dx, y + dy);
  } else if (p.t === "q") {
    if (!p.u) slide(D8);
    else for (const [dx, dy] of D8) {
      let tx = x + dx, ty = y + dy, screen = false;
      while (inb(tx, ty)) {
        const q = B[ty][tx];
        if (!screen) { if (q) { if (q.c === o) add(tx, ty); screen = true; } else add(tx, ty); }
        else if (q) { if (q.c === o) add(tx, ty); break; }
        tx += dx; ty += dy;
      }
    }
  } else if (p.t === "k") {
    for (const [dx, dy] of D8) if (free(x + dx, y + dy) || foe(x + dx, y + dy)) add(x + dx, y + dy);
    if (p.u && p.sp) for (const [dx, dy] of D8) if (free(x + dx, y + dy)) out.push({ k: "spawn", from: sq(x, y), to: sq(x + dx, y + dy) });
    if (castle && !p.m && x === 4 && y === (c === "w" ? 7 : 0)) {
      for (const [rx, st] of [[7, 1], [0, -1]]) {
        const r = B[y][rx];
        if (!r || r.t !== "r" || r.c !== c || r.m) continue;
        let ok = true;
        for (let i = x + st; i !== rx; i += st) if (B[y][i]) ok = false;
        if (ok && !attacked(B, x, y, c) && !attacked(B, x + st, y, c) && !attacked(B, x + 2 * st, y, c)) add(x + 2 * st, y, { castle: true });
      }
    }
  }
  return out;
}
// Ô (x,y) có bị quân phe ngược lại với c ăn được không (dùng cho cảnh báo chiếu + nhập thành)
function attacked(B, x, y, c) {
  const save = B[y][x], t = sq(x, y); let hit = false;
  B[y][x] = { t: "x", c };
  for (let j = 0; j < 8 && !hit; j++) for (let i = 0; i < 8 && !hit; i++) {
    const q = B[j][i];
    if (q && q.c !== c && q.t !== "x" && gen(B, i, j, false).some((a) => a.k === "move" && a.to === t)) hit = true;
  }
  B[y][x] = save; return hit;
}
// Đánh dấu unsafe cho nước đi của vua vào ô bị tấn công (bỏ vua khỏi ô gốc để xe/hậu "xuyên" qua vua được tính đúng)
function mark(B, list, c) {
  for (const a of list) {
    if (a.k !== "move" || a.castle) continue;
    const [fx, fy] = xy(a.from), p = B[fy][fx];
    if (p.t !== "k") continue;
    const [tx, ty] = xy(a.to);
    B[fy][fx] = null; a.unsafe = attacked(B, tx, ty, c); B[fy][fx] = p;
  }
  return list;
}
const uniq = (l) => { const m = new Map(); for (const a of l) m.set([a.k, a.from, a.to, a.promo || ""].join(), a); return [...m.values()]; };

export const SuperVariant = {
  id: "super", name: "Đấu trường siêu cấp", size: 8,
  // opts.pts: điểm khởi đầu mỗi bên (0 = ván thường, 2 = ván tập). opts.empty: bàn trống (để test)
  create(opts = {}) {
    const B = Array.from({ length: 8 }, () => Array(8).fill(null));
    const S = { B, turn: "w", pts: { w: opts.pts || 0, b: opts.pts || 0 }, win: null, draw: false, seen: {} };
    if (!opts.empty) for (let i = 0; i < 8; i++) {
      const t = "rnbqkbnr"[i];
      B[0][i] = { t, c: "b", u: 0 }; B[1][i] = { t: "p", c: "b", u: 0 };
      B[6][i] = { t: "p", c: "w", u: 0 }; B[7][i] = { t, c: "w", u: 0 };
    }
    const key = () => S.turn + S.pts.w + "," + S.pts.b + B.map((r) => r.map((p) => p ? p.c + p.t + (p.u ? 1 : 0) + (p.sc ? "s" : "") + (p.m ? "m" : "") + (p.sp ? "p" : "") : ".").join("")).join("/");
    const all = () => {
      const l = [];
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (B[j][i] && B[j][i].c === S.turn) l.push(...gen(B, i, j, true));
      return mark(B, uniq(l), S.turn);
    };
    const bare = () => B.every((r) => r.every((p) => !p || (p.t === "k" && !p.u)));
    const upgradables = () => {
      if (S.pts[S.turn] < 4 || S.win || S.draw) return [];
      const l = [];
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
        const p = B[j][i];
        if (p && p.c === S.turn && (p.sc || !p.u)) l.push({ sq: sq(i, j), t: p.t, scab: !!p.sc, cost: p.sc ? 1 : COST[p.t], name: SKILL[p.t][0], desc: SKILL[p.t][1] });
      }
      return l;
    };
    const G = {
      turn: () => S.turn, board: () => B, pts: () => ({ ...S.pts }),
      winner: () => S.win, isDraw: () => S.draw, over: () => !!(S.win || S.draw),
      all, upgradables, attacked: (s, c) => { const [x, y] = xy(s); return attacked(B, x, y, c); },
      actions(s) { if (S.win || S.draw) return []; const [x, y] = xy(s), p = B[y][x]; return p && p.c === S.turn ? mark(B, uniq(gen(B, x, y, true)), S.turn) : []; },
      put(s, t, c, o = {}) { const [x, y] = xy(s); B[y][x] = { t, c, u: 0, ...o }; }, // dùng cho test
      do(a) {
        if (S.win || S.draw) throw new Error("Ván đã kết thúc");
        const c = S.turn;
        if (a.k === "up") { // nâng cấp: ko tốn lượt, cần đủ 4 điểm
          const [x, y] = xy(a.at), p = B[y] && B[y][x];
          if (!p || p.c !== c || S.pts[c] < 4 || !(p.sc || !p.u)) throw new Error("Ko nâng cấp được");
          const cost = p.sc ? 1 : COST[p.t];
          if (p.sc && y === lastRank(c) && !["q", "r", "b", "n"].includes(a.promo)) throw new Error("Tốt ghẻ ở hàng cuối phải chọn quân phong cấp");
          S.pts[c] -= cost;
          if (p.sc) { p.sc = 0; if (y === lastRank(c)) B[y][x] = { t: a.promo, c, u: 0, m: true }; }
          else { p.u = 1; if (p.t === "k") p.sp = false; }
          return;
        }
        const L = all().find((m) => m.k === a.k && m.from === a.from && m.to === a.to && (m.promo || "") === (a.promo || ""));
        if (!L) throw new Error("Nước đi ko hợp lệ");
        if (L.unsafe) throw new Error("Vua ko được đi vào ô bị tấn công");
        const [fx, fy] = xy(L.from), [tx, ty] = xy(L.to), p = B[fy][fx];
        if (L.k === "move") {
          const q = B[ty][tx];
          if (q) { if (q.t === "k") S.win = c; else if (!q.sc) S.pts[c] += GAIN[q.t] + (q.u ? 1 : 0); }
          B[ty][tx] = p; B[fy][fx] = null; p.m = true;
          if (p.t === "k" && p.u) p.sp = true;
          if (L.castle) { const rx = tx > 4 ? 7 : 0, nx = tx > 4 ? 5 : 3; B[ty][nx] = B[ty][rx]; B[ty][rx] = null; B[ty][nx].m = true; }
          if (L.promo) B[ty][tx] = { t: L.promo, c, u: 0, m: true };
        } else if (L.k === "swap") { const q = B[ty][tx]; B[ty][tx] = p; B[fy][fx] = q; p.m = q.m = true; }
        else { B[ty][tx] = { t: "p", c, u: 0, sc: 1 }; p.sp = false; } // spawn
        S.turn = other(c);
        if (!S.win) {
          const k = key(); S.seen[k] = (S.seen[k] || 0) + 1;
          if (S.seen[k] >= 3 || bare() || !all().some((m) => !m.unsafe)) S.draw = true;
        }
      },
      setTurn: (c) => { S.turn = c; }
    };
    return G;
  }
};
