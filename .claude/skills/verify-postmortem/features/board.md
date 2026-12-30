# The board

The floor plan where the player places people by the rules: one per row and column, nobody on a desk. It keeps an X and maybes, and undoes.

## Sub-features

- `board-place`: place the selected person, pick them up again
- `board-where-they-fit`: the cells where the selected person can still go are yellow
- `board-refuse`: a move the rules forbid says why
- `board-x`: an X for empty
- `board-maybe`: a small face with a “?” for maybe, in SEV-2 and SEV-1
- `board-undo`: undo and redo
- `board-statements`: tick a statement by its box, point at its people, select them by a press beside the box
- `board-more`: More, its switches, restart, leave

## How to get to it (user POV)

- Pointer or finger: a cell, a face in the cast row, a statement
- Keys: arrows and Enter, 1 to 9 for a person, X, N, U, R, S, L, F, Esc
- A long press on a cell marks it as empty (phone)

## Driving it with Playwright

Preconditions: the flows open Day One's board from a save (`onBoard`).

- **Everything on it.** `R board.spec.ts`
- **Placing.** `-g "places the selected person"`. The cell's name then ends with the person, and the next one is selected
- **Where they fit.** `R where-they-fit.spec.ts`: the yellow sheets by cell, and the option that turns them off
- **Refusing.** `-g "refuses a move"`. The reason is on screen and in the live region
- **The X.** `-g "X"`
- **Maybe.** `R maybe.spec.ts`: the picked face pressed again, its number or N
- **By keys only.** `-g "plays by keys alone"`
- **Statements.** `-g "statement"`; selecting by them is in `where-they-fit.spec.ts`, `-g "a press on a statement"`
- **More.** `-g "More"`. Restarting asks first. `openMore`, `moreLine` and `chooseMore` in `game.ts`; its lines are `menuitem` or `menuitemcheckbox`, not buttons

## Gotchas

- Names come from the incident's file (`board.rowNames`, `columnNames`). Use `cell()` instead of typing them
- On the phone the first touch scrolls the stage to the centre. Wait with `atRest` before measuring or comparing pictures
- Compare pictures with `looksDifferent`, not byte by byte: Linux redraws the same picture slightly differently
- The key of a button is not part of its name for a screen reader: look for `/^More/`, `/^Hint/`
- Right after More or a window closes, the board needs a moment before it takes keys: `atRest` first
