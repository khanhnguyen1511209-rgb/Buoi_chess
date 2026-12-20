import { loginGoogle, logout, watchAuth } from "./auth.js";
import { initBg } from "./bg.js";
import * as sfx from "./audio.js";
import { pieceSVG } from "./pieces_standard.js";
import { VARIANTS } from "./variant_index.js";
import { startGame, stop, resign, leave, onRoom } from "./board.js";
import { createRoom, joinRoom, watchRoom, cancelRoom } from "./room.js";
const $ = (id) => document.getElementById(id);
let user = null, prof = null, mi = 0, waiting = false, roomCode = null, unwatch = null;
const cfg = { mode: "ai", color: "w", time: 10, level: 10 };
const MODES = [...VARIANTS, { soon: true, name: "Sắp ra mắt (sẽ bổ sung)" }];
const show = (id) => document.querySelectorAll(".scr").forEach((s) => s.classList.toggle("on", s.id === id));
const toast = (t) => { const e = $("toast"); e.textContent = t; e.classList.add("on"); setTimeout(() => e.classList.remove("on"), 2800); };
const genCode = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.random() * 32 | 0]).join("");
const myName = () => prof?.name || "Bạn";
const unw = () => { if (unwatch) unwatch(); unwatch = null; };

initBg();
document.addEventListener("pointerdown", () => sfx.startMusic(), { once: true });
document.addEventListener("click", (e) => { if (e.target.closest("button")) sfx.click(); });

watchAuth((u, p) => {
  user = u; prof = p;
  $("btnPlay").disabled = !u;
  $("btnLogin").textContent = u ? "Đăng xuất" : "Đăng nhập";
  $("who").textContent = u ? p.name : "";
  $("hint").textContent = u ? "" : "Đăng nhập Gmail để chơi";
  if (!u) show("scrMenu");
});
$("btnLogin").onclick = () => user ? logout() : loginGoogle().catch((e) => toast("Lỗi: " + e.code));

$("btnPlay").onclick = () => { if (!user) return toast("Đăng nhập trước đã"); renderMode(); show("scrMode"); };
$("btnSet").onclick = () => { $("vM").value = sfx.getVol().m * 100; $("vS").value = sfx.getVol().s * 100; $("setModal").classList.add("on"); };
$("setClose").onclick = () => $("setModal").classList.remove("on");
$("vM").oninput = (e) => sfx.setVol("m", e.target.value / 100);
$("vS").oninput = (e) => sfx.setVol("s", e.target.value / 100);
$("btnExit").onclick = () => { window.close(); setTimeout(() => { location.href = "about:blank"; }, 200); };

function renderMode() {
  const m = MODES[mi];
  $("modeCard").innerHTML = m.soon ? '<span class="q">?</span>' : pieceSVG("k", "w");
  $("modeName").textContent = m.name;
}
$("mPrev").onclick = () => { mi = (mi + MODES.length - 1) % MODES.length; renderMode(); };
$("mNext").onclick = () => { mi = (mi + 1) % MODES.length; renderMode(); };
$("modeCard").onclick = () => { if (MODES[mi].soon) return toast("Chế độ này sẽ bổ sung sau"); resetSetup(); show("scrSetup"); };
$("mBack").onclick = () => show("scrMenu");

$("dL").innerHTML = pieceSVG("n", "w"); $("dR").innerHTML = pieceSVG("q", "b");
function stopWait() {
  unw();
  if (waiting && roomCode) cancelRoom(roomCode).catch(() => {});
  waiting = false; roomCode = null; $("btnStart").textContent = "Bắt đầu";
}
function resetSetup() {
  stopWait();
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

function begin(c) { $("result").classList.remove("on"); show("scrGame"); startGame(VARIANTS[0], c); }

$("btnStart").onclick = async () => {
  const color = cfg.color === "r" ? (Math.random() < 0.5 ? "w" : "b") : cfg.color;
  if (cfg.mode === "ai") return begin({ ...cfg, color, name: myName() });
  if (waiting) return stopWait();
  try { roomCode = await createRoom(user, myName(), color, cfg.time, $("code").textContent); }
  catch (e) { return toast("Không tạo được phòng: " + (e.code || e.message)); }
  $("code").textContent = roomCode; waiting = true;
  $("btnStart").textContent = "Đang đợi ghép trận... (bấm để hủy)";
  let started = false;
  unwatch = watchRoom(roomCode, (d) => {
    if (!d) return;
    if (!started && d.status === "playing") {
      started = true; waiting = false; $("btnStart").textContent = "Bắt đầu";
      begin({ mode: "online", color, time: cfg.time, name: myName(), opp: d.guestName, code: roomCode });
    }
    if (started) onRoom(d);
  });
};
$("btnJoin").onclick = () => { $("joinCode").value = ""; $("joinModal").classList.add("on"); };
$("joinNo").onclick = () => $("joinModal").classList.remove("on");
$("joinOk").onclick = async () => {
  const code = $("joinCode").value.trim().toUpperCase();
  if (code.length !== 6) return toast("Mã gồm 6 ký tự");
  try {
    stopWait();
    const d = await joinRoom(code, user, myName());
    $("joinModal").classList.remove("on");
    roomCode = code;
    begin({ mode: "online", color: d.hostColor === "w" ? "b" : "w", time: d.time, name: myName(), opp: d.hostName, code });
    unwatch = watchRoom(code, onRoom);
  } catch (e) { toast(e.message || "Lỗi vào phòng"); }
};
$("sBack").onclick = () => { stopWait(); show("scrMode"); };

$("btnResign").onclick = resign;
$("btnLeave").onclick = () => { leave(); unw(); roomCode = null; show("scrSetup"); resetSetup(); };
$("resBack").onclick = () => { unw(); roomCode = null; $("result").classList.remove("on"); show("scrSetup"); resetSetup(); };
