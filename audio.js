let ctx, mt, vol = { m: 0.5, s: 0.7 };
try { Object.assign(vol, JSON.parse(localStorage.getItem("bbv") || "{}")); } catch {}
export const getVol = () => vol;
export function setVol(k, v) { vol[k] = v; try { localStorage.setItem("bbv", JSON.stringify(vol)); } catch {} }
function tone(f, d, type, g, k, t0 = 0) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const o = ctx.createOscillator(), a = ctx.createGain(), t = ctx.currentTime + t0;
    o.type = type; o.frequency.value = f;
    a.gain.setValueAtTime(Math.max(g * vol[k], 0.0001), t);
    a.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(a).connect(ctx.destination); o.start(t); o.stop(t + d);
  } catch {}
}
export const click = () => tone(700, 0.06, "square", 0.15, "s");
export const move = () => tone(300, 0.1, "triangle", 0.4, "s");
export const capture = () => { tone(180, 0.18, "sawtooth", 0.3, "s"); tone(120, 0.2, "square", 0.2, "s", 0.05); };
export const check = () => { tone(880, 0.12, "square", 0.2, "s"); tone(880, 0.12, "square", 0.2, "s", 0.15); };
export const end = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, "triangle", 0.3, "s", i * 0.15));
const NOTES = [262, 294, 330, 392, 440, 523];
export function startMusic() {
  if (mt) return;
  const play = () => tone(NOTES[Math.random() * 6 | 0], 1.4, "sine", 0.25, "m");
  play(); mt = setInterval(play, 700);
}
