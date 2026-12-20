const P = {
  p: '<circle cx="22.5" cy="12" r="5.5"/><path d="M14 37q0-12 8.5-14 8.5 2 8.5 14z"/>',
  r: '<path d="M12 37v-5h21v5zM14 32V20h17v12zM12 20V9h5v4h3.5V9h5v4H29V9h5v11z"/>',
  n: '<path d="M13 37c0-9 3-13 8-17l-6 1-2-4 9-9c9 0 14 8 14 29z"/>',
  b: '<circle cx="22.5" cy="8" r="3.5"/><path d="M22.5 11c-8 6-9 13-5 17h10c4-4 3-11-5-17zM13 38c3-6 6-6 9.5-6s6.5 0 9.5 6z"/>',
  q: '<path d="M9 14l5 15 3.5-17 5 16 5-16 3.5 17 5-15-3 25H12z"/><circle cx="9" cy="12" r="2.5"/><circle cx="22.5" cy="9" r="2.5"/><circle cx="36" cy="12" r="2.5"/>',
  k: '<path d="M21 3h3v4h4v3h-4v4h-3v-4h-4V7h4z"/><path d="M22.5 17c-10-4-15 5-11 13l1 8h20l1-8c4-8-1-17-11-13z"/>'
};
export const pieceSVG = (t, c) =>
  `<svg viewBox="0 0 45 45" fill="${c === "w" ? "#f4f1ea" : "#2a2a33"}" stroke="${c === "w" ? "#2a2a33" : "#f4f1ea"}" stroke-width="1.5" stroke-linejoin="round">${P[t]}</svg>`;
