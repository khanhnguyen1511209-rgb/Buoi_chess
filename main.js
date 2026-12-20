import { loginGoogle, logout, watchAuth } from "./auth.js";
import { initBg } from "./bg.js";
import * as sfx from "./audio.js";
import { pieceSVG } from "./pieces_standard.js";
import { VARIANTS } from "./variant_index.js";
import { startGame, stop, resign } from "./board.js";
const $ = (id) => document.getElementById(id);
let user = null, prof = null, mi = 0, waiting = false;
const cfg = { mode: "ai", color: "w", time: 10, level: 10 };
const MODES = [...VARIANTS, { soon: true, name: "Sắp ra mắt (sẽ bổ sung)" }];
const show = (id) => document.querySelectorAll(".scr").forEach((s) => s.classList.toggle("on", s.id === id));
const toast = (t) => { const e = $("toast"); e.textContent = t; e.classList.add("on"); setTimeout(() => e.classList.remove("on"), 2500); };
const genCode = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.random() * 32 | 0]).join("");

initBg();
document.addEventListener("pointerdown", () => sfx.startMusic(), { once: true });
document.addEventListener("click", (e) => { if (e.target.closest("button")) sfx.click(); });

// Đăng nhập
watchAuth((u, p) => {
  user = u; prof = p;
  $("btnPlay").disabled = !u;
  $("btnLogin").textContent = u ? "Đăng xuất" : "Đăng nhập";
  $("who").textContent = u ? p.name : "";
  $("hint").textContent = u ? "" : "Đăng nhập Gmail để chơi";
  if (!u) show("scrMenu");
});
$("btnLogin").onclick = () => user ? logout() : loginGoogle().catch((e) => toast("Lỗi: " + e.code));

// Menu
$("btnPlay").onclick = () => { if (!user) return toast("Đăng nhập trước đã"); renderMode(); show("scrMode"); };
$("btnSet").onclick = () => { $("vM").value = sfx.getVol().m * 100; $("vS").value = sfx.getVol().s * 100; $("setModal").classList.add("on"); };
$("setClose").onclick = () => $("setModal").classList.remove("on");
$("vM").oninput = (e) => sfx.setVol("m", e.target.value / 100);
$("vS").oninput = (e) => sfx.setVol("s", e.target.value / 100);
$("btnExit").onclick = () => { window.close(); setTimeout(() => { location.href = "about:blank"; }, 200); };

// Chọn chế độ
function renderMode() {
  const m = MODES[mi];
  $("modeCard").innerHTML = m.soon ? '<span class="q">?</span>' : pieceSVG("k", "w");
  $("modeName").textContent = m.name;
}
$("mPrev").onclick = () => { mi = (mi + MODES.length - 1) % MODES.length; renderMode(); };
$("mNext").onclick = () => { mi = (mi + 1) % MODES.length; renderMode(); };
$("modeCard").onclick = () => { if (MODES[mi].soon) return toast("Chế độ này sẽ bổ sung sau"); resetSetup(); show("scrSetup"); };
$("mBack").onclick = () => show("scrMenu");

// Thiết lập ván
$("dL").innerHTML = pieceSVG("n", "w"); $("dR").innerHTML = pieceSVG("q", "b");
function resetSetup() {
  waiting = false; $("btnStart").textContent = "Bắt đầu";
  $("code").textContent = genCode();
  $("codeBox").hidden = cfg.mode !== "human"; $("lvlBox").hidden = cfg.mode !== "ai";
}
document.querySelectorAll(".chips").forEach((g) => g.addEventListener("click", (e) => {
  const c = e.target.closest(".chip"); if (!c) return;
  g.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === c));
  const k = g.dataset.k; cfg[k] = k === "time" ? +c.dataset.v : c.dataset.v;
  if (k === "mode") resetSetup();
}));
$("lvl").oninput = (e) => { cfg.level = +e.target.value; $("lvlTxt").textContent = cfg.level; };
$("btnStart").onclick = () => {
  if (cfg.mode === "human") {
    waiting = !waiting;
    $("btnStart").textContent = waiting ? "Đang đợi ghép trận... (bấm để hủy)" : "Bắt đầu";
    if (waiting) toast("Ghép phòng online sẽ làm ở bước sau");
    return;
  }
  const color = cfg.color === "r" ? (Math.random() < 0.5 ? "w" : "b") : cfg.color;
  $("result").classList.remove("on");
  show("scrGame");
  startGame(VARIANTS[0], { ...cfg, color, name: prof?.name || "Bạn" });
};
$("btnJoin").onclick = () => $("joinModal").classList.add("on");
$("joinNo").onclick = () => $("joinModal").classList.remove("on");
$("joinOk").onclick = () => { $("joinModal").classList.remove("on"); toast("Vào phòng online sẽ làm ở bước sau"); };
$("sBack").onclick = () => show("scrMode");

// Trong ván
$("btnResign").onclick = resign;
$("btnLeave").onclick = () => { stop(); show("scrSetup"); };
$("resBack").onclick = () => { $("result").classList.remove("on"); show("scrSetup"); };
