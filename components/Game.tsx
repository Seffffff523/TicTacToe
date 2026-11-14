"use client";

import { useEffect, useMemo, useState } from "react";
import { getOutcome, THEMES, type Cell, type Player } from "@/lib/game";

type Scores = { X: number; O: number; draws: number };
type Names = Record<Player, string>;

const DEFAULT_NAMES: Names = { X: "Player 1", O: "Player 2" };
const MAX_NAME = 16;

const EMPTY_BOARD: Cell[] = Array(9).fill(null);
const ZERO: Scores = { X: 0, O: 0, draws: 0 };
const STORAGE_KEY = "ttt-arcade-v1";

export default function Game() {
  const [board, setBoard] = useState<Cell[]>(EMPTY_BOARD);
  const [starter, setStarter] = useState<Player>("X");
  const [scores, setScores] = useState<Scores>(ZERO);
  const [themeId, setThemeId] = useState(THEMES[0].id);
  const [round, setRound] = useState(1);
  const [names, setNames] = useState<Names>(DEFAULT_NAMES);
  const [loaded, setLoaded] = useState(false);

  const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];
  // Fall back to "Player 1"/"Player 2" if a name field is left blank.
  const nameOf = (p: Player) => names[p].trim() || DEFAULT_NAMES[p];
  const outcome = useMemo(() => getOutcome(board), [board]);
  const moves = board.filter(Boolean).length;
  // Whoever started this round moves on even move counts.
  const current: Player = moves % 2 === 0 ? starter : starter === "X" ? "O" : "X";
  const gameOver = Boolean(outcome.winner) || outcome.draw;

  // Restore scores and theme after mount (localStorage is client-only and may be blocked).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      if (saved?.scores) setScores({ ...ZERO, ...saved.scores });
      if (saved?.themeId && THEMES.some((t) => t.id === saved.themeId)) setThemeId(saved.themeId);
      if (saved?.names) {
        setNames({
          X: String(saved.names.X ?? "").slice(0, MAX_NAME) || DEFAULT_NAMES.X,
          O: String(saved.names.O ?? "").slice(0, MAX_NAME) || DEFAULT_NAMES.O,
        });
      }
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ scores, themeId, names }));
    } catch {
      /* ignore */
    }
  }, [scores, themeId, names, loaded]);

  function play(i: number) {
    if (board[i] || gameOver) return;
    const next = board.slice();
    next[i] = current;
    setBoard(next);

    const result = getOutcome(next);
    if (result.winner) setScores((s) => ({ ...s, [result.winner as Player]: s[result.winner as Player] + 1 }));
    else if (result.draw) setScores((s) => ({ ...s, draws: s.draws + 1 }));
  }

  function newGame() {
    setBoard(EMPTY_BOARD);
    // Alternate who goes first so it stays fair over a match.
    setStarter((s) => (s === "X" ? "O" : "X"));
    setRound((r) => r + 1);
  }

  function resetScores() {
    setScores(ZERO);
    setBoard(EMPTY_BOARD);
    setStarter("X");
    setRound(1);
  }

  const status = outcome.winner
    ? `🏆 ${nameOf(outcome.winner)} wins! ${theme[outcome.winner].icon}`
    : outcome.draw
      ? "It's a draw 🤝"
      : `${theme[current].icon} ${nameOf(current)}'s turn`;

  return (
    <div className="game">
      <header className="header">
        <h1 className="title">
          <span className="title__owner">Yousef&apos;s</span>
          Tic<span className="title__dot">·</span>Tac<span className="title__dot">·</span>Toe
        </h1>
        <p className="subtitle">Round {round}</p>
      </header>

      <div className="themes" role="radiogroup" aria-label="Choose icons">
        {THEMES.map((t) => (
          <button
            key={t.id}
            role="radio"
            aria-checked={t.id === themeId}
            className={`chip ${t.id === themeId ? "chip--active" : ""}`}
            onClick={() => setThemeId(t.id)}
            title={t.name}
          >
            <span aria-hidden>{t.X.icon}</span>
            <span aria-hidden>{t.O.icon}</span>
            <span className="chip__name">{t.name}</span>
          </button>
        ))}
      </div>

      <section className="players" aria-label="Player names">
        {(["X", "O"] as const).map((p, idx) => (
          <label key={p} className={`player player--${p.toLowerCase()}`}>
            <span className="player__tag">
              Player {idx + 1} <span aria-hidden>{theme[p].icon}</span>
            </span>
            <input
              className="player__input"
              value={names[p]}
              maxLength={MAX_NAME}
              placeholder={DEFAULT_NAMES[p]}
              onChange={(e) => setNames((n) => ({ ...n, [p]: e.target.value }))}
              onFocus={(e) => e.target.select()}
            />
          </label>
        ))}
      </section>

      <section className="scoreboard" aria-label="Scoreboard">
        <div className={`score score--x ${!gameOver && current === "X" ? "score--turn" : ""}`}>
          <span className="score__icon">{theme.X.icon}</span>
          <span className="score__label">{nameOf("X")}</span>
          <span className="score__value">{scores.X}</span>
        </div>
        <div className="score score--draw">
          <span className="score__icon">🤝</span>
          <span className="score__label">Draws</span>
          <span className="score__value">{scores.draws}</span>
        </div>
        <div className={`score score--o ${!gameOver && current === "O" ? "score--turn" : ""}`}>
          <span className="score__icon">{theme.O.icon}</span>
          <span className="score__label">{nameOf("O")}</span>
          <span className="score__value">{scores.O}</span>
        </div>
      </section>

      <p
        className={`status ${outcome.winner ? "status--win" : ""} ${outcome.draw ? "status--draw" : ""}`}
        aria-live="polite"
      >
        {status}
      </p>

      <div className="board-wrap">
      <div className={`board ${gameOver ? "board--over" : ""}`} role="group" aria-label="Game board">
        {board.map((cell, i) => {
          const winning = outcome.line?.includes(i);
          return (
            <button
              key={i}
              className={`cell ${cell ? `cell--${cell.toLowerCase()}` : ""} ${winning ? "cell--win" : ""}`}
              onClick={() => play(i)}
              disabled={Boolean(cell) || gameOver}
              aria-label={cell ? `Square ${i + 1}: ${nameOf(cell)}` : `Square ${i + 1}: empty`}
              data-ghost={!cell && !gameOver ? theme[current].icon : undefined}
            >
              {cell && <span className="mark">{theme[cell].icon}</span>}
            </button>
          );
        })}
      </div>
      </div>

      <div className="actions">
        <button className="btn btn--primary" onClick={newGame}>
          New Game
        </button>
        <button className="btn btn--ghost" onClick={resetScores}>
          Reset Scores
        </button>
      </div>

      {outcome.winner && <Confetti key={round} icon={theme[outcome.winner].icon} />}
    </div>
  );
}

function Confetti({ icon }: { icon: string }) {
  // Deterministic pseudo-random spread so renders are stable.
  const pieces = Array.from({ length: 28 }, (_, i) => {
    const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
    return {
      left: `${r(1) * 100}%`,
      delay: `${r(2) * 0.6}s`,
      duration: `${1.8 + r(3) * 1.4}s`,
      size: `${1 + r(4) * 1.4}rem`,
      drift: `${(r(5) - 0.5) * 160}px`,
    };
  });
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.duration,
            fontSize: p.size,
            ["--drift" as string]: p.drift,
          }}
        >
          {icon}
        </span>
      ))}
    </div>
  );
}
