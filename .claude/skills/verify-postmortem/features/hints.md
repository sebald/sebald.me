# Hints

The ghost helps in three steps: it points at a statement, explains it, then makes the move.

## Sub-features

- `hint-nudge`: which statement to look at, its place marked on the board
- `hint-explain`: why
- `hint-do`: the step made for the player
- `hint-wrong`: a wrong board is pointed out first
- `hint-count`: a hint counts once

## How to get to it (user POV)

- Board: the Hint button
- Key H, again for the next step, Esc to close

## Driving it with Playwright

Preconditions: the flows open a board from a save.

- **All of it.** `R hints.spec.ts`
- **The three steps.** `-g "nudges, explains"`. After Do it, the person is on the board
- **Counting.** `-g "counts once"`. Read from the save

## Gotchas

- Hints are free in INC-000 and INC-001 and count from INC-002 on
- On the phone the hint takes the place of the statements
- Which hint comes depends on the board, so read it from the screen, do not expect a fixed text
