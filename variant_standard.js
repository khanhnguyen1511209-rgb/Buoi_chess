import { Chess } from "https://cdn.jsdelivr.net/npm/chess.js@1.0.0/+esm";
export const StandardVariant = {
  id: "standard", name: "Cờ thường", size: 8,
  create() {
    const g = new Chess();
    return {
      turn: () => g.turn(), board: () => g.board(),
      moves: (sq) => g.moves({ square: sq, verbose: true }),
      all: () => g.moves({ verbose: true }),
      move: (m) => g.move({ from: m.from, to: m.to, promotion: m.promotion }),
      undo: () => g.undo(), check: () => g.isCheck(),
      over: () => g.isGameOver(), mate: () => g.isCheckmate()
    };
  }
};
