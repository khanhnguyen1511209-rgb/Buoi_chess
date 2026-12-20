import { pieceSVG } from "./pieces_standard.js";
export function initBg() {
  const b = document.getElementById("bg");
  for (let i = 0; i < 16; i++) {
    const e = document.createElement("div"), s = Math.random();
    e.className = "fp";
    e.innerHTML = pieceSVG("pnbrqk"[i % 6], i % 2 ? "w" : "b");
    e.style.cssText = `left:${Math.random() * 100}%;width:${40 + s * 50}px;opacity:${0.12 + s * 0.2};` +
      `animation-duration:${14 + Math.random() * 16}s;animation-delay:${-Math.random() * 30}s;` +
      `--dx:${Math.random() * 200 - 100}px;--r:${Math.random() * 720 - 360}deg`;
    b.appendChild(e);
  }
}
