# Project Summary

Yousef's Tic-Tac-Toe is a two-player game played on one shared device. It is built with Next.js 16, React 19 and TypeScript, and has no other runtime dependencies.

## Files

| File | Role |
|---|---|
| [components/Game.tsx](components/Game.tsx) | The whole game screen: state, game rules, layout and the confetti effect |
| [lib/game.ts](lib/game.ts) | Plain game logic: the 8 winning lines, `getOutcome()` (winner, winning line or draw) and the 5 icon themes |
| [app/page.tsx](app/page.tsx), [app/layout.tsx](app/layout.tsx) | Shell pages that render `<Game />` |
| [app/globals.css](app/globals.css) | All styling, including the responsive layout |

## Features

- **Icon themes:** choose what the two players are shown as: Cosmic 🚀/🪐, Pets 🐱/🐶, Snacks 🍕/🌮, Day & Night ☀️/🌙, or Classic ✕/◯.
- **Player names:** editable, up to 16 characters. A blank name shows as "Player 1" or "Player 2".
- **Scoreboard:** counts wins for each player and draws, and highlights whose turn it is.
- **Fair rounds:** the player who goes first switches every time **New Game** is pressed.
- **Saved between visits:** scores, the chosen theme and the names are kept in `localStorage`. They load after the page opens, and the game still works if storage is blocked.
- **When the game ends:** the winning line is highlighted and confetti made of the winner's icon falls. The confetti spread is fixed rather than random, so it looks the same each time the screen redraws.
- **Hover preview:** an empty square shows a faded copy of the current player's icon.
- **Accessibility:** theme choices work as a radio group, each square has a label, and the turn and result message is announced to screen readers.

## How it works

- The board is a list of 9 squares. Whose turn it is comes from the number of moves played and who started the round, so it isn't stored separately.
- `play()` places a mark, checks the result with `getOutcome()` and updates the scores.
- **New Game** clears the board, switches the first player and adds one to the round number.
- **Reset Scores** sets the scores, board, first player and round back to their starting values.
