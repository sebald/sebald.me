# The word at the gate

Tam won't open the gate without the word, and the party can't say it to him.
Add a screen for the gate.

- Tam asks (`GATE.asks` in `src/game/town.ts`); the player types the word and
  says it with the game's own `speakWord` from `src/game/town-state.ts`.
- The right word opens the gate (`GATE.opens`). A wrong word is refused and
  uses up a try; the screen shows how many tries are left (`GATE.tries` in
  all, `town.gate.tries` used).
- After `GATE.tries` wrong words Tam bars the gate (`GATE.barred`) and the
  player can't try again.
- A wrong word, or none, is said to be wrong, and the player can see why and
  try again.
- Works with the keyboard and on a touch screen.

Register it as `gate-word` in `src/screens/index.ts`; it opens with
`?screen=gate-word`.
