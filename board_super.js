import { superPieceSVG, AURA } from "./pieces_super.js";
import { xy, sq } from "./variant_super.js";
import * as sfx from "./audio.js";
const $ = (id) => document.getElementById(id);
const side = (c) => (c === "w" ? "Trắng" : "Đen");
let G, cfg, sel, acts, last, upMode, upSel, done;

// Chơi 2 người cùng máy (máy đấu + online cho mode này làm sau)
export function startSuper(variant, c) {
  cfg = c; G = variant.create({ pts: c.pts }); sel = null; acts = []; last = null; upMode = false; upSel = null; done = false;
  $("board").onclick = onClick; $("btnUp").onclick = toggleUp; $("info").hidden = true;
  render();
}
export function stopS() { done = true; $("info").hidden = true; $("btnUp").hidden = true; }
export function resignS() { if (!done) end(side(G.turn()) + " đầu hàng. " + side(G.turn() === "w" ? "b" : "w") + " thắng"); }

function bar(c) {
  const p = G.pts()[c], n = Math.min(p, 4);
  const cells = [0, 1, 2, 3].map((i) => `<i class="${i < n ? "on" : ""}"></i>`).join("");
  return `${c === "w" ? cfg.name + " (Trắng)" : "Người chơi 2 (Đen)"}<span class="pb ${p >= 4 ? "full" : ""}">${cells}</span><b>${p > 4 ? "+" + (p - 4) : ""}</b>`;
}
function render() {
  const B = G.board(), t = G.turn(), ups = G.upgradables();
  const upSq = upMode ? new Set(ups.map((u) => u.sq)) : new Set();
  const tg = new Map();
  for (const a of acts) tg.set(a.to, a.k === "swap" ? "swp" : a.k === "spawn" ? "spw" : a.cap ? "hit" : "mv2");
  const [sx, sy] = sel ? xy(sel) : [0, 0], selKing = sel && B[sy][sx].t === "k";
  let h = "";
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) {
    const s = sq(f, r), p = B[r][f];
    let c = "sq " + ((r + f) % 2 ? "d" : "l"), st = "";
    if (last && (s === last.from || s === last.to || s === last.at)) c += " last";
    if (s === sel || s === upSel) c += " sel";
    if (tg.has(s)) { c += " " + tg.get(s); if (selKing && G.attacked(s, t)) c += " warn"; }
    if (upSq.has(s)) c += " upg";
    if (p && p.t === "k" && G.attacked(s, p.c)) c += " chk";
    if (p && p.u && !p.sc) { c += " au"; st = ` style="--au:${AURA[p.t]}"`; }
    h += `<div class="${c}" data-s="${s}"${st}>${p ? superPieceSVG(p.t, p.c, p) + (p.u && !p.sc ? '<i class="bd"></i>' : "") : ""}</div>`;
  }
  $("board").innerHTML = h;
  $("nameBot").innerHTML = bar("w"); $("nameTop").innerHTML = bar("b");
  $("clkBot").textContent = t === "w" ? "▶ Lượt đi" : ""; $("clkTop").textContent = t === "b" ? "▶ Lượt đi" : "";
  $("btnUp").hidden = done || !ups.length; $("btnUp").textContent = upMode ? "Dừng nâng cấp" : "Nâng cấp";
}
function onClick(e) {
  const s = e.target.closest(".sq")?.dataset.s;
  if (!s || done) return;
  if (upMode) { if (G.upgradables().some((u) => u.sq === s)) { upSel = s; info(s); } return render(); }
  const m = acts.filter((a) => a.to === s);
  if (sel && m.length) return m.some((a) => a.promo) ? promo(m, (r) => act(m.find((a) => a.promo === r))) : act(m[0]);
  const [x, y] = xy(s), p = G.board()[y][x];
  acts = p && p.c === G.turn() ? G.actions(s) : []; sel = acts.length ? s : null; render();
}
function act(a) {
  const cap = a.cap; G.do(a); last = a; sel = null; acts = [];
  if (G.winner()) { render(); return end(side(G.winner()) + " thắng: ăn được vua"); }
  if (G.isDraw()) { render(); return end("Hòa"); }
  cap ? sfx.capture() : sfx.move(); render();
}
function promo(m, cb) {
  const box = $("promo"), c = G.turn();
  box.innerHTML = ["q", "r", "b", "n"].map((t) => `<button data-p="${t}">${superPieceSVG(t, c, {})}</button>`).join("");
  box.classList.add("on");
  box.onclick = (e) => { const t = e.target.closest("button")?.dataset.p; if (t) { box.classList.remove("on"); cb(t); } };
}
function toggleUp() { upMode = !upMode; upSel = null; sel = null; acts = []; $("info").hidden = true; render(); }
function info(s) {
  const u = G.upgradables().find((x) => x.sq === s), box = $("info");
  const name = u.scab ? "Tốt ghẻ → Tốt thường" : u.name;
  const desc = u.scab ? "Thành tốt thường. Nâng thêm 1 lần nữa lên Cơ động. Đang ở hàng cuối thì phong cấp ngay." : u.desc;
  box.innerHTML = `<b>${name}</b><p>${desc}</p><p>Giá: ${u.cost} điểm</p><button id="iy" class="btn sm">Nâng cấp</button><button id="in" class="btn sm ghost">Dừng</button>`;
  box.hidden = false;
  $("in").onclick = toggleUp;
  $("iy").onclick = () => {
    const [x, y] = xy(s), p = G.board()[y][x], last8 = p.c === "w" ? 0 : 7;
    const go = (pr) => { G.do({ k: "up", at: s, promo: pr }); sfx.check(); upSel = null; box.hidden = true; if (!G.upgradables().length) upMode = false; render(); };
    u.scab && y === last8 ? promo(null, go) : go();
  };
}
function end(msg) { done = true; $("info").hidden = true; sfx.end(); $("resTxt").textContent = msg; $("result").classList.add("on"); $("btnUp").hidden = true; }
