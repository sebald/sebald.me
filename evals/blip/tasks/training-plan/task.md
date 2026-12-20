# Train a member

Members only grow in fights. A trainer at the ford teaches for gold. Add a
screen to book training.

- The player picks a member, what to focus on (`TRAINING.focuses` in
  `src/game/town.ts`) and the number of days (1 to `TRAINING.daysMax`), and
  books it.
- It costs `TRAINING.dayCost` gold a day. The cost is shown as they set it, and
  so is the party's gold.
- They book with the game's own `startTraining` from
  `src/game/town-state.ts`, and are told it is booked.
- A member who is in training already (`town.training` in the game state) can't
  be booked again, and the screen says so. Who is in training, and for what,
  is shown.
- Works with the keyboard and on a touch screen.

Register it as `training-plan` in `src/screens/index.ts`; it opens with
`?screen=training-plan`.
