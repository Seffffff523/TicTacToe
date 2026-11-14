export type Player = "X" | "O";
export type Cell = Player | null;

export const LINES: readonly [number, number, number][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],            // diagonals
];

export interface Outcome {
  winner: Player | null;
  line: [number, number, number] | null;
  draw: boolean;
}

export function getOutcome(board: Cell[]): Outcome {
  for (const [a, b, c] of LINES) {
    const v = board[a];
    if (v && v === board[b] && v === board[c]) {
      return { winner: v, line: [a, b, c], draw: false };
    }
  }
  return { winner: null, line: null, draw: board.every(Boolean) };
}

export interface Theme {
  id: string;
  name: string;
  X: { icon: string; label: string };
  O: { icon: string; label: string };
}

export const THEMES: Theme[] = [
  { id: "space", name: "Cosmic", X: { icon: "🚀", label: "Rocket" }, O: { icon: "🪐", label: "Planet" } },
  { id: "pets", name: "Pets", X: { icon: "🐱", label: "Cat" }, O: { icon: "🐶", label: "Dog" } },
  { id: "food", name: "Snacks", X: { icon: "🍕", label: "Pizza" }, O: { icon: "🌮", label: "Taco" } },
  { id: "sky", name: "Day & Night", X: { icon: "☀️", label: "Sun" }, O: { icon: "🌙", label: "Moon" } },
  { id: "classic", name: "Classic", X: { icon: "✕", label: "X" }, O: { icon: "◯", label: "O" } },
];
