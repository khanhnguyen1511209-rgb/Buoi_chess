import { pieceSVG } from "./pieces_standard.js";
export const AURA = { p: "#ffd54f", r: "#2196f3", b: "#ffffff", n: "#43c26b", q: "#f44336", k: "#e0a000" };
const S = (c, w) => `stroke="${c}" stroke-width="${w}"`;
const OV = {
  p: `<g transform="rotate(22 36 28)"><rect x="35" y="10" width="2.6" height="18" fill="#d9e2e8" ${S("#455a64", 0.8)}/><rect x="32" y="28" width="8.6" height="2.2" fill="#c9a227" ${S("#6d5200", 0.6)}/><rect x="35" y="30" width="2.6" height="6" fill="#8d5524" ${S("#3e2723", 0.6)}/></g>`,
  r: `<path d="M13 30Q22.5 36 32 30" fill="none" ${S("#9aa5ad", 2.6)} stroke-dasharray="2.4 1.4"/><path d="M16 32l1.5-3.5 1.5 3.5zM21.5 34l1.5-3.5 1.5 3.5zM27 32.5l1.5-3.5 1.5 3.5z" fill="#cfd8dc" ${S("#37474f", 0.6)}/>`,
  n: `<line x1="7" y1="41" x2="14.5" y2="9" ${S("#8d5524", 2)}/><path d="M15.4 3.5l-4.2 8 6.4 1.2z" fill="#d9e2e8" ${S("#455a64", 0.7)}/>`,
  b: `<line x1="9" y1="37" x2="37" y2="15" ${S("#5d4037", 3)} stroke-linecap="round"/><line x1="24" y1="26" x2="38" y2="15" ${S("#78909c", 1.6)}/>`,
  q: `<line x1="9" y1="40" x2="36" y2="7" ${S("#d4af37", 2)} stroke-linecap="round"/><circle cx="36" cy="6.5" r="3" fill="#e53935" ${S("#7f0000", 0.8)}/>`
};
const CAPE = `<path d="M11 18Q3 33 7 42H38Q42 33 34 18Z" fill="#9b1c31" ${S("#4a0d18", 1)}/>`;
const CRACK = `<path d="M22 14l3 5-3 4 4 5-2 6M29 25l-3 4M15 30l4-2" fill="none" ${S("#111", 1.1)} stroke-linecap="round"/>`;
// p = quân trong engine: {u: đã nâng cấp, sc: tốt ghẻ}
export function superPieceSVG(t, c, p = {}) {
  const s = pieceSVG(t, c);
  if (p.sc) return s.replace("</svg>", CRACK + "</svg>");
  if (!p.u) return s;
  if (t === "k") return s.replace(/(<svg[^>]*>)/, "$1" + CAPE);
  return s.replace("</svg>", OV[t] + "</svg>");
}
