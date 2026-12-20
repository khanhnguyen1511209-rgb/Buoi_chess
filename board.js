import { pieceSVG } from "./pieces_standard.js";
import { pickMove } from "./ai.js";
import * as sfx from "./audio.js";
const $ = (id) => document.getElementById(id);
const F = "abcdefgh";
let G, cfg, sel, legal, last, flip, clk, tm, done;

export function startGame(variant, c) {
  G = variant.create(); cfg = c; sel = null; legal = []; last = null; done = false; flip = c.color === "b";
  clk = { w: c.time * 60000, b: c.time * 60000 };
  clearInterval(tm); if (c.time) tm = setInterval(tick, 200);
  $("nameBot").textContent = c.name; $("nameTop").textContent = "Máy cấp " + c.level;
  $("board").onclick = onClick;
  draw(); clocks();
  if (G.turn() !== cfg.color) setTimeout(aiMove, 400);
}
export function stop() { done = true; clearInterval(tm); }
export function resign() { if (!done) end("Bạn đầu hàng. " + (cfg.color === "w" ? "Đen" : "Trắng") + " thắng"); }

function fmt(ms) { if (!cfg.time) return "∞"; const s = Math.max(0, Math.ceil(ms / 1000)); return (s / 60 | 0) + ":" + String(s % 60).padStart(2, "0"); }
function clocks() {
  const o = cfg.color === "w" ? "b" : "w";
  $("clkBot").textContent = fmt(clk[cfg.color]); $("clkTop").textContent = fmt(clk[o]);
}
function tick() {
  if (done) return;
  const t = G.turn(); clk[t] -= 200; clocks();
  if (clk[t] <= 0) end((t === "w" ? "Trắng" : "Đen") + " hết giờ. " + (t === "w" ? "Đen" : "Trắng") + " thắng");
}
function draw() {
  const bd = G.board(); let h = "";
  for (let i = 0; i < 64; i++) {
    const r = flip ? 7 - (i >> 3) : i >> 3, f = flip ? 7 - (i & 7) : i & 7;
    const sq = F[f] + (8 - r), p = bd[r][f];
    let c = "sq " + ((r + f) % 2 ? "d" : "l");
    if (last && (sq === last.from || sq === last.to)) c += " last";
    if (sq === sel) c += " sel";
    const lm = legal.find((m) => m.to === sq);
    if (lm) c += p || lm.flags.includes("e") ? " cap" : " dot";
    if (p && p.type === "k" && p.color === G.turn() && G.check()) c += " chk";
    h += `<div class="${c}" data-s="${sq}">${p ? pieceSVG(p.type, p.color) : ""}</div>`;
  }
  $("board").innerHTML = h;
}
function onClick(e) {
  const s = e.target.closest(".sq")?.dataset.s;
  if (!s || done || G.turn() !== cfg.color) return;
  const mv = legal.filter((m) => m.to === s);
  if (sel && mv.length) return mv[0].promotion ? promo(mv) : play(mv[0]);
  legal = G.moves(s); sel = legal.length ? s : null; draw();
}
function promo(mv) {
  const box = $("promo");
  box.innerHTML = ["q", "r", "b", "n"].map((t) => `<button data-p="${t}">${pieceSVG(t, cfg.color)}</button>`).join("");
  box.classList.add("on");
  box.onclick = (e) => {
    const t = e.target.closest("button")?.dataset.p; if (!t) return;
    box.classList.remove("on"); play(mv.find((m) => m.promotion === t));
  };
}
function play(m) {
  G.move(m); last = m; sel = null; legal = [];
  const cap = m.flags.includes("c") || m.flags.includes("e");
  draw(); clocks();
  if (G.mate()) { sfx.capture(); return end((G.turn() === "w" ? "Đen" : "Trắng") + " thắng bằng chiếu bí"); }
  if (G.over()) return end("Hòa");
  G.check() ? sfx.check() : cap ? sfx.capture() : sfx.move();
  if (G.turn() !== cfg.color) setTimeout(aiMove, 400);
}
function aiMove() { if (!done) play(pickMove(G, cfg.level)); }
function end(msg) {
  done = true; clearInterval(tm); sfx.end();
  $("resTxt").textContent = msg; $("result").classList.add("on");
}
