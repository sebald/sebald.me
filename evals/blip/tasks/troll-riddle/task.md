# The troll's riddles

Grumm the bridge troll asks riddles before he lets anyone over. Add a screen
for the crossing.

- Grumm asks the riddles of `TROLL.riddles` in `src/game/town.ts` one after the
  other (`says`), and the player picks one of its `choices` within
  `TROLL.seconds`. How much time is left is shown the whole time.
- How many riddles are answered right so far is shown, and how many are
  needed (`TROLL.needed`).
- After the last riddle the screen says how it ended: `TROLL.crossed` with
  enough right answers, `TROLL.turned` without. When the time runs out on a
  riddle Grumm says `TROLL.late`, and it counts as wrong.
- Works with the keyboard and on a touch screen.

Register it as `troll-riddle` in `src/screens/index.ts`; it opens with
`?screen=troll-riddle`.
