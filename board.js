import { pieceSVG } from "./pieces_standard.js";
import { pickMove } from "./ai.js";
import { sendMoves, finishRoom } from "./room.js";
import * as sfx from "./audio.js";
const $ = (id) => document.getElementById(id);
const F = "abcdefgh";
let G, cfg, sel, legal, last, flip, clk, tm, done, hist;
const online = () => cfg.mode === "online";
const net = (p) => p.catch((e) => console.error(e));
const side = (c) => (c === "w" ? "Trắng" : "Đen");

export function startGame(variant, c) {
  G = variant.create(); cfg = c; sel = null; legal = []; last = null; done = false; hist = []; flip = c.color === "b";
  clk = { w: c.time * 60000, b: c.time * 60000 };
  clearInterval(tm); if (c.time) tm = setInterval(tick, 200);
  $("nameBot").textContent = c.name; $("nameTop").textContent = c.opp || "Máy cấp " + c.level;
  $("board").onclick = onClick;
  draw(); clocks();
  if (!online() && G.turn() !== cfg.color) setTimeout(aiMove, 400);
}
export function stop() { done = true; clearInterval(tm); }
const resignMsg = () => side(cfg.color) + " đầu hàng. " + side(cfg.color === "w" ? "b" : "w") + " thắng";
export function resign() { if (done) return; const m = resignMsg(); if (online()) net(finishRoom(cfg.code, m)); end(m); }
export function leave() { if (!done && online()) net(finishRoom(cfg.code, resignMsg())); stop(); }
// Nhận dữ liệu phòng từ Firestore: áp dụng nước đi mới của đối thủ
export function onRoom(d) {
  if (!d || done) return;
  while (hist.length < d.moves.length) {
    const r = d.moves[hist.length];
    const m = G.all().find((x) => x.from === r.from && x.to === r.to && (x.promotion || "") === r.promotion);
    if (!m) break;
    play(m, true);
  }
  if (d.status === "finished" && !done) end(d.reason || "Ván đã kết thúc");
}
function fmt(ms) { if (!cfg.time) return "∞"; const s = Math.max(0, Math.ceil(ms / 1000)); return (s / 60 | 0) + ":" + String(s % 60).padStart(2, "0"); }
function clocks() {
  const o = cfg.color === "w" ? "b" : "w";
  $("clkBot").textContent = fmt(clk[cfg.color]); $("clkTop").textContent = fmt(clk[o]);
}
function tick() {
  if (done) return;
  const t = G.turn(); clk[t] -= 200; clocks();
  if (clk[t] <= 0) {
    if (online() && t !== cfg.color) return; // chờ máy đối thủ báo hết giờ
    const m = side(t) + " hết giờ. " + side(t === "w" ? "b" : "w") + " thắng";
    if (online()) net(finishRoom(cfg.code, m));
    end(m);
  }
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
function play(m, remote) {
  G.move(m); hist.push({ from: m.from, to: m.to, promotion: m.promotion || "" });
  last = m; sel = null; legal = [];
  if (online() && !remote) net(sendMoves(cfg.code, hist));
  const cap = m.flags.includes("c") || m.flags.includes("e");
  draw(); clocks();
  if (G.mate()) { sfx.capture(); return end(side(G.turn() === "w" ? "b" : "w") + " thắng bằng chiếu bí"); }
  if (G.over()) return end("Hòa");
  G.check() ? sfx.check() : cap ? sfx.capture() : sfx.move();
  if (!online() && G.turn() !== cfg.color) setTimeout(aiMove, 400);
}
function aiMove() { if (!done) play(pickMove(G, cfg.level)); }
function end(msg) {
  if (done) return;
  done = true; clearInterval(tm); sfx.end();
  $("resTxt").textContent = msg; $("result").classList.add("on");
}
