# The board

The floor plan where the player places people by the rules: one per row and column, nobody on a desk. It keeps notes and undoes.

## Sub-features

- `board-place`: place the selected person, pick them up again
- `board-refuse`: a move the rules forbid says why
- `board-notes`: an X for empty, a small face for maybe
- `board-undo`: undo and redo
- `board-statements`: tick a statement, point at its people
- `board-pause`: pause, restart, leave

## How to get to it (user POV)

- Pointer or finger: a cell, a face in the cast row, a statement
- Keys: arrows and Enter, 1 to 9 for a person, X, N, U, R, S, L, F, Esc
- A long press on a cell marks it as empty (phone)

## Driving it with Playwright

Preconditions: the flows open Day One's board from a save (`onBoard`).

- **Everything on it.** `R board.spec.ts`
- **Placing.** `-g "places the selected person"`. The cell's name then ends with the person, and the next one is selected
- **Refusing.** `-g "refuses a move"`. The reason is on screen and in the live region
- **Notes.** `-g "takes notes"`
- **By keys only.** `-g "plays by keys alone"`
- **Statements.** `-g "statement"`
- **Pause.** `-g "pauses"`. Restarting asks first

## Gotchas

- Names come from the incident's file (`board.rowNames`, `columnNames`). Use `cell()` instead of typing them
- On the phone the first touch scrolls the stage to the centre. Wait with `atRest` before measuring or comparing pictures
- Compare pictures with `looksDifferent`, not byte by byte: Linux redraws the same picture slightly differently
- The key of a button is not part of its name for a screen reader: look for `/^Pause/`, `/File postmortem$/`
- Right after the pause closes, the board needs a moment before it takes keys: `atRest` first
