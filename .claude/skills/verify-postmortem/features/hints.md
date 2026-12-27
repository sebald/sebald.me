# Hints

The ghost shows the next step as a picture on the board. It makes the step only when asked to.

## Sub-features

- `hint-step`: where the X goes or whose only cell it is, with the statements it rests on lit
- `hint-fact`: a step that needs a fact about one person first comes in two pictures
- `hint-who`: who was with the target is asked before it is said
- `hint-do`: “Add the X” or “Place …” makes the step, and one Undo takes it back
- `hint-wrong`: a wrong board is pointed out first, and left to the player
- `hint-count`: a hint counts once

## How to get to it (user POV)

- Board: the Hint button
- Key H opens it, goes on to the second picture and closes the last one; A makes the step while its button is on show; Esc closes

## Driving it with Playwright

Preconditions: the flows open a board from a save.

- **All of it.** `R hints.spec.ts`
- **A fact, then its step.** `-g "goes on to the X"`
- **The question.** `-g "asks who was with the target"`
- **The step made.** `-g "when asked"`. The person is then on the board
- **Counting.** `-g "counts once"`. Read from the save

## Gotchas

- Hints are free in INC-000 and INC-001 and count from INC-002 on
- On the phone the hint takes the place of the statements
- Which hint comes depends on the board, so read it from the screen, do not expect a fixed text
